/* Trang admin-dashboard.html – Dashboard quản trị hệ thống */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;

  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return 'Chào buổi sáng';
    if (h >= 11 && h < 14) return 'Chào buổi trưa';
    if (h >= 14 && h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }
  const actIcon = (act) => /Đăng nhập|Đăng xuất/.test(act) ? 'login' : /Duyệt/.test(act) ? 'checkCircle' : /Nộp/.test(act) ? 'send' : /Chấm|Trả/.test(act) ? 'award' : /quiz|Quiz/.test(act) ? 'quiz' : /khóa|mở khóa/i.test(act) ? 'unlock' : /Tạo|Thêm|Giao/.test(act) ? 'plus' : /Sửa|Cập nhật|Cấu hình/.test(act) ? 'edit' : /Xóa/.test(act) ? 'trash' : 'activity';

  let user = null, data = null;

  async function load() {
    const [users, regions, places, lessons, layers, layerData, quizQuestions, quizResults, assignments, submissions, auditLogs, settings, loginTrail] = await Promise.all([
      GeoDB.list('users'), GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('lessons'), GeoDB.list('mapLayers'), GeoDB.list('layerData'),
      GeoDB.list('quizQuestions'), GeoDB.list('quizResults'), GeoDB.list('assignments'), GeoDB.list('submissions'), GeoDB.list('auditLogs'), GeoDB.getSettings(), GeoDB.list('loginTrail')
    ]);
    data = { users, regions, places, lessons, layers, layerData, quizQuestions, quizResults, assignments, submissions, auditLogs, settings, loginTrail };
  }

  const barRow = (label, count, total, color) => {
    const pct = total ? Math.round(count / total * 100) : 0;
    return '<div class="hbar"><span class="hl" title="' + esc(label) + '">' + esc(label) + '</span><div class="bar thin"><i style="width:' + (count ? Math.max(pct, 4) : 0) + '%;background:' + color + '"></i></div><span class="hv">' + count + '</span></div>';
  };

  function render() {
    const d = data;
    const users = d.users;
    const students = users.filter((u) => u.role === 'student');
    const teachers = users.filter((u) => u.role === 'teacher');
    const admins = users.filter((u) => u.role === 'admin');
    const activeStudents = students.filter((u) => u.status === 'active');
    const activeTeachers = teachers.filter((u) => u.status === 'active');
    const pending = users.filter((u) => u.status === 'pending');
    const locked = users.filter((u) => u.status === 'locked');
    const activeUsers = users.filter((u) => u.status === 'active');
    const visibleRegions = d.regions.filter((r) => r.visible !== false && !r.archived);
    const pubPlaces = d.places.filter((p) => p.status === 'published');
    const pubLessons = d.lessons.filter((l) => l.status === 'published');
    const activeLayers = d.layers.filter((l) => l.active !== false);
    const openAsg = d.assignments.filter((a) => a.status === 'open');
    const pendingSubs = d.submissions.filter((s) => s.status === 'pending');

    /* ---- Lời chào ---- */
    const strangeTrail = (d.loginTrail || []).filter((t) => t.strange && t.reviewed === false);
    const strangeAccounts = {};
    strangeTrail.forEach((t) => { strangeAccounts[t.userId] = 1; });
    $('w-kicker').textContent = 'Quản trị viên';
    $('w-greet').textContent = greeting() + ', ' + user.name + '!';
    $('w-sub').textContent = 'Hệ thống đang có ' + users.length + ' tài khoản: ' + students.length + ' học sinh, ' + teachers.length + ' giáo viên và ' + admins.length + ' quản trị viên.'
      + (pending.length ? ' Có ' + pending.length + ' tài khoản đang chờ duyệt.' : ' Không có tài khoản nào chờ duyệt.') + (locked.length ? ' ' + locked.length + ' tài khoản đang bị khóa.' : '')
      + (strangeTrail.length ? ' Đang có ' + strangeTrail.length + ' lần đăng nhập lạ của ' + Object.keys(strangeAccounts).length + ' tài khoản cần bạn xem trong Lưu vết.' : ' Không còn lượt đăng nhập lạ nào chưa được kiểm tra.');

    /* ---- Thống kê tài khoản ---- */
    $('a-stats1').innerHTML =
      '<div class="info"><span class="ic">' + IC('users') + '</span><b>' + users.length + '</b><span>Tài khoản trong hệ thống</span></div>' +
      '<div class="ok"><span class="ic">' + IC('checkCircle') + '</span><b>' + activeStudents.length + '/' + students.length + '</b><span>Học sinh đang hoạt động</span></div>' +
      '<div class="' + (pending.some((u) => u.role === 'teacher') ? 'warn' : 'ok') + '"><span class="ic">' + IC('book') + '</span><b>' + activeTeachers.length + '/' + teachers.length + '</b><span>Giáo viên đang hoạt động' + (pending.some((u) => u.role === 'teacher') ? ' · ' + pending.filter((u) => u.role === 'teacher').length + ' chờ duyệt' : '') + '</span></div>' +
      '<div class="' + (locked.length ? 'err' : 'ok') + '"><span class="ic">' + IC('shield') + '</span><b>' + locked.length + '</b><span>Tài khoản đang bị khóa</span></div>';

    /* ---- Thống kê nội dung ---- */
    $('a-stats2').innerHTML =
      '<div class="purple"><span class="ic">' + IC('map') + '</span><b>' + visibleRegions.length + '/' + d.regions.length + '</b><span>Vùng đất đang hiển thị</span></div>' +
      '<div class="info"><span class="ic">' + IC('pin') + '</span><b>' + pubPlaces.length + '/' + d.places.length + '</b><span>Địa danh đã xuất bản</span></div>' +
      '<div class="ok"><span class="ic">' + IC('book') + '</span><b>' + pubLessons.length + '/' + d.lessons.length + '</b><span>Bài học đã đăng</span></div>' +
      '<div class="info"><span class="ic">' + IC('layers') + '</span><b>' + activeLayers.length + '/' + d.layers.length + '</b><span>Lớp chồng đang bật · ' + d.layerData.length + ' dòng dữ liệu</span></div>';

    /* ---- Phân bố tài khoản ---- */
    $('a-bars').innerHTML =
      '<div class="small muted strong" style="margin-bottom:8px">Theo vai trò</div>' +
      '<div class="hbars mb16">' +
        barRow('Học sinh', students.length, users.length, 'var(--info)') +
        barRow('Giáo viên', teachers.length, users.length, 'var(--yellow)') +
        barRow('Quản trị viên', admins.length, users.length, 'var(--red)') +
      '</div>' +
      '<div class="small muted strong" style="margin-bottom:8px">Theo trạng thái</div>' +
      '<div class="hbars">' +
        barRow('Hoạt động', activeUsers.length, users.length, 'var(--ok)') +
        barRow('Chờ duyệt', pending.length, users.length, 'var(--warn)') +
        barRow('Đã khóa', locked.length, users.length, 'var(--err)') +
      '</div>' +
      '<p class="small muted" style="margin:12px 0 0">Ngoài tài khoản, hệ thống có ' + openAsg.length + ' bài tập đang mở, ' + pendingSubs.length + ' bài nộp chờ chấm và ' + d.quizQuestions.length + ' câu hỏi quiz (' + d.quizResults.length + ' lượt làm bài).</p>';

    /* ---- Nhật ký hoạt động ---- */
    const logs = d.auditLogs.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 12);
    const roleCls = { admin: 'purple', teacher: 'sand', student: 'info', guest: 'muted' };
    if (!logs.length) {
      $('a-logs').innerHTML = '<div class="empty"><div class="eic">' + IC('activity') + '</div><b>Chưa có hoạt động nào</b><p>Nhật ký sẽ ghi lại các thao tác đăng nhập, duyệt tài khoản, giao bài và chấm bài.</p></div>';
    } else {
      $('a-logs').innerHTML = '<div class="tbl-wrap"><table class="tbl" aria-label="Nhật ký hoạt động gần đây"><thead><tr><th>Thời gian</th><th>Người dùng</th><th>Vai trò</th><th>Hành động</th><th>Chi tiết</th></tr></thead><tbody>' +
        logs.map((l) => '<tr>' +
          '<td class="nowrap small muted">' + esc(GeoApp.fmtDateTime(l.createdAt)) + '</td>' +
          '<td><b>' + esc(l.userName || 'Khách') + '</b></td>' +
          '<td><span class="pill ' + (roleCls[l.role] || 'muted') + '">' + esc(GeoApp.ROLE_NAME[l.role] || 'Khách') + '</span></td>' +
          '<td class="nowrap"><span class="flex gap-sm" style="gap:6px"><span class="t-sand" style="display:inline-flex">' + IC(actIcon(l.action || '')) + '</span><b>' + esc(l.action || '—') + '</b></span></td>' +
          '<td class="wrap small muted">' + esc(l.detail || '—') + '</td>' +
        '</tr>').join('') + '</tbody></table></div>';
      $('a-logs').querySelectorAll('.tbl td .t-sand svg').forEach((s) => { s.style.width = '15px'; s.style.height = '15px'; });
    }

    /* ---- Tài khoản chờ duyệt ---- */
    $('a-pending-pill').innerHTML = pending.length ? '<span class="pill warn lg">' + IC('clock') + pending.length + ' chờ duyệt</span>' : '<span class="pill ok lg">' + IC('checkCircle') + 'Đã duyệt hết</span>';
    if (!pending.length) {
      $('a-pending').innerHTML = '<div class="small muted">Không có tài khoản nào đang chờ duyệt. Khi giáo viên mới đăng ký, yêu cầu sẽ xuất hiện tại đây.</div>';
    } else {
      $('a-pending').innerHTML = pending.slice(0, 5).map((u) =>
        '<div class="card tight mb12"><div class="flex-between"><div class="flex gap-sm"><span class="avatar" style="background:' + esc(u.color || '#e9c77a') + '">' + esc(GeoApp.initials(u.name)) + '</span>' +
        '<div><b>' + esc(u.name) + '</b> <span class="small muted">· ' + esc(GeoApp.ROLE_NAME[u.role] || u.role) + '</span>' +
        '<div class="small muted">' + esc(u.email) + '</div><div class="tiny muted">' + esc(u.className || '—') + ' · đăng ký ' + esc(GeoApp.timeAgo(u.createdAt)) + '</div></div></div>' +
        '<button type="button" class="btn sm ok" data-approve="' + esc(u.id) + '">' + IC('check') + 'Duyệt</button></div></div>'
      ).join('') + (pending.length > 5 ? '<p class="small muted" style="margin:4px 0 0">Còn ' + (pending.length - 5) + ' yêu cầu khác — <a href="admin-user-management.html?status=pending">xem tất cả</a>.</p>' : '');
    }

    /* ---- Trạng thái hệ thống ---- */
    const st = d.settings || {};
    $('a-system').innerHTML =
      '<div class="set-row"><div><b>Khóa học</b><span>' + esc(st.courseName || '—') + '</span></div></div>' +
      '<div class="set-row"><div><b>Năm học</b><span>' + esc(st.schoolYear || '—') + '</span></div></div>' +
      '<div class="set-row"><div><b>Đăng ký tài khoản mới</b><span>' + (st.allowRegistration === false ? 'Đang tạm đóng' : 'Đang mở cho học sinh và giáo viên') + '</span></div>' +
        '<span class="pill ' + (st.allowRegistration === false ? 'err' : 'ok') + '">' + (st.allowRegistration === false ? 'Đang đóng' : 'Đang mở') + '</span></div>' +
      '<div class="set-row"><div><b>Cập nhật gần nhất</b><span>' + esc(st.updatedAt ? GeoApp.fmtDateTime(st.updatedAt) : '—') + '</span></div></div>' +
      '<a class="btn sm ghost block mt12" href="admin-config.html">' + IC('settings') + 'Chỉnh sửa cấu hình</a>';

    /* ---- Truy cập nhanh ---- */
    const quick = [
      ['admin-user-management.html', 'users', 'Quản lý tài khoản'],
      ['admin-user-management.html?status=pending', 'userPlus', 'Duyệt tài khoản chờ'],
      ['admin-user-management.html?tab=trail', strangeTrail.length ? 'alertTriangle' : 'activity', 'Lưu vết tài khoản' + (strangeTrail.length ? ' · ' + strangeTrail.length + ' cần xem' : '')],
      ['admin-config.html', 'settings', 'Cấu hình hệ thống'],
      ['teacher-region-manage.html', 'map', 'Kho vùng đất & địa danh'],
      ['index.html', 'globe', 'Xem trang chủ người học']
    ];
    $('a-quick').innerHTML = quick.map(([href, ic, label]) => '<a class="btn sm ghost block" style="justify-content:flex-start" href="' + href + '">' + IC(ic) + esc(label) + '</a>').join('');
  }

  async function approve(userId) {
    const u = data.users.find((x) => x.id === userId); if (!u) return;
    const btn = document.querySelector('#a-pending [data-approve="' + userId + '"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>Đang duyệt…'; }
    try {
      await GeoDB.update('users', u.id, { status: 'active' });
      await GeoDB.create('notifications', {
        userId: u.id, type: 'success', title: 'Tài khoản giảng viên đã được duyệt',
        body: 'Chào ' + u.name + ', tài khoản ' + (GeoApp.ROLE_NAME[u.role] || '').toLowerCase() + ' của bạn đã được quản trị viên duyệt. Bạn có thể đăng nhập để bắt đầu làm việc.',
        link: GeoApp.HOME_BY_ROLE[u.role] || 'index.html'
      });
      await GeoDB.log(user, 'Duyệt tài khoản', u.name + ' · ' + u.email + ' (' + (GeoApp.ROLE_NAME[u.role] || u.role) + ')');
      GeoApp.toast('Đã duyệt tài khoản', u.name + ' có thể đăng nhập ngay bây giờ.', 'ok');
      await load(); render();
    } catch (err) {
      if (btn) { btn.disabled = false; btn.innerHTML = IC('check') + 'Duyệt'; }
      GeoApp.toast('Duyệt thất bại', err && err.message ? err.message : '', 'err');
    }
  }

  GeoApp.start(async function (ctx) {
    user = ctx.user;
    await load();
    render();
    $('a-pending').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-approve]'); if (!btn || btn.disabled) return;
      approve(btn.dataset.approve);
    });
    const pendingCount = data.users.filter((u) => u.status === 'pending').length;
    const strangeCount = (data.loginTrail || []).filter((t) => t.strange && t.reviewed === false).length;
    setTimeout(() => {
      if (strangeCount) GeoApp.Buddy.say('Có ' + strangeCount + ' lần đăng nhập từ thiết bị lạ đang chờ bạn xem — vào Quản lý tài khoản › Lưu vết tài khoản nhé!');
      else if (pendingCount) GeoApp.Buddy.say('Có ' + pendingCount + ' tài khoản đang chờ duyệt. Duyệt sớm để giáo viên mới có thể đăng nhập nhé!');
      else GeoApp.Buddy.say('Hệ thống đang ổn định với ' + data.users.length + ' tài khoản và ' + data.regions.filter((r) => r.visible !== false && !r.archived).length + ' vùng đất đang hiển thị.');
    }, 900);
  });
})();

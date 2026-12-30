/* Trang teacher-dashboard.html – Dashboard giáo viên */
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

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const [regions, users, quizResults, assignments, submissions, lessons, layerData, auditLogs] = await Promise.all([
      GeoDB.list('regions'), GeoDB.list('users'), GeoDB.list('quizResults'), GeoDB.list('assignments'), GeoDB.list('submissions'), GeoDB.list('lessons'), GeoDB.list('layerData'), GeoDB.list('auditLogs')
    ]);
    const visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
    const regionById = {}; regions.forEach((r) => { regionById[r.id] = r; });
    const asgById = {}; assignments.forEach((a) => { asgById[a.id] = a; });
    const students = users.filter((u) => u.role === 'student');
    const activeStudents = students.filter((u) => u.status !== 'locked');
    const pending = submissions.filter((s) => s.status === 'pending').sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const openAsg = assignments.filter((a) => a.status === 'open');
    const avgAll = quizResults.length ? Math.round(quizResults.reduce((t, q) => t + (q.percent || 0), 0) / quizResults.length) : null;

    /* ---- Lời chào + thống kê ---- */
    $('w-kicker').textContent = 'Giáo viên' + (user.className ? ' · ' + user.className : '');
    $('w-greet').textContent = greeting() + ', ' + user.name + '!';
    $('w-sub').textContent = pending.length
      ? 'Hiện có ' + pending.length + ' bài nộp đang chờ chấm và ' + openAsg.length + ' bài tập đang mở. ' + activeStudents.length + ' học sinh đang hoạt động.'
      : 'Không còn bài nộp nào chờ chấm. ' + openAsg.length + ' bài tập đang mở cho ' + activeStudents.length + ' học sinh.';
    $('t-stats').innerHTML =
      '<div class="ok"><span class="ic">' + IC('users') + '</span><b>' + activeStudents.length + '/' + students.length + '</b><span>Học sinh đang hoạt động</span></div>' +
      '<div class="' + (pending.length ? 'warn' : 'ok') + '"><span class="ic">' + IC('file') + '</span><b>' + pending.length + '</b><span>Bài nộp chờ chấm</span></div>' +
      '<div class="info"><span class="ic">' + IC('send') + '</span><b>' + openAsg.length + '</b><span>Bài tập đang mở</span></div>' +
      '<div class="purple"><span class="ic">' + IC('quiz') + '</span><b>' + (avgAll === null ? '—' : avgAll + '%') + '</b><span>Điểm quiz TB · ' + quizResults.length + ' lượt làm</span></div>';

    /* ---- Biểu đồ quiz theo vùng ---- */
    const byRegion = visible.map((r) => {
      const rs = quizResults.filter((q) => q.regionId === r.id);
      const avg = rs.length ? Math.round(rs.reduce((t, q) => t + (q.percent || 0), 0) / rs.length) : null;
      return { r, avg, n: rs.length };
    });
    if (!quizResults.length) {
      $('t-vchart').innerHTML = '<div class="empty"><div class="eic">' + IC('barChart') + '</div><b>Chưa có lượt làm quiz nào</b><p>Khi học sinh làm quiz, điểm trung bình từng vùng sẽ hiện ở đây.</p></div>';
    } else {
      $('t-vchart').innerHTML = '<div class="vchart" role="img" aria-label="Biểu đồ cột điểm quiz trung bình theo vùng">' + byRegion.map((b) => {
        const h = b.avg === null ? 3 : Math.max(6, b.avg);
        return '<div class="vcol" title="' + esc(b.r.name) + ': ' + (b.avg === null ? 'chưa có dữ liệu' : 'TB ' + b.avg + '% · ' + b.n + ' lượt') + '"><b>' + (b.avg === null ? '—' : b.avg + '%') + '</b><div class="vbar" style="height:' + h + '%;background:' + (b.avg === null ? 'var(--line)' : '') + '"></div><span>' + esc(b.r.short || b.r.name) + '</span></div>';
      }).join('') + '</div><p class="small muted" style="margin:8px 0 0">Cột càng cao, điểm trung bình của học sinh ở vùng đó càng tốt. Rê chuột lên từng cột để xem số lượt làm.</p>';
    }

    /* ---- Bài nộp chờ chấm ---- */
    $('t-pending-pill').innerHTML = pending.length ? '<span class="pill warn lg">' + IC('clock') + pending.length + ' bài đang chờ</span>' : '<span class="pill ok lg">' + IC('checkCircle') + 'Đã chấm hết</span>';
    if (!pending.length) {
      $('t-pending').innerHTML = '<div class="empty"><div class="eic">' + IC('checkCircle') + '</div><b>Không có bài nào chờ chấm</b><p>Em nào nộp bài mới, bài sẽ xuất hiện ngay tại đây để thầy cô chấm.</p><a class="btn sm ghost" href="teacher-assignment.html?tab=grade">Xem tất cả bài nộp</a></div>';
    } else {
      $('t-pending').innerHTML = pending.slice(0, 5).map((s) => {
        const a = asgById[s.assignmentId] || { title: 'Bài tập', regionId: '', maxScore: 10 };
        const r = regionById[a.regionId] || { short: '—', color: '#e9c77a' };
        return '<div class="card tight mb12"><div class="flex-between"><div class="flex gap-sm"><span class="avatar" style="background:' + esc(s.color || '#e9c77a') + '">' + esc(GeoApp.initials(s.studentName)) + '</span><div><b>' + esc(s.studentName) + '</b> <span class="small muted">· ' + esc(s.className || '—') + '</span><div class="small muted">' + IC('file') + ' ' + esc(a.title) + ' · <span style="color:' + esc(r.color) + '">' + esc(r.short || '') + '</span> · ' + esc(GeoApp.timeAgo(s.submittedAt)) + '</div></div></div>' +
          '<a class="btn sm" href="teacher-assignment.html?tab=grade&sub=' + encodeURIComponent(s.id) + '">' + IC('edit') + 'Chấm bài</a></div></div>';
      }).join('') + (pending.length > 5 ? '<p class="small muted" style="margin:4px 0 0">Còn ' + (pending.length - 5) + ' bài khác — <a href="teacher-assignment.html?tab=grade">xem tất cả</a>.</p>' : '');
    }

    /* ---- Hoạt động học tập gần đây của học sinh (không hiện đăng nhập/đăng xuất hay quyền quản trị) ---- */
    const studentIds = new Set(students.map((s) => s.id));
    const logs = auditLogs
      .filter((l) => {
        if (!l || l.userId === user.id) return false;
        const isStudent = studentIds.has(l.userId);
        const isLearningAction = /Nộp|quiz|Quiz|Học|Hoàn thành|Bài/i.test(l.action || '');
        const isAuthAction = /Đăng nhập|Đăng xuất|Đăng ký|khóa|mở khóa|Soạn/i.test(l.action || '');
        return isStudent && isLearningAction && !isAuthAction;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);
    const actIcon = (act) => /Nộp/.test(act) ? 'send' : /quiz|Quiz/.test(act) ? 'quiz' : /Học|Bài/.test(act) ? 'book' : 'activity';
    $('t-activity').innerHTML = logs.length ? logs.map((l) => '<div class="tl-item"><span class="tdot">' + IC(actIcon(l.action || '')) + '</span><div class="grow"><b>' + esc(l.userName || 'Học sinh') + ' <span class="t-sand" style="font-weight:700">· ' + esc(l.action || '') + '</span></b><span>' + esc(l.detail || '') + '</span></div><time>' + esc(GeoApp.timeAgo(l.createdAt)) + '</time></div>').join('') : '<div class="small muted">Chưa có hoạt động học tập hay nộp bài nào của học sinh.</div>';

    /* ---- Học sinh nổi bật ---- */
    const perStudent = {};
    quizResults.forEach((q) => { const p = perStudent[q.userId] || { name: q.userName || 'Học sinh', total: 0, n: 0 }; p.total += q.percent || 0; p.n++; p.name = q.userName || p.name; perStudent[q.userId] = p; });
    const top = Object.keys(perStudent).map((id) => { const p = perStudent[id]; const u = users.find((x) => x.id === id) || {}; return { id, name: u.name || p.name, color: u.color || '#e9c77a', className: u.className || '', avg: Math.round(p.total / p.n), n: p.n }; }).sort((a, b) => b.avg - a.avg || b.n - a.n).slice(0, 3);
    $('t-top').innerHTML = top.length ? top.map((s, i) => '<div class="flex-between" style="padding:8px 0;border-bottom:1px dashed var(--line)"><div class="flex gap-sm"><span class="avatar" style="background:' + esc(s.color) + '">' + esc(GeoApp.initials(s.name)) + '</span><div><b class="small"><span class="t-sand">#' + (i + 1) + '</span> ' + esc(s.name) + '</b><div class="tiny muted">' + esc(s.className || '—') + ' · ' + s.n + ' lượt quiz</div></div></div><span class="pill ' + (s.avg >= 75 ? 'ok' : s.avg >= 50 ? 'warn' : 'err') + '">' + s.avg + '%</span></div>').join('') : '<div class="small muted">Chưa có học sinh nào làm quiz.</div>';

    /* ---- Truy cập nhanh ---- */
    const quick = [
      ['teacher-assignment.html?new=1', 'send', 'Giao bài tập mới'],
      ['teacher-assignment.html?tab=grade', 'edit', 'Chấm bài & trả bài'],
      ['teacher-region-manage.html', 'map', 'Quản lý vùng & địa danh'],
      ['teacher-map-build.html', 'layers', 'Thiết kế bản đồ & lớp chồng'],
      ['teacher-lesson-build.html', 'book', 'Soạn & đăng bài học']
    ];
    $('t-quick').innerHTML = quick.map(([href, ic, label]) => '<a class="btn sm ghost block" style="justify-content:flex-start" href="' + href + '">' + IC(ic) + esc(label) + '</a>').join('');

    const activeLessons = lessons.filter((l) => l.status === 'published').length;
    setTimeout(() => {
      if (pending.length) GeoApp.Buddy.say('Có ' + pending.length + ' bài nộp đang chờ chấm đó! Chấm sớm để học sinh kịp làm lại nhé.');
      else GeoApp.Buddy.say('Lớp đã được chấm hết bài rồi! Hiện có ' + activeLessons + ' bài học đang đăng và ' + layerData.length + ' dòng dữ liệu lớp chồng.');
    }, 900);
  });
})();

/* Trang admin-user-management.html – Quản lý tài khoản */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon, norm = GeoApp.norm;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const COLORS = ['#e9c77a', '#d9735a', '#2ECC71', '#00B4D8', '#A66CFF', '#FF9F1C', '#FF6B6B', '#1E6BFF', '#F4A259', '#E63946'];
  const ROLE_LABEL = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên' };
  const STATUS_LABEL = { active: 'Hoạt động', pending: 'Chờ duyệt', locked: 'Đã khóa' };

  const state = { tab: 'all', role: 'all', status: 'all', q: '', users: [], trail: [], tq: '', tevent: 'all', tflag: 'all' };
  let user = null;

  /* --------------------------- TIỆN ÍCH --------------------------- */
  function clearErr(form) {
    form.querySelectorAll('.field.invalid').forEach((f) => { f.classList.remove('invalid'); const m = f.querySelector('.err-msg'); if (m) m.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  }
  function makeBad(form) {
    let first = null;
    const bad = (k, msg) => {
      const el = form.querySelector('#m-' + k); if (!el) return;
      const box = el.closest('.field'); box.classList.add('invalid');
      const em = box.querySelector('.err-msg'); if (em) em.textContent = msg;
      el.setAttribute('aria-invalid', 'true');
      if (!first) first = el;
    };
    bad.first = () => first;
    return bad;
  }
  const valOf = (form, k) => (form.querySelector('#m-' + k) || { value: '' }).value.trim();
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>' + label; }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }
  const activeAdminsExcept = (id) => state.users.filter((u) => u.role === 'admin' && u.status === 'active' && u.id !== id).length;

  async function load() {
    const [users, trail] = await Promise.all([GeoDB.list('users'), GeoDB.list('loginTrail')]);
    state.users = users;
    state.trail = trail;
  }

  /* --------------------------- THỐNG KÊ & BỘ LỌC --------------------------- */
  function renderStats() {
    const users = state.users;
    const students = users.filter((u) => u.role === 'student'), teachers = users.filter((u) => u.role === 'teacher');
    const activeStudents = students.filter((u) => u.status === 'active').length;
    const activeTeachers = teachers.filter((u) => u.status === 'active').length;
    const pendingTeachers = teachers.filter((u) => u.status === 'pending').length;
    const pendingAll = users.filter((u) => u.status === 'pending').length;
    const locked = users.filter((u) => u.status === 'locked').length;
    $('um-stats').innerHTML =
      '<div class="info"><span class="ic">' + IC('users') + '</span><b>' + users.length + '</b><span>Tài khoản trong hệ thống' + (pendingAll ? ' · ' + pendingAll + ' chờ duyệt' : '') + '</span></div>' +
      '<div class="ok"><span class="ic">' + IC('checkCircle') + '</span><b>' + activeStudents + '/' + students.length + '</b><span>Học sinh đang hoạt động</span></div>' +
      '<div class="' + (pendingTeachers ? 'warn' : 'ok') + '"><span class="ic">' + IC('book') + '</span><b>' + activeTeachers + '/' + teachers.length + '</b><span>Giáo viên đang hoạt động' + (pendingTeachers ? ' · ' + pendingTeachers + ' chờ duyệt' : '') + '</span></div>' +
      '<div class="' + (locked ? 'err' : 'ok') + '"><span class="ic">' + IC('lock') + '</span><b>' + locked + '</b><span>Tài khoản đang bị khóa</span></div>';
  }

  function renderTabs() {
    const users = state.users;
    const cnt = {
      all: users.length,
      student: users.filter((u) => u.role === 'student').length,
      teacher: users.filter((u) => u.role === 'teacher').length,
      admin: users.filter((u) => u.role === 'admin').length,
      pending: users.filter((u) => u.status === 'pending').length,
      locked: users.filter((u) => u.status === 'locked').length
    };
    Object.keys(cnt).forEach((k) => { const el = $('cnt-' + k); if (el) el.textContent = cnt[k]; });
    document.querySelectorAll('#um-tabs button').forEach((b) => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const needReview = pendingTrail().length;
    $('cnt-trail').textContent = needReview;
    $('cnt-trail').classList.toggle('hot', needReview > 0);
    const isTrail = state.tab === 'trail';
    $('um-accounts').hidden = isTrail;
    $('um-stats').hidden = isTrail;
    $('um-trail').hidden = !isTrail;
  }

  function tabMatch(u) {
    if (state.tab === 'pending') return u.status === 'pending';
    if (state.tab === 'locked') return u.status === 'locked';
    if (state.tab === 'all') return true;
    return u.role === state.tab;
  }
  function filtered() {
    const q = norm(state.q);
    const rank = { pending: 0, active: 1, locked: 2 };
    return state.users.filter((u) => {
      if (!tabMatch(u)) return false;
      if (state.role !== 'all' && u.role !== state.role) return false;
      if (state.status !== 'all' && u.status !== state.status) return false;
      if (!q) return true;
      return norm([u.name, u.email, u.className, ROLE_LABEL[u.role]].join(' ')).includes(q);
    }).sort((a, b) => (rank[a.status] === undefined ? 3 : rank[a.status]) - (rank[b.status] === undefined ? 3 : rank[b.status]) || String(a.name || '').localeCompare(String(b.name || ''), 'vi'));
  }

  /* --------------------------- BẢNG --------------------------- */
  function rowHtml(u) {
    const isSelf = u.id === user.id;
    const roleCls = { admin: 'purple', teacher: 'sand', student: 'info' }[u.role] || 'muted';
    let acts = '';
    if (u.status === 'pending') acts += '<button type="button" class="btn xs ok" data-act="approve">' + IC('check') + 'Duyệt</button>';
    if (!isSelf) {
      acts += u.status === 'locked'
        ? '<button type="button" class="btn xs ghost" data-act="unlock">' + IC('unlock') + 'Mở khóa</button>'
        : '<button type="button" class="btn xs ghost" data-act="lock">' + IC('lock') + 'Khóa</button>';
    }
    acts += '<button type="button" class="btn xs ghost" data-act="edit">' + IC('edit') + 'Sửa</button>';
    if (!isSelf) acts += '<button type="button" class="btn xs danger-ghost" data-act="del">' + IC('trash') + 'Xóa</button>';
    return '<tr data-id="' + esc(u.id) + '">' +
      '<td><div class="flex gap-sm"><span class="avatar" style="background:' + esc(u.color || '#e9c77a') + '">' + esc(GeoApp.initials(u.name)) + '</span><div><b>' + esc(u.name) + '</b>' + (isSelf ? ' <span class="pill sand">Bạn</span>' : '') + '<div class="small muted">' + esc(u.email) + '</div></div></div></td>' +
      '<td><span class="pill ' + roleCls + '">' + esc(ROLE_LABEL[u.role] || u.role) + '</span></td>' +
      '<td class="small">' + esc(u.className || '—') + '</td>' +
      '<td>' + GeoApp.statusPill(u.status) + '</td>' +
      '<td class="small muted nowrap">' + esc(GeoApp.fmtDate(u.createdAt)) + '</td>' +
      '<td><div class="actions">' + acts + '</div></td>' +
    '</tr>';
  }

  function renderTable() {
    const rows = filtered();
    $('um-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.users.length + ' tài khoản';
    if (!rows.length) {
      $('um-table').innerHTML = '<div class="empty"><div class="eic">' + IC('users') + '</div><b>Không tìm thấy tài khoản phù hợp</b><p>Thử xóa từ khóa tìm kiếm hoặc chọn bộ lọc khác. ' + (state.users.length ? '' : 'Hệ thống chưa có tài khoản nào.') + '</p></div>';
      return;
    }
    $('um-table').innerHTML = '<div class="tbl-wrap"><table class="tbl" aria-label="Danh sách tài khoản"><thead><tr>' +
      '<th>Người dùng</th><th>Vai trò</th><th>Lớp / Bộ môn</th><th>Trạng thái</th><th>Ngày tạo</th><th style="text-align:right">Thao tác</th>' +
      '</tr></thead><tbody>' + rows.map(rowHtml).join('') + '</tbody></table></div>';
  }

  function renderAll() { renderStats(); renderTabs(); renderTable(); renderTrail(); }

  /* --------------------------- LƯU VẾT TÀI KHOẢN --------------------------- */
  const EVENT_LABEL = { login: 'Đăng nhập', logout: 'Đăng xuất', register: 'Đăng ký', reset: 'Đổi mật khẩu' };
  const EVENT_ICON = { login: 'login', logout: 'logout', register: 'userPlus', reset: 'key' };
  const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

  const pendingTrail = () => state.trail.filter((t) => t.strange && t.reviewed === false);

  function trailFiltered() {
    const q = norm(state.tq);
    return state.trail.filter((t) => {
      if (state.tevent !== 'all' && t.action !== state.tevent) return false;
      if (state.tflag === 'strange' && !t.strange) return false;
      if (state.tflag === 'unreviewed' && t.reviewed !== false) return false;
      if (state.tflag === 'reviewed' && t.reviewed !== true) return false;
      if (!q) return true;
      return norm([t.userName, t.email, t.device, t.browser, t.os, t.screen, t.lang, t.tz].join(' ')).includes(q);
    }).sort(byNewest);
  }

  function flagPills(t) {
    let p = '';
    if (t.strange) p += '<span class="pill ' + (t.reviewed ? 'muted' : 'warn') + '">' + IC(t.reviewed ? 'eye' : 'alertTriangle') + (t.reviewed ? 'Đã xem' : 'Cần xem') + '</span>';
    if (t.firstLogin) p += '<span class="pill info">Lần đầu</span>';
    if (t.newDevice) p += '<span class="pill purple">Thiết bị lạ</span>';
    if (t.selfRegistered) p += '<span class="pill sand">Tự đăng ký</span>';
    return p || '<span class="pill muted">Bình thường</span>';
  }

  function trailRow(t) {
    const acct = state.users.find((u) => u.id === t.userId);
    return '<tr data-tid="' + esc(t.id) + '">' +
      '<td class="nowrap small">' + esc(GeoApp.fmtDateTime(t.createdAt)) + '<div class="tiny muted">' + esc(GeoApp.timeAgo(t.createdAt)) + '</div></td>' +
      '<td><div class="flex gap-sm"><span class="avatar" style="background:' + esc((acct && acct.color) || '#e9c77a') + '">' + esc(GeoApp.initials(t.userName)) + '</span><div><b>' + esc(t.userName || '—') + '</b>' +
        (acct && acct.id === user.id ? ' <span class="pill sand">Bạn</span>' : '') +
        '<div class="small muted">' + esc(t.email || '—') + ' · ' + esc(ROLE_LABEL[t.role] || t.role || 'Khách') + '</div></div></div></td>' +
      '<td><span class="flex gap-sm" style="gap:6px"><span class="t-sand" style="display:inline-flex">' + IC(EVENT_ICON[t.action] || 'activity') + '</span>' + esc(EVENT_LABEL[t.action] || t.action) + '</span></td>' +
      '<td><b>' + esc(t.device || '—') + '</b><div class="trail-meta">' + esc(t.screen) + ' · ' + esc(t.lang) + '<br>' + esc(t.tz) + (t.touch ? ' · cảm ứng' : '') + '</div></td>' +
      '<td><div class="actions">' + flagPills(t) + '</div></td>' +
      '<td style="text-align:right">' + (t.reviewed === false
        ? '<button type="button" class="btn xs ok" data-review="' + esc(t.id) + '">' + IC('eye') + 'Đã xem</button>'
        : '<span class="small muted">' + IC('check') + 'Đã ghi nhận</span>') + '</td>' +
    '</tr>';
  }

  function renderTrailStats() {
    const total = state.trail.length;
    const pend = pendingTrail();
    const accounts = {};
    pend.forEach((t) => { accounts[t.userId] = 1; });
    const selfReg = state.users.filter((u) => u.selfRegistered).length;
    const devices = {};
    state.trail.forEach((t) => { if (t.device) devices[t.device] = 1; });
    $('tr-stats').innerHTML =
      '<div class="info"><span class="ic">' + IC('activity') + '</span><b>' + total + '</b><span>Lưu vết đã ghi nhận · ' + Object.keys(devices).length + ' thiết bị</span></div>' +
      '<div class="' + (pend.length ? 'warn' : 'ok') + '"><span class="ic">' + IC('alertTriangle') + '</span><b>' + pend.length + '</b><span>Đăng nhập lạ chưa được đánh dấu đã xem</span></div>' +
      '<div class="' + (Object.keys(accounts).length ? 'err' : 'ok') + '"><span class="ic">' + IC('eye') + '</span><b>' + Object.keys(accounts).length + '</b><span>Tài khoản đang cần quản trị viên kiểm tra</span></div>' +
      '<div class="' + (selfReg ? 'warn' : 'ok') + '"><span class="ic">' + IC('userPlus') + '</span><b>' + selfReg + '</b><span>Tài khoản tự đăng ký (không do admin tạo)</span></div>';
  }

  function renderTrailSummary() {
    const pend = pendingTrail();
    const pill = $('tr-summary-pill');
    pill.innerHTML = pend.length ? '<span class="pill warn lg">' + IC('clock') + pend.length + ' cần xem</span>' : '<span class="pill ok lg">' + IC('checkCircle') + 'Đang ổn định</span>';
    if (!pend.length) {
      $('tr-summary').innerHTML = '<div class="small muted">Không có phiên đăng nhập lạ nào đang chờ kiểm tra. Mọi tài khoản trong danh sách dưới đây đều đã được duyệt hoặc chưa từng có lần đăng nhập bất thường.</div>';
      return;
    }
    const groups = {};
    pend.forEach((t) => { (groups[t.userId] = groups[t.userId] || []).push(t); });
    const rows = Object.keys(groups).map((id) => {
      const list = groups[id].slice().sort(byNewest);
      const all = state.trail.filter((t) => t.userId === id);
      const devMap = {};
      all.forEach((t) => { if (t.device) devMap[t.device] = (devMap[t.device] || 0) + 1; });
      const acct = state.users.find((u) => u.id === id);
      const logins = all.filter((t) => t.action === 'login');
      return { id, name: list[0].userName, email: list[0].email, role: list[0].role, count: list.length,
        devices: Object.keys(devMap).map((d) => [d, devMap[d]]), acct,
        first: logins.length ? logins[logins.length - 1].createdAt : list[list.length - 1].createdAt,
        last: (logins[0] || list[0]).createdAt, latest: list[0] };
    }).sort((a, b) => b.count - a.count || String(a.name).localeCompare(String(b.name), 'vi'));
    $('tr-summary').innerHTML = '<div class="trail-acc">' + rows.map((r) =>
      '<div class="card tight" data-acc="' + esc(r.id) + '"><div class="flex-between">' +
        '<div class="flex gap-sm"><span class="avatar" style="background:' + esc((r.acct && r.acct.color) || '#e9c77a') + '">' + esc(GeoApp.initials(r.name)) + '</span><div>' +
          '<b>' + esc(r.name) + '</b> <span class="pill ' + ({ admin: 'purple', teacher: 'sand', student: 'info' }[r.role] || 'muted') + '">' + esc(ROLE_LABEL[r.role] || r.role) + '</span>' +
          (r.acct && r.acct.selfRegistered ? ' <span class="pill warn">Tự đăng ký</span>' : '') +
          (r.acct && r.acct.status === 'locked' ? ' <span class="pill err">Đang khóa</span>' : '') +
          '<div class="small muted">' + esc(r.email || '—') + '</div>' +
          '<div class="tiny muted">' + r.count + ' lần đăng nhập lạ · thiết bị đầu tiên: ' + esc(GeoApp.fmtDateTime(r.first)) + ' · gần nhất: ' + esc(GeoApp.fmtDateTime(r.last)) + '</div>' +
          '<div class="trail-dev mt8">' + r.devices.map(([d, n]) => '<span>' + esc(d) + ' × ' + n + '</span>').join('') + '</div>' +
        '</div></div>' +
        '<div class="grid" style="gap:8px;justify-items:end">' +
          '<button type="button" class="btn sm ok" data-review-user="' + esc(r.id) + '">' + IC('eye') + 'Đánh dấu đã xem</button>' +
          '<button type="button" class="btn sm ghost" data-open-user="' + esc(r.id) + '">' + IC('filter') + 'Xem lưu vết</button>' +
          (r.acct && r.acct.status !== 'locked' && r.id !== user.id ? '<button type="button" class="btn sm danger-ghost" data-lock-user="' + esc(r.id) + '">' + IC('lock') + 'Khóa</button>' : '') +
        '</div>' +
      '</div></div>').join('') + '</div>';
  }

  function renderTrailTable() {
    const rows = trailFiltered();
    $('tr-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.trail.length + ' lưu vết';
    if (!rows.length) {
      $('tr-table').innerHTML = '<div class="empty"><div class="eic">' + IC('activity') + '</div><b>' + (state.trail.length ? 'Không có lưu vết khớp bộ lọc' : 'Chưa có lưu vết nào') + '</b><p>' +
        (state.trail.length ? 'Thử đổi bộ lọc sự kiện, trạng thái xử lý hoặc xóa từ khóa tìm kiếm.' : 'Khi có người đăng nhập, đăng ký hoặc đổi mật khẩu trên trình duyệt này, hệ thống sẽ ghi lại thiết bị và thời gian để bạn theo dõi.') + '</p></div>';
      return;
    }
    $('tr-table').innerHTML = '<div class="tbl-wrap"><table class="tbl" aria-label="Lưu vết tài khoản"><thead><tr>' +
      '<th>Thời gian</th><th>Tài khoản</th><th>Sự kiện</th><th>Thiết bị / trình duyệt</th><th>Cờ</th><th style="text-align:right">Xử lý</th>' +
      '</tr></thead><tbody>' + rows.map(trailRow).join('') + '</tbody></table></div>';
    document.querySelectorAll('#tr-table .tbl td .t-sand svg').forEach((s) => { s.style.width = '15px'; s.style.height = '15px'; });
  }

  function renderTrail() { renderTrailStats(); renderTrailSummary(); renderTrailTable(); }

  function trailBlock(u) {
    const recs = state.trail.filter((t) => t.userId === u.id).sort(byNewest);
    const devs = {};
    recs.forEach((t) => { if (t.device) devs[t.device] = (devs[t.device] || 0) + 1; });
    const pend = recs.filter((t) => t.strange && t.reviewed === false).length;
    return '<div class="card tight" style="background:var(--card2)"><b class="small">' + IC('activity') + ' Lưu vết tài khoản này</b>' +
      '<div class="trail-meta">' + recs.length + ' hoạt động ghi nhận được · ' + (u.loginCount || 0) + ' lần đăng nhập' +
      (recs[0] ? ' · hoạt động gần nhất ' + esc(GeoApp.fmtDateTime(recs[0].createdAt)) : '') +
      (pend ? ' · <b style="color:var(--warn)">' + pend + ' lần đăng nhập lạ chưa xem</b>' : ' · không còn cảnh báo nào chờ xử lý') + '</div>' +
      (Object.keys(devs).length
        ? '<div class="trail-dev mt8">' + Object.keys(devs).map((d) => '<span>' + esc(d) + ' × ' + devs[d] + '</span>').join('') + '</div>'
        : '<div class="trail-meta mt8">Trình duyệt này chưa để lại lưu vết nào cho tài khoản đó.</div>') +
      '</div>';
  }

  async function markReviewed(ids, label) {
    try {
      const n = await GeoDB.reviewTrail(ids);
      if (!n) { GeoApp.toast('Không có gì mới', 'Các lưu vết này đã được đánh dấu đã xem rồi.', 'info'); await load(); renderAll(); return; }
      await GeoDB.log(user, 'Xem lưu vết tài khoản', label + ' · ' + n + ' bản ghi');
      GeoApp.toast('Đã đánh dấu đã xem', n + ' lưu vết đăng nhập không còn tính là bất thường.', 'ok');
    } catch (err) { GeoApp.toast('Không cập nhật được', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  /* --------------------------- THÊM / SỬA --------------------------- */
  function openUserModal(existing) {
    const isNew = !existing;
    const isSelf = !isNew && existing.id === user.id;
    const u = existing || { name: '', email: '', role: 'student', className: '', status: 'active', color: COLORS[0] };
    const curColor = COLORS.includes(u.color) ? u.color : COLORS[0];
    const roleOpts = ['student', 'teacher', 'admin'].map((r) => '<option value="' + r + '"' + (r === u.role ? ' selected' : '') + '>' + ROLE_LABEL[r] + '</option>').join('');
    const statusOpts = ['active', 'pending', 'locked'].map((s) => '<option value="' + s + '"' + (s === u.status ? ' selected' : '') + '>' + STATUS_LABEL[s] + '</option>').join('');
    const colorRadios = COLORS.map((c, i) => '<label title="' + c + '"><input type="radio" name="u-color" value="' + c + '"' + (c === curColor ? ' checked' : '') + '><span class="dotp" style="background:' + c + '"></span>' + esc(c) + '</label>').join('');
    const body = '<form id="m-form" novalidate autocomplete="off"><div class="form-grid2">' +
      '<div class="field" style="grid-column:1/-1"><label for="m-name">Họ và tên *</label><input id="m-name" type="text" maxlength="60" value="' + esc(u.name) + '" placeholder="VD: Nguyễn Văn An"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-email">Email đăng nhập *</label><input id="m-email" type="email" maxlength="80" value="' + esc(u.email) + '" placeholder="ten@geoatlas.vn"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-role">Vai trò *</label><select id="m-role"' + (isSelf ? ' disabled' : '') + '>' + roleOpts + '</select>' + (isSelf ? '<div class="hint">Bạn không thể tự thay đổi vai trò của chính mình.</div>' : '') + '<div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-className" id="m-classLabel">Lớp / Bộ môn</label><input id="m-className" type="text" maxlength="60" value="' + esc(u.className || '') + '" placeholder="VD: 12A1"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-status">Trạng thái *</label><select id="m-status"' + (isSelf ? ' disabled' : '') + '>' + statusOpts + '</select>' + (isSelf ? '<div class="hint">Bạn không thể tự khóa tài khoản của mình.</div>' : '') + '<div class="err-msg"></div></div>' +
      (isNew
        ? '<div class="field"><label for="m-password">Mật khẩu khởi tạo *</label><input id="m-password" type="text" maxlength="40" value="123456" autocomplete="off"><div class="hint">Ít nhất 6 ký tự. Người dùng có thể đổi mật khẩu trong Hồ sơ cá nhân.</div><div class="err-msg"></div></div>'
        : '<div class="field"><div class="hint" style="align-self:end">Mật khẩu không thay đổi khi chỉnh sửa hồ sơ. Người dùng có thể tự đổi mật khẩu trong Hồ sơ cá nhân.</div></div>') +
      (isNew ? '' : '<div class="field" style="grid-column:1/-1">' + trailBlock(existing) + '</div>') +
      '<div class="field" style="grid-column:1/-1"><label>Màu đại diện</label><div class="chips-check" id="um-colors">' + colorRadios + '</div></div>' +
      '</div></form>';
    GeoApp.modal({
      title: isNew ? 'Thêm tài khoản mới' : 'Chỉnh sửa tài khoản', wide: true, body,
      footer: '<button type="button" class="btn ghost" data-cancel>Hủy</button><button type="button" class="btn" data-save>' + (isNew ? 'Tạo tài khoản' : 'Lưu thay đổi') + '</button>',
      onMount(m) {
        const form = m.querySelector('#m-form'), saveBtn = m.querySelector('[data-save]');
        const roleSel = form.querySelector('#m-role'), classInput = form.querySelector('#m-className'), classLabel = form.querySelector('#m-classLabel');
        function syncRole() {
          const r = roleSel.value;
          if (r === 'student') { classLabel.textContent = 'Lớp *'; classInput.placeholder = 'VD: 12A1'; }
          else if (r === 'teacher') { classLabel.textContent = 'Bộ môn / lớp phụ trách'; classInput.placeholder = 'VD: Địa lý 12A1 – 12A3'; }
          else { classLabel.textContent = 'Bộ phận'; classInput.placeholder = 'VD: Phòng Đào tạo'; }
        }
        roleSel.addEventListener('change', syncRole); syncRole();
        m.querySelector('[data-cancel]').addEventListener('click', GeoApp.closeModal);
        async function save() {
          clearErr(form); const bad = makeBad(form);
          const name = valOf(form, 'name'), email = valOf(form, 'email').toLowerCase(), className = valOf(form, 'className');
          const role = isSelf ? existing.role : valOf(form, 'role');
          const status = isSelf ? existing.status : valOf(form, 'status');
          const password = isNew ? valOf(form, 'password') : '';
          if (name.length < 2) bad('name', 'Họ và tên cần ít nhất 2 ký tự.');
          if (!EMAIL_RE.test(email)) bad('email', 'Email không hợp lệ (ví dụ: ten@geoatlas.vn).');
          else if (state.users.some((x) => x.id !== (existing && existing.id) && (x.email || '').toLowerCase() === email)) bad('email', 'Email này đã được sử dụng bởi tài khoản khác.');
          if (!ROLE_LABEL[role]) bad('role', 'Hãy chọn vai trò cho tài khoản.');
          if (role === 'student' && !className) bad('className', 'Học sinh cần có tên lớp (ví dụ: 12A1).');
          if (!STATUS_LABEL[status]) bad('status', 'Hãy chọn trạng thái cho tài khoản.');
          if (isNew && password.length < 6) bad('password', 'Mật khẩu cần ít nhất 6 ký tự.');
          if (!isNew && existing.role === 'admin' && (role !== 'admin' || status !== 'active') && activeAdminsExcept(existing.id) === 0) {
            bad(role !== 'admin' ? 'role' : 'status', 'Đây là quản trị viên duy nhất đang hoạt động. Hãy tạo hoặc kích hoạt một quản trị viên khác trước.');
          }
          if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
          const color = (form.querySelector('input[name="u-color"]:checked') || { value: COLORS[0] }).value;
          busy(saveBtn, true, 'Đang lưu…');
          try {
            if (isNew) {
              const finalClass = className || (role === 'teacher' ? 'Giảng viên' : role === 'admin' ? 'Phòng Đào tạo' : '');
              const created = await GeoDB.create('users', { name, email, password, role, className: finalClass, status, color });
              await GeoDB.create('notifications', {
                userId: created.id, type: 'info', title: 'Tài khoản GeoAtlas đã được tạo',
                body: 'Xin chào ' + name + ', quản trị viên đã tạo tài khoản ' + ROLE_LABEL[role].toLowerCase() + ' cho bạn. Hãy đổi mật khẩu trong Hồ sơ cá nhân sau lần đăng nhập đầu tiên.',
                link: GeoApp.HOME_BY_ROLE[role] || 'index.html'
              });
              await GeoDB.log(user, 'Thêm tài khoản', name + ' · ' + email + ' (' + ROLE_LABEL[role] + ' · ' + STATUS_LABEL[status] + ')');
              GeoApp.toast('Đã thêm tài khoản', name + ' · ' + email + (status === 'pending' ? ' (đang chờ kích hoạt)' : ''), 'ok');
            } else {
              const updated = await GeoDB.update('users', existing.id, { name, email, role, className, status, color });
              await GeoDB.log(user, 'Cập nhật tài khoản', updated.name + ' · ' + updated.email + ' (' + ROLE_LABEL[role] + ' · ' + STATUS_LABEL[status] + ')');
              GeoApp.toast('Đã cập nhật tài khoản', updated.name + ' · ' + updated.email, 'ok');
            }
            GeoApp.closeModal();
            await load(); renderAll();
          } catch (err) { busy(saveBtn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
        }
        saveBtn.addEventListener('click', save);
        form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
      }
    });
  }

  /* --------------------------- HÀNH ĐỘNG --------------------------- */
  async function approveUser(u) {
    try {
      await GeoDB.update('users', u.id, { status: 'active' });
      await GeoDB.create('notifications', {
        userId: u.id, type: 'success', title: 'Tài khoản đã được duyệt',
        body: 'Chào ' + u.name + ', tài khoản ' + (ROLE_LABEL[u.role] || '').toLowerCase() + ' của bạn đã được quản trị viên duyệt. Bạn có thể đăng nhập để bắt đầu làm việc.',
        link: GeoApp.HOME_BY_ROLE[u.role] || 'index.html'
      });
      await GeoDB.log(user, 'Duyệt tài khoản', u.name + ' · ' + u.email + ' (' + (ROLE_LABEL[u.role] || u.role) + ')');
      GeoApp.toast('Đã duyệt tài khoản', u.name + ' có thể đăng nhập ngay bây giờ.', 'ok');
    } catch (err) { GeoApp.toast('Duyệt thất bại', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  async function toggleLock(u) {
    const locking = u.status !== 'locked';
    if (locking) {
      if (u.id === user.id) { GeoApp.toast('Không thể tự khóa', 'Bạn không thể khóa tài khoản đang đăng nhập của chính mình.', 'err'); return; }
      if (u.role === 'admin' && activeAdminsExcept(u.id) === 0) { GeoApp.toast('Không thể khóa', 'Đây là quản trị viên duy nhất đang hoạt động. Hệ thống cần ít nhất một quản trị viên.', 'err'); return; }
      const ok = await GeoApp.confirm({
        title: 'Khóa tài khoản?', danger: true, okText: 'Khóa tài khoản', cancelText: 'Hủy',
        html: 'Khóa tài khoản <b>' + esc(u.name) + '</b> (' + esc(u.email) + ')? Người dùng này sẽ không thể đăng nhập cho đến khi được mở khóa.'
      });
      if (!ok) return;
    }
    try {
      await GeoDB.update('users', u.id, { status: locking ? 'locked' : 'active' });
      if (!locking) {
        await GeoDB.create('notifications', {
          userId: u.id, type: 'success', title: 'Tài khoản đã được mở khóa',
          body: 'Chào ' + u.name + ', quản trị viên đã mở khóa tài khoản của bạn. Bạn có thể đăng nhập lại GeoAtlas ngay bây giờ.',
          link: 'login.html'
        });
      }
      await GeoDB.log(user, locking ? 'Khóa tài khoản' : 'Mở khóa tài khoản', u.name + ' · ' + u.email);
      GeoApp.toast(locking ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', u.name + ' · ' + u.email, 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  async function deleteUser(u) {
    if (u.id === user.id) { GeoApp.toast('Không thể tự xóa', 'Bạn không thể xóa tài khoản đang đăng nhập của chính mình.', 'err'); return; }
    if (u.role === 'admin' && activeAdminsExcept(u.id) === 0) { GeoApp.toast('Không thể xóa', 'Đây là quản trị viên duy nhất đang hoạt động. Hệ thống cần ít nhất một quản trị viên.', 'err'); return; }
    const [subs, results, progs, notes] = await Promise.all([
      GeoDB.list('submissions', (s) => s.userId === u.id), GeoDB.list('quizResults', (q) => q.userId === u.id),
      GeoDB.list('progress', (p) => p.userId === u.id), GeoDB.list('notifications', (n) => n.userId === u.id)
    ]);
    const extras = [];
    if (subs.length) extras.push(subs.length + ' bài nộp');
    if (results.length) extras.push(results.length + ' lượt làm quiz');
    if (progs.length) extras.push(progs.length + ' mục tiến độ');
    const ok = await GeoApp.confirm({
      title: 'Xóa tài khoản?', danger: true, okText: 'Xóa tài khoản', cancelText: 'Hủy',
      html: 'Xóa tài khoản <b>' + esc(u.name) + '</b> (' + esc(u.email) + ')' + (extras.length ? ' cùng ' + extras.join(', ') : '') + ' và toàn bộ thông báo của người dùng này? Hành động này không thể hoàn tác.'
    });
    if (!ok) return;
    try {
      await GeoDB.remove('users', u.id);
      await GeoDB.removeWhere('submissions', (s) => s.userId === u.id);
      await GeoDB.removeWhere('quizResults', (q) => q.userId === u.id);
      await GeoDB.removeWhere('progress', (p) => p.userId === u.id);
      await GeoDB.removeWhere('notifications', (n) => n.userId === u.id);
      await GeoDB.log(user, 'Xóa tài khoản', u.name + ' · ' + u.email + ' (' + (ROLE_LABEL[u.role] || u.role) + ')');
      GeoApp.toast('Đã xóa tài khoản', u.name + ' · ' + u.email, 'ok');
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    try {
      await load();
      const pTab = GeoApp.param('tab'), pRole = GeoApp.param('role'), pStatus = GeoApp.param('status');
      if (['all', 'student', 'teacher', 'admin', 'pending', 'locked', 'trail'].includes(pTab)) state.tab = pTab;
      if (['student', 'teacher', 'admin'].includes(pRole)) { state.role = pRole; $('um-role').value = pRole; }
      if (['active', 'pending', 'locked'].includes(pStatus)) { state.status = pStatus; $('um-status').value = pStatus; }
      renderAll();

      $('um-tabs').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-tab]'); if (!b) return;
        state.tab = b.dataset.tab; state.role = 'all'; state.status = 'all';
        $('um-role').value = 'all'; $('um-status').value = 'all';
        renderTabs(); renderTable(); renderTrail();
      });
      $('um-search').addEventListener('input', (e) => { state.q = e.target.value; renderTable(); });
      $('um-role').addEventListener('change', (e) => { state.role = e.target.value; renderTable(); });
      $('um-status').addEventListener('change', (e) => { state.status = e.target.value; renderTable(); });
      $('um-add').addEventListener('click', () => openUserModal(null));
      $('tr-search').addEventListener('input', (e) => { state.tq = e.target.value; renderTrailTable(); });
      $('tr-event').addEventListener('change', (e) => { state.tevent = e.target.value; renderTrailTable(); });
      $('tr-flag').addEventListener('change', (e) => { state.tflag = e.target.value; renderTrailTable(); });
      $('tr-review-all').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const pend = pendingTrail();
        if (!pend.length) { GeoApp.toast('Không có gì để đánh dấu', 'Hiện không còn lưu vết đăng nhập lạ nào chờ kiểm tra.', 'info'); return; }
        const ok = await GeoApp.confirm({
          title: 'Đánh dấu đã xem tất cả?', okText: 'Đã xem ' + pend.length + ' lưu vết', cancelText: 'Hủy',
          html: 'Xác nhận bạn đã xem <b>' + pend.length + '</b> lần đăng nhập lạ còn lại. Lịch sử lưu vết vẫn được giữ nguyên, chỉ bỏ cảnh báo “cần xem”.'
        });
        if (!ok) return;
        btn.disabled = true;
        await markReviewed(pend.map((t) => t.id), 'Toàn bộ lưu vết chờ xem');
        btn.disabled = false;
      });
      $('tr-table').addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-review]'); if (!btn || btn.disabled) return;
        btn.disabled = true;
        await markReviewed([btn.dataset.review], 'Một lần đăng nhập');
      });
      $('tr-summary').addEventListener('click', async (e) => {
        const rev = e.target.closest('button[data-review-user]');
        if (rev) {
          const id = rev.dataset.reviewUser;
          rev.disabled = true;
          await markReviewed(pendingTrail().filter((t) => t.userId === id).map((t) => t.id), 'Lưu vết của ' + ((state.users.find((u) => u.id === id) || {}).name || id));
          return;
        }
        const open = e.target.closest('button[data-open-user]');
        if (open) {
          const card = open.closest('[data-acc]'); const id = card.dataset.acc;
          const acct = state.users.find((u) => u.id === id) || {};
          const key = acct.email || card.querySelector('b').textContent;
          state.tq = key; state.tflag = 'all'; state.tevent = 'all';
          $('tr-search').value = key; $('tr-flag').value = 'all'; $('tr-event').value = 'all';
          renderTrailTable();
          $('tr-table').scrollIntoView({ behavior: 'smooth', block: 'center' });
          GeoApp.toast('Đang lọc lưu vết', 'Chỉ hiện các hoạt động của ' + key + '.', 'info');
          return;
        }
        const lock = e.target.closest('button[data-lock-user]');
        if (lock) { lock.disabled = true; await toggleLock(state.users.find((u) => u.id === lock.dataset.lockUser)); }
      });
      $('um-table').addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-act]'); if (!btn || btn.disabled) return;
        const tr = btn.closest('tr[data-id]'); if (!tr) return;
        const u = state.users.find((x) => x.id === tr.dataset.id); if (!u) return;
        const act = btn.dataset.act;
        if (act === 'edit') openUserModal(u);
        else if (act === 'approve') { btn.disabled = true; await approveUser(u); }
        else if (act === 'lock' || act === 'unlock') await toggleLock(u);
        else if (act === 'del') await deleteUser(u);
      });

      const pending = state.users.filter((u) => u.status === 'pending').length;
      const strange = pendingTrail().length;
      setTimeout(() => {
        if (strange) GeoApp.Buddy.say('Này bạn, có ' + strange + ' lần đăng nhập từ thiết bị lạ đang chờ kiểm tra. Mở tab “Lưu vết tài khoản” để xem nhé!');
        else if (pending) GeoApp.Buddy.say('Có ' + pending + ' tài khoản đang chờ duyệt. Bấm “Duyệt” để kích hoạt ngay cho họ nhé!');
        else GeoApp.Buddy.say('Có ' + state.users.length + ' tài khoản trong hệ thống. Bạn có thể thêm tài khoản mới hoặc khóa tài khoản vi phạm.');
      }, 900);
    } catch (err) {
      $('um-table').innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được danh sách tài khoản</b><p>' + esc(err && err.message ? err.message : 'Vui lòng thử lại sau.') + '</p></div>';
    }
  });
})();

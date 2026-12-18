/* Trang profile.html – Hồ sơ cá nhân */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const COLORS = ['#e9c77a', '#d9735a', '#2ECC71', '#00B4D8', '#A66CFF', '#FF9F1C', '#FF6B6B', '#1E6BFF', '#F4A259', '#E63946'];

  let user = null;

  function clearErr(form) {
    form.querySelectorAll('.field.invalid').forEach((f) => { f.classList.remove('invalid'); const m = f.querySelector('.err-msg'); if (m) m.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  }
  function makeBad(form) {
    let first = null;
    const bad = (id, msg) => {
      const el = $(id); if (!el) return;
      const box = el.closest('.field'); if (!box) return;
      box.classList.add('invalid');
      const em = box.querySelector('.err-msg'); if (em) em.textContent = msg;
      el.setAttribute('aria-invalid', 'true');
      if (!first) first = el;
    };
    bad.first = () => first;
    return bad;
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>' + label; }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }
  function pwScore(v) {
    let s = 0;
    if (v.length >= 6) s++;
    if (v.length >= 10) s++;
    if (/[A-Za-z]/.test(v) && /\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return Math.min(s, 4);
  }

  function rolePill(role) {
    const cls = role === 'admin' ? 'purple' : role === 'teacher' ? 'sand' : 'info';
    return '<span class="pill ' + cls + '">' + esc(GeoApp.ROLE_NAME[role] || role) + '</span>';
  }

  /* --------------------------- HIỂN THỊ --------------------------- */
  function renderIdentity() {
    const av = $('pf-avatar'), color = user.color || '#e9c77a';
    av.style.background = color;
    av.textContent = GeoApp.initials(user.name);
    $('pf-show-role').innerHTML = rolePill(user.role);
    $('pf-show-email').textContent = user.email;
    const home = GeoApp.HOME_BY_ROLE[user.role] || 'index.html';
    $('pf-home').setAttribute('href', home);
  }

  function renderColors() {
    const cur = user.color || COLORS[0];
    const has = COLORS.indexOf(cur) >= 0;
    const list = has ? COLORS : [cur].concat(COLORS);
    $('pf-colors').innerHTML = list.map((c) => '<label title="' + esc(c) + '"><input type="radio" name="p-color" value="' + esc(c) + '"' + (c === cur ? ' checked' : '') + '><span class="dotp" style="background:' + esc(c) + '"></span>' + esc(c) + '</label>').join('');
  }

  function fillForm() {
    const form = $('pf-form');
    $('m-name').value = user.name || '';
    $('m-email').value = user.email || '';
    const isStudent = user.role === 'student';
    const lbl = $('pf-classLabel'), inp = $('m-className');
    if (isStudent) { lbl.textContent = 'Lớp *'; inp.placeholder = 'VD: 12A1'; }
    else if (user.role === 'teacher') { lbl.textContent = 'Bộ môn / lớp phụ trách'; inp.placeholder = 'VD: Địa lý 12A1 – 12A3'; }
    else { lbl.textContent = 'Bộ phận'; inp.placeholder = 'VD: Phòng Đào tạo'; }
    inp.value = user.className || '';
    renderColors();
    clearErr(form);
    renderIdentity();
  }

  function roleDesc(role) {
    if (role === 'admin') return 'Quản trị tài khoản và cấu hình toàn hệ thống.';
    if (role === 'teacher') return 'Quản lý vùng đất, bài học và giao – chấm bài tập.';
    return 'Khám phá bản đồ, học bài, luyện quiz và nộp bài tập.';
  }

  function renderMeta() {
    const rows = [];
    rows.push('<div class="set-row"><div><b>Vai trò</b><span>' + esc(roleDesc(user.role)) + '</span></div>' + rolePill(user.role) + '</div>');
    rows.push('<div class="set-row"><div><b>Trạng thái tài khoản</b><span>' + (user.status === 'active' ? 'Đang hoạt động bình thường' : user.status === 'pending' ? 'Đang chờ quản trị viên duyệt' : 'Tài khoản đang bị khóa') + '</span></div>' + GeoApp.statusPill(user.status) + '</div>');
    rows.push('<div class="set-row"><div><b>' + (user.role === 'student' ? 'Lớp' : 'Bộ môn / bộ phận') + '</b><span>' + esc(user.className || 'Chưa cập nhật') + '</span></div></div>');
    rows.push('<div class="set-row"><div><b>Email đăng nhập</b><span>' + esc(user.email) + '</span></div></div>');
    rows.push('<div class="set-row"><div><b>Ngày tạo tài khoản</b><span>' + esc(user.createdAt ? GeoApp.fmtDate(user.createdAt) : '—') + '</span></div></div>');
    rows.push('<div class="set-row"><div><b>Cập nhật hồ sơ gần nhất</b><span>' + esc(user.updatedAt ? GeoApp.fmtDateTime(user.updatedAt) : '—') + '</span></div></div>');
    $('pf-meta').innerHTML = rows.join('');
  }

  function syncHeader() {
    const q = (s) => document.querySelector(s);
    const av = q('.acct-menu summary .avatar');
    if (av) { av.style.background = user.color || '#e9c77a'; av.textContent = GeoApp.initials(user.name); }
    const whoB = q('.acct-menu .who b'), whoS = q('.acct-menu .who span'), who2B = q('.acct-menu .who2 b');
    if (whoB) whoB.textContent = user.name;
    if (who2B) who2B.textContent = user.name;
    if (whoS) whoS.textContent = GeoApp.ROLE_NAME[user.role] + (user.className ? ' · ' + user.className : '');
  }

  function renderStats(data) {
    const host = $('pf-stats');
    if (user.role === 'student') {
      const { regions, places, quizResults, submissions, progress } = data;
      const visible = regions.filter((r) => r.visible !== false && !r.archived);
      const inRegion = {}; visible.forEach((r) => { inRegion[r.id] = r; });
      const myP = progress.filter((p) => p.userId === user.id);
      const doneRegions = new Set(myP.filter((p) => p.type === 'region').map((p) => p.targetId));
      const donePlaces = new Set(myP.filter((p) => p.type === 'place').map((p) => p.targetId));
      const pubPlaces = places.filter((p) => p.status === 'published' && inRegion[p.regionId]);
      const foundCount = pubPlaces.filter((p) => donePlaces.has(p.id)).length;
      const unlocked = visible.filter((r) => doneRegions.has(r.id)).length;
      const myQuiz = quizResults.filter((q) => q.userId === user.id);
      const avg = myQuiz.length ? Math.round(myQuiz.reduce((s, q) => s + (q.percent || 0), 0) / myQuiz.length) : null;
      const mySubs = submissions.filter((s) => s.userId === user.id);
      const graded = mySubs.filter((s) => s.status === 'graded');
      host.innerHTML =
        '<div class="ok"><span class="ic">' + IC('compass') + '</span><b>' + unlocked + '/' + visible.length + '</b><span>Vùng đất đã mở khóa</span></div>' +
        '<div class="info"><span class="ic">' + IC('pin') + '</span><b>' + foundCount + '/' + pubPlaces.length + '</b><span>Địa danh đã khám phá</span></div>' +
        '<div class="purple"><span class="ic">' + IC('quiz') + '</span><b>' + (avg === null ? '—' : avg + '%') + '</b><span>Điểm quiz trung bình · ' + myQuiz.length + ' bài</span></div>' +
        '<div class="' + (mySubs.length ? 'warn' : 'ok') + '"><span class="ic">' + IC('send') + '</span><b>' + mySubs.length + '</b><span>Bài tập đã nộp · ' + graded.length + ' bài đã chấm</span></div>';
    } else {
      const { regions, places, users } = data;
      const activeRegions = regions.filter((r) => !r.archived);
      const shown = activeRegions.filter((r) => r.visible !== false).length;
      const pubPlaces = places.filter((p) => p.status === 'published');
      const students = users.filter((u) => u.role === 'student');
      const activeSt = students.filter((u) => u.status === 'active').length;
      host.innerHTML =
        '<div class="ok"><span class="ic">' + IC('map') + '</span><b>' + shown + '/' + activeRegions.length + '</b><span>Vùng đất đang hiển thị</span></div>' +
        '<div class="info"><span class="ic">' + IC('pin') + '</span><b>' + pubPlaces.length + '/' + places.length + '</b><span>Địa danh đã xuất bản</span></div>' +
        '<div class="purple"><span class="ic">' + IC('users') + '</span><b>' + activeSt + '/' + students.length + '</b><span>Học sinh đang hoạt động</span></div>' +
        '<div class="warn"><span class="ic">' + IC('clock') + '</span><b>' + esc(user.createdAt ? GeoApp.fmtDate(user.createdAt) : '—') + '</b><span>Ngày tham gia GeoAtlas</span></div>';
    }
  }

  /* --------------------------- LƯU HỒ SƠ --------------------------- */
  async function saveProfile() {
    const form = $('pf-form'), btn = $('pf-save');
    clearErr(form); const bad = makeBad(form);
    const name = $('m-name').value.trim(), className = $('m-className').value.trim();
    const color = (form.querySelector('input[name="p-color"]:checked') || { value: COLORS[0] }).value;
    const isStudent = user.role === 'student';
    if (name.length < 2) bad('m-name', 'Họ và tên cần ít nhất 2 ký tự.');
    if (name.length > 60) bad('m-name', 'Họ và tên tối đa 60 ký tự.');
    if (isStudent && className.length < 1) bad('m-className', 'Học sinh cần có tên lớp (ví dụ: 12A1).');
    if (className.length > 60) bad('m-className', 'Tên lớp / bộ môn tối đa 60 ký tự.');
    if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các ô được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    busy(btn, true, 'Đang lưu…');
    try {
      const updated = await GeoDB.update('users', user.id, { name, className, color });
      user = updated;
      await GeoDB.log(user, 'Cập nhật hồ sơ', name + ' · ' + (GeoApp.ROLE_NAME[user.role] || user.role) + (className ? ' · ' + className : ''));
      syncHeader(); renderIdentity(); renderMeta(); fillForm();
      GeoApp.toast('Đã lưu hồ sơ', 'Thông tin cá nhân và màu đại diện đã được cập nhật.', 'ok');
      GeoApp.Buddy.say('Hồ sơ đã cập nhật, ' + (name.split(/\s+/).slice(-1)[0] || name) + '! Tên và màu đại diện mới của em đã hiển thị trên thanh điều hướng.');
    } catch (err) {
      GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra, em thử lại nhé.', 'err');
    } finally { busy(btn, false); }
  }

  /* --------------------------- ĐỔI MẬT KHẨU --------------------------- */
  function updatePwMeter() {
    const v = $('pw-new').value, s = pwScore(v);
    $('pw-meter').className = 'pw-meter' + (v ? ' s' + s : '');
    $('pw-hint').textContent = !v ? 'Tối thiểu 6 ký tự.' : s <= 1 ? 'Mật khẩu yếu — hãy dài hơn 6 ký tự.' : s === 2 ? 'Mật khẩu trung bình — thêm số hoặc ký tự đặc biệt.' : s === 3 ? 'Mật khẩu khá tốt.' : 'Mật khẩu mạnh!';
    if (v.length >= 6) { const box = $('pw-new').closest('.field'); if (box.classList.contains('invalid')) { box.classList.remove('invalid'); $('pw-new').removeAttribute('aria-invalid'); } }
  }
  function resetPwForm() {
    const form = $('pw-form');
    $('pw-cur').value = ''; $('pw-new').value = ''; $('pw-confirm').value = '';
    clearErr(form); updatePwMeter();
  }

  async function changePassword() {
    const form = $('pw-form'), btn = $('pw-save');
    clearErr(form); const bad = makeBad(form);
    const cur = $('pw-cur').value, pw = $('pw-new').value, confirm = $('pw-confirm').value;
    if (!cur) bad('pw-cur', 'Em hãy nhập mật khẩu hiện tại.');
    if (pw.length < 6) bad('pw-new', 'Mật khẩu mới cần tối thiểu 6 ký tự.');
    if (confirm !== pw || !confirm) bad('pw-confirm', 'Mật khẩu nhập lại chưa khớp.');
    if (bad.first()) { GeoApp.toast('Chưa đổi được mật khẩu', 'Vui lòng kiểm tra các ô được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    if (cur !== user.password) { bad('pw-cur', 'Mật khẩu hiện tại chưa đúng.'); GeoApp.toast('Mật khẩu hiện tại chưa đúng', 'Em kiểm tra lại hoặc dùng chức năng Quên mật khẩu khi đăng xuất.', 'err'); $('pw-cur').focus(); return; }
    if (pw === cur) { bad('pw-new', 'Mật khẩu mới cần khác mật khẩu hiện tại.'); GeoApp.toast('Mật khẩu chưa được đổi', 'Mật khẩu mới đang trùng mật khẩu hiện tại.', 'err'); $('pw-new').focus(); return; }
    busy(btn, true, 'Đang cập nhật…');
    try {
      const updated = await GeoDB.update('users', user.id, { password: pw });
      user = updated;
      await GeoDB.log(user, 'Đổi mật khẩu', 'Tự đổi từ trang Hồ sơ cá nhân');
      resetPwForm();
      GeoApp.toast('Đã đổi mật khẩu', 'Lần đăng nhập sau, em dùng mật khẩu mới nhé.', 'ok');
      renderMeta();
      GeoApp.Buddy.say('Mật khẩu đã được đổi thành công. Em ghi nhớ mật khẩu mới để đăng nhập lần sau nhé!');
    } catch (err) {
      GeoApp.toast('Đổi mật khẩu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra, em thử lại nhé.', 'err');
    } finally { busy(btn, false); }
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    $('pw-note').innerHTML = IC('info') + '<div><b>Ghi chú bản demo:</b> mật khẩu được lưu trong cơ sở dữ liệu mô phỏng (localStorage) để phục vụ học tập, không dùng cho hệ thống thật. Mật khẩu mặc định của các tài khoản mẫu là <b>123456</b>.</div>';
    renderMeta(); fillForm(); updatePwMeter();

    // Thống kê hoạt động
    try {
      let data;
      if (user.role === 'student') {
        const res = await Promise.all([GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('quizResults'), GeoDB.list('submissions'), GeoDB.list('progress')]);
        data = { regions: res[0], places: res[1], quizResults: res[2], submissions: res[3], progress: res[4] };
      } else {
        const res = await Promise.all([GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('users')]);
        data = { regions: res[0], places: res[1], users: res[2] };
      }
      renderStats(data);
    } catch (err) {
      $('pf-stats').innerHTML = '<div class="err"><span class="ic">' + IC('alertTriangle') + '</span><b>—</b><span>Không tải được thống kê hoạt động</span></div>';
    }

    $('pf-form').addEventListener('submit', (e) => { e.preventDefault(); saveProfile(); });
    $('pf-reset').addEventListener('click', () => { fillForm(); GeoApp.toast('Đã hoàn tác', 'Biểu mẫu trở về thông tin đang lưu.', 'info'); });
    $('m-name').addEventListener('input', () => {
      const v = $('m-name').value.trim();
      $('pf-avatar').textContent = GeoApp.initials(v || user.name);
      const box = $('m-name').closest('.field'); if (box.classList.contains('invalid') && v.length >= 2) { box.classList.remove('invalid'); $('m-name').removeAttribute('aria-invalid'); }
    });
    $('m-className').addEventListener('input', () => { const v = $('m-className').value.trim(); const box = $('m-className').closest('.field'); if (box.classList.contains('invalid') && v.length >= 1) { box.classList.remove('invalid'); $('m-className').removeAttribute('aria-invalid'); } });
    $('pf-colors').addEventListener('change', (e) => { if (e.target && e.target.name === 'p-color') $('pf-avatar').style.background = e.target.value; });

    $('pw-form').addEventListener('submit', (e) => { e.preventDefault(); changePassword(); });
    $('pw-reset').addEventListener('click', resetPwForm);
    $('pw-new').addEventListener('input', updatePwMeter);
    ['pw-cur', 'pw-new', 'pw-confirm'].forEach((id) => $(id).addEventListener('input', () => { const box = $(id).closest('.field'); if (box.classList.contains('invalid')) { box.classList.remove('invalid'); $(id).removeAttribute('aria-invalid'); } }));

    setTimeout(() => {
      if (user.role === 'student') GeoApp.Buddy.say('Đây là hồ sơ của em. Em có thể đổi màu đại diện để nổi bật hơn trong lớp và đổi mật khẩu khi cần nhé!');
      else GeoApp.Buddy.say('Hồ sơ cá nhân giúp em cập nhật tên hiển thị, màu đại diện và mật khẩu đăng nhập.');
    }, 900);
  });
})();

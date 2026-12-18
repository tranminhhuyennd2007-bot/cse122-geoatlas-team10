/* Trang settings.html – Cài đặt người dùng */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const PREFS_KEY = 'geoatlas_prefs';
  const DEFAULT_PREFS = { assignments: true, grading: true, quiz: false, system: true };
  const PREF_IDS = { assignments: 'pref-assignments', grading: 'pref-grading', quiz: 'pref-quiz', system: 'pref-system' };

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
      return Object.assign({}, DEFAULT_PREFS, raw && typeof raw === 'object' ? raw : {});
    } catch (e) { return Object.assign({}, DEFAULT_PREFS); }
  }
  function savePrefs(p) { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* bỏ qua */ } }

  function rolePill(role) {
    const cls = role === 'admin' ? 'purple' : role === 'teacher' ? 'sand' : 'info';
    return '<span class="pill ' + cls + '">' + esc(GeoApp.ROLE_NAME[role] || role) + '</span>';
  }

  function renderAccount(user) {
    $('st-account').innerHTML =
      '<div class="flex gap-sm mb12" style="gap:12px;align-items:center">' +
        '<span class="avatar lg" style="background:' + esc(user.color || '#e9c77a') + '" aria-hidden="true">' + esc(GeoApp.initials(user.name)) + '</span>' +
        '<div class="grow"><b style="display:block;font-size:16px">' + esc(user.name) + '</b><span class="small muted">' + esc(user.email) + '</span></div>' +
      '</div>' +
      '<div class="set-row"><div><b>Vai trò</b><span>' + (user.role === 'student' ? 'Học sinh' : user.role === 'teacher' ? 'Giáo viên' : 'Quản trị viên') + (user.className ? ' · ' + esc(user.className) : '') + '</span></div>' + rolePill(user.role) + '</div>' +
      '<div class="set-row"><div><b>Trạng thái</b><span>' + (user.status === 'active' ? 'Đang hoạt động bình thường' : user.status === 'pending' ? 'Đang chờ duyệt' : 'Đang bị khóa') + '</span></div>' + GeoApp.statusPill(user.status) + '</div>';
  }

  function syncThemeUI(theme) {
    const cur = theme === 'light' ? 'light' : 'dark';
    document.querySelectorAll('#st-theme .theme-opt').forEach((b) => {
      const on = b.dataset.theme === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('st-theme-dark-label').textContent = cur === 'dark' ? 'Nền tối · Đang dùng' : 'Nền tối';
    $('st-theme-light-label').textContent = cur === 'light' ? 'Nền sáng · Đang dùng' : 'Nền sáng';
  }

  function syncSoundUI() {
    const on = !!GeoApp.Sound.on;
    $('st-sound').checked = on;
    $('st-sound-state').textContent = on ? 'Đang bật — tiếng suối, gió rừng và chim hót đồng hành cùng em.' : 'Đang tắt';
  }

  function syncPrefsUI(p) {
    Object.keys(PREF_IDS).forEach((k) => { $(PREF_IDS[k]).checked = !!p[k]; });
  }

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    renderAccount(user);

    // Giao diện
    const curTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    syncThemeUI(curTheme);
    document.querySelectorAll('#st-theme .theme-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.theme === 'light' ? 'light' : 'dark';
        GeoApp.setTheme(t);
        syncThemeUI(t);
        GeoApp.toast(t === 'light' ? 'Đã chuyển sang giao diện nền sáng' : 'Đã chuyển sang giao diện nền tối', 'Lựa chọn được ghi nhớ trên trình duyệt này.', 'ok');
      });
    });

    // Âm thanh núi rừng
    syncSoundUI();
    $('st-sound').addEventListener('change', () => {
      const on = $('st-sound').checked;
      GeoApp.Sound.set(on);
      syncSoundUI();
      GeoApp.toast(on ? 'Đã bật âm thanh núi rừng' : 'Đã tắt âm thanh núi rừng', on ? 'Tiếng suối, gió rừng và chim hót đồng hành cùng em.' : '', 'info');
    });
    document.querySelectorAll('[data-sound-toggle]').forEach((b) => b.addEventListener('click', () => setTimeout(syncSoundUI, 60)));

    // Nhắc nhở trong ứng dụng
    const prefs = loadPrefs();
    syncPrefsUI(prefs);
    Object.keys(PREF_IDS).forEach((k) => {
      $(PREF_IDS[k]).addEventListener('change', () => {
        prefs[k] = $(PREF_IDS[k]).checked;
        savePrefs(prefs);
        GeoApp.toast('Đã lưu tùy chọn nhắc nhở', 'Thiết lập được ghi nhớ trên trình duyệt này.', 'ok');
      });
    });

    // Đặt lại dữ liệu demo
    $('st-reset').addEventListener('click', async () => {
      const yes = await GeoApp.confirm({
        title: 'Đặt lại toàn bộ dữ liệu demo?',
        html: 'Toàn bộ <b>tài khoản, vùng đất, địa danh, bài học, bài tập, quiz và nhật ký</b> sẽ trở về dữ liệu mẫu ban đầu. Mọi thay đổi đã tạo sẽ bị xóa và <b>không thể hoàn tác</b>.<br><br>Giao diện, âm thanh và tùy chọn nhắc nhở trên trình duyệt này vẫn được giữ nguyên.',
        okText: 'Xóa & đặt lại',
        cancelText: 'Hủy',
        danger: true
      });
      if (!yes) return;
      const btn = $('st-reset');
      btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>Đang đặt lại…';
      try {
        await GeoDB.reset();
        GeoApp.toast('Đã đặt lại dữ liệu demo', 'Toàn bộ dữ liệu mẫu đã được khôi phục. Đang tải lại trang…', 'ok');
        GeoApp.Buddy.say('Dữ liệu demo đã về trạng thái ban đầu. Hành trình khám phá lại bắt đầu từ đầu nhé!');
        setTimeout(() => location.reload(), 900);
      } catch (err) {
        btn.disabled = false; btn.innerHTML = 'Đặt lại dữ liệu demo…';
        GeoApp.toast('Đặt lại thất bại', err && err.message ? err.message : 'Có lỗi xảy ra, em thử lại nhé.', 'err');
      }
    });

    setTimeout(() => {
      GeoApp.Buddy.say('Em có thể đổi nền tối/sáng, bật âm thanh núi rừng và chọn loại nhắc nhở muốn theo dõi. Mọi thay đổi được lưu ngay khi em chọn.');
    }, 900);
  });
})();

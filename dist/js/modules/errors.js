/* Trang 403.html và 404.html – hiển thị theo vai trò người dùng */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const PAGE_RE = /^[a-z0-9\-]+\.html(\?.*)?$/i;
  const HOME_LABEL = { admin: 'Dashboard quản trị', teacher: 'Dashboard giáo viên', student: 'Dashboard học sinh' };

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const page = ctx.page;

    if (page === '403') {
      const from = GeoApp.param('from') || '';
      const note = $('e-note');
      const bits = [];
      if (from && PAGE_RE.test(from)) {
        bits.push('<b>Trang bị chặn:</b> <code>' + esc(from) + '</code> — đường dẫn này không thuộc quyền truy cập của vai trò hiện tại.');
      }
      if (user) {
        const home = GeoApp.HOME_BY_ROLE[user.role] || 'index.html';
        $('e-home').setAttribute('href', home);
        $('e-home').textContent = '← ' + (HOME_LABEL[user.role] || 'Về trang của em');
        $('e-desc').textContent = 'Trang em vừa mở được thiết kế cho một vai trò khác trong GeoAtlas. Em đang đăng nhập với vai trò ' + (GeoApp.ROLE_NAME[user.role] || user.role).toLowerCase() + ', hãy quay về không gian làm việc của mình hoặc đổi tài khoản nếu cần.';
        const login = $('e-login');
        login.setAttribute('href', '#');
        login.textContent = 'Đăng xuất & đổi tài khoản';
        login.addEventListener('click', (e) => { e.preventDefault(); GeoApp.logout(); });
        bits.push('<b>Em đang đăng nhập:</b> ' + esc(user.name) + ' (' + esc(user.email) + ') — vai trò <b>' + esc(GeoApp.ROLE_NAME[user.role] || user.role) + '</b>' + (user.className ? ' · ' + esc(user.className) : '') + '.');
      } else {
        $('e-home').setAttribute('href', 'index.html');
        $('e-home').textContent = 'Về trang chủ';
        $('e-login').setAttribute('href', 'login.html');
        $('e-login').textContent = 'Đăng nhập';
        bits.push('<b>Em chưa đăng nhập.</b> Hãy đăng nhập bằng tài khoản đúng vai trò (học sinh, giáo viên hoặc quản trị viên) để mở trang này.');
      }
      note.hidden = false;
      note.innerHTML = IC('lock') + '<div>' + bits.join('<br>') + '</div>';
    }

    if (page === '404') {
      if (user) {
        const home = GeoApp.HOME_BY_ROLE[user.role] || 'index.html';
        const b = $('e-home');
        b.setAttribute('href', home);
        b.textContent = '← ' + (HOME_LABEL[user.role] || 'Về trang của em');
        const login = $('e-login');
        login.textContent = 'Trang chủ GeoAtlas';
        login.setAttribute('href', 'index.html');
      }
    }
  });
})();

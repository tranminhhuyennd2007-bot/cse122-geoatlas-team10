/* Màn hình bắt đầu + trang hành trình: nhạc nền, CTA theo phiên và danh sách 9 vùng đất */
(function () {
  document.querySelectorAll('[data-ic]').forEach(function (el) { el.innerHTML = GeoApp.icon(el.dataset.ic); });

  const musicButton = document.getElementById('lh-music-toggle');
  GeoApp.Sound.refresh();
  if (musicButton) musicButton.addEventListener('click', () => GeoApp.Sound.toggle());

  /* Nền hero chiếu video loop; ảnh tĩnh + Ken Burns vẫn là dự phòng khi video không tải được */
  const heroVideo = document.querySelector('.lh-scene .lh-video');
  if (heroVideo) {
    const scene = heroVideo.closest('.lh-scene');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveal = () => { if (!reduce) scene.classList.add('has-video'); };
    if (heroVideo.readyState >= 2) reveal();
    else heroVideo.addEventListener('loadeddata', reveal, { once: true });
    heroVideo.addEventListener('error', () => scene.classList.remove('has-video'));
    if (!reduce) heroVideo.play().catch(() => { /* trình duyệt chặn tự phát */ });
    document.addEventListener('visibilitychange', () => {
      if (reduce || !scene.classList.contains('has-video')) return;
      if (document.hidden) heroVideo.pause(); else heroVideo.play().catch(() => { /* bỏ qua */ });
    });
  }

  function fmtTemp(t) { return String(t).replace('.', ',') + '°C'; }

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const reg = document.getElementById('cta-register');
    if (user && reg) {
      const login = document.getElementById('lh-login');
      const reg2 = document.getElementById('cta-register-2');
      const roleHome = GeoApp.HOME_BY_ROLE[user.role];
      reg.firstElementChild.textContent = 'Vào không gian của em';
      reg.href = roleHome;
      if (login) {
        login.textContent = 'Không gian của em';
        login.href = roleHome;
      }
      if (reg2) reg2.hidden = true;
    }

    const grid = document.getElementById('zone-grid');
    if (!grid) return;
    try {
      const [regions, places] = await Promise.all([GeoDB.list('regions'), GeoDB.list('places')]);
      const visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (!visible.length) {
        grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="eic">' + GeoApp.icon('map') + '</div><b>Chưa có vùng đất nào được hiển thị</b><p>Quản trị viên chưa bật hiển thị vùng nào. Em quay lại sau nhé.</p></div>';
        return;
      }
      grid.innerHTML = visible.map(function (r, i) {
        const nPlaces = places.filter((p) => p.regionId === r.id && p.status === 'published').length;
        const pills = [];
        if (r.sea) pills.push('<span class="pill">Biển đảo</span>');
        else pills.push('<span class="pill">' + GeoApp.icon('mountain') + '≈ ' + r.elev + ' m</span>');
        pills.push('<span class="pill">' + GeoApp.icon('thermometer') + fmtTemp(r.temp) + '</span>');
        if (nPlaces) pills.push('<span class="pill">' + GeoApp.icon('pin') + nPlaces + ' địa danh</span>');
        return '<a class="zone-card" href="visitor-preview.html?region=' + encodeURIComponent(r.id) + '">' +
          '<div class="thumb"><span class="num">' + String(i + 1).padStart(2, '0') + '</span><img src="' + GeoApp.esc(r.image) + '" alt="' + GeoApp.esc(r.imageCaption || r.name) + '" loading="lazy"></div>' +
          '<div class="zbody"><h3><span class="dotp" style="background:' + GeoApp.esc(r.color) + '"></span>' + GeoApp.esc(r.short || r.name) + '</h3>' +
          '<p>' + GeoApp.esc(r.geo) + '</p><div class="zmeta">' + pills.join('') + '</div></div></a>';
      }).join('');
    } catch (e) {
      grid.innerHTML = '<div class="error-state" style="grid-column:1/-1"><div class="eic">' + GeoApp.icon('alertTriangle') + '</div><b>Không tải được danh sách vùng đất</b><p>' + GeoApp.esc(e.message || 'Đã có lỗi xảy ra.') + '</p><button class="btn sm" id="zone-retry">Thử lại</button></div>';
      const btn = document.getElementById('zone-retry');
      if (btn) btn.addEventListener('click', () => location.reload());
    }

  });
})();

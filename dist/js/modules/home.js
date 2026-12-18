/* Trang chủ khách – hiển thị 9 vùng đất từ dữ liệu và điều chỉnh CTA theo phiên đăng nhập */
(function () {
  document.querySelectorAll('[data-ic]').forEach(function (el) { el.innerHTML = GeoApp.icon(el.dataset.ic); });

  function fmtTemp(t) { return String(t).replace('.', ',') + '°C'; }

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    if (user) {
      const reg = document.getElementById('cta-register');
      if (reg) { reg.textContent = 'Vào không gian của em'; reg.href = GeoApp.HOME_BY_ROLE[user.role]; }
    }

    const grid = document.getElementById('zone-grid');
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

    if (!user) setTimeout(function () { GeoApp.Buddy.say('Chào em! Anh là Robinson. Em có thể bật âm thanh núi rừng ở khung cảnh bên cạnh để nghe tiếng suối và chim hót, rồi chọn một vùng đất để bắt đầu hành trình nhé.'); }, 1200);
  });
})();

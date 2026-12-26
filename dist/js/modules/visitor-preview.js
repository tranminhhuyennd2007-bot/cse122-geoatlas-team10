/* Bản đồ mẫu cho khách – xem vùng, địa hình, khí hậu (không cần đăng nhập) */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc;
  const fmtTemp = (t) => String(t).replace('.', ',') + '°C';

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    if (user) { const cta = $('preview-cta'); cta.textContent = 'Vào không gian của em'; cta.href = GeoApp.HOME_BY_ROLE[user.role]; }

    const mapEl = $('map'), zlist = $('zlist'), detail = $('region-detail');
    let visible = [], map = null, mode = 'region', selectedId = null, counts = {};

    function showTileNote() {
      const n = $('tile-note');
      n.hidden = false;
      n.innerHTML = GeoApp.icon('cloud') + '<div><b>Không tải được ảnh nền bản đồ (có thể do ngoại tuyến).</b><br>Em vẫn có thể chạm vào các vùng để xem thông tin bình thường.</div>';
      $('map-status').textContent = 'Nền bản đồ ngoại tuyến · Lớp vùng vẫn hoạt động';
    }

    function renderLegend() {
      const el = $('map-legend');
      if (!map) { el.innerHTML = ''; return; }
      if (mode === 'region') {
        el.innerHTML = visible.map((r) => '<span><i class="round" style="background:' + esc(r.color) + '"></i>' + esc(r.short || r.name) + '</span>').join('');
      } else {
        const p = map.paletteOf(mode);
        el.innerHTML = p.labels.map((l, i) => '<span><i style="background:' + esc(p.palette[i] || '#888') + '"></i>' + esc(l) + '</span>').join('');
      }
    }

    function renderList() {
      if (!visible.length) { zlist.innerHTML = '<div class="empty"><div class="eic">' + GeoApp.icon('map') + '</div><b>Chưa có vùng nào</b><p>Quản trị viên chưa bật hiển thị vùng đất nào.</p></div>'; return; }
      zlist.innerHTML = '<div class="zhead"><span>9 vùng đất</span><span>' + visible.length + ' vùng</span></div>' + visible.map((r) => {
        const c = counts[r.id] || {};
        return '<button type="button" class="zcard" data-id="' + esc(r.id) + '"><span class="zdot" style="background:' + esc(r.color) + '"></span><span class="zn"><b>' + esc(r.short || r.name) + '</b><span>' + (r.sea ? 'Biển đảo' : '≈ ' + r.elev + ' m') + ' · ' + fmtTemp(r.temp) + '</span></span><span class="zst muted">' + GeoApp.icon('chevronRight') + '</span></button>';
      }).join('');
      zlist.querySelectorAll('.zcard').forEach((b) => b.addEventListener('click', () => select(b.dataset.id, true, true)));
    }

    function renderDetail(r) {
      if (!r) { detail.innerHTML = ''; return; }
      const order = String(visible.indexOf(r) + 1).padStart(2, '0');
      const c = counts[r.id] || { places: 0, lessons: 0, quizzes: 0 };
      const firstSentence = String(r.story || '').split(/(?<=[.!?])\s/)[0] || '';
      detail.innerHTML = '<div class="zhero" style="--zc:' + esc(r.color) + '">' +
        '<div class="zhead-row"><div><span class="kicker">Vùng ' + order + ' · ' + (r.sea ? 'Biển đảo' : 'Đất liền') + '</span>' +
        '<h2>' + esc(r.name) + '</h2><p class="zsub">' + esc(r.geo) + '</p></div>' +
        '<div class="zactions"><span class="pill sand lg">' + GeoApp.icon('eye') + 'Bản xem trước</span></div></div>' +
        '<div class="zhero-media"><figure><img src="' + esc(r.image) + '" alt="' + esc(r.imageCaption || r.name) + '"><figcaption>' + esc(r.imageCaption || '') + '</figcaption></figure>' +
        '<div class="gadget"><span class="gk">Công cụ của Robinson</span><b>' + GeoApp.icon('lock') + esc(r.gadget) + '</b><p>' + esc(r.gadgetDesc || '') + '</p>' +
        '<span class="pill muted">Đăng ký để mở khóa công cụ này</span></div></div>' +
        '<div class="facts">' +
        '<div class="fact"><span>Độ cao</span><b>' + esc(r.elevLabel) + '</b></div>' +
        '<div class="fact"><span>Nhiệt độ trung bình năm</span><b>' + fmtTemp(r.temp) + '</b><small>Mưa khoảng ' + r.rain + ' mm/năm</small></div>' +
        '<div class="fact"><span>Mật độ dân số (ước tính)</span><b>' + (r.pop ? '~' + r.pop + ' người/km²' : 'Không có dân thường trú') + '</b></div>' +
        '<div class="fact"><span>Kinh tế nổi bật</span><b>' + esc(r.econLabel) + '</b></div>' +
        '<div class="fact"><span>Khí hậu</span><b>' + esc(r.climate) + '</b></div>' +
        '<div class="fact"><span>Thế mạnh kinh tế</span><b>' + esc(r.econ) + '</b></div>' +
        '</div>' +
        '<div class="story"><span class="sk">Robinson kể lại</span><p>' + esc(firstSentence) + '… <a href="register.html">Đăng ký để đọc tiếp câu chuyện và khám phá các địa danh.</a></p></div>' +
        '<div class="lesson-chips mt16">' +
        '<span class="lchip">' + GeoApp.icon('pin') + (c.places || 0) + ' địa danh</span>' +
        '<span class="lchip">' + GeoApp.icon('book') + (c.lessons || 0) + ' bài học</span>' +
        '<span class="lchip">' + GeoApp.icon('quiz') + (c.quizzes || 0) + ' câu quiz</span>' +
        '<a class="lchip on" href="register.html">' + GeoApp.icon('unlock') + 'Đăng ký để mở khóa</a>' +
        '</div></div>';
    }

    function select(id, focus, scroll) {
      const r = visible.find((x) => x.id === id);
      if (!r) return;
      selectedId = id;
      if (map) { map.select(id); if (focus) map.focusRegion(id); }
      GeoMap.setRegionScene(r);
      document.querySelectorAll('#zlist .zcard').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
      renderDetail(r);
      GeoApp.Buddy.say('Vùng ' + (r.short || r.name) + ' — đăng ký để anh dẫn em đi hết các địa danh nơi đây nhé!');
      if (scroll) setTimeout(() => { detail.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350);
    }

    try {
      const [regions, places, lessons, quizzes] = await Promise.all([GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('lessons'), GeoDB.list('quizQuestions')]);
      visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
      visible.forEach((r) => {
        counts[r.id] = {
          places: places.filter((p) => p.regionId === r.id && p.status === 'published').length,
          lessons: lessons.filter((l) => l.regionId === r.id && l.status === 'published').length,
          quizzes: quizzes.filter((q) => q.regionId === r.id && q.status !== 'archived').length
        };
      });
      renderList();
      mapEl.innerHTML = '';
      map = await GeoMap.create(mapEl, {
        regions: visible, mode: 'region',
        onRegionClick: (id) => select(id, false, false),
        showPlaces: false, showLabels: true,
        onTileError: showTileNote
      });
      renderLegend();

      $('mode-seg').querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', function () {
          mode = b.dataset.mode;
          $('mode-seg').querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
          if (map) map.setMode(mode); else renderLegend();
          renderLegend();
          $('mode-note').textContent = mode === 'region' ? '9 vùng kinh tế – địa lý (phân loại minh họa theo 34 tỉnh/thành sau sáp nhập).'
            : mode === 'terrain' ? 'Màu càng đậm = địa hình càng cao. So sánh với vùng núi phía Bắc và Tây Nguyên.'
            : 'Màu càng đỏ = nhiệt độ trung bình năm càng cao. Vùng núi cao mát hơn hẳn đồng bằng.';
        });
      });
      $('btn-reset-view').addEventListener('click', () => { if (map) map.resetView(); });

      map.resize();
      const q = GeoApp.param('region');
      if (q && visible.some((r) => r.id === q)) { select(q, true, true); }
      else if (visible.length) { setTimeout(() => GeoApp.Buddy.say('Chạm vào một vùng đất trên bản đồ để xem thông tin tóm tắt nhé!'), 900); }
    } catch (e) {
      console.error(e);
      mapEl.innerHTML = '<div class="map-skel"><div class="eic" style="width:54px;height:54px;border-radius:50%;background:rgba(255,107,107,.16);color:var(--err);display:flex;align-items:center;justify-content:center">' + GeoApp.icon('alertTriangle') + '</div><b style="color:var(--ink)">Không tải được bản đồ</b><span>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</span><button class="btn sm" onclick="location.reload()">Thử lại</button></div>';
      zlist.innerHTML = '<div class="empty"><div class="eic">' + GeoApp.icon('alertTriangle') + '</div><b>Không tải được dữ liệu</b><p>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</p></div>';
    }
  });
})();

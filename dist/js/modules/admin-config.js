/* Trang admin-config.html – Cấu hình hệ thống */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const LAYER_ICON = { terrain: 'mountain', climate: 'cloud', population: 'users', economy: 'chart' };

  const state = { settings: null, regions: [], layers: [], layerData: [] };
  let user = null;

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

  async function load() {
    const [settings, regions, layers, layerData] = await Promise.all([GeoDB.getSettings(), GeoDB.list('regions'), GeoDB.list('mapLayers'), GeoDB.list('layerData')]);
    state.settings = settings || {};
    state.regions = regions.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    state.layers = layers.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    state.layerData = layerData;
  }

  /* --------------------------- FORM KHÓA HỌC --------------------------- */
  function updateIntroCount() {
    const el = $('m-courseIntro'), len = el.value.length, box = $('cfg-intro-count');
    box.textContent = len + ' / 600 ký tự';
    box.className = 'char-count ' + (len === 0 ? '' : len < 20 ? 'low' : 'good');
  }
  function fillCourseForm() {
    const s = state.settings || {};
    $('m-courseName').value = s.courseName || '';
    $('m-schoolYear').value = s.schoolYear || '';
    $('m-courseIntro').value = s.courseIntro || '';
    $('m-allowRegistration').checked = s.allowRegistration !== false;
    updateIntroCount();
    clearErr($('cfg-course-form'));
  }

  async function saveCourse() {
    const form = $('cfg-course-form'), btn = $('cfg-course-save');
    clearErr(form); const bad = makeBad(form);
    const courseName = valOf(form, 'courseName'), schoolYear = valOf(form, 'schoolYear'), courseIntro = valOf(form, 'courseIntro');
    const allowRegistration = $('m-allowRegistration').checked;
    if (courseName.length < 5) bad('courseName', 'Tên khóa học cần ít nhất 5 ký tự.');
    if (schoolYear.length < 4) bad('schoolYear', 'Năm học cần ít nhất 4 ký tự (ví dụ: 2026 – 2027).');
    if (courseIntro.length < 20) bad('courseIntro', 'Phần giới thiệu cần ít nhất 20 ký tự.');
    if (courseIntro.length > 600) bad('courseIntro', 'Phần giới thiệu tối đa 600 ký tự.');
    if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    busy(btn, true, 'Đang lưu…');
    try {
      const prev = state.settings || {};
      const updated = await GeoDB.updateSettings({ courseName, schoolYear, courseIntro, allowRegistration });
      state.settings = updated;
      await GeoDB.log(user, 'Cập nhật cấu hình khóa học', courseName + ' · ' + schoolYear + ' · Đăng ký ' + (allowRegistration ? 'mở' : 'đóng'));
      let msg = 'Thông tin khóa học đã được cập nhật.';
      if (prev.allowRegistration !== false && !allowRegistration) msg = 'Đã tắt đăng ký tài khoản mới — trang Đăng ký sẽ hiển thị thông báo tạm đóng.';
      else if (prev.allowRegistration === false && allowRegistration) msg = 'Đã mở lại đăng ký tài khoản mới cho học sinh và giáo viên.';
      GeoApp.toast('Đã lưu cấu hình', msg, 'ok');
      busy(btn, false);
      fillCourseForm(); renderSummary();
    } catch (err) { busy(btn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
  }

  /* --------------------------- VÙNG ĐẤT --------------------------- */
  function renderRegions() {
    const host = $('cfg-regions');
    const active = state.regions.filter((r) => !r.archived);
    const shown = active.filter((r) => r.visible !== false);
    const hidden = active.length - shown.length;
    const archived = state.regions.length - active.length;
    $('cfg-regions-note').textContent = 'Hiển thị ' + shown.length + ' / ' + active.length + ' vùng' + (archived ? ' · ' + archived + ' lưu trữ' : '');
    if (!state.regions.length) {
      host.innerHTML = '<div class="empty"><div class="eic">' + IC('map') + '</div><b>Chưa có vùng đất nào</b><p>Hãy thêm vùng đất trong trang Quản lý vùng &amp; địa danh trước.</p></div>';
      return;
    }
    host.innerHTML = state.regions.map((r) => {
      const archivedRow = !!r.archived, on = !archivedRow && r.visible !== false;
      return '<div class="layer-row' + (on ? ' on' : '') + '" data-id="' + esc(r.id) + '">' +
        '<span class="lic" style="background:' + esc(r.color || '#4f9d9a') + '" aria-hidden="true">' + IC('pin') + '</span>' +
        '<span class="lt"><b>' + esc(r.name) + (archivedRow ? ' <span class="pill archived" style="margin-left:4px">Lưu trữ</span>' : '') + (on ? '' : archivedRow ? '' : ' <span class="pill muted" style="margin-left:4px">Đang ẩn</span>') + '</b>' +
        '<span>' + esc(r.short || r.name) + ' · ' + (archivedRow ? 'Đã lưu trữ — bật lại trong trang quản lý vùng' : on ? 'Đang hiển thị với học sinh' : 'Đang ẩn với học sinh') + '</span></span>' +
        '<label class="switch" title="' + (archivedRow ? 'Vùng đã lưu trữ' : on ? 'Đang hiển thị' : 'Đang ẩn') + '"><input type="checkbox" data-region="' + esc(r.id) + '"' + (on ? ' checked' : '') + (archivedRow ? ' disabled' : '') + ' aria-label="Hiển thị vùng ' + esc(r.name) + '"><span class="sl"></span></label>' +
      '</div>';
    }).join('');
  }

  async function toggleRegion(rid, visible) {
    const r = state.regions.find((x) => x.id === rid); if (!r) return;
    try {
      await GeoDB.update('regions', rid, { visible });
      r.visible = visible;
      await GeoDB.log(user, visible ? 'Hiện vùng đất' : 'Ẩn vùng đất', r.name);
      GeoApp.toast(visible ? 'Đã hiện vùng đất' : 'Đã ẩn vùng đất', visible ? r.name + ' sẽ xuất hiện trên bản đồ và danh sách chọn vùng.' : r.name + ' sẽ không còn hiển thị với học sinh.', 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    renderRegions(); renderSummary();
  }

  /* --------------------------- LỚP CHỒNG --------------------------- */
  function renderLayers() {
    const host = $('cfg-layers');
    const onCount = state.layers.filter((l) => l.active !== false).length;
    $('cfg-layers-note').textContent = onCount + ' / ' + state.layers.length + ' lớp đang bật';
    if (!state.layers.length) {
      host.innerHTML = '<div class="empty"><div class="eic">' + IC('layers') + '</div><b>Chưa có lớp chồng nào</b><p>Hãy tạo lớp chồng trong trang Thiết kế bản đồ &amp; lớp chồng.</p></div>';
      return;
    }
    host.innerHTML = state.layers.map((l) => {
      const on = l.active !== false, pal = l.palette || [];
      const rows = state.layerData.filter((d) => d.layerId === l.id).length;
      return '<div class="layer-row' + (on ? ' on' : '') + '" data-id="' + esc(l.id) + '">' +
        '<span class="lic" style="background:' + esc(l.color || '#4f9d9a') + '" aria-hidden="true">' + IC(LAYER_ICON[l.code] || 'layers') + '</span>' +
        '<span class="lt"><b>' + esc(l.name) + ' <span class="pill ' + (l.builtin ? 'sand' : 'purple') + '" style="margin-left:4px">' + (l.builtin ? 'Mặc định' : 'Tùy chỉnh') + '</span></b>' +
        '<span>' + esc(l.description || '') + '</span>' +
        '<div class="flex gap-sm" style="margin-top:5px;gap:5px;flex-wrap:wrap"><span class="flex" style="gap:4px">' +
          pal.map((c) => '<i style="width:14px;height:14px;border-radius:4px;background:' + esc(c) + ';display:inline-block;border:1px solid rgba(0,0,0,.2)" title="' + esc(c) + '"></i>').join('') +
        '</span><span class="tiny muted">' + esc(l.code) + ' · ' + pal.length + ' bậc màu · ' + rows + ' dòng dữ liệu' + (on ? '' : ' · đang tắt') + '</span></div></span>' +
        '<label class="switch" title="' + (on ? 'Đang bật' : 'Đang tắt') + '"><input type="checkbox" data-layer="' + esc(l.id) + '"' + (on ? ' checked' : '') + ' aria-label="Bật lớp chồng ' + esc(l.name) + '"><span class="sl"></span></label>' +
      '</div>';
    }).join('');
  }

  async function toggleLayer(lid, active) {
    const l = state.layers.find((x) => x.id === lid); if (!l) return;
    try {
      await GeoDB.update('mapLayers', lid, { active });
      l.active = active;
      await GeoDB.log(user, active ? 'Bật lớp chồng' : 'Tắt lớp chồng', l.name + ' (' + l.code + ')');
      GeoApp.toast(active ? 'Đã bật lớp chồng' : 'Đã tắt lớp chồng', active ? 'Học sinh có thể chọn lớp “' + l.name + '” trên bản đồ.' : 'Lớp “' + l.name + '” đã được ẩn khỏi bảng lớp chồng của học sinh.', 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    renderLayers(); renderSummary();
  }

  /* --------------------------- TÓM TẮT --------------------------- */
  function renderSummary() {
    const s = state.settings || {};
    const activeRegions = state.regions.filter((r) => !r.archived);
    const shownRegions = activeRegions.filter((r) => r.visible !== false).length;
    const onLayers = state.layers.filter((l) => l.active !== false).length;
    $('cfg-summary').innerHTML =
      '<div class="set-row"><div><b>Tên khóa học</b><span>' + esc(s.courseName || '—') + '</span></div></div>' +
      '<div class="set-row"><div><b>Năm học</b><span>' + esc(s.schoolYear || '—') + '</span></div></div>' +
      '<div class="set-row"><div><b>Đăng ký tài khoản mới</b><span>' + (s.allowRegistration === false ? 'Đang tạm đóng' : 'Đang mở cho học sinh và giáo viên') + '</span></div><span class="pill ' + (s.allowRegistration === false ? 'err' : 'ok') + '">' + (s.allowRegistration === false ? 'Đang đóng' : 'Đang mở') + '</span></div>' +
      '<div class="set-row"><div><b>Vùng đất hiển thị</b><span>' + shownRegions + ' / ' + activeRegions.length + ' vùng đang hoạt động' + (state.regions.length > activeRegions.length ? ' · ' + (state.regions.length - activeRegions.length) + ' lưu trữ' : '') + '</span></div></div>' +
      '<div class="set-row"><div><b>Lớp chồng đang bật</b><span>' + onLayers + ' / ' + state.layers.length + ' lớp</span></div></div>' +
      '<div class="set-row"><div><b>Cập nhật gần nhất</b><span>' + esc(s.updatedAt ? GeoApp.fmtDateTime(s.updatedAt) : '—') + '</span></div></div>';
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    try {
      await load();
      fillCourseForm(); renderRegions(); renderLayers(); renderSummary();

      const form = $('cfg-course-form');
      form.addEventListener('submit', (e) => { e.preventDefault(); saveCourse(); });
      $('m-courseIntro').addEventListener('input', () => { updateIntroCount(); const box = $('m-courseIntro').closest('.field'); if (box.classList.contains('invalid')) { box.classList.remove('invalid'); $('m-courseIntro').removeAttribute('aria-invalid'); } });
      $('cfg-course-reload').addEventListener('click', () => { fillCourseForm(); GeoApp.toast('Đã khôi phục', 'Biểu mẫu đang hiển thị giá trị đã lưu gần nhất.', 'info'); });

      $('cfg-regions').addEventListener('change', (e) => {
        const inp = e.target.closest('input[data-region]'); if (!inp) return;
        toggleRegion(inp.dataset.region, inp.checked);
      });
      $('cfg-layers').addEventListener('change', (e) => {
        const inp = e.target.closest('input[data-layer]'); if (!inp) return;
        toggleLayer(inp.dataset.layer, inp.checked);
      });

      const hiddenCount = state.regions.filter((r) => !r.archived && r.visible === false).length;
      const offLayers = state.layers.filter((l) => l.active === false).length;
      setTimeout(() => {
        if (hiddenCount || offLayers) GeoApp.Buddy.say('Lưu ý: đang có ' + hiddenCount + ' vùng đất bị ẩn và ' + offLayers + ' lớp chồng đang tắt. Học sinh sẽ không thấy các mục này trên bản đồ.');
        else GeoApp.Buddy.say('Mọi cấu hình đang ở trạng thái mặc định: tất cả vùng đất hiển thị và các lớp chồng đều được bật.');
      }, 900);
    } catch (err) {
      $('cfg-regions').innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được cấu hình</b><p>' + esc(err && err.message ? err.message : 'Vui lòng thử lại sau.') + '</p></div>';
      $('cfg-layers').innerHTML = ''; $('cfg-summary').innerHTML = '';
    }
  });
})();

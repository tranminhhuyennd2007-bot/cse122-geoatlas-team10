/* Trang teacher-region-manage.html – Quản lý vùng đất & địa danh */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon, norm = GeoApp.norm;
  const ECON_TIERS = [[1, '1 · Kinh tế biển – đảo'], [2, '2 · Nông – lâm – thủy sản'], [3, '3 · Công nghiệp – dịch vụ năng động'], [4, '4 · Trung tâm kinh tế lớn']];

  const state = { tab: 'regions', q: '', filter: 'all', regions: [], places: [], lessons: [], assignments: [], quizQuestions: [], layerData: [], layers: [], progress: [] };
  let user = null;

  /* --------------------------- TẢI DỮ LIỆU --------------------------- */
  async function load() {
    const [regions, places, lessons, assignments, quizQuestions, layerData, layers, progress] = await Promise.all([
      GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('lessons'), GeoDB.list('assignments'), GeoDB.list('quizQuestions'), GeoDB.list('layerData'), GeoDB.list('mapLayers'), GeoDB.list('progress')
    ]);
    Object.assign(state, {
      regions: regions.sort((a, b) => (a.order || 0) - (b.order || 0)), places, lessons, assignments, quizQuestions, layerData, layers, progress
    });
  }
  const regionOf = (id) => state.regions.find((r) => r.id === id) || null;

  /* --------------------------- KHUNG TRANG --------------------------- */
  function renderTabs() {
    $('cnt-regions').textContent = state.regions.length;
    $('cnt-places').textContent = state.places.length;
    document.querySelectorAll('#rm-tabs button').forEach((b) => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderToolbar() {
    const sel = $('rm-filter');
    let opts = '';
    if (state.tab === 'regions') {
      opts = [['all', 'Tất cả trạng thái'], ['visible', 'Đang hiển thị'], ['hidden', 'Đang ẩn'], ['archived', 'Lưu trữ']]
        .map((o) => '<option value="' + o[0] + '">' + o[1] + '</option>').join('');
      if (!['all', 'visible', 'hidden', 'archived'].includes(state.filter)) state.filter = 'all';
    } else {
      opts = '<option value="all">Tất cả vùng</option>' + state.regions.filter((r) => !r.archived)
        .map((r) => '<option value="' + esc(r.id) + '">Vùng: ' + esc(r.short || r.name) + '</option>').join('');
      if (state.filter !== 'all' && !state.regions.some((r) => r.id === state.filter)) state.filter = 'all';
    }
    sel.innerHTML = opts; sel.value = state.filter;
    const add = $('rm-add');
    add.innerHTML = IC('plus') + (state.tab === 'regions' ? 'Thêm vùng' : 'Thêm địa danh');
    const note = $('rm-note');
    note.hidden = false;
    note.innerHTML = state.tab === 'regions'
      ? 'Vùng đang ẩn hoặc lưu trữ sẽ không xuất hiện trên bản đồ của học sinh. Mọi thay đổi được lưu ngay và ghi vào nhật ký hoạt động.'
      : 'Địa danh ở trạng thái Bản nháp hoặc thuộc vùng đang ẩn sẽ không hiện trên bản đồ học sinh.';
  }

  function emptyHtml(title, sub) {
    return '<div class="empty"><div class="eic">' + IC('map') + '</div><b>' + esc(title) + '</b><p>' + esc(sub) + '</p></div>';
  }

  function filteredRegions() {
    const q = norm(state.q);
    return state.regions.filter((r) => {
      if (state.filter === 'archived' && !r.archived) return false;
      if (state.filter === 'visible' && (r.archived || r.visible === false)) return false;
      if (state.filter === 'hidden' && (r.archived || r.visible !== false)) return false;
      if (!q) return true;
      return norm([r.name, r.short, r.code, r.geo, r.climate, r.econLabel].join(' ')).includes(q);
    });
  }
  function filteredPlaces() {
    const q = norm(state.q);
    return state.places.filter((p) => {
      if (state.filter !== 'all' && p.regionId !== state.filter) return false;
      if (!q) return true;
      const r = regionOf(p.regionId) || {};
      return norm([p.name, p.desc, p.gadget, r.name, r.short].join(' ')).includes(q);
    }).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function renderTable() {
    const host = $('rm-table');
    if (state.tab === 'regions') {
      const rows = filteredRegions();
      $('rm-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.regions.length + ' vùng';
      if (!rows.length) { host.innerHTML = emptyHtml('Không có vùng nào phù hợp', 'Thử xóa từ khóa tìm kiếm hoặc đổi bộ lọc trạng thái.'); return; }
      host.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Vùng đất</th><th>Mã</th><th>Tọa độ tâm</th><th>Độ cao · Nhiệt độ</th><th>Dân số</th><th>Hiển thị</th><th>Trạng thái</th><th style="text-align:right">Thao tác</th></tr></thead><tbody>' +
        rows.map((r, i) => '<tr data-id="' + esc(r.id) + '">' +
          '<td>' + (r.order || i + 1) + '</td>' +
          '<td><div class="flex gap-sm"><span class="dotp" style="background:' + esc(r.color || '#e9c77a') + ';margin-top:6px"></span><div><b>' + esc(r.name) + '</b><div class="tiny muted">' + esc(r.short || '') + (r.geo ? ' · ' + esc(r.geo) : '') + '</div></div></div></td>' +
          '<td><code>' + esc(r.code || r.id) + '</code></td>' +
          '<td class="nowrap">' + (r.center ? Number(r.center[0]).toFixed(2) + '°N, ' + Number(r.center[1]).toFixed(2) + '°Đ' : '—') + '</td>' +
          '<td class="nowrap">' + esc(r.elev) + ' m · ' + esc(r.temp) + '°C</td>' +
          '<td class="nowrap">' + (r.pop ? esc(r.pop) + ' người/km²' : '—') + '</td>' +
          '<td><label class="switch" title="' + (r.archived ? 'Vùng đã lưu trữ' : (r.visible !== false ? 'Đang hiển thị – bấm để ẩn' : 'Đang ẩn – bấm để hiện')) + '"><input type="checkbox" data-act="visible" aria-label="Hiển thị ' + esc(r.name) + '"' + (r.visible !== false ? ' checked' : '') + (r.archived ? ' disabled' : '') + '><span class="sl"></span></label></td>' +
          '<td>' + (r.archived ? GeoApp.statusPill('archived') : GeoApp.statusPill('active')) + '</td>' +
          '<td class="actions nowrap" style="text-align:right">' +
            '<button type="button" class="btn sm ghost" data-act="edit" title="Sửa thông tin vùng">' + IC('edit') + 'Sửa</button>' +
            '<button type="button" class="btn sm ghost" data-act="archive" title="' + (r.archived ? 'Khôi phục vùng' : 'Lưu trữ vùng') + '">' + IC('archive') + (r.archived ? 'Khôi phục' : 'Lưu trữ') + '</button>' +
            '<button type="button" class="btn sm ghost" data-act="del" title="Xóa vĩnh viễn" style="color:var(--red)">' + IC('trash') + '</button>' +
          '</td></tr>').join('') + '</tbody></table></div>';
      return;
    }
    const rows = filteredPlaces();
    $('rm-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.places.length + ' địa danh';
    if (!rows.length) { host.innerHTML = emptyHtml('Không có địa danh nào phù hợp', 'Thử xóa từ khóa tìm kiếm hoặc chọn "Tất cả vùng".'); return; }
    host.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Địa danh</th><th>Vùng</th><th>Tọa độ</th><th>Độ cao</th><th>Trạng thái</th><th style="text-align:right">Thao tác</th></tr></thead><tbody>' +
      rows.map((p, i) => {
        const r = regionOf(p.regionId) || { short: '—', color: '#5c6f6a', archived: true };
        const pill = p.status === 'published' ? GeoApp.statusPill('published') : p.status === 'archived' ? GeoApp.statusPill('archived') : GeoApp.statusPill('draft');
        return '<tr data-id="' + esc(p.id) + '">' +
          '<td>' + (p.order || i + 1) + '</td>' +
          '<td><b>' + esc(p.name) + '</b><div class="tiny muted">' + esc(String(p.desc || '').slice(0, 90)) + (String(p.desc || '').length > 90 ? '…' : '') + '</div></td>' +
          '<td class="nowrap"><span class="dotp" style="background:' + esc(r.color) + '"></span> ' + esc(r.short || r.name) + '</td>' +
          '<td class="nowrap">' + Number(p.lat).toFixed(2) + '°N, ' + Number(p.lon).toFixed(2) + '°Đ</td>' +
          '<td class="nowrap">' + esc(p.elev || '—') + '</td>' +
          '<td>' + pill + '</td>' +
          '<td class="actions nowrap" style="text-align:right">' +
            '<button type="button" class="btn sm ghost" data-act="edit" title="Sửa địa danh">' + IC('edit') + 'Sửa</button>' +
            '<button type="button" class="btn sm ghost" data-act="toggle-status" title="Ẩn hoặc xuất bản">' + IC(p.status === 'published' ? 'eyeOff' : 'eye') + (p.status === 'published' ? 'Ẩn' : 'Xuất bản') + '</button>' +
            '<button type="button" class="btn sm ghost" data-act="del" title="Xóa địa danh" style="color:var(--red)">' + IC('trash') + '</button>' +
          '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderAll() { renderTabs(); renderToolbar(); renderTable(); }
  async function refresh() { await load(); renderAll(); }

  /* --------------------------- BIỂU MẪU --------------------------- */
  const F = (id, label, val, o) => {
    o = o || {};
    const wrap = o.wide ? ' style="grid-column:1/-1"' : '';
    const ctl = o.area
      ? '<textarea id="m-' + id + '" rows="' + (o.rows || 3) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + esc(val) + '</textarea>'
      : '<input id="m-' + id + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>';
    return '<div class="field"' + wrap + '><label for="m-' + id + '">' + label + '</label>' + ctl + '<div class="err-msg"></div></div>';
  };
  const S = (id, label, val, opts) => '<div class="field"><label for="m-' + id + '">' + label + '</label><select id="m-' + id + '">' +
    opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') +
    '</select><div class="err-msg"></div></div>';
  const CHK = (id, label, checked) => '<div class="field"><label class="check"><input type="checkbox" id="m-' + id + '"' + (checked ? ' checked' : '') + '><span>' + label + '</span></label></div>';
  const H = (t) => '<div class="kicker" style="grid-column:1/-1;margin-top:6px">' + t + '</div>';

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
  const numOf = (form, k) => { const s = valOf(form, k); return s === '' ? NaN : Number(s.replace(',', '.')); };
  const chkOf = (form, k) => { const el = form.querySelector('#m-' + k); return !!(el && el.checked); };

  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>' + label; }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }

  /* --------------------------- MODAL VÙNG ĐẤT --------------------------- */
  function openRegionModal(region) {
    const isNew = !region;
    const nextOrder = state.regions.reduce((m, x) => Math.max(m, x.order || 0), 0) + 1;
    const r = region || {
      id: '', name: '', short: '', code: '', color: '#e9c77a', order: nextOrder, visible: true, sea: false, radius: 100000,
      center: [16.0, 106.5], elev: 100, elevLabel: '', temp: 24, rain: 1800, pop: 300, econTier: 2, econLabel: '',
      econ: '', geo: '', climate: '', crops: '', ports: '', story: '', gadget: '', gadgetDesc: '', image: 'assets/images/hero.jpg', imageCaption: ''
    };
    const c = Array.isArray(r.center) ? r.center : [16, 106];
    const body = '<form id="m-form" novalidate autocomplete="off"><div class="form-grid2">' +
      H('Thông tin chung') +
      F('name', 'Tên vùng đất *', r.name, { attrs: 'placeholder="VD: Tây Nguyên"' }) +
      F('short', 'Tên ngắn (nhãn trên bản đồ) *', r.short, { attrs: 'maxlength="40" placeholder="VD: Tây Nguyên"' }) +
      F('code', 'Mã vùng *', r.code || r.id, { attrs: 'maxlength="16" placeholder="vd: tn, dbscl"', type: 'text' }) +
      F('color', 'Màu đại diện', r.color, { type: 'color', attrs: 'style="height:44px;padding:4px"' }) +
      F('order', 'Thứ tự hiển thị *', r.order, { type: 'number', attrs: 'min="1" max="99" step="1"' }) +
      '<div class="field"><label>Trạng thái hiển thị</label><label class="check"><input type="checkbox" id="m-visible"' + (r.visible !== false ? ' checked' : '') + '><span>Hiển thị vùng trên bản đồ học sinh</span></label></div>' +
      CHK('sea', 'Là vùng biển đảo (vẽ vòng tròn khoanh vùng trên bản đồ)', !!r.sea) +
      F('radius', 'Bán kính vòng biển đảo (m)', r.radius || 100000, { type: 'number', attrs: 'min="10000" max="600000" step="10000"' }) +

      H('Tọa độ &amp; đặc điểm tự nhiên') +
      F('lat', 'Vĩ độ tâm (°N) *', c[0], { type: 'number', attrs: 'min="8" max="24" step="0.01"' }) +
      F('lng', 'Kinh độ tâm (°Đ) *', c[1], { type: 'number', attrs: 'min="102" max="117" step="0.01"' }) +
      F('elev', 'Độ cao trung bình (m) *', r.elev, { type: 'number', attrs: 'min="0" max="4000" step="1"' }) +
      F('elevLabel', 'Nhãn độ cao', r.elevLabel, { attrs: 'placeholder="VD: 500–1.000 m"' }) +
      F('temp', 'Nhiệt độ trung bình (°C) *', r.temp, { type: 'number', attrs: 'min="-5" max="40" step="0.1"' }) +
      F('rain', 'Lượng mưa (mm/năm) *', r.rain, { type: 'number', attrs: 'min="0" max="6000" step="50"' }) +
      F('pop', 'Mật độ dân số (người/km²) *', r.pop, { type: 'number', attrs: 'min="0" max="5000" step="1"' }) +
      S('econTier', 'Nhóm kinh tế (lớp chồng Kinh tế)', r.econTier || 2, ECON_TIERS) +
      F('econLabel', 'Nhãn kinh tế *', r.econLabel, { attrs: 'placeholder="VD: Cây công nghiệp & thủy điện"' }) +
      F('geo', 'Vị trí địa lý *', r.geo, { area: true, rows: 2, wide: true, attrs: 'placeholder="Giáp những vùng nào, diện tích…"' }) +
      F('climate', 'Khí hậu *', r.climate, { area: true, rows: 2, wide: true }) +
      F('econ', 'Đặc điểm kinh tế', r.econ, { area: true, rows: 2, wide: true }) +
      F('crops', 'Nông sản / cây trồng chính', r.crops, { attrs: 'placeholder="VD: cà phê, hồ tiêu, cao su…"' }) +
      F('ports', 'Cảng / cửa khẩu', r.ports, { attrs: 'placeholder="VD: cảng Quy Nhơn, cửa khẩu Lệ Thanh…"' }) +

      H('Nội dung kể chuyện &amp; công cụ mở khóa') +
      F('story', 'Câu chuyện của Robinson *', r.story, { area: true, rows: 4, wide: true, attrs: 'placeholder="Lời kể dẫn học sinh vào vùng đất (tối thiểu 20 ký tự)"' }) +
      F('gadget', 'Tên công cụ mở khóa vùng *', r.gadget, { attrs: 'placeholder="VD: La bàn gỗ" maxlength="60"' }) +
      F('gadgetDesc', 'Mô tả công cụ', r.gadgetDesc, { attrs: 'placeholder="Công cụ giúp em làm gì?" maxlength="140"' }) +

      H('Hình ảnh đại diện') +
      F('image', 'Đường dẫn ảnh', r.image, { wide: true, attrs: 'placeholder="assets/images/zones/tn.jpg"' }) +
      F('imageCaption', 'Chú thích ảnh', r.imageCaption, { wide: true, attrs: 'placeholder="VD: Đồi chè xanh ngát trên cao nguyên" maxlength="140"' }) +
      '</div></form>';

    GeoApp.modal({
      title: isNew ? 'Thêm vùng đất mới' : 'Sửa vùng: ' + r.name, wide: true, body,
      footer: '<button type="button" class="btn ghost" data-cancel>Hủy</button><button type="button" class="btn" data-save>' + (isNew ? 'Tạo vùng đất' : 'Lưu thay đổi') + '</button>',
      onMount(m) {
        const form = m.querySelector('#m-form'), saveBtn = m.querySelector('[data-save]');
        m.querySelector('[data-cancel]').addEventListener('click', GeoApp.closeModal);
        async function save() {
          clearErr(form); const bad = makeBad(form);
          const name = valOf(form, 'name'), short = valOf(form, 'short'), code = valOf(form, 'code').toLowerCase();
          if (name.length < 3) bad('name', 'Tên vùng cần ít nhất 3 ký tự.');
          if (short.length < 2) bad('short', 'Tên ngắn cần ít nhất 2 ký tự.');
          if (!/^[a-z0-9_]{2,16}$/.test(code)) bad('code', 'Mã gồm 2–16 ký tự: chữ thường không dấu, số hoặc gạch dưới.');
          else if (state.regions.some((x) => x.id !== r.id && String(x.code || '').toLowerCase() === code)) bad('code', 'Mã này đã được dùng cho vùng khác.');
          const lat = numOf(form, 'lat'), lng = numOf(form, 'lng');
          if (isNaN(lat) || lat < 8 || lat > 24) bad('lat', 'Vĩ độ phải trong khoảng 8 – 24°N.');
          if (isNaN(lng) || lng < 102 || lng > 117) bad('lng', 'Kinh độ phải trong khoảng 102 – 117°Đ.');
          const elev = numOf(form, 'elev'); if (isNaN(elev) || elev < 0 || elev > 4000) bad('elev', 'Độ cao trong khoảng 0 – 4000 m.');
          const temp = numOf(form, 'temp'); if (isNaN(temp) || temp < -5 || temp > 40) bad('temp', 'Nhiệt độ trong khoảng -5 – 40°C.');
          const rain = numOf(form, 'rain'); if (isNaN(rain) || rain < 0 || rain > 6000) bad('rain', 'Lượng mưa trong khoảng 0 – 6000 mm/năm.');
          const pop = numOf(form, 'pop'); if (isNaN(pop) || pop < 0 || pop > 5000) bad('pop', 'Mật độ dân số trong khoảng 0 – 5000 người/km².');
          const order = numOf(form, 'order'); if (!Number.isInteger(order) || order < 1 || order > 99) bad('order', 'Thứ tự là số nguyên từ 1 đến 99.');
          const sea = chkOf(form, 'sea'), radius = numOf(form, 'radius');
          if (sea && (isNaN(radius) || radius < 10000 || radius > 600000)) bad('radius', 'Bán kính vòng biển đảo trong khoảng 10.000 – 600.000 m.');
          if (valOf(form, 'story').length < 20) bad('story', 'Câu chuyện cần ít nhất 20 ký tự.');
          if (valOf(form, 'geo').length < 10) bad('geo', 'Mô tả vị trí địa lý cần ít nhất 10 ký tự.');
          if (valOf(form, 'climate').length < 5) bad('climate', 'Mô tả khí hậu cần ít nhất 5 ký tự.');
          if (valOf(form, 'econLabel').length < 2) bad('econLabel', 'Cần nhập nhãn kinh tế của vùng.');
          if (valOf(form, 'gadget').length < 2) bad('gadget', 'Cần đặt tên công cụ mở khóa vùng.');
          const img = valOf(form, 'image');
          if (img && !/^assets\//.test(img) && !/^https?:\/\//.test(img)) bad('image', 'Đường dẫn ảnh cần bắt đầu bằng assets/… hoặc https://…');
          if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
          const data = {
            name, short, code, color: valOf(form, 'color') || '#e9c77a', order, visible: chkOf(form, 'visible'),
            sea, radius: sea ? radius : 0, center: [lat, lng], elev, elevLabel: valOf(form, 'elevLabel'), temp, rain, pop,
            econTier: Number(valOf(form, 'econTier')) || 1, econLabel: valOf(form, 'econLabel'), econ: valOf(form, 'econ'),
            geo: valOf(form, 'geo'), climate: valOf(form, 'climate'), crops: valOf(form, 'crops'), ports: valOf(form, 'ports'),
            story: valOf(form, 'story'), gadget: valOf(form, 'gadget'), gadgetDesc: valOf(form, 'gadgetDesc'),
            image: img || 'assets/images/hero.jpg', imageCaption: valOf(form, 'imageCaption')
          };
          busy(saveBtn, true, 'Đang lưu…');
          try {
            if (isNew) {
              data.archived = false;
              const created = await GeoDB.create('regions', data);
              await seedLayerData(created);
              await GeoDB.log(user, 'Thêm vùng đất', created.name);
              GeoApp.toast('Đã thêm vùng đất', created.name + ' đã sẵn sàng cùng 4 dòng dữ liệu lớp chồng.', 'ok');
            } else {
              await GeoDB.update('regions', r.id, data);
              await GeoDB.log(user, 'Cập nhật vùng đất', data.name);
              GeoApp.toast('Đã cập nhật vùng đất', data.name, 'ok');
            }
            GeoApp.closeModal();
            await refresh();
          } catch (err) { busy(saveBtn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
        }
        saveBtn.addEventListener('click', save);
        form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
      }
    });
  }

  async function seedLayerData(region) {
    const byCode = {}; state.layers.forEach((l) => { byCode[l.code] = l; });
    const binTemp = (t) => (t < 20 ? 1 : t < 23.5 ? 2 : t < 25.5 ? 3 : 4);
    const binPop = (p) => (p < 150 ? 1 : p < 400 ? 2 : p < 800 ? 3 : 4);
    const rows = [];
    if (byCode.terrain) rows.push({ layerId: byCode.terrain.id, regionId: region.id, value: region.elevLabel || ('≈ ' + region.elev + ' m'), level: GeoMap.bandOfElev(region.elev) + 1, note: 'Độ cao trung bình ước tính ' + region.elev + ' m' });
    if (byCode.climate) rows.push({ layerId: byCode.climate.id, regionId: region.id, value: 'TB ' + region.temp + '°C · mưa ~' + region.rain + ' mm/năm', level: binTemp(region.temp), note: region.climate });
    if (byCode.population) rows.push({ layerId: byCode.population.id, regionId: region.id, value: region.pop ? '~' + region.pop + ' người/km²' : 'Không có dân thường trú', level: region.pop ? binPop(region.pop) : 1, note: region.pop ? 'Mật độ dân số ước tính' : 'Chỉ có bộ đội và ngư dân tới lui theo mùa' });
    if (byCode.economy) rows.push({ layerId: byCode.economy.id, regionId: region.id, value: region.econLabel, level: Math.max(1, Math.min(4, region.econTier || 1)), note: region.econ });
    for (let i = 0; i < rows.length; i++) await GeoDB.create('layerData', rows[i]);
  }

  /* --------------------------- MODAL ĐỊA DANH --------------------------- */
  function openPlaceModal(place) {
    const isNew = !place;
    const selRegion = state.regions.find((r) => r.id === state.filter) || state.regions.find((r) => !r.archived) || state.regions[0] || { id: '', center: [16, 106] };
    const nextOrder = state.places.reduce((m, x) => Math.max(m, x.order || 0), 0) + 1;
    const p = place || {
      id: '', name: '', regionId: selRegion.id, lat: selRegion.center ? selRegion.center[0] : 16, lon: selRegion.center ? selRegion.center[1] : 106,
      elev: '', desc: '', climate: '', crops: '', ports: '', gadget: '', gadgetDesc: '', status: 'published', order: nextOrder
    };
    const regOpts = state.regions.filter((r) => !r.archived || r.id === p.regionId).map((r) => [r.id, r.name]);
    const body = '<form id="m-form" novalidate autocomplete="off"><div class="form-grid2">' +
      H('Thông tin địa danh') +
      F('name', 'Tên địa danh *', p.name, { attrs: 'placeholder="VD: Đà Lạt" maxlength="80"' }) +
      S('regionId', 'Thuộc vùng đất *', p.regionId, regOpts) +
      F('lat', 'Vĩ độ (°N) *', p.lat, { type: 'number', attrs: 'min="8" max="24" step="0.001"' }) +
      F('lon', 'Kinh độ (°Đ) *', p.lon, { type: 'number', attrs: 'min="102" max="117" step="0.001"' }) +
      F('elev', 'Độ cao / độ sâu', p.elev, { attrs: 'placeholder="VD: 1.500 m" maxlength="40"' }) +
      S('status', 'Trạng thái', p.status || 'published', [['published', 'Xuất bản (hiện trên bản đồ)'], ['draft', 'Bản nháp (ẩn với học sinh)'], ['archived', 'Lưu trữ']]) +
      F('order', 'Thứ tự', p.order || nextOrder, { type: 'number', attrs: 'min="1" max="999" step="1"' }) +
      F('desc', 'Mô tả địa danh *', p.desc, { area: true, rows: 3, wide: true, attrs: 'placeholder="Điểm đặc sắc của địa danh này (tối thiểu 20 ký tự)"' }) +
      H('Đặc điểm &amp; vật phẩm') +
      F('climate', 'Khí hậu / thời tiết', p.climate, { attrs: 'placeholder="VD: Ôn hòa 18–22°C"' }) +
      F('crops', 'Nông sản / đặc sản', p.crops, { attrs: 'placeholder="VD: rau ôn đới, hoa, cà phê…"' }) +
      F('ports', 'Giao thông / cảng', p.ports, { attrs: 'placeholder="VD: sân bay Liên Khương…"' }) +
      F('gadget', 'Vật phẩm thưởng khi khám phá', p.gadget, { attrs: 'placeholder="VD: Bản đồ hoa" maxlength="60"' }) +
      F('gadgetDesc', 'Mô tả vật phẩm', p.gadgetDesc, { wide: true, attrs: 'placeholder="Học sinh nhận được gì khi khám phá?" maxlength="140"' }) +
      '</div></form>';

    GeoApp.modal({
      title: isNew ? 'Thêm địa danh mới' : 'Sửa địa danh: ' + p.name, wide: true, body,
      footer: '<button type="button" class="btn ghost" data-cancel>Hủy</button><button type="button" class="btn" data-save>' + (isNew ? 'Tạo địa danh' : 'Lưu thay đổi') + '</button>',
      onMount(m) {
        const form = m.querySelector('#m-form'), saveBtn = m.querySelector('[data-save]');
        m.querySelector('[data-cancel]').addEventListener('click', GeoApp.closeModal);
        async function save() {
          clearErr(form); const bad = makeBad(form);
          const name = valOf(form, 'name'), regionId = valOf(form, 'regionId'), desc = valOf(form, 'desc');
          if (name.length < 3) bad('name', 'Tên địa danh cần ít nhất 3 ký tự.');
          if (!state.regions.some((r) => r.id === regionId && (!r.archived || r.id === p.regionId))) bad('regionId', 'Hãy chọn một vùng đất đang hoạt động.');
          const lat = numOf(form, 'lat'), lon = numOf(form, 'lon');
          if (isNaN(lat) || lat < 8 || lat > 24) bad('lat', 'Vĩ độ phải trong khoảng 8 – 24°N.');
          if (isNaN(lon) || lon < 102 || lon > 117) bad('lon', 'Kinh độ phải trong khoảng 102 – 117°Đ.');
          if (desc.length < 20) bad('desc', 'Mô tả địa danh cần ít nhất 20 ký tự.');
          const order = numOf(form, 'order'); if (!Number.isInteger(order) || order < 1 || order > 999) bad('order', 'Thứ tự là số nguyên từ 1 đến 999.');
          if (valOf(form, 'elev').length > 40) bad('elev', 'Độ cao tối đa 40 ký tự.');
          if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
          const data = {
            name, regionId, lat, lon, elev: valOf(form, 'elev'), desc, climate: valOf(form, 'climate'), crops: valOf(form, 'crops'), ports: valOf(form, 'ports'),
            gadget: valOf(form, 'gadget'), gadgetDesc: valOf(form, 'gadgetDesc'), status: valOf(form, 'status') || 'published', order
          };
          busy(saveBtn, true, 'Đang lưu…');
          try {
            if (isNew) { const c = await GeoDB.create('places', data); await GeoDB.log(user, 'Thêm địa danh', c.name + ' (' + ((regionOf(c.regionId) || {}).short || '') + ')'); GeoApp.toast('Đã thêm địa danh', c.name, 'ok'); }
            else { await GeoDB.update('places', p.id, data); await GeoDB.log(user, 'Cập nhật địa danh', data.name); GeoApp.toast('Đã cập nhật địa danh', data.name, 'ok'); }
            GeoApp.closeModal();
            await refresh();
          } catch (err) { busy(saveBtn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
        }
        saveBtn.addEventListener('click', save);
        form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
      }
    });
  }

  /* --------------------------- HÀNH ĐỘNG --------------------------- */
  async function toggleArchive(r) {
    const next = !r.archived;
    if (next) {
      const ok = await GeoApp.confirm({ title: 'Lưu trữ vùng đất?', html: '<b>' + esc(r.name) + '</b> sẽ bị ẩn khỏi bản đồ, danh sách vùng của học sinh và các bộ lọc chọn vùng. Dữ liệu vẫn được giữ nguyên và có thể khôi phục bất cứ lúc nào.', okText: 'Lưu trữ', cancelText: 'Hủy' });
      if (!ok) return;
    }
    try {
      await GeoDB.update('regions', r.id, { archived: next });
      await GeoDB.log(user, next ? 'Lưu trữ vùng đất' : 'Khôi phục vùng đất', r.name);
      GeoApp.toast(next ? 'Đã lưu trữ vùng' : 'Đã khôi phục vùng', r.name, 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    await refresh();
  }

  async function deleteRegion(r) {
    const lessonN = state.lessons.filter((l) => l.regionId === r.id).length;
    const asgN = state.assignments.filter((a) => a.regionId === r.id).length;
    const qN = state.quizQuestions.filter((q) => q.regionId === r.id).length;
    if (lessonN || asgN || qN) {
      GeoApp.toast('Không thể xóa vùng', 'Vùng đang có ' + [lessonN && lessonN + ' bài học', asgN && asgN + ' bài tập', qN && qN + ' câu quiz'].filter(Boolean).join(', ') + '. Hãy lưu trữ vùng thay vì xóa.', 'err');
      return;
    }
    const placeN = state.places.filter((p) => p.regionId === r.id).length;
    const ldN = state.layerData.filter((d) => d.regionId === r.id).length;
    const pgN = state.progress.filter((p) => p.regionId === r.id).length;
    const deps = [placeN && placeN + ' địa danh', ldN && ldN + ' dòng dữ liệu lớp chồng', pgN && pgN + ' bản ghi tiến độ học sinh'].filter(Boolean).join(', ');
    const ok = await GeoApp.confirm({
      title: 'Xóa vĩnh viễn vùng đất?', danger: true, okText: 'Xóa vĩnh viễn', cancelText: 'Hủy',
      html: 'Hành động này không thể hoàn tác. Xóa <b>' + esc(r.name) + '</b>' + (deps ? ' sẽ xóa kèm ' + deps : '') + '.'
    });
    if (!ok) return;
    try {
      await GeoDB.remove('regions', r.id);
      await GeoDB.removeWhere('places', (p) => p.regionId === r.id);
      await GeoDB.removeWhere('layerData', (d) => d.regionId === r.id);
      await GeoDB.removeWhere('progress', (p) => p.regionId === r.id);
      await GeoDB.log(user, 'Xóa vùng đất', r.name);
      GeoApp.toast('Đã xóa vùng đất', r.name, 'ok');
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
    await refresh();
  }

  async function togglePlaceStatus(p) {
    const next = p.status === 'published' ? 'draft' : 'published';
    try {
      await GeoDB.update('places', p.id, { status: next });
      await GeoDB.log(user, next === 'published' ? 'Xuất bản địa danh' : 'Ẩn địa danh', p.name);
      GeoApp.toast(next === 'published' ? 'Đã xuất bản địa danh' : 'Đã chuyển về bản nháp', p.name + (next === 'published' ? ' sẽ hiện trên bản đồ học sinh.' : ' sẽ bị ẩn khỏi bản đồ học sinh.'), 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    await refresh();
  }

  async function deletePlace(p) {
    const ok = await GeoApp.confirm({ title: 'Xóa địa danh?', danger: true, okText: 'Xóa địa danh', cancelText: 'Hủy', html: 'Xóa <b>' + esc(p.name) + '</b> khỏi bản đồ? Hành động này không thể hoàn tác.' });
    if (!ok) return;
    try {
      await GeoDB.remove('places', p.id);
      await GeoDB.log(user, 'Xóa địa danh', p.name);
      GeoApp.toast('Đã xóa địa danh', p.name, 'ok');
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
    await refresh();
  }

  /* --------------------------- GẮN SỰ KIỆN --------------------------- */
  function bind() {
    document.querySelectorAll('#rm-tabs button').forEach((b) => b.addEventListener('click', () => {
      if (state.tab === b.dataset.tab) return;
      state.tab = b.dataset.tab; state.filter = 'all'; state.q = ''; $('rm-search').value = '';
      renderAll();
    }));
    $('rm-search').addEventListener('input', (e) => { state.q = e.target.value; renderTable(); });
    $('rm-filter').addEventListener('change', (e) => { state.filter = e.target.value; renderTable(); });
    $('rm-add').addEventListener('click', () => { if (state.tab === 'regions') openRegionModal(null); else openPlaceModal(null); });

    $('rm-table').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn) return;
      const tr = btn.closest('tr[data-id]'); if (!tr) return;
      const id = tr.dataset.id, act = btn.dataset.act;
      if (state.tab === 'regions') {
        const r = regionOf(id); if (!r) return;
        if (act === 'edit') openRegionModal(r);
        else if (act === 'archive') await toggleArchive(r);
        else if (act === 'del') await deleteRegion(r);
      } else {
        const p = state.places.find((x) => x.id === id); if (!p) return;
        if (act === 'edit') openPlaceModal(p);
        else if (act === 'toggle-status') await togglePlaceStatus(p);
        else if (act === 'del') await deletePlace(p);
      }
    });
    $('rm-table').addEventListener('change', async (e) => {
      const cb = e.target.closest('input[data-act="visible"]'); if (!cb) return;
      const tr = cb.closest('tr[data-id]'); const r = tr && regionOf(tr.dataset.id); if (!r) return;
      try {
        await GeoDB.update('regions', r.id, { visible: cb.checked });
        await GeoDB.log(user, cb.checked ? 'Hiện vùng đất' : 'Ẩn vùng đất', r.name);
        GeoApp.toast(cb.checked ? 'Đã hiện vùng' : 'Đã ẩn vùng', r.name + (cb.checked ? ' sẽ xuất hiện trên bản đồ học sinh.' : ' sẽ bị ẩn khỏi bản đồ học sinh.'), 'ok');
      } catch (err) { GeoApp.toast('Cập nhật thất bại', err && err.message ? err.message : '', 'err'); }
      await refresh();
    });
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    try {
      await load(); renderAll(); bind();
      setTimeout(() => GeoApp.Buddy.say('Chạm "Sửa" để cập nhật thông tin vùng. Vùng đã lưu trữ vẫn được giữ lại và có thể khôi phục bất cứ lúc nào.'), 900);
    } catch (err) {
      $('rm-table').innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được dữ liệu</b><p>' + esc(err && err.message ? err.message : 'Vui lòng thử lại sau.') + '</p></div>';
    }
  });
})();

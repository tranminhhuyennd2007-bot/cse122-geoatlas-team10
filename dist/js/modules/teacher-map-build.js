/* Trang teacher-map-build.html – Thiết kế lớp chồng bản đồ & xem trước trực tiếp */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const CODE_ICON = { terrain: 'mountain', climate: 'cloud', population: 'users', economy: 'chart' };

  const state = { regions: [], layers: [], layerData: [], selLayerId: null, selRegionId: null };
  let mapApi = null, user = null;

  const curLayer = () => state.layers.find((l) => l.id === state.selLayerId) || null;
  const curRegion = () => state.regions.find((r) => r.id === state.selRegionId) || null;
  const activeRegions = () => state.regions.filter((r) => !r.archived);
  const levelCount = (l) => Math.max(4, (l.palette || []).length, (l.labels || []).length);
  const labelAt = (l, i) => ((l.labels || [])[i] !== undefined ? l.labels[i] : '');
  const colorAt = (l, i) => ((l.palette || [])[i] !== undefined ? l.palette[i] : '#5c6f6a');
  const dataRow = (layerId, regionId) => state.layerData.find((d) => d.layerId === layerId && d.regionId === regionId) || null;

  /* --------------------------- BIỂU MẪU --------------------------- */
  const F = (id, label, val, o) => {
    o = o || {};
    const wrap = o.wide ? ' style="grid-column:1/-1"' : '';
    const ctl = o.area
      ? '<textarea id="m-' + id + '" rows="' + (o.rows || 2) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + esc(val) + '</textarea>'
      : '<input id="m-' + id + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>';
    return '<div class="field"' + wrap + '><label for="m-' + id + '">' + label + '</label>' + ctl + '<div class="err-msg"></div></div>';
  };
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
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>' + label; }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }

  /* --------------------------- DỮ LIỆU --------------------------- */
  async function reloadData() {
    const [regions, layers, layerData] = await Promise.all([GeoDB.list('regions'), GeoDB.list('mapLayers'), GeoDB.list('layerData')]);
    state.regions = regions.sort((a, b) => (a.order || 0) - (b.order || 0));
    state.layers = layers.sort((a, b) => (a.order || 0) - (b.order || 0));
    state.layerData = layerData;
    if (!state.layers.some((l) => l.id === state.selLayerId)) state.selLayerId = state.layers.length ? state.layers[0].id : null;
    if (state.selRegionId && !state.regions.some((r) => r.id === state.selRegionId && !r.archived)) state.selRegionId = null;
  }

  /* --------------------------- HIỂN THỊ --------------------------- */
  function renderLayerList() {
    const host = $('mb-layer-list');
    if (!state.layers.length) { host.innerHTML = '<div class="small muted">Chưa có lớp chồng nào. Hãy thêm lớp mới.</div>'; return; }
    host.innerHTML = state.layers.map((l) => {
      const on = l.id === state.selLayerId;
      const n = state.layerData.filter((d) => d.layerId === l.id).length;
      return '<div class="layer-row' + (on ? ' on' : '') + '" data-id="' + esc(l.id) + '" role="button" tabindex="0" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="lic" style="background:' + esc(l.color || '#e9c77a') + '">' + IC(CODE_ICON[l.code] || 'layers') + '</span>' +
        '<div class="lt"><b>' + esc(l.name) + '</b><span>' + esc(l.code || '') + ' · ' + levelCount(l) + ' bậc · ' + n + ' vùng có dữ liệu</span></div>' +
        (l.builtin ? '<span class="pill sand">Mặc định</span>' : '') + '</div>';
    }).join('');
  }

  function renderChips() {
    $('mb-region-chips').innerHTML = activeRegions().map((r) =>
      '<button type="button" class="btn sm ' + (r.id === state.selRegionId ? '' : 'ghost') + '" data-region="' + esc(r.id) + '" aria-pressed="' + (r.id === state.selRegionId ? 'true' : 'false') + '"><span class="dotp" style="background:' + esc(r.color || '#e9c77a') + '"></span>' + esc(r.short || r.name) + '</button>'
    ).join('');
  }

  function renderLegend() {
    const l = curLayer(); const host = $('mb-legend');
    if (!l) { host.innerHTML = ''; return; }
    const n = levelCount(l);
    host.innerHTML = '<span><b style="color:var(--ink)">' + esc(l.name) + ':</b></span>' + Array.from({ length: n }, (_, i) =>
      '<span><i style="background:' + esc(colorAt(l, i)) + '"></i>' + esc(labelAt(l, i) || ('Bậc ' + (i + 1))) + '</span>').join('');
  }

  function renderStatus() {
    const l = curLayer();
    $('mb-status').textContent = l
      ? 'Đang xem trước lớp “' + l.name + '” · ' + levelCount(l) + ' bậc màu · ' + state.layerData.filter((d) => d.layerId === l.id).length + ' vùng có dữ liệu. Chạm vào vùng trên bản đồ để nhập dữ liệu.'
      : 'Chưa có lớp chồng nào được chọn.';
  }

  function renderLayerEditor() {
    const l = curLayer(); const host = $('mb-layer-editor');
    if (!l) {
      host.innerHTML = '<div class="empty"><div class="eic">' + IC('layers') + '</div><b>Chưa có lớp chồng</b><p>Nhấn “Thêm lớp chồng mới” để tạo lớp đầu tiên.</p></div>';
      return;
    }
    const n = levelCount(l);
    const rows = Array.from({ length: n }, (_, i) =>
      '<div class="field"><label for="m-lab-' + i + '">Nhãn bậc ' + (i + 1) + ' *</label><input id="m-lab-' + i + '" type="text" maxlength="48" value="' + esc(labelAt(l, i)) + '" placeholder="VD: 200–500 m"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-pal-' + i + '">Màu bậc ' + (i + 1) + '</label><input id="m-pal-' + i + '" type="color" value="' + esc(colorAt(l, i)) + '" style="height:44px;padding:4px"><div class="err-msg"></div></div>'
    ).join('');
    host.innerHTML = '<div class="flex-between mb12"><h2 style="margin:0;font-size:20px">Thông tin lớp chồng</h2>' +
      (l.builtin ? '<span class="pill sand">' + IC('lock') + 'Lớp mặc định</span>' : '<span class="pill info">Lớp tự tạo</span>') + '</div>' +
      '<form id="ml-form" class="form" novalidate autocomplete="off"><div class="form-grid2">' +
        F('name', 'Tên lớp *', l.name, { attrs: 'maxlength="60" placeholder="VD: Du lịch – dịch vụ"' }) +
        F('code', 'Mã lớp * (chữ thường không dấu)', l.code || '', l.builtin ? { attrs: 'readonly style="opacity:.65" title="Mã lớp mặc định được giữ cố định"' } : { attrs: 'maxlength="16" placeholder="vd: dulich"' }) +
        F('color', 'Màu biểu tượng', l.color || '#e9c77a', { type: 'color', attrs: 'style="height:44px;padding:4px"' }) +
        F('order', 'Thứ tự', l.order || 1, { type: 'number', attrs: 'min="1" max="99" step="1"' }) +
        F('desc', 'Mô tả lớp *', l.description || '', { area: true, rows: 2, wide: true, attrs: 'maxlength="200" placeholder="Lớp này thể hiện điều gì trên bản đồ?"' }) +
        '<div class="kicker" style="grid-column:1/-1;margin-top:6px">Phân bậc màu &amp; nhãn (' + n + ' bậc — vẽ lên bản đồ từ thấp đến cao)</div>' + rows +
      '</div>' +
      '<div class="form-actions mt12"><button type="button" class="btn" data-save-layer>' + IC('check') + 'Lưu thay đổi</button>' +
      (l.builtin ? '<span class="small muted">Lớp mặc định có thể sửa màu và nhãn nhưng không thể xóa.</span>' : '<button type="button" class="btn ghost" data-del-layer style="color:var(--red)">' + IC('trash') + 'Xóa lớp</button>') +
      '</div></form>';
    const form = host.querySelector('#ml-form');
    form.addEventListener('submit', (e) => { e.preventDefault(); saveLayer(); });
    host.querySelector('[data-save-layer]').addEventListener('click', saveLayer);
    const del = host.querySelector('[data-del-layer]'); if (del) del.addEventListener('click', deleteLayer);
  }

  function renderRegionEditor() {
    const host = $('mb-region-editor'); const l = curLayer(); const r = curRegion();
    if (!l) { host.innerHTML = '<h2 style="margin:0 0 8px;font-size:20px">Dữ liệu vùng</h2><div class="small muted">Chọn hoặc tạo một lớp chồng trước.</div>'; return; }
    if (!r) {
      host.innerHTML = '<h2 style="margin:0 0 8px;font-size:20px">Dữ liệu vùng</h2><div class="empty"><div class="eic">' + IC('pin') + '</div><b>Chọn một vùng để nhập dữ liệu</b><p>Chạm trực tiếp vào vùng trên bản đồ hoặc chọn nút vùng ở cột bên trái để nhập giá trị cho lớp “' + esc(l.name) + '”.</p></div>';
      return;
    }
    const n = levelCount(l); const row = dataRow(l.id, r.id);
    const lvl = row ? Math.max(1, Math.min(n, row.level || 1)) : 1;
    const opts = Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '"' + (i + 1 === lvl ? ' selected' : '') + '>' + (i + 1) + ' · ' + esc(labelAt(l, i) || ('Bậc ' + (i + 1))) + '</option>').join('');
    host.innerHTML = '<div class="flex-between mb12"><h2 style="margin:0;font-size:20px">Dữ liệu vùng</h2><span class="pill sand">' + esc(l.name) + '</span></div>' +
      '<div class="flex gap-sm mb12"><span class="dotp" style="background:' + esc(r.color || '#e9c77a') + ';margin-top:6px"></span><div><b>' + esc(r.name) + '</b><div class="tiny muted">' + esc(l.code || '') + ' · ' + (row ? 'đã có dữ liệu' : 'chưa có dữ liệu — lưu để tạo mới') + '</div></div></div>' +
      '<form id="mr-form" class="form" novalidate autocomplete="off">' +
        '<div class="field"><label for="m-val">Giá trị hiển thị *</label><input id="m-val" type="text" maxlength="80" value="' + esc(row ? row.value : '') + '" placeholder="VD: 1.500 m · TB 21°C"><div class="err-msg"></div></div>' +
        '<div class="field mt12"><label for="m-level">Mức phân bậc *</label><select id="m-level">' + opts + '</select><div class="hint" id="mr-preview" style="display:flex;align-items:center;gap:6px"></div><div class="err-msg"></div></div>' +
        '<div class="field mt12"><label for="m-note">Ghi chú / giải thích</label><textarea id="m-note" rows="3" maxlength="300" placeholder="Giải thích ngắn gọn vì sao vùng này ở mức đó">' + esc(row ? row.note : '') + '</textarea><div class="err-msg"></div></div>' +
        '<div class="form-actions mt12"><button type="button" class="btn" data-save-region>' + IC('check') + 'Lưu dữ liệu vùng</button><button type="button" class="btn ghost" data-focus-region>' + IC('target') + 'Phóng tới vùng</button></div>' +
      '</form>';
    const sel = host.querySelector('#m-level');
    const upd = () => {
      const i = Number(sel.value) - 1;
      host.querySelector('#mr-preview').innerHTML = '<i style="width:14px;height:14px;border-radius:4px;display:inline-block;background:' + esc(colorAt(l, i)) + '"></i><span>' + esc(labelAt(l, i) || ('Bậc ' + (i + 1))) + '</span>';
    };
    sel.addEventListener('change', upd); upd();
    host.querySelector('#mr-form').addEventListener('submit', (e) => { e.preventDefault(); saveRegionData(l, r); });
    host.querySelector('[data-save-region]').addEventListener('click', () => saveRegionData(l, r));
    host.querySelector('[data-focus-region]').addEventListener('click', () => { if (mapApi) mapApi.focusRegion(r.id); });
  }

  function renderAll() {
    renderLayerList(); renderChips(); renderLegend(); renderStatus(); renderLayerEditor(); renderRegionEditor();
  }

  /* --------------------------- CHỌN LỚP / VÙNG --------------------------- */
  function selectLayer(id) {
    if (!state.layers.some((l) => l.id === id)) return;
    state.selLayerId = id;
    const l = curLayer();
    if (mapApi && l) { mapApi.setMode(l.code, l.id); mapApi.select(state.selRegionId || null); }
    renderLayerList(); renderLegend(); renderStatus(); renderLayerEditor(); renderRegionEditor();
  }
  function selectRegion(rid) {
    state.selRegionId = rid || null;
    if (mapApi) mapApi.select(state.selRegionId);
    GeoMap.setRegionScene(curRegion());
    renderChips(); renderRegionEditor();
  }

  /* --------------------------- LƯU LỚP CHỒNG --------------------------- */
  async function saveLayer() {
    const l = curLayer(); const form = $('ml-form'); if (!l || !form) return;
    clearErr(form); const bad = makeBad(form);
    const name = valOf(form, 'name'), description = valOf(form, 'desc');
    const code = l.builtin ? String(l.code) : valOf(form, 'code').toLowerCase();
    const order = numOf(form, 'order');
    if (name.length < 3) bad('name', 'Tên lớp cần ít nhất 3 ký tự.');
    if (!l.builtin) {
      if (!/^[a-z0-9_]{2,16}$/.test(code)) bad('code', 'Mã lớp gồm 2–16 ký tự: chữ thường không dấu, số hoặc gạch dưới.');
      else if (state.layers.some((x) => x.id !== l.id && String(x.code || '').toLowerCase() === code)) bad('code', 'Mã lớp này đã được dùng cho lớp khác.');
    }
    if (description.length < 10) bad('desc', 'Mô tả lớp cần ít nhất 10 ký tự.');
    if (!Number.isInteger(order) || order < 1 || order > 99) bad('order', 'Thứ tự là số nguyên từ 1 đến 99.');
    const n = levelCount(l); const labels = [], palette = [];
    for (let i = 0; i < n; i++) {
      const lab = valOf(form, 'lab-' + i);
      if (lab.length < 2) bad('lab-' + i, 'Nhãn bậc ' + (i + 1) + ' cần ít nhất 2 ký tự.');
      labels.push(lab);
      const pal = (form.querySelector('#m-pal-' + i) || { value: '' }).value || '';
      if (!/^#[0-9a-fA-F]{6}$/.test(pal)) bad('pal-' + i, 'Màu bậc ' + (i + 1) + ' không hợp lệ.');
      palette.push(pal);
    }
    if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    const btn = form.querySelector('[data-save-layer]'); busy(btn, true, 'Đang lưu…');
    try {
      const data = { name, code, color: valOf(form, 'color') || l.color || '#e9c77a', order, description, labels, palette };
      const updated = await GeoDB.update('mapLayers', l.id, data);
      await GeoDB.log(user, 'Cập nhật lớp chồng', updated.name);
      GeoApp.toast('Đã lưu lớp chồng', updated.name + ' · ' + n + ' bậc màu', 'ok');
      await reloadData();
      if (mapApi) mapApi.refreshData(state.layers, state.layerData);
      renderAll();
    } catch (err) { busy(btn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
  }

  async function deleteLayer() {
    const l = curLayer(); if (!l) return;
    if (l.builtin) { GeoApp.toast('Không thể xóa lớp mặc định', 'Lớp nền của bản đồ luôn cần thiết cho học sinh. Thầy cô có thể sửa màu và nhãn thay vì xóa.', 'err'); return; }
    const n = state.layerData.filter((d) => d.layerId === l.id).length;
    const ok = await GeoApp.confirm({
      title: 'Xóa lớp chồng?', danger: true, okText: 'Xóa lớp', cancelText: 'Hủy',
      html: 'Xóa lớp <b>' + esc(l.name) + '</b>' + (n ? ' cùng ' + n + ' dòng dữ liệu theo vùng' : '') + '? Hành động này không thể hoàn tác.'
    });
    if (!ok) return;
    try {
      await GeoDB.remove('mapLayers', l.id);
      await GeoDB.removeWhere('layerData', (d) => d.layerId === l.id);
      await GeoDB.log(user, 'Xóa lớp chồng', l.name);
      GeoApp.toast('Đã xóa lớp chồng', l.name, 'ok');
      await reloadData();
      if (mapApi) { mapApi.refreshData(state.layers, state.layerData); const nl = curLayer(); if (nl) mapApi.setMode(nl.code, nl.id); }
      renderAll();
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
  }

  /* --------------------------- THÊM LỚP MỚI --------------------------- */
  function openNewLayerModal() {
    const nextOrder = state.layers.reduce((m, l) => Math.max(m, l.order || 0), 0) + 1;
    let idx = state.layers.length + 1, code = 'lop_' + idx;
    while (state.layers.some((l) => String(l.code || '').toLowerCase() === code)) { idx++; code = 'lop_' + idx; }
    const defPal = ['#6b8f71', '#a8c686', '#e9c77a', '#e08a5a'];
    const defLab = ['Thấp', 'Trung bình', 'Khá cao', 'Cao'];
    const levelRows = defLab.map((lab, i) =>
      '<div class="field"><label for="m-lab-' + i + '">Nhãn bậc ' + (i + 1) + ' *</label><input id="m-lab-' + i + '" type="text" maxlength="48" value="' + lab + '"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-pal-' + i + '">Màu bậc ' + (i + 1) + '</label><input id="m-pal-' + i + '" type="color" value="' + defPal[i] + '" style="height:44px;padding:4px"><div class="err-msg"></div></div>'
    ).join('');
    const body = '<form id="m-form" novalidate autocomplete="off"><div class="form-grid2">' +
      F('name', 'Tên lớp *', '', { attrs: 'maxlength="60" placeholder="VD: Du lịch – dịch vụ"' }) +
      F('code', 'Mã lớp * (chữ thường không dấu)', code, { attrs: 'maxlength="16" placeholder="vd: dulich"' }) +
      F('color', 'Màu biểu tượng', '#4f9d9a', { type: 'color', attrs: 'style="height:44px;padding:4px"' }) +
      F('order', 'Thứ tự', nextOrder, { type: 'number', attrs: 'min="1" max="99" step="1"' }) +
      F('desc', 'Mô tả lớp *', '', { area: true, rows: 2, wide: true, attrs: 'maxlength="200" placeholder="Lớp này thể hiện điều gì trên bản đồ?"' }) +
      '<div class="kicker" style="grid-column:1/-1;margin-top:6px">4 bậc màu &amp; nhãn (có thể sửa lại sau khi tạo)</div>' + levelRows +
      '</div><div class="alert info mt12" style="margin-bottom:0">Sau khi tạo, lớp sẽ có sẵn dữ liệu mức 1 cho tất cả vùng đang hoạt động để thầy cô chỉnh tiếp.</div></form>';
    GeoApp.modal({
      title: 'Thêm lớp chồng mới', wide: true, body,
      footer: '<button type="button" class="btn ghost" data-cancel>Hủy</button><button type="button" class="btn" data-save>Tạo lớp chồng</button>',
      onMount(m) {
        const form = m.querySelector('#m-form'), saveBtn = m.querySelector('[data-save]');
        m.querySelector('[data-cancel]').addEventListener('click', GeoApp.closeModal);
        async function save() {
          clearErr(form); const bad = makeBad(form);
          const name = valOf(form, 'name'), c = valOf(form, 'code').toLowerCase(), description = valOf(form, 'desc');
          const order = numOf(form, 'order');
          if (name.length < 3) bad('name', 'Tên lớp cần ít nhất 3 ký tự.');
          if (!/^[a-z0-9_]{2,16}$/.test(c)) bad('code', 'Mã lớp gồm 2–16 ký tự: chữ thường không dấu, số hoặc gạch dưới.');
          else if (state.layers.some((l) => String(l.code || '').toLowerCase() === c)) bad('code', 'Mã lớp này đã được dùng. Hãy chọn mã khác.');
          if (description.length < 10) bad('desc', 'Mô tả lớp cần ít nhất 10 ký tự.');
          if (!Number.isInteger(order) || order < 1 || order > 99) bad('order', 'Thứ tự là số nguyên từ 1 đến 99.');
          const labels = [], palette = [];
          for (let i = 0; i < 4; i++) {
            const lab = valOf(form, 'lab-' + i);
            if (lab.length < 2) bad('lab-' + i, 'Nhãn bậc ' + (i + 1) + ' cần ít nhất 2 ký tự.');
            labels.push(lab);
            const pal = (form.querySelector('#m-pal-' + i) || { value: '' }).value || '';
            if (!/^#[0-9a-fA-F]{6}$/.test(pal)) bad('pal-' + i, 'Màu bậc ' + (i + 1) + ' không hợp lệ.');
            palette.push(pal);
          }
          if (bad.first()) { GeoApp.toast('Chưa tạo được lớp', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
          busy(saveBtn, true, 'Đang tạo…');
          try {
            const created = await GeoDB.create('mapLayers', { name, code: c, color: valOf(form, 'color') || '#4f9d9a', order, description, labels, palette, builtin: false, active: true });
            const regs = activeRegions();
            for (let i = 0; i < regs.length; i++) await GeoDB.create('layerData', { layerId: created.id, regionId: regs[i].id, value: '—', level: 1, note: '' });
            await GeoDB.log(user, 'Thêm lớp chồng', name + ' (' + c + ')');
            GeoApp.toast('Đã tạo lớp chồng', name + ' · ' + regs.length + ' vùng sẵn sàng nhập dữ liệu.', 'ok');
            GeoApp.closeModal();
            await reloadData();
            if (mapApi) mapApi.refreshData(state.layers, state.layerData);
            selectLayer(created.id);
          } catch (err) { busy(saveBtn, false); GeoApp.toast('Tạo thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
        }
        saveBtn.addEventListener('click', save);
        form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
      }
    });
  }

  /* --------------------------- LƯU DỮ LIỆU VÙNG --------------------------- */
  async function saveRegionData(l, r) {
    const form = $('mr-form'); if (!form) return;
    clearErr(form); const bad = makeBad(form);
    const value = valOf(form, 'val'), level = Number(valOf(form, 'level')), note = valOf(form, 'note');
    const n = levelCount(l);
    if (value.length < 1) bad('val', 'Cần nhập giá trị hiển thị cho vùng này.');
    if (value.length > 80) bad('val', 'Giá trị tối đa 80 ký tự.');
    if (!Number.isInteger(level) || level < 1 || level > n) bad('level', 'Mức phân bậc phải từ 1 đến ' + n + '.');
    if (note.length > 300) bad('note', 'Ghi chú tối đa 300 ký tự.');
    if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    const btn = form.querySelector('[data-save-region]'); busy(btn, true, 'Đang lưu…');
    try {
      const existing = dataRow(l.id, r.id);
      if (existing) await GeoDB.update('layerData', existing.id, { value, level, note });
      else await GeoDB.create('layerData', { layerId: l.id, regionId: r.id, value, level, note });
      const lname = (curLayer() || l).name;
      await GeoDB.log(user, 'Cập nhật dữ liệu lớp chồng', lname + ' · ' + (r.short || r.name) + ' → mức ' + level);
      GeoApp.toast('Đã lưu dữ liệu vùng', (r.short || r.name) + ' · ' + lname + ' → mức ' + level, 'ok');
      await reloadData();
      if (mapApi) mapApi.refreshData(state.layers, state.layerData);
      renderLayerList(); renderLegend(); renderStatus(); renderRegionEditor();
    } catch (err) { busy(btn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : '', 'err'); }
  }

  /* --------------------------- SỰ KIỆN --------------------------- */
  function bindStatic() {
    $('mb-layer-list').addEventListener('click', (e) => {
      const row = e.target.closest('.layer-row[data-id]'); if (!row) return;
      if (row.dataset.id !== state.selLayerId) selectLayer(row.dataset.id);
    });
    $('mb-layer-list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.layer-row[data-id]'); if (!row) return;
      e.preventDefault(); if (row.dataset.id !== state.selLayerId) selectLayer(row.dataset.id);
    });
    $('mb-region-chips').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-region]'); if (!b) return;
      selectRegion(b.dataset.region === state.selRegionId ? null : b.dataset.region);
    });
    $('mb-add-layer').addEventListener('click', openNewLayerModal);
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    await reloadData();
    renderAll();
    const mapEl = $('map'); mapEl.innerHTML = '';
    const l0 = curLayer();
    try {
      mapApi = await GeoMap.create(mapEl, {
        regions: activeRegions(), layers: state.layers, layerData: state.layerData, places: [],
        showPlaces: false, mode: l0 ? l0.code : 'region', layerId: l0 ? l0.id : null,
        onRegionClick: (rid) => selectRegion(rid),
        onTileError: () => { const n = $('mb-tile-note'); n.hidden = false; n.textContent = 'Không tải được nền bản đồ trực tuyến (OpenStreetMap). Màu vùng và dữ liệu lớp chồng vẫn hoạt động bình thường.'; }
      });
    } catch (err) {
      mapEl.innerHTML = '<div class="map-skel"><span>Không tải được bản đồ: ' + esc(err && err.message ? err.message : 'Vui lòng thử lại sau.') + '</span></div>';
    }
    bindStatic();
    setTimeout(() => GeoApp.Buddy.say('Chọn một lớp chồng để xem trước, rồi chạm vào vùng trên bản đồ để nhập giá trị — màu vùng sẽ đổi ngay khi thầy cô lưu!'), 900);
  });
})();

/* Trang teacher-lesson-build.html – Soạn & đăng bài học theo vùng */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const ST_LABEL = { published: 'Đã đăng', draft: 'Bản nháp', archived: 'Lưu trữ' };

  const state = { lessons: [], regions: [], places: [], layers: [], filter: 'all', selId: null, isNew: false, draftRegionId: null };
  let user = null, mapApi = null;

  const regionOf = (id) => state.regions.find((r) => r.id === id) || null;
  const curLesson = () => (state.isNew ? null : state.lessons.find((l) => l.id === state.selId) || null);
  const nextOrder = () => state.lessons.reduce((m, l) => Math.max(m, l.order || 0), 0) + 1;

  async function loadLessons() {
    state.lessons = (await GeoDB.list('lessons')).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  /* --------------------------- BIỂU MẪU --------------------------- */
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

  /* --------------------------- DANH SÁCH --------------------------- */
  function renderList() {
    const pub = state.lessons.filter((l) => l.status === 'published').length;
    const dr = state.lessons.filter((l) => l.status === 'draft').length;
    $('lb-count').textContent = state.lessons.length + ' bài học · ' + pub + ' đang đăng · ' + dr + ' bản nháp';
    const list = state.lessons.filter((l) => state.filter === 'all' || l.status === state.filter);
    if (!list.length) { $('lb-list').innerHTML = '<div class="small muted" style="padding:4px 2px">Không có bài học nào phù hợp bộ lọc.</div>'; return; }
    $('lb-list').innerHTML = list.map((l) => {
      const r = regionOf(l.regionId) || { short: '—' };
      const on = !state.isNew && l.id === state.selId;
      const bg = l.status === 'published' ? 'var(--ok)' : l.status === 'draft' ? 'var(--warn)' : 'var(--err)';
      return '<div class="layer-row' + (on ? ' on' : '') + '" data-id="' + esc(l.id) + '" role="button" tabindex="0" aria-pressed="' + (on ? 'true' : 'false') + '" style="cursor:pointer">' +
        '<span class="lic" style="background:' + bg + '">' + IC('book') + '</span>' +
        '<div class="lt"><b>' + esc(l.title) + '</b><span>' + esc(r.short || r.name || '') + ' · ' + esc(ST_LABEL[l.status] || l.status) + ' · ' + esc(GeoApp.fmtDate(l.updatedAt || l.createdAt)) + '</span></div></div>';
    }).join('');
  }

  /* --------------------------- EDITOR --------------------------- */
  function layerChipsHtml(codes) {
    return state.layers.map((ly) => '<label><input type="checkbox" data-layer="' + esc(ly.code) + '"' + ((codes || []).includes(ly.code) ? ' checked' : '') + '><span>' + esc(ly.name) + '</span></label>').join('');
  }
  function placesChipsHtml(rid, keep) {
    const ps = state.places.filter((p) => p.regionId === rid && p.status !== 'archived').sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!ps.length) return '<span class="small muted">Vùng này chưa có địa danh nào. Thầy cô có thể thêm ở trang “Vùng &amp; địa danh”.</span>';
    return ps.map((p) => '<label><input type="checkbox" data-place="' + esc(p.id) + '"' + ((keep || []).includes(p.id) ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>').join('');
  }

  function editorData() {
    if (state.isNew) {
      const rid = state.draftRegionId || (state.regions.find((r) => !r.archived) || {}).id || '';
      return { isNew: true, title: '', regionId: rid, summary: '', content: '', layerCodes: [], placeIds: [], status: 'draft', order: nextOrder() };
    }
    const l = curLesson();
    return l ? Object.assign({ isNew: false }, l) : null;
  }

  function syncMapPreview(rid) {
    const note = $('lb-map-note'); const r = regionOf(rid);
    GeoMap.setRegionScene(r);
    if (!mapApi) return;
    const ps = r ? state.places.filter((p) => p.regionId === rid && p.status === 'published') : [];
    mapApi.setPlaces(ps, { doneIds: [], pulseId: null });
    if (r) {
      mapApi.focusRegion(rid, { maxZoom: 6 });
      if (note) note.textContent = 'Đang xem vùng ' + r.name + ' · ' + ps.length + ' địa danh đã xuất bản gắn kèm.';
    } else {
      mapApi.resetView();
      if (note) note.textContent = 'Chọn một vùng để xem trước trên bản đồ.';
    }
  }

  function renderEditor() {
    const host = $('lb-editor'); const l = editorData();
    if (!l) {
      host.innerHTML = '<div class="empty"><div class="eic">' + IC('book') + '</div><b>Chưa có bài học nào</b><p>Nhấn “Tạo bài học mới” ở cột bên trái để soạn bài đầu tiên.</p></div>';
      return;
    }
    const regOpts = state.regions.filter((r) => !r.archived || r.id === l.regionId)
      .map((r) => '<option value="' + esc(r.id) + '"' + (r.id === l.regionId ? ' selected' : '') + '>' + esc(r.name) + '</option>').join('');
    const stOpts = [['draft', 'Bản nháp (ẩn với học sinh)'], ['published', 'Đã đăng (hiện trên bản đồ học sinh)'], ['archived', 'Lưu trữ']]
      .map((o) => '<option value="' + o[0] + '"' + (o[0] === (l.status || 'draft') ? ' selected' : '') + '>' + o[1] + '</option>').join('');
    const chars = String(l.content || '').length;

    host.innerHTML = '<div class="flex-between mb12"><div><h2 style="margin:0;font-size:21px">' + (l.isNew ? 'Bài học mới' : 'Chỉnh sửa bài học') + '</h2>' +
      '<p class="small muted" style="margin:4px 0 0">' + (l.isNew ? 'Điền nội dung rồi bấm “Tạo bài học”. Nên lưu ở dạng Bản nháp trước khi đăng cho học sinh.' : 'Cập nhật lần cuối ' + esc(GeoApp.fmtDateTime(l.updatedAt || l.createdAt)) + (l.createdBy ? ' · Người soạn: ' + esc(l.createdBy) : '')) + '</p></div>' +
      (l.isNew ? '<span class="pill warn">Chưa lưu</span>' : GeoApp.statusPill(l.status)) + '</div>' +
      '<form id="ls-form" class="form" novalidate autocomplete="off"><div class="form-grid2">' +
        '<div class="field" style="grid-column:1/-1"><label for="m-title">Tiêu đề bài học *</label><input id="m-title" type="text" maxlength="120" value="' + esc(l.title) + '" placeholder="VD: Thiên nhiên &amp; con người Tây Nguyên"><div class="err-msg"></div></div>' +
        '<div class="field"><label for="m-region">Vùng đất *</label><select id="m-region">' + regOpts + '</select><div class="err-msg"></div></div>' +
        '<div class="field"><label for="m-status">Trạng thái</label><select id="m-status">' + stOpts + '</select><div class="err-msg"></div></div>' +
        '<div class="field"><label for="m-order">Thứ tự hiển thị *</label><input id="m-order" type="number" min="1" max="99" step="1" value="' + esc(l.order || nextOrder()) + '"><div class="err-msg"></div></div>' +
        '<div class="field"><label>Lớp chồng liên quan</label><div class="chips-check" id="m-layers">' + layerChipsHtml(l.layerCodes) + '</div><div class="hint">Học sinh thấy nhãn các lớp này trong bài học để bật nhanh trên bản đồ.</div></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="m-summary">Tóm tắt *</label><textarea id="m-summary" rows="2" maxlength="300" placeholder="Vài câu giới thiệu ngắn hiển thị ở đầu bài học (tối thiểu 20 ký tự)">' + esc(l.summary) + '</textarea><div class="err-msg"></div></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="m-content">Nội dung bài học *</label><textarea id="m-content" rows="9" maxlength="6000" placeholder="Nội dung chi tiết (tối thiểu 80 ký tự). Ngăn cách các đoạn bằng một dòng trống.">' + esc(l.content) + '</textarea>' +
        '<div class="hint">Đã nhập <b id="ls-wc">' + chars + '</b> ký tự — tối thiểu 80 ký tự. Ngăn cách các đoạn bằng một dòng trống.</div><div class="err-msg"></div></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Địa danh gắn kèm</label><div class="chips-check" id="m-places">' + placesChipsHtml(l.regionId, l.placeIds) + '</div><div class="hint">Chỉ hiển thị các địa danh thuộc vùng đã chọn.</div></div>' +
      '</div>' +
      '<div class="form-actions mt12">' +
        '<button type="button" class="btn" data-save>' + IC('check') + (l.isNew ? 'Tạo bài học' : 'Lưu thay đổi') + '</button>' +
        (l.status !== 'published' ? '<button type="button" class="btn info" data-publish>' + IC('send') + 'Lưu &amp; đăng ngay</button>' : '') +
        (!l.isNew ? '<button type="button" class="btn ghost" data-del style="color:var(--red)">' + IC('trash') + 'Xóa bài học</button>' : '') +
      '</div></form>';

    const form = host.querySelector('#ls-form');
    form.addEventListener('submit', (e) => { e.preventDefault(); saveLesson(); });
    host.querySelector('[data-save]').addEventListener('click', () => saveLesson());
    const pubBtn = host.querySelector('[data-publish]'); if (pubBtn) pubBtn.addEventListener('click', () => saveLesson('published'));
    const delBtn = host.querySelector('[data-del]'); if (delBtn) delBtn.addEventListener('click', deleteLesson);
    const content = form.querySelector('#m-content'), wc = form.querySelector('#ls-wc');
    content.addEventListener('input', () => { wc.textContent = content.value.length; });
    form.querySelector('#m-region').addEventListener('change', (e) => {
      const rid = e.target.value;
      if (state.isNew) state.draftRegionId = rid;
      const checked = Array.from(form.querySelectorAll('#m-places input[data-place]:checked')).map((i) => i.dataset.place);
      form.querySelector('#m-places').innerHTML = placesChipsHtml(rid, checked);
      const box = e.target.closest('.field'); box.classList.remove('invalid');
      syncMapPreview(rid);
    });
  }

  function selectLesson(id) {
    state.isNew = false; state.selId = id;
    renderList(); renderEditor();
    const l = curLesson(); syncMapPreview(l ? l.regionId : null);
  }
  function newLesson() {
    state.isNew = true; state.selId = null; state.draftRegionId = null;
    renderList(); renderEditor();
    const l = editorData(); syncMapPreview(l ? l.regionId : null);
    const t = $('m-title'); if (t) { t.focus(); try { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
  }

  /* --------------------------- LƯU / XÓA --------------------------- */
  async function saveLesson(forceStatus) {
    const form = $('ls-form'); if (!form) return;
    clearErr(form); const bad = makeBad(form);
    const title = valOf(form, 'title'), regionId = valOf(form, 'region'), summary = valOf(form, 'summary'), content = valOf(form, 'content');
    const status = forceStatus || valOf(form, 'status') || 'draft', order = numOf(form, 'order');
    if (title.length < 5) bad('title', 'Tiêu đề cần ít nhất 5 ký tự.');
    if (!state.regions.some((r) => r.id === regionId && !r.archived)) bad('region', 'Hãy chọn vùng đất cho bài học.');
    if (summary.length < 20) bad('summary', 'Tóm tắt cần ít nhất 20 ký tự.');
    if (content.length < 80) bad('content', 'Nội dung cần ít nhất 80 ký tự (hiện có ' + content.length + ').');
    if (!Number.isInteger(order) || order < 1 || order > 99) bad('order', 'Thứ tự là số nguyên từ 1 đến 99.');
    if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
    const layerCodes = Array.from(form.querySelectorAll('#m-layers input[data-layer]:checked')).map((i) => i.dataset.layer);
    const placeIds = Array.from(form.querySelectorAll('#m-places input[data-place]:checked')).map((i) => i.dataset.place);
    const data = { title, regionId, summary, content, layerCodes, placeIds, status, order };
    const btn = form.querySelector('[data-save]'); busy(btn, true, 'Đang lưu…');
    try {
      const cur = curLesson();
      if (state.isNew || !cur) {
        data.createdBy = user.name;
        const created = await GeoDB.create('lessons', data);
        await GeoDB.log(user, 'Tạo bài học', created.title + ' (' + (ST_LABEL[created.status] || '') + ')');
        GeoApp.toast('Đã tạo bài học', created.title + ' · ' + (ST_LABEL[created.status] || ''), 'ok');
        state.isNew = false; state.selId = created.id;
      } else {
        const updated = await GeoDB.update('lessons', cur.id, data);
        await GeoDB.log(user, 'Cập nhật bài học', updated.title + ' (' + (ST_LABEL[updated.status] || '') + ')');
        GeoApp.toast('Đã lưu bài học', updated.title + ' · ' + (ST_LABEL[updated.status] || ''), 'ok');
      }
      state.filter = 'all'; $('lb-filter').value = 'all';
      await loadLessons();
      renderList(); renderEditor();
      const saved = curLesson(); syncMapPreview(saved ? saved.regionId : regionId);
    } catch (err) { busy(btn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
  }

  async function deleteLesson() {
    const l = curLesson(); if (!l) return;
    const ok = await GeoApp.confirm({
      title: 'Xóa bài học?', danger: true, okText: 'Xóa bài học', cancelText: 'Hủy',
      html: 'Xóa bài học <b>' + esc(l.title) + '</b>? Học sinh sẽ không còn thấy bài học này trên bản đồ. Hành động không thể hoàn tác — nếu chỉ muốn tạm ẩn, hãy đổi trạng thái sang <b>Lưu trữ</b>.'
    });
    if (!ok) return;
    try {
      await GeoDB.remove('lessons', l.id);
      await GeoDB.log(user, 'Xóa bài học', l.title);
      GeoApp.toast('Đã xóa bài học', l.title, 'ok');
      await loadLessons();
      const next = state.lessons[0] || null;
      if (next) { state.isNew = false; state.selId = next.id; } else { state.isNew = true; state.selId = null; }
      renderList(); renderEditor();
      const cur = curLesson(); syncMapPreview(cur ? cur.regionId : (editorData() || {}).regionId);
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
  }

  /* --------------------------- SỰ KIỆN --------------------------- */
  function bindStatic() {
    $('lb-list').addEventListener('click', (e) => {
      const row = e.target.closest('.layer-row[data-id]'); if (!row) return;
      if (!state.isNew && row.dataset.id === state.selId) return;
      selectLesson(row.dataset.id);
    });
    $('lb-list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.layer-row[data-id]'); if (!row) return;
      e.preventDefault(); selectLesson(row.dataset.id);
    });
    $('lb-filter').addEventListener('change', (e) => { state.filter = e.target.value; renderList(); });
    $('lb-add').addEventListener('click', newLesson);
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    const [regions, places, layers] = await Promise.all([GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('mapLayers')]);
    state.regions = regions.sort((a, b) => (a.order || 0) - (b.order || 0));
    state.places = places;
    state.layers = layers.sort((a, b) => (a.order || 0) - (b.order || 0));
    await loadLessons();
    const first = state.lessons[0] || null;
    if (first) { state.selId = first.id; state.isNew = false; } else { state.isNew = true; state.selId = null; }
    renderList(); renderEditor();
    bindStatic();

    const mapEl = $('lb-map'); mapEl.innerHTML = '';
    try {
      mapApi = await GeoMap.create(mapEl, {
        regions: state.regions.filter((r) => !r.archived), places: state.places.filter((p) => p.status === 'published'),
        layers: state.layers, layerData: [], mode: 'region', mini: true, showPlaces: true,
        onRegionClick: (rid) => { const sel = document.querySelector('#m-region'); if (sel && sel.value !== rid) { sel.value = rid; sel.dispatchEvent(new Event('change', { bubbles: true })); } }
      });
      mapApi.invalidate();
      const cur = curLesson(); syncMapPreview(cur ? cur.regionId : (editorData() || {}).regionId);
    } catch (err) {
      mapEl.innerHTML = '<div class="map-skel"><span>Không tải được bản đồ xem trước.</span></div>';
    }
    setTimeout(() => GeoApp.Buddy.say('Bài học “Đã đăng” hiện ngay trong trang bản đồ của học sinh. Chạm vào một vùng trên bản đồ xem trước để đổi vùng cho bài học!'), 900);
  });
})();

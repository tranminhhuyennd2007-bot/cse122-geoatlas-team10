/* Trang student-layers.html – Lớp chồng kiến thức */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmtTemp = (t) => String(t).replace('.', ',') + '°C';
  const LAYER_ICON = { terrain: 'mountain', climate: 'thermometer', population: 'users', economy: 'chart' };

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const mapEl = $('map'), analysisEl = $('layer-analysis');
    let regions = [], layers = [], layerData = [], visible = [], regionById = {};
    let enabled = new Set(['terrain']), activeCode = 'terrain', selectedId = null;
    let map = null, aiState = null, aiNote = '';

    const layerDef = (code) => layers.find((l) => l.code === code) || null;
    const orderedEnabled = () => layers.filter((l) => enabled.has(l.code));
    const ldOf = (layerId, rid) => layerData.find((d) => d.layerId === layerId && d.regionId === rid) || null;

    /* ---------------- layer panel ---------------- */
    function renderLayerRows() {
      $('layer-rows').innerHTML = layers.map((l) => {
        const on = enabled.has(l.code), isActive = on && activeCode === l.code;
        return '<div class="layer-row' + (on ? ' on' : '') + '">' +
          '<span class="lic" style="background:' + esc(l.color || '#4f9d9a') + '" aria-hidden="true">' + IC(LAYER_ICON[l.code] || 'layers') + '</span>' +
          '<span class="lt"><b>' + esc(l.name) + (isActive ? ' <span class="pill sand" style="margin-left:4px">Đang tô màu</span>' : '') + '</b><span>' + esc(l.description || '') + '</span></span>' +
          '<label class="switch"><input type="checkbox" data-layer="' + esc(l.code) + '"' + (on ? ' checked' : '') + ' aria-label="Bật lớp ' + esc(l.name) + '"><span class="sl"></span></label></div>';
      }).join('');
      $('layer-rows').querySelectorAll('input[data-layer]').forEach((inp) => inp.addEventListener('change', () => toggleLayer(inp.dataset.layer, inp.checked)));
    }

    function renderLegend() {
      const legendEl = $('map-legend');
      if (!map) { legendEl.innerHTML = ''; return; }
      if (!activeCode) {
        legendEl.innerHTML = visible.map((r) => '<span><i class="round" style="background:' + esc(r.color) + '"></i>' + esc(r.short || r.name) + '</span>').join('');
        return;
      }
      const p = map.paletteOf(activeCode);
      legendEl.innerHTML = p.labels.map((l, i) => '<span><i style="background:' + esc(p.palette[i] || '#888') + '"></i>' + esc(l) + '</span>').join('');
    }

    function applyActive() {
      if (map) map.setMode(activeCode || 'region');
      const note = $('layer-active-note');
      if (activeCode) {
        const l = layerDef(activeCode);
        note.textContent = 'Đang tô màu theo lớp: ' + (l ? l.name : activeCode) + ' (lớp bật gần nhất)';
        $('btn-layer-region').classList.add('ghost');
      } else {
        note.textContent = 'Chưa bật lớp nào — tô màu theo vùng';
      }
      renderLegend();
    }

    function setOpacity(v) {
      v = Math.max(35, Math.min(100, Number(v) || 85));
      const pane = mapEl.querySelector('.leaflet-overlay-pane');
      if (pane) pane.style.opacity = (v / 100).toFixed(2);
      $('layer-opacity-val').textContent = v + '%';
    }

    function toggleLayer(code, on) {
      if (on) { enabled.add(code); activeCode = code; }
      else {
        enabled.delete(code);
        if (activeCode === code) { const last = orderedEnabled().slice(-1)[0]; activeCode = last ? last.code : null; }
      }
      renderLayerRows(); applyActive(); renderAnalysis();
      if (on) { const l = layerDef(code); GeoApp.Buddy.say('Đã bật lớp ' + (l ? l.name : code) + ' — bản đồ đang tô màu theo lớp này. Em bấm tiếp lớp khác để so sánh nhé.'); }
    }

    /* ---------------- phân tích vùng ---------------- */
    const terrainWord = (r) => r.sea ? 'biển đảo' : r.elev >= 1000 ? 'núi cao' : r.elev >= 500 ? 'núi và cao nguyên' : r.elev >= 200 ? 'đồi núi thấp' : 'đồng bằng thấp';
    const climateWord = (r) => r.temp < 20 ? 'mát quanh năm' : r.temp < 25 ? 'nền nhiệt trung bình' : 'nóng quanh năm';
    const popWord = (r) => r.pop === 0 ? 'không có dân thường trú' : r.pop >= 800 ? 'dân cư rất đông' : r.pop >= 400 ? 'dân cư khá đông' : r.pop >= 150 ? 'mật độ dân số trung bình' : 'dân cư thưa thớt';

    function synthText(r) {
      const codes = orderedEnabled().map((l) => l.code);
      if (!codes.length) return r.story;
      const parts = [];
      if (enabled.has('terrain')) parts.push('địa hình ' + terrainWord(r) + ' (≈ ' + r.elev + ' m)');
      if (enabled.has('climate')) parts.push('khí hậu ' + climateWord(r) + ' (TB ' + fmtTemp(r.temp) + ', mưa ~' + r.rain + ' mm/năm)');
      if (enabled.has('population')) parts.push(popWord(r) + ' (' + (r.pop ? '~' + r.pop + ' người/km²' : '0 người/km²') + ')');
      if (enabled.has('economy')) parts.push('kinh tế ' + r.econLabel.toLowerCase());
      let s = 'Qua ' + codes.length + ' lớp chồng đang bật, Robinson thấy vùng ' + (r.short || r.name) + ': ' + parts.join('; ') + '.';
      if (enabled.has('terrain') && enabled.has('climate') && !r.sea) {
        s += r.elev >= 500 ? ' Địa hình cao là lý do nhiệt độ trung bình năm chỉ khoảng ' + fmtTemp(r.temp) + '.' : ' Địa hình thấp nên vùng nhận nhiều nhiệt, nhiệt độ trung bình năm ' + fmtTemp(r.temp) + '.';
      }
      if (enabled.has('population') && enabled.has('economy')) {
        s += r.pop >= 400 ? ' Dân cư tập trung đông đi cùng nền kinh tế ' + r.econLabel.toLowerCase() + '.' : ' Dân cư thưa nên kinh tế chủ yếu dựa vào ' + r.econLabel.toLowerCase() + '.';
      }
      return s;
    }

    function renderAnalysis() {
      const r = regionById[selectedId];
      if (!r) {
        analysisEl.innerHTML = '<div class="card"><div style="text-align:center;padding:10px 6px 4px"><div class="eic" style="width:56px;height:56px;border-radius:50%;background:var(--card2);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:var(--yellow)">' + IC('layers') + '</div><h3 style="margin-bottom:6px">Chạm vào một vùng trên bản đồ để phân tích</h3><p class="muted" style="max-width:520px;margin:0 auto 14px">Với mỗi vùng, em sẽ thấy giá trị của từng lớp đang bật (địa hình, khí hậu, dân cư, kinh tế) và nhận xét tổng hợp của Robinson.</p><div class="lesson-chips" style="justify-content:center">' + visible.map((x) => '<button type="button" class="lchip" data-select="' + esc(x.id) + '"><i style="background:' + esc(x.color) + '"></i>' + esc(x.short || x.name) + '</button>').join('') + '</div></div></div>';
        return;
      }
      const list = orderedEnabled();
      const facts = list.map((l) => {
        const d = ldOf(l.id, r.id); if (!d) return '';
        const label = (l.labels || [])[d.level - 1] || ('Mức ' + d.level);
        const color = (l.palette || [])[d.level - 1] || l.color || '#4f9d9a';
        return '<div class="fact"><span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + esc(color) + ';margin-right:5px"></i>' + esc(l.name) + ' · ' + d.level + '/4</span><b>' + esc(d.value) + '</b><small>' + esc(label) + (d.note ? ' — ' + esc(d.note) : '') + '</small></div>';
      }).join('');
      const off = layers.filter((l) => !enabled.has(l.code));
      analysisEl.innerHTML = '<div class="card" style="border-left:8px solid ' + esc(r.color) + '">' +
        '<div class="flex-between"><div><span class="kicker">Phân tích tổng hợp · ' + list.length + '/' + layers.length + ' lớp đang bật</span><h2 style="margin:0 0 4px">' + esc(r.name) + '</h2><p class="small muted" style="margin:0">' + esc(r.geo) + '</p></div>' +
        '<div class="flex gap-sm"><span class="pill sand lg">' + IC('layers') + list.length + '/' + layers.length + ' lớp</span><button type="button" class="btn sm ghost" data-focus="' + esc(r.id) + '">' + IC('target') + 'Thu phóng</button></div></div>' +
        (list.length
          ? '<div class="facts">' + facts + '</div>'
          : '<div class="alert info mt16">' + IC('info') + '<div><b>Em chưa bật lớp chồng nào.</b> Bật ít nhất một lớp ở bảng “Lớp chồng kiến thức” (hoặc bấm nút bên dưới) để xem giá trị từng lớp của vùng này.</div></div>') +
        (off.length ? '<div class="lesson-chips mt12">' + off.map((l) => '<button type="button" class="lchip" data-enable="' + esc(l.code) + '">' + IC('plus') + 'Bật lớp ' + esc(l.name) + '</button>').join('') + '</div>' : '') +
        '<div class="story mt16"><span class="sk">Robinson nhận xét</span><p>' + esc(synthText(r)) + '</p></div>' +
        '</div>';
    }

    function selectRegion(id, opts) {
      opts = opts || {};
      const r = regionById[id]; if (!r) return;
      selectedId = id;
      if (map) { map.select(id); if (opts.focus) map.focusRegion(id); }
      GeoMap.setRegionScene(r);
      renderAnalysis();
      if (opts.scroll) setTimeout(() => { try { analysisEl.scrollIntoView({ block: 'start' }); } catch (e) { /* noop */ } }, 350);
      GeoApp.Buddy.say('Vùng ' + (r.short || r.name) + ': ' + terrainWord(r) + ', ' + popWord(r) + '. Bật thêm lớp chồng để so sánh nhé!');
    }

    analysisEl.addEventListener('click', function (e) {
      const sel = e.target.closest('[data-select]'); if (sel) { selectRegion(sel.dataset.select, { focus: true }); return; }
      const en = e.target.closest('[data-enable]'); if (en) { toggleLayer(en.dataset.enable, true); return; }
      const fo = e.target.closest('[data-focus]'); if (fo && map) map.focusRegion(fo.dataset.focus);
    });

    /* ---------------- AI gợi ý lớp chồng ---------------- */
    function aiSuggest(r) {
      let recs;
      if (r.sea) recs = ['economy'];
      else {
        recs = ['terrain'];
        if (r.elev >= 500) recs.push('climate');
        if (r.pop >= 400) recs.push('population');
        recs.push('economy');
        recs = Array.from(new Set(recs)).slice(0, 3);
      }
      const names = recs.map((c) => (layerDef(c) || {}).name || c);
      const parts = [];
      if (recs.includes('terrain')) parts.push('Độ cao ước tính ' + r.elev + ' m → nên xem lớp Địa hình để thấy dạng địa hình đặc trưng.');
      if (recs.includes('climate')) parts.push('Vùng cao ' + r.elev + ' m, nhiệt độ TB ' + fmtTemp(r.temp) + ' → nên bật lớp Khí hậu để giải thích quy luật độ cao – nhiệt độ.');
      if (recs.includes('population')) parts.push('Mật độ dân số ~' + r.pop + ' người/km² → nên xem lớp Dân cư để thấy dân tập trung ở đâu.');
      if (recs.includes('economy')) parts.push('Thế mạnh kinh tế: ' + r.econLabel.toLowerCase() + ' → nên bật lớp Kinh tế để tổng kết.');
      if (r.sea) parts.push('Vùng biển đảo không có dân thường trú và địa hình đáy biển khó thể hiện trên bản đồ nền → lớp Kinh tế (ngư trường, tuyến hàng hải) là phù hợp nhất.');
      const diff = layers.filter((l) => !recs.includes(l.code)).map((l) => l.name);
      return {
        title: 'Gợi ý lớp chồng cho ' + (r.short || r.name), layers: recs,
        text: 'Nên bật theo thứ tự: ' + names.join(' → ') + ' (' + recs.length + '/' + layers.length + ' lớp). ' + parts.join(' ') + (diff.length ? ' Có thể bỏ qua: ' + diff.join(', ') + '.' : ''),
        explanation: parts.join(' ')
      };
    }

    function aiOutHtml() {
      const r = regionById[selectedId];
      const a = aiState;
      if (!a) return aiNote ? '<div class="ai-step">' + IC('xCircle') + ' ' + esc(aiNote) + '</div>' : '';
      if (a.status === 'error') {
        return '<div class="ai-step">' + IC('check') + ' Đầu vào: yêu cầu “Gợi ý lớp chồng”</div><div class="ai-step" style="color:var(--err)">' + IC('alertTriangle') + ' Kiểm tra dữ liệu: ' + esc(a.text) + '</div>';
      }
      if (a.status === 'processing') {
        const s = a.step, rn = r ? (r.short || r.name) : '';
        return '<div class="ai-step">' + (s > 1 ? IC('check') : '<span class="spinner sm"></span>') + ' Đầu vào: vùng ' + esc(rn) + ' · ' + enabled.size + ' lớp đang bật</div>' +
          '<div class="ai-step">' + (s > 2 ? IC('check') : s === 2 ? '<span class="spinner sm"></span>' : '<span class="spinner sm" style="opacity:.3"></span>') + ' Kiểm tra dữ liệu 4 lớp của vùng (đủ địa hình, khí hậu, dân cư, kinh tế)</div>' +
          '<div class="ai-step">' + (s === 3 ? '<span class="spinner sm"></span>' : '<span class="spinner sm" style="opacity:.3"></span>') + ' Đang xử lý và soạn gợi ý…</div>';
      }
      const tags = { result: '', accepted: 'Đã chấp nhận ✓', edited: 'Đã chỉnh sửa ✓' };
      let body;
      if (a.status === 'editing') {
        body = '<textarea id="ai-edit-text" rows="5" aria-label="Chỉnh sửa ghi chú gợi ý">' + esc(a.text) + '</textarea>' +
          '<div class="form-actions"><button type="button" class="btn sm ok" data-ai="save-edit">Lưu chỉnh sửa</button><button type="button" class="btn sm ghost" data-ai="cancel-edit">Hủy</button></div>';
      } else {
        body = '<p>' + esc(a.text) + '</p><div class="fb-block" style="margin-bottom:10px"><b>Vì sao trợ lý gợi ý như vậy?</b>' + esc(a.explanation) + '</div>' +
          (a.status === 'result'
            ? '<div class="form-actions"><button type="button" class="btn sm ok" data-ai="accept">' + IC('check') + 'Chấp nhận</button><button type="button" class="btn sm ghost" data-ai="edit">' + IC('edit') + 'Chỉnh sửa</button><button type="button" class="btn sm danger-ghost" data-ai="reject">' + IC('x') + 'Từ chối</button></div>'
            : '<div class="flex gap-sm"><span class="pill ok">' + tags[a.status] + '</span><span class="small muted">' + (a.status === 'accepted' ? 'Các lớp được gợi ý đã được bật trên bản đồ.' : 'Em có thể bấm lại nút gợi ý ở trên.') + '</span></div>');
      }
      return '<div class="ai-card"><h4>' + esc(a.title) + '</h4>' + body + '</div>';
    }

    function refreshAi() {
      const out = $('ai-out'); if (!out) return;
      out.innerHTML = aiOutHtml();
      const btn = $('btn-ai'); if (btn) btn.disabled = !!(aiState && aiState.status === 'processing');
    }

    async function runAI() {
      if (aiState && aiState.status === 'processing') return;
      aiNote = '';
      const r = regionById[selectedId];
      if (!r) {
        aiState = { status: 'error', text: 'Em chưa chọn vùng nào. Hãy chạm vào một vùng trên bản đồ (hoặc chọn nhanh ở thẻ phân tích) rồi thử lại.' };
        refreshAi();
        GeoApp.toast('Cần chọn vùng trước', 'Trợ lý cần biết em muốn phân tích vùng nào.', 'info');
        return;
      }
      aiState = { status: 'processing', step: 1 };
      refreshAi();
      await sleep(350); if (!aiState || aiState.status !== 'processing') return;
      aiState.step = 2; refreshAi();
      await sleep(420); if (!aiState || aiState.status !== 'processing') return;
      aiState.step = 3; refreshAi();
      await sleep(750); if (!aiState || aiState.status !== 'processing') return;
      aiState = Object.assign({ status: 'result', step: 4 }, aiSuggest(r));
      refreshAi();
      GeoApp.Buddy.say('Anh gợi ý em nên bật các lớp: ' + aiState.layers.map((c) => (layerDef(c) || {}).name || c).join(', ') + '. Em xem rồi Chấp nhận hoặc Chỉnh sửa nhé!');
    }

    $('ai-out').addEventListener('click', function (e) {
      const b = e.target.closest('[data-ai]'); if (!b || !aiState) return;
      const act = b.dataset.ai;
      if (act === 'accept') {
        if (aiState.layers && aiState.layers.length) {
          enabled = new Set(aiState.layers); activeCode = aiState.layers[0];
          renderLayerRows(); applyActive(); renderAnalysis();
          GeoApp.toast('Đã áp dụng gợi ý', 'Đã bật ' + aiState.layers.length + ' lớp và tô màu theo lớp “' + ((layerDef(activeCode) || {}).name || activeCode) + '”.', 'ok');
        }
        aiState.status = 'accepted'; refreshAi();
      } else if (act === 'edit') { aiState.status = 'editing'; refreshAi(); const ta = $('ai-edit-text'); if (ta) ta.focus(); }
      else if (act === 'cancel-edit') { aiState.status = 'result'; refreshAi(); }
      else if (act === 'save-edit') {
        const ta = $('ai-edit-text'); const v = ta ? ta.value.trim() : '';
        if (v.length < 10) { GeoApp.toast('Nội dung quá ngắn', 'Em hãy viết ít nhất 10 ký tự trước khi lưu.', 'err'); if (ta) ta.focus(); return; }
        aiState.text = v; aiState.status = 'edited'; refreshAi();
        GeoApp.toast('Đã lưu chỉnh sửa', 'Ghi chú phân tích đã được cập nhật theo cách diễn đạt của em.', 'ok');
      } else if (act === 'reject') {
        aiState = null; aiNote = 'Đã từ chối gợi ý gần nhất. Em có thể bấm lại nút gợi ý bất cứ lúc nào.';
        refreshAi(); GeoApp.toast('Đã từ chối gợi ý', 'Em vẫn có thể tự bật/tắt các lớp theo ý mình.', 'info');
      }
    });
    $('btn-ai').addEventListener('click', runAI);
    $('ai-head').innerHTML = IC('sparkles') + 'Trợ lý lớp chồng <span class="ai-tag">AI mô phỏng</span>';

    /* ---------------- KHỞI ĐỘNG ---------------- */
    try {
      const res = await Promise.all([GeoDB.list('regions'), GeoDB.list('mapLayers'), GeoDB.list('layerData')]);
      regions = res[0]; layers = (res[1] || []).filter((l) => l.active !== false).slice().sort((a, b) => (a.order || 0) - (b.order || 0)); layerData = res[2];
      visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
      visible.forEach((r) => { regionById[r.id] = r; });
      if (!layers.find((l) => l.code === activeCode)) { activeCode = layers.length ? layers[0].code : null; enabled = new Set(activeCode ? [activeCode] : []); }
      renderLayerRows();

      mapEl.innerHTML = '';
      map = await GeoMap.create(mapEl, {
        regions: visible, layers, layerData, places: [], mode: activeCode || 'region', showPlaces: false,
        onRegionClick: (id) => selectRegion(id, { focus: false }),
        onTileError: function () {
          const n = $('tile-note'); n.hidden = false;
          n.innerHTML = IC('cloud') + '<div><b>Không tải được ảnh nền bản đồ (có thể do ngoại tuyến).</b><br>Các lớp màu và phân tích vùng vẫn hoạt động bình thường.</div>';
          $('map-status').textContent = 'Nền bản đồ ngoại tuyến · Các lớp màu vẫn hoạt động';
        }
      });
      applyActive(); map.resize(); setOpacity(85);

      $('layer-opacity').addEventListener('input', (e) => setOpacity(e.target.value));
      $('btn-reset-view').addEventListener('click', () => { if (map) map.resetView(); });
      $('btn-layer-region').addEventListener('click', () => { enabled = new Set(); activeCode = null; renderLayerRows(); applyActive(); renderAnalysis(); GeoApp.toast('Đã tắt tất cả lớp', 'Bản đồ đang tô màu theo 9 vùng đất.', 'info'); });
      window.addEventListener('resize', GeoApp.debounce(() => { if (map) map.resize(); }, 200));

      renderAnalysis();
      const p = GeoApp.param('region');
      if (p && regionById[p]) selectRegion(p, { focus: true });
      else setTimeout(() => GeoApp.Buddy.say('Bật thêm lớp chồng ở bảng bên trái rồi chạm vào một vùng trên bản đồ để xem phân tích nhé!'), 900);
    } catch (e) {
      console.error(e);
      mapEl.innerHTML = '<div class="map-skel"><b style="color:var(--ink)">Không tải được bản đồ</b><span>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</span><button class="btn sm" onclick="location.reload()">Thử lại</button></div>';
      analysisEl.innerHTML = '<div class="error-state"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được dữ liệu phân tích</b><p>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</p><button class="btn sm" onclick="location.reload()">Thử lại</button></div>';
    }
  });
})();

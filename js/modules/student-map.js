/* Trang student-map.html – Bản đồ khám phá của học sinh */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const fmtTemp = (t) => String(t).replace('.', ',') + '°C';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LAYER_ICON = { terrain: 'mountain', climate: 'thermometer', population: 'users', economy: 'chart' };
  const MODE_NOTE = {
    region: 'Màu sắc thể hiện 9 vùng kinh tế – địa lý.',
    terrain: 'Lớp Địa hình: màu càng đậm, địa hình càng cao.',
    climate: 'Lớp Khí hậu: màu càng đỏ, nhiệt độ trung bình năm càng cao.',
    population: 'Lớp Dân cư: màu càng sáng/đỏ, mật độ dân số càng cao.',
    economy: 'Lớp Kinh tế: màu thể hiện tính chất kinh tế nổi bật của vùng.'
  };

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const mapEl = $('map'), detail = $('region-detail'), zlist = $('zlist'), legendEl = $('map-legend');

    let regions = [], places = [], lessons = [], quizResults = [], layers = [], layerData = [], progress = [];
    let visible = [], regionById = {}, foundRegions = new Set(), foundPlaces = new Set(), bestQuiz = {};
    let map = null, mode = 'region', selectedId = null, provinces = [], searchIndex = [];
    let aiState = null, aiRejectedNote = false;

    /* ---------------- helpers ---------------- */
    const layerDef = (code) => layers.find((l) => l.code === code) || null;
    const layerName = (code) => { const l = layerDef(code); return l ? l.name : code; };
    const quizOfRegion = (rid) => GeoDBQuiz.filter((q) => q.regionId === rid);
    let GeoDBQuiz = [];

    function showTileNote() {
      const n = $('tile-note'); n.hidden = false;
      n.innerHTML = IC('cloud') + '<div><b>Không tải được ảnh nền bản đồ (có thể do ngoại tuyến).</b><br>Em vẫn có thể chạm vào các vùng, xem chi tiết và làm quiz bình thường.</div>';
      $('map-status').textContent = 'Nền bản đồ ngoại tuyến · Lớp vùng vẫn hoạt động';
    }

    function renderLegend() {
      if (!map) { legendEl.innerHTML = ''; return; }
      if (mode === 'region') {
        legendEl.innerHTML = visible.map((r) => '<span><i class="round" style="background:' + esc(r.color) + '"></i>' + esc(r.short || r.name) + '</span>').join('');
      } else {
        const p = map.paletteOf(mode);
        legendEl.innerHTML = p.labels.map((l, i) => '<span><i style="background:' + esc(p.palette[i] || '#888') + '"></i>' + esc(l) + '</span>').join('');
      }
    }

    function renderProgress() {
      const done = visible.filter((r) => foundRegions.has(r.id)).length, total = visible.length || 1;
      $('side-progress-text').textContent = 'Đã mở khóa ' + done + '/' + visible.length + ' vùng đất';
      $('side-progress-bar').style.width = Math.round(100 * done / total) + '%';
      $('map-progress-pill').innerHTML = '<span class="pill sand lg">' + IC('compass') + done + '/' + visible.length + ' vùng đã mở khóa</span><span class="pill purple lg">' + IC('pin') + foundPlaces.size + '/' + places.length + ' địa danh</span>';
    }

    function renderZlist() {
      if (!visible.length) { zlist.innerHTML = '<div class="empty"><div class="eic">' + IC('map') + '</div><b>Chưa có vùng nào</b><p>Quản trị viên chưa bật hiển thị vùng đất nào.</p></div>'; return; }
      zlist.innerHTML = '<div class="zhead"><span>9 vùng đất</span><span>★ đã mở khóa</span></div>' + visible.map((r) => {
        const done = foundRegions.has(r.id), on = selectedId === r.id;
        const quizCount = quizOfRegion(r.id).length;
        return '<button type="button" class="zcard' + (on ? ' on' : '') + '" data-id="' + esc(r.id) + '"><span class="zdot" style="background:' + esc(r.color) + '"></span><span class="zn"><b>' + esc(r.short || r.name) + '</b><span>' + (r.sea ? 'Biển đảo' : '≈ ' + r.elev + ' m') + ' · ' + fmtTemp(r.temp) + ' · ' + quizCount + ' câu quiz</span></span><span class="zst ' + (done ? 't-ok' : 'muted') + '" title="' + (done ? 'Đã mở khóa' : 'Chưa mở khóa') + '">' + (done ? '★' : '○') + '</span></button>';
      }).join('');
      zlist.querySelectorAll('.zcard').forEach((b) => b.addEventListener('click', () => selectRegion(b.dataset.id, { focus: true, scroll: true })));
    }

    function applyMode(m, opts) {
      mode = m;
      if (map) map.setMode(m);
      $('mode-seg').querySelectorAll('button').forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      $('mode-note').textContent = MODE_NOTE[m] || 'Lớp chồng kiến thức.';
      renderLegend();
      detail.querySelectorAll('.lchip[data-layer]').forEach((c) => c.classList.toggle('on', c.dataset.layer === m));
      const note = $('overlay-note');
      const isLessonLayer = ['terrain', 'climate', 'population', 'economy'].includes(m) && mode !== 'region';
      if (isLessonLayer) {
        note.hidden = false;
        note.innerHTML = IC('layers') + '<div><b>Đang bật lớp chồng “' + esc(layerName(m)) + '” trên bản đồ.</b> ' + (opts && opts.why ? esc(opts.why) : 'Bấm lại chip để tắt, hoặc chọn “Vùng miền” để quay về màu theo vùng.') + '</div>';
      } else note.hidden = true;
    }

    /* ---------------- AI (mô phỏng theo luật) ---------------- */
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
      const names = recs.map(layerName);
      const parts = [];
      if (recs.includes('terrain')) parts.push('Độ cao trung bình ước tính ' + r.elev + ' m nên lớp Địa hình giúp thấy rõ dạng địa hình của vùng.');
      if (recs.includes('climate')) parts.push('Vùng cao khoảng ' + r.elev + ' m nên nhiệt độ trung bình chỉ ' + fmtTemp(r.temp) + ' — xem cùng lớp Khí hậu để thấy quan hệ độ cao – nhiệt độ.');
      if (recs.includes('population')) parts.push('Mật độ dân số ước tính ~' + r.pop + ' người/km² nên lớp Dân cư cho thấy sức hút dân cư của vùng.');
      if (recs.includes('economy')) parts.push('Kinh tế nổi bật là ' + r.econLabel.toLowerCase() + ' — lớp Kinh tế tóm tắt thế mạnh của vùng.');
      if (r.sea) parts[0] = 'Vùng biển đảo không có dân cư thường trú và địa hình đáy biển khó thể hiện trên bản đồ nền, nên lớp Kinh tế (ngư trường, tuyến hàng hải) là phù hợp nhất.';
      return {
        kind: 'suggest', layers: recs,
        title: 'Gợi ý lớp chồng nên xem cho ' + (r.short || r.name),
        text: 'Nên bật lần lượt: ' + names.join(' → ') + '. ' + parts.join(' ') + ' Em hãy mở lớp “' + names[0] + '” trước tiên.',
        explanation: parts.join(' ')
      };
    }
    function aiSummarize(r) {
      const txt = r.name + ' — ' + r.geo + ' Khí hậu: ' + r.climate + ' Kinh tế: ' + r.econ + ' Công cụ gắn với vùng là “' + r.gadget + '”.';
      return {
        kind: 'summarize', layers: [],
        title: 'Tóm tắt vùng ' + (r.short || r.name),
        text: txt,
        explanation: 'Bản tóm tắt được ghép tự động từ dữ liệu mô tả của vùng (vị trí, khí hậu, kinh tế, công cụ). Em nên đối chiếu với các lớp chồng trên bản đồ để ghi nhớ sâu hơn.'
      };
    }

    function aiOutHtml() {
      const r = regionById[selectedId]; if (!r) return '';
      const a = aiState && aiState.regionId === r.id ? aiState : null;
      if (!a) {
        return aiRejectedNote ? '<div class="ai-step">' + IC('xCircle') + ' Đã từ chối gợi ý gần nhất. Em có thể bấm lại bất cứ lúc nào.</div>' : '';
      }
      if (a.status === 'processing') {
        const s = a.step;
        return '<div class="ai-step">' + (s > 1 ? IC('check') : '<span class="spinner sm"></span>') + ' Đầu vào: yêu cầu “' + (a.kind === 'suggest' ? 'Gợi ý lớp chồng' : 'Tóm tắt vùng') + '” cho vùng ' + esc(r.short || r.name) + '</div>' +
          '<div class="ai-step">' + (s > 2 ? IC('check') : s === 2 ? '<span class="spinner sm"></span>' : '<span class="spinner sm" style="opacity:.3"></span>') + ' Kiểm tra dữ liệu: vùng có đủ thông tin địa hình, khí hậu, kinh tế, dân cư</div>' +
          '<div class="ai-step">' + (s === 3 ? '<span class="spinner sm"></span>' : '<span class="spinner sm" style="opacity:.3"></span>') + ' Đang xử lý và soạn kết quả…</div>';
      }
      const statusTags = { result: '', accepted: 'Đã chấp nhận ✓', edited: 'Đã chỉnh sửa ✓' };
      let body;
      if (a.status === 'editing') {
        body = '<textarea id="ai-edit-text" rows="5" aria-label="Chỉnh sửa nội dung gợi ý">' + esc(a.text) + '</textarea>' +
          '<div class="form-actions"><button type="button" class="btn sm ok" data-act="ai-save-edit">Lưu chỉnh sửa</button><button type="button" class="btn sm ghost" data-act="ai-cancel-edit">Hủy</button></div>';
      } else {
        body = '<p>' + esc(a.text) + '</p>' +
          '<div class="fb-block" style="margin-bottom:10px"><b>Vì sao trợ lý gợi ý như vậy?</b>' + esc(a.explanation) + '</div>' +
          (a.status === 'result'
            ? '<div class="form-actions"><button type="button" class="btn sm ok" data-act="ai-accept">' + IC('check') + 'Chấp nhận</button><button type="button" class="btn sm ghost" data-act="ai-edit">' + IC('edit') + 'Chỉnh sửa</button><button type="button" class="btn sm danger-ghost" data-act="ai-reject">' + IC('x') + 'Từ chối</button></div>'
            : '<div class="flex gap-sm"><span class="pill ok">' + statusTags[a.status] + '</span>' + (a.status === 'accepted' && a.kind === 'suggest' ? '<span class="small muted">Lớp “' + esc(layerName(a.layers[0])) + '” đang bật trên bản đồ.</span>' : '<span class="small muted">Em có thể hỏi lại bằng nút phía trên.</span>') + '</div>');
      }
      return '<div class="ai-card"><h4>' + esc(a.title) + '</h4>' + body + '</div>';
    }

    function refreshAi() {
      const out = detail.querySelector('#ai-out'); if (!out) return;
      out.innerHTML = aiOutHtml();
      const busy = aiState && aiState.status === 'processing';
      detail.querySelectorAll('[data-act="ai-suggest"], [data-act="ai-summarize"]').forEach((b) => { b.disabled = !!busy; });
    }

    async function runAI(kind) {
      const r = regionById[selectedId]; if (!r) return;
      if (aiState && aiState.status === 'processing') return;
      aiRejectedNote = false;
      aiState = { regionId: r.id, kind, status: 'processing', step: 1 };
      refreshAi();
      await sleep(350);
      if (!aiState || aiState.status !== 'processing') return;
      aiState.step = 2; refreshAi();
      await sleep(420);
      if (!aiState || aiState.status !== 'processing') return;
      aiState.step = 3; refreshAi();
      await sleep(750);
      if (!aiState || aiState.status !== 'processing') return;
      const res = kind === 'suggest' ? aiSuggest(r) : aiSummarize(r);
      aiState = Object.assign({ regionId: r.id, status: 'result', step: 4 }, res);
      refreshAi();
      GeoApp.Buddy.say(kind === 'suggest' ? 'Anh gợi ý các lớp chồng phù hợp với vùng này. Em xem rồi Chấp nhận hoặc Chỉnh sửa nhé!' : 'Anh đã tóm tắt vùng này từ dữ liệu. Em đọc kỹ và chỉnh sửa nếu muốn nhé!');
    }

    /* ---------------- render chi tiết vùng ---------------- */
    function zheroHtml(r) {
      const idx = visible.indexOf(r), order = String(idx + 1).padStart(2, '0');
      const found = foundRegions.has(r.id), best = bestQuiz[r.id];
      const rPlaces = places.filter((p) => p.regionId === r.id);
      const foundHere = rPlaces.filter((p) => foundPlaces.has(p.id)).length;
      return '<div class="zhero" style="--zc:' + esc(r.color) + '">' +
        '<div class="zhead-row"><div><span class="kicker">Vùng ' + order + ' · ' + (r.sea ? 'Biển đảo' : 'Đất liền') + ' · ' + foundHere + '/' + rPlaces.length + ' địa danh đã khám phá</span>' +
        '<h2>' + esc(r.name) + '</h2><p class="zsub">' + esc(r.geo) + '</p></div>' +
        '<div class="zactions">' + (best ? '<span class="pill ok lg">' + IC('award') + 'Quiz tốt nhất ' + best.score + '/' + best.total + '</span>' : '<span class="pill muted lg">' + IC('quiz') + 'Chưa làm quiz vùng này</span>') +
        '<button type="button" class="btn sm ghost" data-act="focus-region" data-region="' + esc(r.id) + '">' + IC('target') + 'Thu phóng vùng</button></div></div>' +
        '<div class="zhero-media"><figure><img src="' + esc(r.image) + '" alt="' + esc(r.imageCaption || r.name) + '" loading="lazy"><figcaption>' + esc(r.imageCaption || '') + '</figcaption></figure>' +
        '<div class="gadget"><span class="gk">Công cụ của Robinson</span><b>' + IC(found ? 'unlock' : 'lock') + esc(r.gadget) + '</b><p>' + esc(r.gadgetDesc || '') + '</p>' +
        (found
          ? '<span class="found-tag">' + IC('checkCircle') + 'Đã mở khóa vùng này bằng “' + esc(r.gadget) + '”</span>'
          : '<button type="button" class="btn sm" data-act="use-gadget" data-region="' + esc(r.id) + '">' + IC('compass') + 'Dùng ' + esc(r.gadget) + ' để khám phá</button>') +
        '</div></div>' +
        '<div class="facts">' +
        '<div class="fact"><span>Độ cao</span><b>' + esc(r.elevLabel) + '</b></div>' +
        '<div class="fact"><span>Khí hậu</span><b>' + esc(r.climate) + '</b></div>' +
        '<div class="fact"><span>Nhiệt độ TB năm</span><b>' + fmtTemp(r.temp) + '</b><small>Mưa khoảng ' + r.rain + ' mm/năm</small></div>' +
        '<div class="fact"><span>Mật độ dân số (ước tính)</span><b>' + (r.pop ? '~' + r.pop + ' người/km²' : 'Không có dân thường trú') + '</b></div>' +
        '<div class="fact"><span>Cây trồng, vật nuôi</span><b>' + esc(r.crops || '—') + '</b></div>' +
        '<div class="fact"><span>Cảng biển &amp; giao thông</span><b>' + esc(r.ports || '—') + '</b></div>' +
        '<div class="fact"><span>Kinh tế nổi bật</span><b>' + esc(r.econLabel) + '</b><small>' + esc(r.econ) + '</small></div>' +
        '<div class="fact" id="fact-weather"><span>Thời tiết hôm nay</span><b class="muted">Đang lấy dữ liệu…</b><small>Theo vị trí trung tâm vùng</small></div>' +
        '</div>' +
        '<div class="story"><span class="sk">Robinson kể lại</span><p>' + esc(r.story) + '</p></div>' +
        '</div>';
    }

    function loadWeather(r) {
      const box = $('fact-weather'); if (!box) return;
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 4000);
      fetch('https://api.open-meteo.com/v1/forecast?latitude=' + r.center[0] + '&longitude=' + r.center[1] + '&current=temperature_2m,wind_speed_10m&timezone=Asia%2FBangkok', { signal: ctl.signal })
        .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then((j) => {
          clearTimeout(timer);
          const cur = j && j.current; const el = $('fact-weather'); if (!cur || !el || selectedId !== r.id) return;
          el.querySelector('b').classList.remove('muted');
          el.querySelector('b').textContent = fmtTemp(Math.round(cur.temperature_2m * 10) / 10) + ' · gió ' + Math.round(cur.wind_speed_10m) + ' km/h';
          el.querySelector('small').textContent = 'Nguồn: Open-Meteo (theo vị trí trung tâm vùng)';
        })
        .catch(() => {
          clearTimeout(timer);
          const el = $('fact-weather'); if (!el || selectedId !== r.id) return;
          el.querySelector('b').textContent = 'Không có dữ liệu trực tuyến';
          el.querySelector('small').textContent = 'Trung bình năm của vùng: ' + fmtTemp(r.temp);
        });
    }

    function placesHtml(r) {
      const ps = places.filter((p) => p.regionId === r.id);
      if (!ps.length) return '<div class="zsection"><h3>' + IC('pin') + 'Địa danh trong vùng</h3><div class="empty"><div class="eic">' + IC('pin') + '</div><b>Vùng biển đảo chưa có địa danh lẻ</b><p>Vùng này được khám phá ở cấp quần đảo. Em hãy dùng công cụ của Robinson và làm quiz để ghi nhớ nhé.</p></div></div>';
      return '<div class="zsection"><h3>' + IC('pin') + 'Địa danh trong vùng <span class="pill sand">' + ps.filter((p) => foundPlaces.has(p.id)).length + '/' + ps.length + ' đã khám phá</span></h3><div class="places">' + ps.map((p) => {
        const done = foundPlaces.has(p.id);
        return '<div class="pcard' + (done ? ' done' : '') + '"><div class="ptop"><h4>' + esc(p.name) + '</h4><span class="elev">' + esc(p.elev) + '</span></div>' +
          '<p>' + esc(p.desc) + '</p>' +
          '<div class="pmeta"><b>' + esc((p.gadget || '').replace(/^.*$/, 'Vật phẩm: $&')) + '</b> — ' + esc(p.gadgetDesc || '') + '</div>' +
          '<div class="pmeta">Khí hậu: ' + esc(p.climate || '—') + ' · Cảng: ' + esc(p.ports || '—') + '</div>' +
          '<div class="flex gap-sm mt8">' + (done
            ? '<span class="pill ok">' + IC('checkCircle') + 'Đã khám phá</span><button type="button" class="btn xs ghost" data-act="explore-place" data-place="' + esc(p.id) + '">' + IC('target') + 'Xem trên bản đồ</button>'
            : '<button type="button" class="btn sm" data-act="explore-place" data-place="' + esc(p.id) + '">' + IC('compass') + 'Khám phá địa danh</button>') +
          '</div></div>';
      }).join('') + '</div></div>';
    }

    function lessonsHtml(r) {
      const ls = lessons.filter((l) => l.regionId === r.id);
      if (!ls.length) return '';
      return '<div class="zsection"><h3>' + IC('book') + 'Bài học gắn với bản đồ</h3><div class="stack">' + ls.map((l) => {
        const chips = (l.layerCodes || []).filter((c) => layerDef(c)).map((c) => '<button type="button" class="lchip' + (mode === c ? ' on' : '') + '" data-act="layer" data-layer="' + esc(c) + '" aria-pressed="' + (mode === c ? 'true' : 'false') + '"><i style="background:' + esc((layerDef(c) || {}).color || '#e9c77a') + '"></i>' + esc(layerName(c)) + '</button>').join('');
        const pNames = (l.placeIds || []).map((pid) => (places.find((p) => p.id === pid) || {}).name).filter(Boolean);
        return '<div class="lesson-item" data-lesson="' + esc(l.id) + '"><h4>' + esc(l.title) + '</h4><p>' + esc(l.summary) + '</p>' +
          '<div class="lesson-chips">' + chips + (pNames.length ? '<span class="lchip" style="cursor:default">' + IC('pin') + esc(pNames.join(', ')) + '</span>' : '') + '</div>' +
          '<div class="lcontent" hidden>' + esc(l.content) + '</div>' +
          '<div class="mt12"><button type="button" class="btn sm ghost" data-act="toggle-lesson" data-lesson="' + esc(l.id) + '" aria-expanded="false">' + IC('book') + 'Đọc bài học</button></div></div>';
      }).join('') + '</div></div>';
    }

    function quizCtaHtml(r) {
      const qs = quizOfRegion(r.id), best = bestQuiz[r.id];
      return '<div class="zsection"><div class="card tight flex-between" style="border-style:dashed">' +
        '<div class="flex gap-sm"><span class="avatar" style="background:var(--info);color:#04222b">' + IC('quiz') + '</span><div><b>Kiểm tra nhanh vùng ' + esc(r.short || r.name) + '</b><div class="small muted">' + qs.length + ' câu hỏi trắc nghiệm, đúng/sai và nhận diện ảnh · có giải thích ngay sau mỗi câu' + (best ? ' · Điểm tốt nhất: ' + best.score + '/' + best.total : '') + '</div></div></div>' +
        '<a class="btn info" href="student-quiz.html?region=' + encodeURIComponent(r.id) + '">' + IC('play') + 'Làm quiz vùng này</a></div></div>';
    }

    function aiHtml(r) {
      return '<div class="zsection"><h3>' + IC('sparkles') + 'Trợ lý AI của Robinson <span class="pill sand">Mô phỏng</span></h3>' +
        '<div class="ai-box"><div class="ai-head">' + IC('sparkles') + 'Trợ lý học tập <span class="ai-tag">AI mô phỏng theo luật</span></div>' +
        '<p>Trợ lý không gửi dữ liệu ra ngoài: câu trả lời được tạo từ chính dữ liệu của vùng. Em chọn một yêu cầu, xem kết quả rồi <b>Chấp nhận</b>, <b>Chỉnh sửa</b> hoặc <b>Từ chối</b>.</p>' +
        '<div class="btn-group"><button type="button" class="btn sm" data-act="ai-suggest">' + IC('layers') + 'Gợi ý lớp chồng nên xem</button><button type="button" class="btn sm ghost" data-act="ai-summarize">' + IC('file') + 'Tóm tắt vùng này</button></div>' +
        '<div class="ai-out" id="ai-out" aria-live="polite"></div></div></div>';
    }

    function renderDetail() {
      const r = regionById[selectedId];
      if (!r) {
        detail.innerHTML = '<div class="card" style="text-align:center;padding:38px 22px"><div class="eic" style="width:58px;height:58px;border-radius:50%;background:var(--card2);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:var(--yellow)">' + IC('compass') + '</div><h3 style="margin-bottom:6px">Chọn một vùng đất để bắt đầu</h3><p class="muted" style="max-width:520px;margin:0 auto">Chạm vào vùng màu trên bản đồ, hoặc chọn trong danh sách “Các vùng đất”. Mỗi vùng đều có câu chuyện, công cụ bí mật, địa danh và bài học riêng.</p></div>';
        return;
      }
      detail.innerHTML = zheroHtml(r) + placesHtml(r) + lessonsHtml(r) + aiHtml(r) + quizCtaHtml(r);
      refreshAi();
      loadWeather(r);
    }

    /* ---------------- lựa chọn / tiến độ ---------------- */
    function selectRegion(id, opts) {
      opts = opts || {};
      const r = regionById[id]; if (!r) return;
      if (selectedId !== id) { aiState = null; aiRejectedNote = false; }
      selectedId = id;
      if (map) { map.select(id); if (opts.focus) map.focusRegion(id); }
      renderZlist(); renderDetail();
      if (opts.scroll) setTimeout(() => { detail.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
      if (!foundRegions.has(id)) GeoApp.Buddy.say('Vùng ' + (r.short || r.name) + ' có công cụ bí mật: ' + r.gadget + '. Bấm “Dùng ' + r.gadget + ' để khám phá” nhé!');
      else GeoApp.Buddy.say((r.short || r.name) + ' — em đã mở khóa vùng này rồi. Thử khám phá địa danh và làm quiz nhé!');
    }

    async function useGadget(rid) {
      const r = regionById[rid]; if (!r) return;
      if (foundRegions.has(rid)) return;
      foundRegions.add(rid);
      await saveProgress('region', rid, rid);
      renderProgress(); renderZlist(); renderDetail();
      GeoApp.toast('Đã mở khóa vùng ' + (r.short || r.name) + '!', 'Công cụ “' + r.gadget + '” đã đồng hành cùng em.', 'ok');
      GeoApp.Buddy.say('“' + r.gadget + '” đã giúp em mở khóa ' + (r.short || r.name) + '! Giờ hãy khám phá các địa danh bên dưới nhé.');
      GeoDB.log(user, 'Mở khóa vùng', r.name);
    }

    async function markPlace(pid, opts) {
      opts = opts || {};
      const p = places.find((x) => x.id === pid); if (!p) return;
      const isNew = !foundPlaces.has(pid);
      if (isNew) {
        foundPlaces.add(pid);
        await saveProgress('place', p.regionId, pid);
        if (map) map.setPlaces(places, { doneIds: Array.from(foundPlaces) });
        renderProgress(); renderZlist(); renderDetail();
        GeoApp.toast('Đã khám phá ' + p.name + '!', p.gadgetDesc || '', 'ok');
        GeoApp.Buddy.say('Tuyệt lắm! ' + p.name + ' — ' + (p.gadgetDesc || p.desc));
        GeoDB.log(user, 'Khám phá địa danh', p.name);
      }
      if (opts.focus && map) setTimeout(() => map.openPlace(pid), isNew ? 120 : 0);
    }

    async function saveProgress(type, regionId, targetId) {
      try { await GeoDB.create('progress', { userId: user.id, regionId, type, targetId }); }
      catch (e) { console.warn('Không lưu được tiến độ', e); }
    }

    /* ---------------- sự kiện trong khối chi tiết (uỷ quyền) ---------------- */
    detail.addEventListener('click', async function (e) {
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const act = btn.dataset.act;
      const r = regionById[selectedId]; if (!r) return;
      if (act === 'use-gadget') { btn.disabled = true; await useGadget(btn.dataset.region); }
      else if (act === 'focus-region') { if (map) map.focusRegion(btn.dataset.region); }
      else if (act === 'explore-place') { await markPlace(btn.dataset.place, { focus: true }); }
      else if (act === 'toggle-lesson') {
        const item = btn.closest('.lesson-item'), content = item.querySelector('.lcontent');
        const open = content.hidden; content.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = IC('book') + (open ? 'Thu gọn bài học' : 'Đọc bài học');
      }
      else if (act === 'layer') {
        const code = btn.dataset.layer;
        applyMode(mode === code ? 'region' : code);
        if (mode === code) { const l = layerDef(code); GeoApp.Buddy.say('Đang bật lớp “' + (l ? l.name : code) + '” trên bản đồ. Quan sát vùng ' + (r.short || r.name) + ' thay đổi màu nhé!'); }
      }
      else if (act === 'ai-suggest') runAI('suggest');
      else if (act === 'ai-summarize') runAI('summarize');
      else if (act === 'ai-accept') {
        if (aiState && aiState.kind === 'suggest' && aiState.layers && aiState.layers.length) {
          applyMode(aiState.layers[0], { why: 'Trợ lý đã được em chấp nhận gợi ý cho vùng ' + (r.short || r.name) + '.' });
          GeoApp.toast('Đã áp dụng gợi ý', 'Bản đồ đã chuyển sang lớp “' + layerName(aiState.layers[0]) + '”.', 'ok');
        } else GeoApp.toast('Đã chấp nhận bản tóm tắt', 'Em có thể dùng nội dung này làm ghi chú ôn tập.', 'ok');
        if (aiState) aiState.status = 'accepted'; refreshAi();
      }
      else if (act === 'ai-edit') { if (aiState) { aiState.status = 'editing'; refreshAi(); const ta = detail.querySelector('#ai-edit-text'); if (ta) ta.focus(); } }
      else if (act === 'ai-cancel-edit') { if (aiState) { aiState.status = 'result'; refreshAi(); } }
      else if (act === 'ai-save-edit') {
        const ta = detail.querySelector('#ai-edit-text'); const v = ta ? ta.value.trim() : '';
        if (v.length < 10) { GeoApp.toast('Nội dung quá ngắn', 'Em hãy viết ít nhất 10 ký tự trước khi lưu.', 'err'); if (ta) ta.focus(); return; }
        aiState.text = v; aiState.status = 'edited'; refreshAi();
        GeoApp.toast('Đã lưu chỉnh sửa', 'Nội dung đã được cập nhật theo cách diễn đạt của em.', 'ok');
      }
      else if (act === 'ai-reject') { aiState = null; aiRejectedNote = true; refreshAi(); GeoApp.toast('Đã từ chối gợi ý', 'Em có thể bấm lại nút yêu cầu bất cứ lúc nào.', 'info'); }
    });

    /* ---------------- tìm kiếm ---------------- */
    function setupSearch() {
      const input = $('map-search'), box = $('search-results');
      let items = [], active = -1;
      function render() {
        if (!items.length) { box.innerHTML = '<div class="small muted" style="padding:10px 12px">Không tìm thấy kết quả phù hợp. Em thử từ khóa khác nhé.</div>'; box.hidden = false; input.setAttribute('aria-expanded', 'true'); return; }
        box.innerHTML = items.map((it, i) => '<button type="button" role="option" data-i="' + i + '"' + (i === active ? ' aria-selected="true" style="background:var(--card2)"' : '') + '>' +
          (it.dot ? '<span class="dot" style="background:' + esc(it.dot) + '"></span>' : IC(it.icon || 'pin')) + '<span>' + esc(it.label) + '</span><span class="tag">' + esc(it.sub) + '</span></button>').join('');
        box.hidden = false; input.setAttribute('aria-expanded', 'true');
        box.querySelectorAll('button').forEach((b) => b.addEventListener('mousedown', (ev) => { ev.preventDefault(); pick(Number(b.dataset.i)); }));
      }
      function hide() { box.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; }
      function pick(i) {
        const it = items[i]; if (!it) return;
        input.value = it.label; hide();
        if (it.type === 'region' || it.type === 'province') selectRegion(it.regionId, { focus: true, scroll: true });
        else if (it.type === 'place') { selectRegion(it.regionId, { focus: false, scroll: false }); if (map) setTimeout(() => map.openPlace(it.placeId), 250); setTimeout(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }
      }
      input.addEventListener('input', GeoApp.debounce(function () {
        const q = GeoApp.norm(input.value); active = -1;
        if (!q) { hide(); return; }
        items = searchIndex.filter((it) => it.key.includes(q)).slice(0, 8);
        render();
      }, 120));
      input.addEventListener('keydown', function (e) {
        if (box.hidden) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(items.length - 1, active + 1); render(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); render(); }
        else if (e.key === 'Enter') { e.preventDefault(); pick(active >= 0 ? active : 0); }
        else if (e.key === 'Escape') hide();
      });
      document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap')) hide(); });
    }

    /* ---------------- KHỞI ĐỘNG ---------------- */
    try {
      const res = await Promise.all([GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('lessons'), GeoDB.list('quizQuestions'), GeoDB.list('quizResults'), GeoDB.list('progress'), GeoDB.list('mapLayers'), GeoDB.list('layerData')]);
      regions = res[0]; places = res[1].filter((p) => p.status === 'published'); lessons = res[2].filter((l) => l.status === 'published'); GeoDBQuiz = res[3].filter((q) => q.status !== 'archived' && q.status !== 'draft'); quizResults = res[4]; progress = res[5]; layers = res[6].filter((l) => l.active !== false); layerData = res[7];
      visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
      visible.forEach((r) => { regionById[r.id] = r; });
      progress.filter((p) => p.userId === user.id).forEach((p) => { if (p.type === 'region') foundRegions.add(p.targetId); else if (p.type === 'place') foundPlaces.add(p.targetId); });
      quizResults.filter((r) => r.userId === user.id).forEach((r) => { const prev = bestQuiz[r.regionId]; if (!prev || (r.percent || 0) > (prev.percent || 0)) bestQuiz[r.regionId] = r; });

      renderProgress(); renderZlist(); renderDetail();

      mapEl.innerHTML = '';
      map = await GeoMap.create(mapEl, {
        regions: visible, layers, layerData, places, mode,
        onRegionClick: (id) => selectRegion(id, { focus: false, scroll: false }),
        onPlaceClick: (p) => markPlace(p.id, { focus: false }),
        placePopup: (p) => '<span class="pp-name">' + esc(p.name) + '</span><span class="pp-meta">' + esc(p.elev) + ' · ' + esc((regionById[p.regionId] || {}).short || '') + '</span><p class="pp-desc">' + esc(p.desc) + '</p>',
        doneIds: Array.from(foundPlaces),
        onTileError: showTileNote
      });
      $('mode-seg').querySelectorAll('button').forEach((b) => { if (b.dataset.mode !== 'region' && !layerDef(b.dataset.mode)) b.hidden = true; });
      renderLegend();
      map.resize();

      // Chỉ mục tìm kiếm: vùng + địa danh + tỉnh
      searchIndex = [];
      visible.forEach((r) => searchIndex.push({ type: 'region', regionId: r.id, label: r.name, key: GeoApp.norm(r.name + ' ' + (r.short || '')), sub: 'Vùng', dot: r.color }));
      places.forEach((p) => { const r = regionById[p.regionId]; if (r) searchIndex.push({ type: 'place', regionId: p.regionId, placeId: p.id, label: p.name, key: GeoApp.norm(p.name + ' ' + (r.short || '')), sub: 'Địa danh', icon: 'pin' }); });
      try {
        const geo = await GeoMap.loadGeo();
        geo.features.forEach((f) => {
          const rid = GeoMap.PROVINCE_REGION[f.properties.codeName]; if (!rid || !regionById[rid]) return;
          searchIndex.push({ type: 'province', regionId: rid, label: f.properties.name, key: GeoApp.norm(f.properties.name), sub: 'Tỉnh/TP', dot: regionById[rid].color });
        });
      } catch (e) { console.warn('Không nạp được danh sách tỉnh', e); }
      setupSearch();

      $('mode-seg').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => applyMode(b.dataset.mode)));
      $('btn-reset-view').addEventListener('click', () => { if (map) map.resetView(); });
      window.addEventListener('resize', GeoApp.debounce(() => { if (map) map.resize(); }, 200));

      const q = GeoApp.param('region');
      if (q && regionById[q]) selectRegion(q, { focus: true, scroll: false });
      else setTimeout(() => GeoApp.Buddy.say('Chào ' + (user.name || '').split(' ').slice(-1)[0] + '! Chạm vào một vùng đất trên bản đồ để bắt đầu hành trình nhé.'), 1000);
    } catch (e) {
      console.error(e);
      mapEl.innerHTML = '<div class="map-skel"><b style="color:var(--ink)">Không tải được bản đồ</b><span>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</span><button class="btn sm" onclick="location.reload()">Thử lại</button></div>';
      zlist.innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được dữ liệu</b><p>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</p></div>';
      detail.innerHTML = '';
    }
  });
})();

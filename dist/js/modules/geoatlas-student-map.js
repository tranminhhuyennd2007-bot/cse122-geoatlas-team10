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
    let visible = [], regionById = Object.create(null), foundRegions = new Set(), foundPlaces = new Set(), bestQuiz = {};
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
      if (!mapEl) return;
      const done = visible.filter((r) => foundRegions.has(r.id)).length, total = visible.length || 1;
      $('side-progress-text').textContent = 'Đã mở khóa ' + done + '/' + visible.length + ' vùng đất';
      $('side-progress-bar').style.width = Math.round(100 * done / total) + '%';
      $('map-progress-pill').innerHTML = '<span class="pill sand lg">' + IC('compass') + done + '/' + visible.length + ' vùng đã mở khóa</span><span class="pill purple lg">' + IC('pin') + foundPlaces.size + '/' + places.length + ' địa danh</span>';
    }

    function renderZlist() {
      if (!zlist) return;
      if (!visible.length) { zlist.innerHTML = '<div class="empty"><div class="eic">' + IC('map') + '</div><b>Chưa có vùng nào</b><p>Quản trị viên chưa bật hiển thị vùng đất nào.</p></div>'; return; }
      const landCount = visible.filter((r) => !r.sea).length, islandCount = visible.length - landCount;
      zlist.innerHTML = '<div class="zhead"><span>' + landCount + ' vùng đất' + (islandCount ? ' · ' + islandCount + ' quần đảo' : '') + '</span><span>★ đã mở khóa</span></div>' + visible.map((r) => {
        const done = foundRegions.has(r.id), on = selectedId === r.id;
        const quizCount = quizOfRegion(r.id).length;
        return '<button type="button" class="zcard' + (on ? ' on' : '') + '" data-id="' + esc(r.id) + '"><span class="zdot" style="background:' + esc(r.color) + '"></span><span class="zn"><b>' + esc(r.short || r.name) + '</b><span>' + (r.sea ? 'Biển đảo' : '≈ ' + r.elev + ' m') + ' · ' + fmtTemp(r.temp) + ' · ' + quizCount + ' câu quiz</span></span><span class="zst ' + (done ? 't-ok' : 'muted') + '" title="' + (done ? 'Đã mở khóa' : 'Chưa mở khóa') + '">' + (done ? '★' : '○') + '</span></button>';
      }).join('');
      zlist.querySelectorAll('.zcard').forEach((b) => b.addEventListener('click', () => chooseRegion(b.dataset.id, { revealMap: true })));
    }

    function applyMode(m, opts) {
      mode = m;
      if (map) map.setMode(m);
      $('mode-seg').querySelectorAll('button').forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      $('mode-note').textContent = MODE_NOTE[m] || 'Lớp chồng kiến thức.';
      renderLegend();
      detail?.querySelectorAll('.lchip[data-layer]').forEach((c) => c.classList.toggle('on', c.dataset.layer === m));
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
        '<a class="btn sm ghost" href="' + mapHref(r.id) + '">' + IC('target') + 'Xem trên bản đồ</a></div></div>' +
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
            ? '<span class="pill ok">' + IC('checkCircle') + 'Đã khám phá</span><a class="btn xs ghost" href="' + mapHref(r.id, {place:p.id}) + '">' + IC('target') + 'Xem trên bản đồ</a>'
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
        const objectives = Array.isArray(l.objectives) && l.objectives.length
          ? l.objectives.map((objective) => '<li>' + esc(objective) + '</li>').join('')
          : '<li>Trình bày nội dung chính của bài “' + esc(l.title) + '”.</li><li>Liên hệ nội dung bài với vị trí và đặc điểm của ' + esc(r.short || r.name) + ' trên bản đồ.</li>';
        return '<div class="lesson-item" data-lesson="' + esc(l.id) + '"><h4>' + esc(l.title) + '</h4><p>' + esc(l.summary) + '</p>' +
          '<div class="fb-block"><b>Mục tiêu học tập</b><ul class="mb0">' + objectives + '</ul></div>' +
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

    function mapHref(id, extras = {}) {
      return 'student-map.html?' + esc(new URLSearchParams({ region: id, ...extras }).toString());
    }

    const documentaryPhotos = {
      tdmnbb: ['Thị trấn Mù Cang Chải nhìn từ trên cao', 'Khoitran1957', 'CC BY-SA 4.0', 'Mu_Cang_Chai_Town_-_Yen_Bai_-_Vietnam.jpg', 1660, 711],
      dbsh: ['Cảnh quan Tam Cốc, Ninh Bình', 'harmony-hiro', 'CC BY 2.0', 'Tam_Coc_taken_by_Harmony_Hiro.jpg', 1280, 960],
      btb: ['Vườn quốc gia Phong Nha – Kẻ Bàng', 'Genghiskhanviet', 'Phạm vi công cộng', 'Phongnhakebang6.jpg', 1280, 960],
      dhntb: ['Vịnh Nha Trang nhìn từ trên cao', 'bvi4092', 'CC BY 2.0', 'Arriving_in_Nha_Trang_-_Vietnam.jpg', 1280, 720],
      tn: ['Hồ Xuân Hương, Đà Lạt', 'Diane Selwyn', 'CC BY-SA 3.0', 'Xuan_Huong_Lake_11.jpg', 1653, 1240],
      dnb: ['Sông Sài Gòn nhìn từ tháp Bitexco', 'Diego Delso', 'CC BY-SA 3.0', 'Vista_de_Ciudad_Ho_Chi_Minh_desde_Bitexco_Financial_Tower,_Vietnam,_2013-08-14,_DD_04.JPG', 1280, 730],
      dbscl: ['Chợ nổi Cái Răng, Cần Thơ', 'Bùi Thụy Đào Nguyên', 'CC BY-SA 3.0', 'Một_cảnh_ở_chợ_nổi_Cái_Răng.jpg', 1660, 1114],
      hs: ['Đảo Tri Tôn, quần đảo Hoàng Sa', 'markxding', 'CC BY-SA 3.0', '西沙中建岛_-_panoramio.jpg', 1280, 960],
      ts: ['Cụm rạn san hô quanh đảo Thị Tứ, quần đảo Trường Sa, nhìn từ ISS', 'NASA Johnson Space Center', 'Phạm vi công cộng', 'ISS002-E-10021_-_View_of_South_China_Sea.jpg', 1660, 1135]
    };

    function galleryHtml(r) {
      if (!Object.hasOwn(documentaryPhotos, r.id)) return '';
      const [caption, author, license, file, width, height] = documentaryPhotos[r.id];
      const image = 'assets/images/zones/' + r.id + '-documentary.webp';
      const source = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file);
      const cc = /^CC (BY(?:-SA)?) ([0-9.]+)$/.exec(license);
      const rights = cc ? 'https://creativecommons.org/licenses/' + cc[1].toLowerCase() + '/' + cc[2] + '/' : source;
      return '<section class="zsection region-gallery"><h3>Phong cảnh vùng đất</h3><figure>' +
        '<a href="' + image + '" target="_blank" rel="noopener" aria-label="Mở ảnh ' + esc(caption) + ' ở tab mới"><img src="' + image + '" alt="' + esc(caption) + '" width="' + width + '" height="' + height + '" loading="lazy" decoding="async"></a>' +
        '<figcaption><strong>' + esc(caption) + '</strong><br>Ảnh tư liệu: ' + esc(author) + ' · <a href="' + source + '" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="' + rights + '" target="_blank" rel="noopener">' + esc(license) + '</a> · Đã đổi kích thước và định dạng.</figcaption></figure></section>';
    }

    function renderDetail() {
      if (!detail) return;
      const r = regionById[selectedId];
      if (!r) {
        detail.innerHTML = '<div class="card"><h2>Không tìm thấy vùng đất</h2><p class="muted">Vùng không tồn tại hoặc hiện chưa được hiển thị.</p><a class="btn" href="student-map.html">Chọn vùng trên bản đồ</a></div>';
        return;
      }
      detail.innerHTML = zheroHtml(r) + galleryHtml(r) + placesHtml(r) + islandHtml(r) + lessonsHtml(r) + aiHtml(r) + quizCtaHtml(r);
      refreshAi();
      loadWeather(r);
    }

    /* ---------------- lựa chọn / tiến độ ---------------- */
    function revealMap() {
      const rect = mapEl.getBoundingClientRect();
      const headerBottom = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
      if (rect.top < headerBottom || rect.top + Math.min(rect.height, 180) > window.innerHeight) {
        window.scrollTo({ top: window.scrollY + rect.top - headerBottom - 12, behavior: 'instant' });
      }
    }

    const provinceFacts = {
      ha_noi: 'Thủ đô Việt Nam, nằm bên sông Hồng; nổi bật với Hồ Gươm và khu phố cổ.',
      cao_bang: 'Tỉnh miền núi biên giới phía Bắc, nổi bật với thác Bản Giốc và địa hình đá vôi.',
      tuyen_quang: 'Có cao nguyên đá Đồng Văn ở phía bắc và hồ Na Hang giữa các dãy núi.',
      dien_bien: 'Có thung lũng Mường Thanh và quần thể di tích chiến trường Điện Biên Phủ.',
      lai_chau: 'Nằm ở vùng núi Tây Bắc, có đỉnh Pu Si Lung và nhiều thung lũng dọc sông Đà.',
      son_la: 'Có cao nguyên Mộc Châu với các đồi chè, đồng cỏ và vùng trồng cây ăn quả.',
      lao_cai: 'Có đỉnh Fansipan, ruộng bậc thang Sa Pa và danh thắng Mù Cang Chải.',
      thai_nguyen: 'Nổi tiếng với chè Tân Cương và hồ Núi Cốc, ở vùng trung du phía Bắc.',
      lang_son: 'Có núi đá vôi, thung lũng Bắc Sơn và cửa khẩu quốc tế Hữu Nghị.',
      quang_ninh: 'Nổi bật với vịnh Hạ Long, quần đảo Cô Tô và vùng khai thác than.',
      bac_ninh: 'Gắn với dân ca Quan họ, làng tranh Đông Hồ và vùng trồng vải Lục Ngạn.',
      phu_tho: 'Có Đền Hùng, vùng đồi chè và thung lũng Mai Châu.',
      hai_phong: 'Thành phố cảng ở cửa ngõ phía Bắc, có quần đảo Cát Bà và khu di tích Côn Sơn – Kiếp Bạc.',
      hung_yen: 'Nằm trên vùng đồng bằng sông Hồng, có Phố Hiến, nhãn lồng và vùng ven biển Thái Bình.',
      ninh_binh: 'Nổi bật với quần thể Tràng An, cố đô Hoa Lư và địa hình karst ngập nước.',
      thanh_hoa: 'Có Thành Nhà Hồ, khu bảo tồn Pù Luông và bãi biển Sầm Sơn.',
      nghe_an: 'Trải từ dãy Trường Sơn ra biển, có Vườn quốc gia Pù Mát và làng Sen.',
      ha_tinh: 'Có dãy Hồng Lĩnh, hồ Kẻ Gỗ và khu kinh tế ven biển Vũng Áng.',
      quang_tri: 'Có hệ thống hang động Phong Nha – Kẻ Bàng và di tích đôi bờ Hiền Lương – Bến Hải.',
      hue: 'Thành phố bên sông Hương, nổi bật với quần thể di tích Cố đô và đầm phá Tam Giang.',
      da_nang: 'Thành phố ven biển có bán đảo Sơn Trà, phố cổ Hội An và thánh địa Mỹ Sơn.',
      quang_ngai: 'Có đảo Lý Sơn cùng vùng núi, cao nguyên và rừng ở phía tây.',
      gia_lai: 'Trải từ cao nguyên Pleiku với Biển Hồ về phía đông đến vùng biển Quy Nhơn.',
      khanh_hoa: 'Có vịnh Nha Trang, vịnh Cam Ranh và vùng trồng nho quanh Phan Rang.',
      dak_lak: 'Có vùng trồng cà phê quanh Buôn Ma Thuột, hồ Lắk và thắng cảnh Ghềnh Đá Đĩa ở ven biển.',
      lam_dong: 'Có cao nguyên Đà Lạt, vùng rừng và hồ Tà Đùng, cùng dải bờ biển quanh Mũi Né.',
      dong_nai: 'Có hệ thống sông Đồng Nai, Vườn quốc gia Cát Tiên và nhiều khu công nghiệp.',
      ho_chi_minh: 'Đô thị lớn bên sông Sài Gòn, có rừng ngập mặn Cần Giờ và bờ biển Vũng Tàu.',
      tay_ninh: 'Nổi bật với núi Bà Đen, hồ Dầu Tiếng và các cửa khẩu giáp Campuchia.',
      dong_thap: 'Có vùng đất ngập nước Đồng Tháp Mười, Vườn quốc gia Tràm Chim và vùng cây ăn quả ven sông Tiền.',
      vinh_long: 'Có các cù lao trên sông Tiền và sông Hậu, vườn dừa và hệ thống chùa Khmer.',
      an_giang: 'Có vùng Bảy Núi, rừng tràm Trà Sư, thành phố biển Rạch Giá và đảo Phú Quốc.',
      can_tho: 'Thành phố ở đồng bằng sông Cửu Long, nổi bật với chợ nổi Cái Răng và các tuyến sông, kênh rạch.',
      ca_mau: 'Nằm ở cực nam đất liền Việt Nam, có rừng ngập mặn Mũi Cà Mau và vùng nuôi tôm ven biển.'
    };

    const PROFILE_FIELDS = [
      ['position', 'Vị trí'], ['climate', 'Khí hậu'], ['role', 'Vai trò'],
      ['signature', 'Điểm nhấn'], ['temp', 'Nhiệt độ trung bình'], ['rain', 'Lượng mưa'],
      ['challenges', 'Thách thức'], ['economy', 'Kinh tế – văn hóa'], ['society', 'Dân cư – xã hội'],
      ['culture', 'Văn hóa'], ['terrain', 'Địa hình – độ cao'], ['features', 'Đặc trưng'], ['cuisine', 'Ẩm thực']
    ];

    function profileHtml(province, regionName) {
      const p = (window.GeoProvinceProfiles || {})[province.codeName];
      if (!p) return '';
      const area = Number.isFinite(province.areaKm2) ? province.areaKm2 : null;
      const density = area && Number.isFinite(p.pop) ? Math.round(p.pop * 1000000 / area) : null;
      const fmt = (n, digits) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits || 0 }).format(n);
      const stats = Array.isArray(p.stats) && p.stats.length ? p.stats : [
        ['Diện tích', area ? fmt(area) + ' km²' : '—'],
        ['Dân số (ước tính)', Number.isFinite(p.pop) ? '≈ ' + fmt(p.pop, 2) + ' triệu' : '—'],
        ['Mật độ (ước tính)', density ? '≈ ' + fmt(density) + ' người/km²' : '—'],
        ['Vùng', regionName || '—']
      ];
      const cards = PROFILE_FIELDS.filter(([key]) => p[key]).map(([key, label]) =>
        '<article class="atlas-profile-card"><span class="kicker">' + esc(label) + '</span><p>' + esc(p[key]) + '</p></article>').join('');
      return '<section class="card atlas-profile" aria-labelledby="atlas-profile-title">' +
        '<div class="sec-title"><div><span class="kicker">Chân dung địa phương</span><h2 id="atlas-profile-title">Hồ sơ ' + esc(province.name) + '</h2></div></div>' +
        '<div class="atlas-profile-stats">' + stats.map(([k, v]) => '<div><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('') + '</div>' +
        '<div class="atlas-profile-grid">' + cards + '</div>' +
        '<p class="small muted mt12 mb0">' + esc(p.source || 'Dân số ước tính theo Tổng điều tra 2019, cộng theo địa bàn các tỉnh trước sáp nhập; mật độ = dân số / diện tích.') + '</p>' +
        '</section>';
    }

    /* ---------------- HỒ SƠ QUẦN ĐẢO (Hoàng Sa, Trường Sa) ---------------- */
    const ISLAND_PROFILE = { hs: 'hoang_sa', ts: 'truong_sa' };

    function islandSchematic(r, cls) {
      const ps = places.filter((p) => p.regionId === r.id);
      if (!ps.length) return '';
      const cLat = r.center[0], cLon = r.center[1];
      const radDeg = (r.radius || 100000) / 111320;
      const cos = Math.cos(cLat * Math.PI / 180);
      const dx = ps.map((p) => (p.lon - cLon) * cos), dy = ps.map((p) => p.lat - cLat);
      const scale = 64 / (Math.max(radDeg, ...dx.map(Math.abs), ...dy.map(Math.abs)) * 1.28);
      const dots = ps.map((p, i) => {
        const x = 160 + (p.lon - cLon) * cos * scale, y = 84 - (p.lat - cLat) * scale;
        const above = i % 2 === 0;
        const lx = Math.min(278, Math.max(42, x));
        return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.4" fill="' + esc(r.color) + '" stroke="currentColor" stroke-width="1.1"/>' +
          '<text x="' + lx.toFixed(1) + '" y="' + (above ? y - 9 : y + 16).toFixed(1) + '" text-anchor="middle" font-size="9.5">' + esc(p.name.replace(/^(Đảo|Nhóm)\s+/, '')) + '</text>';
      }).join('');
      return '<svg' + (cls ? ' class="' + esc(cls) + '"' : '') + ' viewBox="0 0 320 168" role="img" aria-label="Sơ đồ vị trí các đảo trong quần đảo ' + esc(r.short || r.name) + '">' +
        '<circle cx="160" cy="84" r="' + (radDeg * scale).toFixed(1) + '" fill="none" stroke="' + esc(r.color) + '" stroke-width="1.6" stroke-dasharray="7 6"/>' + dots + '</svg>';
    }

    function islandHtml(r) {
      const code = ISLAND_PROFILE[r.id];
      const atlas = code ? (window.GeoIslandAtlas || {})[code] : null;
      if (!atlas) return '';
      const profile = profileHtml({ codeName: code, name: r.short || r.name }, r.name);
      const schematic = islandSchematic(r);
      const read = (atlas.read || []).map(([head, body]) =>
        '<div><dt>' + esc(head) + '</dt><dd>' + esc(body) + '</dd></div>').join('');
      const scenes = (atlas.scenes || []).map(([title, description], i) => {
        const source = 'assets/images/zones/' + r.id + '-atlas-' + (i + 1) + '.webp';
        return '<article class="card"><a href="' + source + '" target="_blank" rel="noopener" aria-label="Mở tranh ' + esc(title) + ' ở tab mới"><img src="' + source + '" width="500" height="244" loading="lazy" alt="Tranh minh họa AI: ' + esc(title) + '"></a><div class="local-atlas-caption"><span class="kicker">Điểm dừng 0' + (i + 1) + ' · Minh họa AI</span><h3>' + esc(title) + '</h3><p>' + esc(description) + '</p></div></article>';
      }).join('');
      return '<article class="local-atlas" lang="vi">' +
        '<header class="card local-atlas-lead"><div><span class="kicker">Địa lý biển đảo</span><h2>Khám phá ' + esc(r.short || r.name) + '</h2><p>' + esc(atlas.intro) + '</p><a class="btn sm" href="#island-scenes">Khám phá 3 lát cắt ↓</a></div>' +
        '<figure><img src="assets/images/zones/' + esc(r.id) + '.jpg" width="580" height="326" loading="lazy" alt="Minh họa quần đảo ' + esc(r.short || r.name) + '"><figcaption>Minh họa quần đảo ' + esc(r.short || r.name) + ' · Tranh GeoAtlas</figcaption></figure></header>' +
        (schematic ? '<section class="card local-atlas-notes local-atlas-map" aria-labelledby="island-map-title"><figure>' + schematic + '<figcaption>Sơ đồ vị trí đảo theo dữ liệu bản đồ GeoAtlas</figcaption></figure>' +
          '<div><h2 id="island-map-title">Nhận diện quần đảo</h2><p>' + esc(r.geo || '') + '</p><p class="mb0">Đảo nằm trong vòng nét đứt – vùng biển đảo của quần đảo. Bấm từng ghim trên bản đồ để mở hồ sơ địa danh.</p></div></section>' : '') +
        (read ? '<section class="card local-atlas-notes"><h2>Đọc quần đảo qua ba dấu hiệu</h2><dl>' + read + '</dl></section>' : '') +
        profile +
        '<section id="island-scenes" class="section"><div class="sec-title"><div><span class="kicker">Sổ tay địa lý</span><h2>Ba lát cắt ' + esc(r.short || r.name) + '</h2></div></div><div class="local-atlas-grid">' + scenes + '</div></section>' +
        '<section class="card"><span class="kicker">Thử quan sát</span><h2>Vì sao đảo san hô thiếu nước ngọt?</h2><p class="mb0">Dùng hồ sơ ở trên để trả lời: nền đảo là gì, độ cao bao nhiêu, có sông hay không – rồi giải thích vì sao cây trên đảo phải được che gió và tưới bằng nước mưa.</p></section>' +
        '</article>';
    }

    function addPhoto(container, photos) {
      if (!photos.length) return;
      const figure = document.createElement('figure');
      const img = new Image();
      img.decoding = 'async';
      img.width = 580;
      img.height = 326;
      const label = document.createElement('figcaption');
      figure.append(img, label);
      let index = 0;
      function showPhoto() {
        const [url, caption] = photos[index];
        label.textContent = img.alt = caption;
        img.src = url;
      }
      img.onerror = () => {
        if (++index < photos.length) showPhoto();
        else figure.remove();
      };
      container.append(figure);
      showPhoto();
    }

    function selectIsland(r, reveal = false) {
      if (!map) return;
      selectRegion(r.id, { focus: false, revealMap: reveal });
      const name = r.short || r.name;
      const link = $('map-region-link');
      link.textContent = 'Xem hồ sơ quần đảo →';
      const art = 'assets/images/zones/' + r.id + '-illustration.jpg';
      const islandLink = 'student-region.html?' + esc(new URLSearchParams({ region: r.id }).toString());
      const islandNames = places.filter((p) => p.regionId === r.id).map((p) => p.name);
      map.showSeaRegion(r.id, () => {
        const card = document.createElement('article');
        card.className = 'province-popup';
        card.innerHTML = '<span class="province-kicker">Đảo / quần đảo</span><h3>' + esc(r.name) + '</h3>' +
          '<p>' + esc(r.geo || '') + '</p><div class="province-photo"></div>' +
          '<dl><div><dt>Vùng trên GeoAtlas</dt><dd>' + esc(name) + '</dd></div>' +
          '<div><dt>Đặc điểm quần đảo</dt><dd>' + esc(r.climate || r.econLabel || '') + '</dd></div>' +
          '<div><dt>Địa danh trong quần đảo</dt><dd>' + esc(islandNames.join(', ') || '—') + '</dd></div></dl>' +
          '<details class="province-extra"><summary>Xem sơ đồ vị trí đảo và ảnh minh họa vùng</summary><figure>' + islandSchematic(r, 'province-outline') +
          '<figcaption>Vị trí đảo theo dữ liệu GeoAtlas</figcaption></figure><div class="province-art"></div></details>' +
          '<a href="' + islandLink + '">Xem hồ sơ quần đảo →</a>';
        addPhoto(card.querySelector('.province-photo'), [
          ['assets/images/zones/' + r.id + '.jpg', 'Phong cảnh ' + name + ' · Tranh minh họa GeoAtlas'],
          [art, 'Minh họa quần đảo ' + name]
        ]);
        const extra = card.querySelector('details');
        extra.addEventListener('toggle', () => {
          const host = card.querySelector('.province-art');
          if (extra.open && !host.firstChild) addPhoto(host, [[art, 'Minh họa quần đảo ' + name]]);
        });
        return card;
      });
    }

    function chooseRegion(id, opts = {}) {
      const r = regionById[id];
      if (r && ISLAND_PROFILE[id]) selectIsland(r, !!opts.revealMap);
      else selectRegion(id, opts);
    }

    function selectProvince(province, rid, reveal = false) {
      const region = regionById[rid];
      if (!region || !map) return;
      selectRegion(rid, { focus: false, revealMap: reveal });
      $('map-region-label').textContent = province.name;
      const profileLink = $('map-region-link');
      profileLink.href = 'student-region.html?' + new URLSearchParams({ province: province.codeName });
      profileLink.textContent = 'Xem hồ sơ tỉnh/thành →';
      const regionName = region.short || region.name;
      const art = /^(tdmnbb|dbsh|btb|dhntb|tn|dnb|dbscl|hs|ts)$/.test(rid)
        ? 'assets/images/zones/' + rid + '-illustration.jpg' : '';
      map.showProvince(province.codeName, (outline) => {
        const card = document.createElement('article');
        card.className = 'province-popup';
        card.innerHTML = '<span class="province-kicker">Tỉnh / thành phố</span><h3>' + esc(province.name) + '</h3>' +
          '<p>' + esc(provinceFacts[province.codeName] || '') + '</p><div class="province-photo"></div>' +
          '<dl><div><dt>Vùng trên GeoAtlas</dt><dd>' + esc(regionName) + '</dd></div>' +
          '<div><dt>Đặc điểm vùng</dt><dd>' + esc(region.geo || '') + '</dd></div></dl>' +
          '<details class="province-extra"><summary>Xem sơ đồ và ảnh minh họa vùng</summary><figure>' + outline +
          '<figcaption>Ranh giới minh họa theo dữ liệu GeoAtlas</figcaption></figure><div class="province-art"></div></details>' +
          '<a href="student-region.html?province=' + encodeURIComponent(province.codeName) + '">Xem hồ sơ tỉnh/thành →</a>';
        const regionalPhoto = art ? [art, 'Tranh minh họa vùng ' + regionName] : null;
        const photos = [['assets/images/provinces/' + province.codeName + '.webp', 'Phong cảnh ' + province.name + ' · Tranh minh họa AI']];
        if (regionalPhoto) photos.push(regionalPhoto);
        addPhoto(card.querySelector('.province-photo'), photos);
        const extra = card.querySelector('details');
        extra.addEventListener('toggle', () => {
          const host = card.querySelector('.province-art');
          if (extra.open && regionalPhoto && !host.firstChild) addPhoto(host, [regionalPhoto]);
        });
        return card;
      });
    }

    function selectRegion(id, opts = {}) {
      const r = regionById[id]; if (!r) return;
      if (selectedId !== id) { aiState = null; aiRejectedNote = false; }
      selectedId = id;
      if (opts.revealMap) revealMap();
      if (map) {
        map.closePopup();
        if (opts.focus === false) map.select(id);
        else map.focusRegion(id, { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches });
      }
      $('map-region-label').textContent = r.short || r.name;
      const link = $('map-region-link');
      link.href = 'student-region.html?' + new URLSearchParams({ region: id });
      link.textContent = 'Xem chi tiết vùng →';
      link.hidden = false;
      zlist.querySelectorAll('.zcard').forEach((button) => {
        const active = button.dataset.id === id;
        button.classList.toggle('on', active);
        button.setAttribute('aria-pressed', String(active));
      });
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
    detail?.addEventListener('click', async function (e) {
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const act = btn.dataset.act;
      const r = regionById[selectedId]; if (!r) return;
      if (act === 'use-gadget') { btn.disabled = true; await useGadget(btn.dataset.region); }
      else if (act === 'explore-place') { await markPlace(btn.dataset.place); }
      else if (act === 'toggle-lesson') {
        const item = btn.closest('.lesson-item'), content = item.querySelector('.lcontent');
        const open = content.hidden; content.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = IC('book') + (open ? 'Thu gọn bài học' : 'Đọc bài học');
      }
      else if (act === 'layer') {
        const code = btn.dataset.layer;
        location.href = 'student-map.html?' + new URLSearchParams({ region: r.id, mode: code });
      }
      else if (act === 'ai-suggest') runAI('suggest');
      else if (act === 'ai-summarize') runAI('summarize');
      else if (act === 'ai-accept') {
        if (aiState && aiState.kind === 'suggest' && aiState.layers && aiState.layers.length) {
          location.href = 'student-map.html?' + new URLSearchParams({ region: r.id, mode: aiState.layers[0] });
          return;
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
        if (it.type === 'province') selectProvince(it.province, it.regionId, true);
        else if (it.type === 'region') chooseRegion(it.regionId, { revealMap: true });
        else if (it.type === 'place') { selectRegion(it.regionId, { focus: false, revealMap: true }); if (map) map.openPlace(it.placeId); }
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

      const requested = GeoApp.param('region');
      const provinceCode = GeoApp.param('province');
      if (detail && provinceCode !== null) {
        const heading = document.querySelector('main h1');
        heading.textContent = 'Hồ sơ tỉnh/thành';
        const feature = Object.hasOwn(provinceFacts, provinceCode) && regionById[GeoMap.PROVINCE_REGION[provinceCode]]
          ? (await GeoMap.loadGeo()).features.find(({ properties }) => properties.codeName === provinceCode)
          : null;
        const province = feature?.properties;
        if (!province) {
          detail.innerHTML = '<div class="card"><p>Không tìm thấy tỉnh/thành hoặc địa phương này đang ẩn trên bản đồ.</p></div>';
          return;
        }
        heading.textContent = province.name;
        document.title = province.name + ' · GeoAtlas';
        $('back-to-map').href = 'student-map.html?' + new URLSearchParams({ province: provinceCode });
        const regionName = (regionById[GeoMap.PROVINCE_REGION[provinceCode]] || {}).name;
        const profile = profileHtml(province, regionName);
        if (provinceCode === 'da_nang' || provinceCode === 'dong_nai') {
          const dongNai = provinceCode === 'dong_nai';
          const scenes = dongNai ? [
            ['song-dong-nai', 'Sông Đồng Nai qua Biên Hòa', 'Dọc hai bờ có khu dân cư, cây xanh và đường giao thông. Quan sát khúc uốn của dòng sông và tìm vị trí các cây cầu để thấy cách đô thị phát triển ven sông.'],
            ['cat-tien', 'Vườn quốc gia Cát Tiên', 'Rừng nhiệt đới, vùng đất ngập nước và các dòng suối tạo nên nhiều sinh cảnh. Bàu Sấu là ví dụ về cách mặt nước và rừng cung cấp nơi sống cho động vật hoang dã.'],
            ['tri-an', 'Hồ Trị An', 'Hồ chứa hình thành khi xây dựng công trình thủy điện trên sông Đồng Nai. Mực nước lên xuống làm thay đổi bờ hồ và ảnh hưởng đến đánh bắt, nuôi cá cũng như sinh hoạt quanh hồ.'],
            ['buu-long', 'Cảnh quan Bửu Long', 'Các vách đá và mặt nước ở Bửu Long tạo nên một cảnh quan khác biệt trong đô thị Biên Hòa. Hãy so sánh độ dốc của vách đá với bờ thoải ở hồ Trị An.'],
            ['ba-ra', 'Núi Bà Rá', 'Núi Bà Rá nổi bật trên nền đồi thấp quanh Phước Long, thuộc địa bàn Bình Phước trước sắp xếp. Từ điểm cao có thể quan sát sự chuyển tiếp giữa sườn núi, khu dân cư và đất sản xuất.'],
            ['vuon-dieu', 'Vườn điều vùng Bình Phước', 'Cây điều gắn với sinh kế nông nghiệp ở địa bàn Bình Phước trước sắp xếp. Canh tác, thu hoạch và chế biến hạt điều minh họa mối liên hệ giữa vùng nguyên liệu và hoạt động công nghiệp.']
          ] : [
            ['cau-rong', 'Cầu Rồng và sông Hàn', 'Sông Hàn chảy qua khu đô thị Đà Nẵng. Cầu Rồng nối khu trung tâm với phía đông thành phố, theo hướng ra biển. Quan sát hai bờ sông để nhận biết vai trò của các cây cầu trong kết nối đô thị.'],
            ['son-tra', 'Bán đảo Sơn Trà', 'Các sườn đồi có rừng vươn ra biển, tạo nên đường bờ với nhiều mũi đá và vũng nhỏ. Sơn Trà là nơi sinh sống của voọc chà vá chân nâu; giữ khoảng cách và không cho động vật hoang dã ăn.'],
            ['my-khe', 'Bãi biển Mỹ Khê', 'Dải bờ cát ở phía đông khu đô thị mở ra biển. Hãy so sánh bãi cát thoải ở Mỹ Khê với các mũi đá và sườn dốc ở Sơn Trà.'],
            ['ngu-hanh-son', 'Danh thắng Ngũ Hành Sơn', 'Các khối núi đá vôi nhô lên giữa vùng đồng bằng ven biển. Hang động và chùa trên núi cho thấy cảnh quan tự nhiên và di sản văn hóa có thể cùng tồn tại trong một không gian nhỏ.'],
            ['hoi-an', 'Phố cổ Hội An', 'Nằm bên sông Hoài, thuộc hệ thống sông Thu Bồn, Hội An từng là một thương cảng. Nhà phố, bến sông và mạng lưới đường nhỏ còn lưu dấu cách đô thị phát triển gắn với giao thương đường thủy.'],
            ['my-son', 'Thánh địa Mỹ Sơn', 'Các đền tháp Chăm bằng gạch nằm trong một thung lũng có đồi núi bao quanh. Có thể đối chiếu vật liệu và cách bố trí công trình ở đây với nhà phố Hội An để nhận ra sự đa dạng của di sản địa phương.']
          ];
          const imagePath = (slug) => 'assets/images/provinces/' + provinceCode + '-' + slug + '.webp';
          const sceneImage = ([slug, title], eager = false) => '<img src="' + imagePath(slug) + '" width="581" height="496" alt="Tranh minh họa ' + esc(title) + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
          const title = dongNai ? 'Theo dòng sông Đồng Nai' : 'Từ sông Hàn đến những miền di sản';
          const intro = dongNai ? 'Từ đô thị ven sông ở Biên Hòa đến hồ Trị An, rừng Cát Tiên và những vườn điều, sáu điểm dừng cho thấy nước, địa hình và sinh kế gắn với nhau như thế nào.' : 'Đà Nẵng có đô thị bên sông, bãi biển, bán đảo có rừng và các di sản ở lưu vực Thu Bồn. Sáu lát cắt dưới đây giúp em đọc cảnh quan thay vì chỉ ghi nhớ tên địa danh.';
          const notes = dongNai ? '<div><dt>Nguồn nước và năng lượng</dt><dd>Quan sát sông Đồng Nai và hồ Trị An để phân biệt dòng sông tự nhiên với hồ chứa phục vụ thủy điện.</dd></div><div><dt>Rừng và đa dạng sinh học</dt><dd>So sánh rừng Cát Tiên với cảnh quan núi Bà Rá: nơi có tán rừng dày khác gì nơi có khu dân cư và đất sản xuất ở chân núi?</dd></div><div><dt>Đô thị và sản xuất</dt><dd>Đặt Biên Hòa và vườn điều cạnh nhau để nhận ra sự khác biệt giữa đất đô thị và vùng nguyên liệu nông nghiệp.</dd></div>' : '<div><dt>Sông và đô thị</dt><dd>Sông Hàn là trục cảnh quan của khu trung tâm; các cây cầu nối khu vực hai bờ với hướng ra biển.</dd></div><div><dt>Bờ biển và địa hình</dt><dd>Bãi cát Mỹ Khê, mũi đá Sơn Trà và núi đá vôi Ngũ Hành Sơn cho thấy ba dạng địa hình khác nhau.</dd></div><div><dt>Di sản và dòng sông</dt><dd>Hội An và Mỹ Sơn là hai di sản thế giới với chức năng lịch sử khác nhau: thương cảng và trung tâm đền tháp.</dd></div>';
          detail.innerHTML = '<article class="local-atlas" lang="vi"><header class="card local-atlas-lead"><div><span class="kicker">Hồ sơ địa phương · ' + esc(province.name) + '</span><h2>' + esc(title) + '</h2><p>' + esc(intro) + '</p><a href="#local-scenes" class="btn sm">Khám phá 6 địa danh ↓</a></div><figure>' + sceneImage(scenes[0], true) + '<figcaption>' + esc(scenes[0][1]) + ' · Minh họa AI</figcaption></figure></header>' +
            '<section class="card local-atlas-notes"><h2>Đọc cảnh quan qua ba dấu hiệu</h2><dl>' + notes + '</dl></section>' + profile +
            '<section id="local-scenes" class="section"><div class="sec-title"><div><span class="kicker">Bộ ảnh địa lý</span><h2>Sáu lát cắt ' + esc(province.name) + '</h2><p>Tranh minh họa AI, không phải ảnh tư liệu. Bấm vào tranh để mở kích thước gốc.</p></div></div><div class="local-atlas-grid">' + scenes.map((scene, i) => '<article class="card"><a href="' + imagePath(scene[0]) + '" target="_blank" rel="noopener" aria-label="Mở tranh ' + esc(scene[1]) + ' ở tab mới">' + sceneImage(scene) + '</a><div class="local-atlas-caption"><span class="kicker">Điểm dừng 0' + (i + 1) + '</span><h3>' + esc(scene[1]) + '</h3><p>' + esc(scene[2]) + '</p></div></article>').join('') + '</div></section>' +
            '<section class="card"><span class="kicker">Thử quan sát</span><h2>Địa hình ảnh hưởng đến sinh kế thế nào?</h2><p class="mb0">Chọn hai tranh. Ghi lại một điểm khác nhau về địa hình, rồi giải thích cách sự khác biệt đó ảnh hưởng đến hoạt động của con người ở mỗi nơi.</p></section></article>';
          return;
        }
        const local = window.GeoProvinceNorth[provinceCode] || window.GeoProvinceSouth[provinceCode];
        const cover = 'assets/images/provinces/' + provinceCode + '.webp';
        const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates];
        const points = polygons.flat(2);
        const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
        const left = Math.min(...xs), right = Math.max(...xs), bottom = Math.min(...ys), top = Math.max(...ys);
        const cos = Math.cos((top + bottom) * Math.PI / 360);
        const scale = Math.min(294 / ((right - left) * cos), 145 / (top - bottom));
        const outline = polygons.flatMap((rings) => rings.map((ring) => 'M' + ring.map(([x, y]) =>
          (160 + (x - (left + right) / 2) * scale * cos).toFixed(1) + ',' + (84 - (y - (bottom + top) / 2) * scale).toFixed(1)
        ).join('L') + 'Z')).join('');
        const hasGallery = true;
        detail.innerHTML = '<article class="local-atlas" lang="vi"><header class="card local-atlas-lead"><div><span class="kicker">Địa lý địa phương</span><h2>Khám phá ' + esc(province.name) + '</h2><p>' + esc(local.intro) + '</p><a class="btn sm" href="#local-scenes">Khám phá 3 địa danh ↓</a></div>' +
          '<figure><img src="' + cover + '" width="580" height="326" fetchpriority="high" alt="Phong cảnh minh họa ' + esc(province.name) + '"><figcaption>Phong cảnh ' + esc(province.name) + ' · Tranh minh họa AI</figcaption></figure></header>' +
          '<section class="card local-atlas-notes local-atlas-map" aria-labelledby="local-map-title"><figure><svg viewBox="0 0 320 168" role="img" aria-label="Sơ đồ ranh giới ' + esc(province.name) + '"><path d="' + outline + '" fill-rule="evenodd"/></svg><figcaption>Sơ đồ ranh giới minh họa theo GeoAtlas</figcaption></figure>' +
          '<div><h2 id="local-map-title">Nhận diện địa phương</h2><p>' + esc(provinceFacts[provinceCode]) + '</p>' + (Number.isFinite(province.areaKm2) ? '<p class="mb0">Diện tích theo bộ dữ liệu bản đồ: <b>' + new Intl.NumberFormat('vi-VN').format(province.areaKm2) + ' km²</b></p>' : '') + '</div></section>' + profile +
          '<section id="local-scenes" class="section"><div class="sec-title"><div><span class="kicker">Sổ tay địa lý</span><h2>Ba lát cắt ' + esc(province.name) + '</h2></div></div><div class="local-atlas-grid">' + local.scenes.map(([title, description], i) => {
            const source = 'assets/images/provinces/' + provinceCode + '-atlas-' + (i + 1) + '.webp';
            const illustration = hasGallery ? '<a href="' + source + '" target="_blank" rel="noopener" aria-label="Mở tranh ' + esc(title) + ' ở tab mới"><img src="' + source + '" width="500" height="244" loading="lazy" alt="Tranh minh họa AI: ' + esc(title) + '"></a>' : '';
            return '<article class="card">' + illustration + '<div class="local-atlas-caption"><span class="kicker">Điểm dừng 0' + (i + 1) + (hasGallery ? ' · Minh họa AI' : '') + '</span><h3>' + esc(title) + '</h3><p>' + esc(description) + '</p></div></article>';
          }).join('') + '</div></section><section class="card"><span class="kicker">Thử quan sát</span><h2>Đọc cảnh quan như một nhà địa lý</h2><p class="mb0">Chọn hai địa danh ở trên. So sánh địa hình hoặc nguồn nước, rồi giải thích chúng ảnh hưởng thế nào đến sinh hoạt, sản xuất hoặc bảo tồn.</p></section></article>';
        return;
      }
      if (detail) {
        const region = visible.find((item) => item.id === requested);
        if (region) {
          selectedId = region.id;
          document.querySelector('main h1').textContent = region.name;
          document.title = region.name + ' · GeoAtlas';
          $('back-to-map').href = 'student-map.html?' + new URLSearchParams({ region: region.id });
          GeoMap.setRegionScene(region);
        }
        renderDetail();
        return;
      }
      renderProgress(); renderZlist();

      mapEl.innerHTML = '';
      map = await GeoMap.create(mapEl, {
        regions: visible, layers, layerData, places, mode,
        onRegionClick: (id) => chooseRegion(id),
        onProvinceClick: (province, rid) => selectProvince(province, rid),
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
          searchIndex.push({ type: 'province', province: f.properties, regionId: rid, label: f.properties.name, key: GeoApp.norm(f.properties.name), sub: 'Tỉnh/TP', dot: regionById[rid].color });
        });
      } catch (e) { console.warn('Không nạp được danh sách tỉnh', e); }
      setupSearch();

      $('mode-seg').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => applyMode(b.dataset.mode)));
      $('btn-reset-view').addEventListener('click', () => {
        selectedId = null;
        map.closePopup().select(null).resetView();
        $('map-region-label').textContent = 'Chưa chọn vùng';
        $('map-region-link').hidden = true;
        zlist.querySelectorAll('.zcard').forEach((button) => {
          button.classList.remove('on');
          button.setAttribute('aria-pressed', 'false');
        });
      });
      window.addEventListener('resize', GeoApp.debounce(() => { if (map) map.resize(); }, 200));

      const q = GeoApp.param('region');
      const provinceMatch = searchIndex.find((item) => item.type === 'province' && item.province.codeName === provinceCode);
      if (provinceMatch) {
        selectProvince(provinceMatch.province, provinceMatch.regionId);
      } else if (q && visible.some((region) => region.id === q)) {
        const target = places.find((p) => p.id === GeoApp.param('place') && p.regionId === q);
        if (target) selectRegion(q, { focus: false });
        else chooseRegion(q, { focus: true });
        if (target) map.openPlace(target.id);
      }
      const requestedMode = GeoApp.param('mode');
      if (requestedMode && layerDef(requestedMode)) applyMode(requestedMode);
      else setTimeout(() => GeoApp.Buddy.say('Chào ' + (user.name || '').split(' ').slice(-1)[0] + '! Chạm vào một vùng đất trên bản đồ để bắt đầu hành trình nhé.'), 1000);
    } catch (e) {
      console.error(e);
      if (detail) { detail.innerHTML = '<div class="card" role="alert">Không tải được hồ sơ vùng. <a href="student-map.html">Quay lại bản đồ</a></div>'; return; }
      mapEl.innerHTML = '<div class="map-skel"><b style="color:var(--ink)">Không tải được bản đồ</b><span>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</span><button class="btn sm" onclick="location.reload()">Thử lại</button></div>';
      zlist.innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được dữ liệu</b><p>' + esc(e.message || 'Đã có lỗi xảy ra.') + '</p></div>';
    }
  });
})();

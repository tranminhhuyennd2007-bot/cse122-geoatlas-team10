/* Trang student-quiz.html – Phòng luyện quiz */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const TYPES = {
    mc: { label: 'Trắc nghiệm', icon: 'list' },
    tf: { label: 'Đúng hay sai', icon: 'checkCircle' },
    image: { label: 'Nhìn ảnh đoán vùng', icon: 'image' }
  };
  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    let regions = [], questions = [], myResults = [];
    let visible = [], regionById = {};
    let state = null;

    async function loadData() {
      const [rg, qs, rs] = await Promise.all([GeoDB.list('regions'), GeoDB.list('quizQuestions'), GeoDB.list('quizResults')]);
      regions = rg; questions = qs.filter((q) => q.status === 'published');
      visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
      regionById = {}; visible.forEach((r) => { regionById[r.id] = r; });
      myResults = rs.filter((r) => r.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const qNum = (q) => Number(String(q.id).replace(/\D/g, '')) || 0;
    const fmtDur = (s) => s < 60 ? s + ' giây' : Math.floor(s / 60) + ' phút ' + (s % 60) + ' giây';

    function questionsFor(mode, regionId) {
      if (mode === 'region') {
        const order = { mc: 0, tf: 1, image: 2 };
        return questions.filter((q) => q.regionId === regionId).sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9) || qNum(a) - qNum(b));
      }
      const picked = [], used = new Set();
      visible.forEach((r) => {
        const pool = questions.filter((q) => q.regionId === r.id && !used.has(q.id));
        if (pool.length) { const q = pool[Math.floor(Math.random() * pool.length)]; picked.push(q); used.add(q.id); }
      });
      const rest = shuffle(questions.filter((q) => !used.has(q.id) && regionById[q.regionId]));
      while (picked.length < 10 && rest.length) picked.push(rest.pop());
      return shuffle(picked).slice(0, 10);
    }

    /* ---------------- INTRO ---------------- */
    function bestByRegion() {
      const best = {};
      myResults.forEach((r) => { if (r.regionId && r.regionId !== 'mixed') { const p = best[r.regionId]; if (!p || (r.percent || 0) > (p.percent || 0)) best[r.regionId] = r; } });
      return best;
    }

    function renderIntro() {
      const total = myResults.length;
      const avg = total ? Math.round(myResults.reduce((s, r) => s + (r.percent || 0), 0) / total) : null;
      const maxP = total ? Math.max.apply(null, myResults.map((r) => r.percent || 0)) : null;
      const practiced = new Set(myResults.filter((r) => r.regionId && r.regionId !== 'mixed').map((r) => r.regionId)).size;
      $('quiz-stats').innerHTML =
        '<div><span class="ic">' + IC('quiz') + '</span><b>' + total + '</b><span>Lượt làm bài</span></div>' +
        '<div class="info"><span class="ic">' + IC('chart') + '</span><b>' + (avg === null ? '—' : avg + '%') + '</b><span>Điểm trung bình</span></div>' +
        '<div class="ok"><span class="ic">' + IC('award') + '</span><b>' + (maxP === null ? '—' : maxP + '%') + '</b><span>Điểm cao nhất</span></div>' +
        '<div class="purple"><span class="ic">' + IC('compass') + '</span><b>' + practiced + '/' + visible.length + '</b><span>Vùng đã luyện quiz</span></div>';

      $('mixed-ic').innerHTML = IC('shuffle');
      const best = bestByRegion();
      $('quiz-zone-grid').innerHTML = visible.map((r) => {
        const qs = questionsFor('region', r.id), b = best[r.id];
        const types = Array.from(new Set(qs.map((q) => q.type)));
        return '<button type="button" class="quiz-zone" data-region="' + esc(r.id) + '">' +
          '<b><span class="dotp" style="background:' + esc(r.color) + '"></span>' + esc(r.short || r.name) + '</b>' +
          '<span>' + qs.length + ' câu · ' + esc(types.map((t) => (TYPES[t] || {}).label || t).join(', ')) + '</span>' +
          (b ? '<span class="qz-best">' + IC('award') + ' Tốt nhất: ' + b.score + '/' + b.total + ' (' + b.percent + '%)</span><div class="bar thin ok"><i style="width:' + b.percent + '%"></i></div>'
             : '<span>Tốt nhất: chưa làm lần nào</span>') +
          '</button>';
      }).join('');
      $('quiz-zone-grid').querySelectorAll('.quiz-zone').forEach((b) => b.addEventListener('click', () => startQuiz('region', b.dataset.region)));

      if (!total) {
        $('quiz-history').innerHTML = '<div class="empty"><div class="eic">' + IC('clock') + '</div><b>Chưa có lượt làm bài nào</b><p>Chọn một vùng ở trên hoặc thử thách “Trộn 9 vùng” để bắt đầu. Kết quả sẽ được lưu tại đây.</p></div>';
      } else {
        const rows = myResults.slice(0, 8).map((r) => {
          const tone = (r.percent || 0) >= 75 ? 'ok' : (r.percent || 0) >= 50 ? 'warn' : 'err';
          return '<tr><td class="nowrap">' + esc(GeoApp.fmtDateTime(r.createdAt)) + '</td><td><b>' + esc(r.regionName || '—') + '</b></td><td class="nowrap">' + r.score + '/' + r.total + '</td><td><span class="pill ' + tone + '">' + (r.percent || 0) + '%</span></td><td class="nowrap">' + esc(fmtDur(r.durationSec || 0)) + '</td></tr>';
        }).join('');
        $('quiz-history').innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th><th>Chế độ</th><th>Đúng</th><th>Điểm</th><th>Thời gian làm</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
          '<p class="small muted mt8" style="margin-bottom:0">Hiển thị ' + Math.min(8, total) + '/' + total + ' lượt gần nhất.</p>';
      }
    }

    function show(view) {
      $('quiz-intro').hidden = view !== 'intro';
      $('quiz-stage').hidden = view !== 'stage';
      $('quiz-result').hidden = view !== 'result';
    }

    /* ---------------- LÀM BÀI ---------------- */
    function startQuiz(mode, regionId) {
      const r = regionId ? regionById[regionId] : null;
      if (mode === 'region' && !r) { GeoApp.toast('Không tìm thấy vùng này', 'Vùng đất có thể đã được ẩn hoặc lưu trữ.', 'err'); return; }
      const qs = questionsFor(mode, regionId);
      if (!qs.length) { GeoApp.toast('Vùng này chưa có câu hỏi', 'Giáo viên chưa xuất bản câu hỏi cho vùng đất này. Em thử vùng khác nhé.', 'err'); return; }
      state = { mode, regionId: mode === 'region' ? regionId : 'mixed', regionName: mode === 'region' ? r.name : 'Trộn 9 vùng', questions: qs, idx: 0, answers: [], score: 0, answered: false, startedAt: Date.now(), saved: false };
      show('stage');
      $('q-mode-pill').innerHTML = (mode === 'region' ? '<span class="dotp" style="background:' + esc(r.color) + '"></span>' : IC('shuffle')) + esc(state.regionName);
      renderQuestion();
      try { $('quiz-stage').scrollIntoView({ block: 'start' }); } catch (e) { /* noop */ }
    }

    function renderQuestion() {
      const q = state.questions[state.idx], total = state.questions.length;
      state.answered = false;
      const t = TYPES[q.type] || TYPES.mc;
      const keys = q.type === 'tf' ? ['Đ', 'S'] : ['A', 'B', 'C', 'D'];
      $('q-count').textContent = 'Câu ' + (state.idx + 1) + '/' + total;
      $('q-bar').style.width = Math.round(100 * state.idx / total) + '%';
      $('q-score').innerHTML = IC('checkCircle') + ' Đúng ' + state.score;
      $('q-card').innerHTML =
        '<div class="qtype">' + IC(t.icon) + ' ' + esc(t.label) + '</div>' +
        '<h2>' + esc(q.question) + '</h2>' +
        (q.type === 'image' ? '<img class="qimg" src="' + esc(q.image) + '" alt="Ảnh phong cảnh gợi ý cho câu hỏi" loading="lazy">' : '') +
        '<div class="qopts" id="q-opts">' + q.options.map((o, i) => '<button type="button" class="qopt" data-i="' + i + '"><span class="key">' + keys[i] + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>' +
        '<div id="q-fbk" aria-live="polite"></div>' +
        '<div class="qfoot"><span class="small muted" id="q-hint">Chọn một đáp án để xem giải thích.</span><button type="button" class="btn" id="q-next" disabled>' + (state.idx === total - 1 ? 'Xem kết quả' : 'Câu tiếp theo →') + '</button></div>';
      $('q-opts').querySelectorAll('.qopt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.i))));
      $('q-next').addEventListener('click', next);
    }

    function answer(choice) {
      if (!state || state.answered) return;
      const q = state.questions[state.idx];
      const correct = choice === q.answer;
      state.answered = true;
      state.answers.push({ qid: q.id, question: q.question, options: q.options, answer: q.answer, chosen: choice, correct: !!correct, explanation: q.explanation || '' });
      if (correct) state.score++;
      const keys = q.type === 'tf' ? ['Đ', 'S'] : ['A', 'B', 'C', 'D'];
      $('q-opts').querySelectorAll('.qopt').forEach((b) => {
        const i = Number(b.dataset.i);
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
        else if (i === choice) b.classList.add('wrong');
        else b.classList.add('dim');
      });
      $('q-fbk').innerHTML = '<div class="fbk ' + (correct ? 'good' : 'bad') + '">' + IC(correct ? 'checkCircle' : 'xCircle') +
        '<div><b>' + (correct ? 'Chính xác!' : 'Chưa đúng rồi.') + '</b>' +
        (correct ? '' : 'Đáp án đúng là <b>' + esc(keys[q.answer] + '. ' + q.options[q.answer]) + '</b>. ') +
        esc(q.explanation || '') + '</div></div>';
      const total = state.questions.length;
      $('q-bar').style.width = Math.round(100 * (state.idx + 1) / total) + '%';
      $('q-score').innerHTML = IC('checkCircle') + ' Đúng ' + state.score;
      const hint = $('q-hint'); if (hint) hint.textContent = 'Đã ghi nhận đáp án. Bấm “' + (state.idx === total - 1 ? 'Xem kết quả' : 'Câu tiếp theo') + '” để đi tiếp.';
      const nb = $('q-next'); if (nb) { nb.disabled = false; nb.focus({ preventScroll: true }); }
    }

    function next() {
      if (!state || !state.answered) return;
      if (state.idx < state.questions.length - 1) { state.idx++; renderQuestion(); try { $('q-card').scrollIntoView({ block: 'nearest' }); } catch (e) { /* noop */ } }
      else finish();
    }

    /* ---------------- KẾT QUẢ ---------------- */
    async function finish() {
      const total = state.questions.length, score = state.score;
      const percent = Math.round(100 * score / total);
      const durationSec = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
      state.result = { score, total, percent, durationSec };
      show('result');
      try { $('quiz-result').scrollIntoView({ block: 'start' }); } catch (e) { /* noop */ }
      try {
        await GeoDB.create('quizResults', { userId: user.id, userName: user.name, regionId: state.regionId, regionName: state.regionName, score, total, percent, durationSec });
        state.saved = true;
      } catch (e) { console.error(e); GeoApp.toast('Chưa lưu được kết quả', 'Kết quả vẫn hiển thị trên màn hình nhưng chưa ghi vào lịch sử.', 'err'); }
      renderResult();
      try { await loadData(); renderIntro(); } catch (e) { /* noop */ }
      if (percent >= 75) GeoApp.Buddy.say('Tuyệt vời! Em đạt ' + percent + '% — ' + score + '/' + total + ' câu đúng. Thử thách tiếp theo đang chờ em đó!');
      else if (percent >= 50) GeoApp.Buddy.say('Khá lắm! Em đạt ' + percent + '% — xem lại phần giải thích các câu sai rồi làm lại nhé.');
      else GeoApp.Buddy.say('Đừng lo, em đạt ' + percent + '%. Đọc kỹ giải thích bên dưới rồi thử lại lần nữa nhé — mình tin em làm được!');
    }

    function renderResult() {
      const r = state.result, total = r.total;
      const good = r.percent >= 50;
      const title = r.percent >= 90 ? 'Xuất sắc!' : r.percent >= 75 ? 'Rất tốt!' : r.percent >= 50 ? 'Khá tốt!' : 'Cần cố gắng thêm!';
      const msg = r.percent >= 75 ? 'Em nắm rất chắc kiến thức vùng này. Thử làm lại để cải thiện thời gian hoặc thử thách “Trộn 9 vùng” nhé.'
        : r.percent >= 50 ? 'Em đã vượt mốc một nửa số câu. Đọc lại giải thích các câu sai rồi thử lại một lần nữa để đạt điểm cao hơn nhé.'
        : 'Em hãy đọc kỹ phần giải thích từng câu bên dưới, sau đó quay lại bản đồ vùng để ôn lại rồi làm lại nhé.';
      const regionLink = state.regionId !== 'mixed' ? 'student-region.html?region=' + encodeURIComponent(state.regionId) : 'student-map.html';
      const review = state.answers.map((a, i) => {
        const keys = (a.options.length === 2 && norm(a.options[0]) === 'dung') ? ['Đ', 'S'] : ['A', 'B', 'C', 'D'];
        return '<div class="review-item"><div class="rq">Câu ' + (i + 1) + '. ' + esc(a.question) + '</div>' +
          '<div class="ra">Em chọn: <b class="' + (a.correct ? 'ok' : 'no') + '">' + esc(keys[a.chosen] + '. ' + a.options[a.chosen]) + '</b>' +
          (a.correct ? ' ✓' : ' · Đáp án đúng: <b class="ok">' + esc(keys[a.answer] + '. ' + a.options[a.answer]) + '</b>') + '</div>' +
          '<div class="ra" style="margin-top:4px">' + IC('info') + ' ' + esc(a.explanation) + '</div></div>';
      }).join('');
      $('quiz-result').innerHTML = '<div class="result ' + (good ? 'good' : 'bad') + '">' +
        '<div class="ring" style="--p:' + r.percent + '"><b>' + r.percent + '%<small>' + r.score + '/' + total + ' câu đúng</small></b></div>' +
        '<h2>' + title + '</h2>' +
        '<p class="muted">' + msg + '</p>' +
        '<div class="flex gap-sm" style="justify-content:center;flex-wrap:wrap"><span class="pill sand">' + IC('compass') + esc(state.regionName) + '</span><span class="pill info">' + IC('clock') + ' ' + esc(fmtDur(r.durationSec)) + '</span><span class="pill ' + (state.saved ? 'ok' : 'warn') + '">' + (state.saved ? 'Đã lưu vào lịch sử' : 'Chưa lưu được') + '</span></div>' +
        '<div class="btn-group mt16" style="justify-content:center">' +
        '<button type="button" class="btn" id="r-retry">Làm lại</button>' +
        '<button type="button" class="btn ghost" id="r-other">Chọn bài khác</button>' +
        '<a class="btn info" href="' + regionLink + '">Về bản đồ' + (state.regionId !== 'mixed' ? ' vùng' : '') + '</a></div>' +
        '<div class="review-list"><h3 style="margin:6px 0 0;font-size:20px">Xem lại bài làm</h3>' + review + '</div></div>';
      $('r-retry').addEventListener('click', () => startQuiz(state.mode, state.regionId === 'mixed' ? null : state.regionId));
      $('r-other').addEventListener('click', goIntro);
    }

    function goIntro() {
      state = null; show('intro'); renderIntro();
      try { $('quiz-intro').scrollIntoView({ block: 'start' }); } catch (e) { /* noop */ }
    }

    $('q-quit').addEventListener('click', goIntro);
    $('btn-mixed').addEventListener('click', () => startQuiz('mixed', null));

    /* ---------------- KHỞI ĐỘNG ---------------- */
    await loadData();
    renderIntro();
    const pRegion = GeoApp.param('region');
    if (pRegion && regionById[pRegion]) startQuiz('region', pRegion);
    else if (GeoApp.param('mode') === 'mixed') startQuiz('mixed', null);
    else setTimeout(() => GeoApp.Buddy.say('Chọn một vùng để luyện quiz nhé! Mỗi câu đều có giải thích ngay sau khi em trả lời.'), 900);
  });
})();

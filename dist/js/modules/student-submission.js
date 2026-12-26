/* Trang student-submission.html – Bài tập & nộp bài của học sinh */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const MIN_LEN = 50, MAX_LEN = 4000;
  const TABS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'missing', label: 'Chưa nộp' },
    { key: 'pending', label: 'Chờ chấm' },
    { key: 'graded', label: 'Đã chấm' },
    { key: 'returned', label: 'Cần làm lại' }
  ];

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    let assignments = [], submissions = [], regions = [];
    let regionById = {}, filter = 'all', focusId = GeoApp.param('asg');

    async function load() {
      const [a, s, r] = await Promise.all([GeoDB.list('assignments'), GeoDB.list('submissions'), GeoDB.list('regions')]);
      assignments = a; submissions = s; regions = r;
      regionById = {}; regions.forEach((x) => { regionById[x.id] = x; });
    }

    const isOpen = (a) => a.status === 'open' && new Date(a.deadline).getTime() > Date.now();
    const mySub = (aid) => submissions.find((s) => s.assignmentId === aid && s.userId === user.id);
    const stateOf = (a) => { const s = mySub(a.id); return { sub: s, key: !s ? 'missing' : s.status, canSubmit: isOpen(a) && (!s || s.status === 'returned') }; };
    const gradeCls = (score, max) => { const p = (score / (max || 10)) * 100; return p >= 80 ? 'ok' : p >= 50 ? 'mid' : 'low'; };
    const statePill = (key) => GeoApp.statusPill(key === 'missing' ? 'missing' : key);

    function visibleList() {
      return assignments.filter((a) => { const st = stateOf(a); return filter === 'all' || st.key === filter; })
        .sort((a, b) => {
          const oa = isOpen(a) ? 0 : 1, ob = isOpen(b) ? 0 : 1;
          if (oa !== ob) return oa - ob;
          const ta = new Date(a.deadline).getTime(), tb = new Date(b.deadline).getTime();
          return oa === 0 ? ta - tb : tb - ta;
        });
    }

    function counts() {
      const c = { all: assignments.length, missing: 0, pending: 0, graded: 0, returned: 0 };
      assignments.forEach((a) => { c[stateOf(a).key]++; });
      return c;
    }

    function renderStats() {
      const openAsg = assignments.filter(isOpen);
      const submitted = openAsg.filter((a) => mySub(a.id)).length;
      const todo = openAsg.filter((a) => { const s = mySub(a.id); return !s || s.status === 'returned'; }).length;
      const graded = submissions.filter((s) => s.userId === user.id && s.status === 'graded' && typeof s.score === 'number');
      const avg = graded.length ? (graded.reduce((t, s) => t + s.score, 0) / graded.length) : null;
      $('sub-stats').innerHTML =
        '<div class="info"><span class="ic">' + IC('send') + '</span><b>' + openAsg.length + '</b><span>Bài tập đang mở</span></div>' +
        '<div class="ok"><span class="ic">' + IC('checkCircle') + '</span><b>' + submitted + '/' + openAsg.length + '</b><span>Bài đang mở đã nộp</span></div>' +
        '<div class="' + (todo ? 'warn' : 'ok') + '"><span class="ic">' + IC('clock') + '</span><b>' + todo + '</b><span>Cần nộp / làm lại</span></div>' +
        '<div class="purple"><span class="ic">' + IC('award') + '</span><b>' + (avg === null ? '—' : (Math.round(avg * 10) / 10) + '/10') + '</b><span>Điểm trung bình đã chấm · ' + graded.length + ' bài</span></div>';
    }

    function renderTabs() {
      const c = counts();
      $('sub-tabs').innerHTML = TABS.map((t) => '<button type="button" role="tab" aria-selected="' + (filter === t.key ? 'true' : 'false') + '" class="' + (filter === t.key ? 'on' : '') + '" data-filter="' + t.key + '">' + esc(t.label) + '<span class="cnt">' + (c[t.key] || 0) + '</span></button>').join('');
      $('sub-tabs').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.filter; focusId = null; renderAll(); }));
    }

    function submissionBlock(a, sub) {
      if (!sub) return '';
      if (sub.status === 'graded') {
        return '<div class="flex gap-sm flex-wrap mb12"><span class="grade ' + gradeCls(sub.score, a.maxScore) + '">' + sub.score + '<small>/' + a.maxScore + '</small></span>' +
          '<div><span class="pill ok">' + IC('checkCircle') + 'Đã chấm</span><div class="tiny muted mt8">Chấm lúc ' + esc(GeoApp.fmtDateTime(sub.gradedAt || sub.submittedAt)) + '</div></div></div>' +
          (sub.feedback ? '<div class="fb-block mb12"><b>Nhận xét của giáo viên</b>' + esc(sub.feedback) + '</div>' : '') +
          '<div class="small strong mb8">Bài làm đã nộp <span class="muted" style="font-weight:400">· ' + esc(GeoApp.fmtDateTime(sub.submittedAt)) + '</span></div>' +
          '<div class="subcontent">' + esc(sub.content) + '</div>';
      }
      if (sub.status === 'pending') {
        return '<div class="flex gap-sm flex-wrap mb12"><span class="pill pending">' + IC('clock') + 'Chờ chấm</span><span class="small muted">Đã nộp lúc ' + esc(GeoApp.fmtDateTime(sub.submittedAt)) + ' — giáo viên sẽ chấm và nhận xét sớm.</span></div>' +
          '<div class="small strong mb8">Bài làm đã nộp</div><div class="subcontent">' + esc(sub.content) + '</div>';
      }
      return '<div class="flex gap-sm flex-wrap mb12"><span class="pill returned">' + IC('refresh') + 'Cần làm lại</span><span class="small muted">Giáo viên đã trả lại bài lúc ' + esc(GeoApp.fmtDateTime(sub.gradedAt || sub.submittedAt)) + '</span></div>' +
        (sub.feedback ? '<div class="fb-block mb12"><b>Nhận xét của giáo viên</b>' + esc(sub.feedback) + '</div>' : '') +
        '<div class="small strong mb8">Bài làm lần trước</div><div class="subcontent mb16">' + esc(sub.content) + '</div>';
    }

    function cardHtml(a) {
      const st = stateOf(a), s = st.sub, r = regionById[a.regionId] || { name: '—', color: '#e9c77a' };
      const d = GeoApp.deadlineInfo(a.deadline);
      const open = isOpen(a);
      let body = '';
      if (st.canSubmit) {
        if (s && s.status === 'returned') body = submissionBlock(a, s);
        body += '<div class="form essayBox" data-form="' + esc(a.id) + '">' +
          '<div class="field" id="fld-' + esc(a.id) + '">' +
          '<label for="ta-' + esc(a.id) + '">' + (s && s.status === 'returned' ? 'Bài làm lại của em' : 'Bài làm của em') + '</label>' +
          '<textarea id="ta-' + esc(a.id) + '" maxlength="' + MAX_LEN + '" placeholder="Viết bài làm của em ở đây… (ít nhất ' + MIN_LEN + ' ký tự). Em có thể nêu đặc điểm tự nhiên, khí hậu, kinh tế và liên hệ với vùng ' + esc(r.name) + '." aria-describedby="err-' + esc(a.id) + ' cnt-' + esc(a.id) + '"></textarea>' +
          '<div class="flex-between gap-sm"><span class="err-msg" id="err-' + esc(a.id) + '" role="alert">Bài làm cần ít nhất ' + MIN_LEN + ' ký tự.</span><span class="char-count" id="cnt-' + esc(a.id) + '">0/' + MIN_LEN + ' ký tự tối thiểu</span></div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn" data-submit="' + esc(a.id) + '">' + IC('send') + (s && s.status === 'returned' ? 'Nộp lại bài' : 'Nộp bài') + '</button><span class="small muted">Em có thể nộp 1 lần; nếu giáo viên trả lại, em sẽ được nộp lại.</span></div>' +
          '</div>';
      } else if (!s) {
        body = '<div class="alert warn">' + IC('lock') + '<div><b>Bài tập đã đóng.</b> Đã quá hạn nộp nên em không thể nộp bài này nữa. Hãy hỏi giáo viên nếu em cần hỗ trợ.</div></div>';
      } else {
        body = submissionBlock(a, s);
      }
      return '<article class="asg-card" id="asg-' + esc(a.id) + '" data-asg="' + esc(a.id) + '">' +
        '<div class="atop"><div><h3>' + esc(a.title) + '</h3>' +
        '<div class="ameta"><span class="pill ' + (open ? 'open' : 'closed') + '">' + IC(open ? 'unlock' : 'lock') + (open ? 'Đang mở' : 'Đã đóng') + '</span><span class="pill ' + (d.overdue ? 'err' : d.urgent ? 'warn' : 'sand') + '">' + IC('clock') + ' ' + esc(d.text) + '</span><span>' + IC('pin') + ' ' + esc(r.name) + '</span></div></div>' +
        '<div class="right">' + statePill(st.key) + '</div></div>' +
        '<p class="adesc">' + esc(a.description) + '</p>' +
        '<div class="ameta mb8"><span>' + IC('calendar') + ' Hạn nộp: <b>' + esc(GeoApp.fmtDateTime(a.deadline)) + '</b></span><span>' + IC('award') + ' Điểm tối đa: <b>' + a.maxScore + '</b></span>' + (s && s.status === 'graded' ? '<span class="pill ok">' + IC('award') + ' Điểm: ' + s.score + '/' + a.maxScore + '</span>' : '') + '</div>' +
        '<div class="abody">' + body + '</div></article>';
    }

    function renderList() {
      const list = visibleList();
      if (!assignments.length) {
        $('sub-list').innerHTML = '<div class="empty"><div class="eic">' + IC('file') + '</div><b>Chưa có bài tập nào</b><p>Giáo viên chưa giao bài tập. Em hãy quay lại bản đồ để tiếp tục khám phá nhé.</p><a class="btn sm" href="student-map.html">Về bản đồ</a></div>';
        return;
      }
      if (!list.length) {
        const label = (TABS.find((t) => t.key === filter) || {}).label || '';
        $('sub-list').innerHTML = '<div class="empty"><div class="eic">' + IC('checkCircle') + '</div><b>Không có bài nào ở mục “' + esc(label) + '”</b><p>Em thử chọn mục khác hoặc xem “Tất cả” nhé.</p><button type="button" class="btn sm" id="btn-show-all">Xem tất cả</button></div>';
        const b = $('btn-show-all'); if (b) b.addEventListener('click', () => { filter = 'all'; renderAll(); });
        return;
      }
      $('sub-list').innerHTML = list.map(cardHtml).join('');
      bindForms();
      if (focusId) {
        const el = $('asg-' + focusId);
        if (el) setTimeout(() => { try { el.scrollIntoView({ block: 'start' }); } catch (e) { /* noop */ } }, 60);
      }
    }

    function bindForms() {
      $('sub-list').querySelectorAll('textarea[id^="ta-"]').forEach((ta) => {
        const id = ta.id.slice(3);
        const cnt = $('cnt-' + id), fld = $('fld-' + id);
        const update = () => {
          const n = ta.value.trim().length;
          if (!cnt) return;
          cnt.textContent = n + '/' + MIN_LEN + ' ký tự tối thiểu';
          cnt.classList.toggle('good', n >= MIN_LEN); cnt.classList.toggle('low', n > 0 && n < MIN_LEN);
          if (n >= MIN_LEN && fld) { fld.classList.remove('invalid'); ta.removeAttribute('aria-invalid'); }
        };
        ta.addEventListener('input', update);
      });
      $('sub-list').querySelectorAll('[data-submit]').forEach((btn) => btn.addEventListener('click', () => submit(btn.dataset.submit, btn)));
    }

    async function submit(aid, btn) {
      const a = assignments.find((x) => x.id === aid); if (!a) return;
      const st = stateOf(a);
      if (!st.canSubmit) { GeoApp.toast('Không thể nộp bài', isOpen(a) ? 'Bài này đã được nộp.' : 'Bài tập đã đóng.', 'err'); return; }
      const ta = $('ta-' + aid), fld = $('fld-' + aid);
      if (!ta) return;
      const content = ta.value.trim();
      if (content.length < MIN_LEN) {
        if (fld) fld.classList.add('invalid');
        ta.setAttribute('aria-invalid', 'true');
        const err = $('err-' + aid);
        if (err) err.textContent = content.length === 0 ? 'Em chưa viết bài làm. Hãy viết ít nhất ' + MIN_LEN + ' ký tự nhé.' : 'Bài làm còn ngắn (' + content.length + '/' + MIN_LEN + ' ký tự). Em viết thêm nhé.';
        ta.focus();
        GeoApp.toast('Bài làm chưa hợp lệ', 'Em cần viết ít nhất ' + MIN_LEN + ' ký tự trước khi nộp.', 'err');
        return;
      }
      btn.disabled = true; const oldHtml = btn.innerHTML; btn.innerHTML = '<span class="spinner sm"></span>Đang nộp…';
      try {
        const now = new Date().toISOString();
        let saved;
        if (st.sub) {
          saved = await GeoDB.update('submissions', st.sub.id, { content, status: 'pending', submittedAt: now, score: null, feedback: '', gradedAt: null, gradedBy: null });
        } else {
          saved = await GeoDB.create('submissions', { assignmentId: a.id, userId: user.id, studentName: user.name, className: user.className || '', content, status: 'pending', score: null, feedback: '', submittedAt: now, gradedAt: null, gradedBy: null });
        }
        // cập nhật ngay danh sách cục bộ để không phải tải lại
        if (st.sub) { const i = submissions.findIndex((x) => x.id === st.sub.id); if (i >= 0) submissions[i] = saved; } else submissions.push(saved);
        GeoDB.log(user, 'Nộp bài tập', a.title);
        GeoApp.toast('Đã nộp bài!', 'Bài “' + a.title + '” đang chờ giáo viên chấm.', 'ok');
        GeoApp.Buddy.say('Em nộp bài “' + a.title + '” thành công rồi! Mình chờ giáo viên chấm nhé.');
        renderStats(); renderTabs(); renderList();
      } catch (e) {
        console.error(e);
        btn.disabled = false; btn.innerHTML = oldHtml;
        GeoApp.toast('Nộp bài thất bại', 'Đã có lỗi xảy ra, em vui lòng thử lại.', 'err');
      }
    }

    function renderAll() { renderStats(); renderTabs(); renderList(); }

    await load();
    if (focusId) { const a = assignments.find((x) => x.id === focusId); if (a) filter = 'all'; else focusId = null; }
    renderAll();
    setTimeout(() => {
      const c = counts();
      if (c.missing > 0 || c.returned > 0) GeoApp.Buddy.say('Em còn ' + (c.missing + c.returned) + ' bài cần nộp hoặc làm lại đó. Chọn bài và viết bài làm nhé!');
      else GeoApp.Buddy.say('Em đã nộp đủ bài tập đang mở rồi. Giỏi lắm!');
    }, 900);
  });
})();

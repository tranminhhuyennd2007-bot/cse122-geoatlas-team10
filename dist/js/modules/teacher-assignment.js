/* Trang teacher-assignment.html – Giao bài tập & chấm/trả bài */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon, norm = GeoApp.norm;

  const state = {
    tab: 'assign', asgFilter: 'all', asgRegion: 'all', asgQ: '',
    subStatus: 'all', subAsg: 'all', subQ: '',
    assignments: [], submissions: [], regions: [], users: []
  };
  let user = null;

  const regionOf = (id) => state.regions.find((r) => r.id === id) || { short: '—', name: '—', color: '#5c6f6a', archived: true };
  const asgOf = (id) => state.assignments.find((a) => a.id === id) || null;
  const activeStudents = () => state.users.filter((u) => u.role === 'student' && u.status !== 'locked');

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
  const pad = (n) => String(n).padStart(2, '0');
  function toLocalInput(iso) {
    const d = iso ? new Date(iso) : null; if (!d || isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function fromLocalInput(v) { if (!v) return null; const d = new Date(v); return isNaN(d.getTime()) ? null : d.toISOString(); }
  function defaultDeadline() { const d = new Date(Date.now() + 7 * 86400000); d.setHours(23, 59, 0, 0); return d.toISOString(); }

  /* --------------------------- DỮ LIỆU --------------------------- */
  async function load() {
    const [assignments, submissions, regions, users] = await Promise.all([GeoDB.list('assignments'), GeoDB.list('submissions'), GeoDB.list('regions'), GeoDB.list('users')]);
    state.assignments = assignments; state.submissions = submissions;
    state.regions = regions.sort((a, b) => (a.order || 0) - (b.order || 0)); state.users = users;
  }

  /* --------------------------- KHUNG TRANG --------------------------- */
  function renderTabs() {
    const pending = state.submissions.filter((s) => s.status === 'pending').length;
    $('cnt-asg').textContent = state.assignments.length;
    $('cnt-grade').textContent = pending ? pending + ' chờ chấm' : state.submissions.length;
    document.querySelectorAll('#ta-tabs button').forEach((b) => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function switchTab(tab) {
    state.tab = tab === 'grade' ? 'grade' : 'assign';
    $('panel-assign').hidden = state.tab !== 'assign';
    $('panel-grade').hidden = state.tab !== 'grade';
    renderTabs();
  }
  function renderAll() { renderTabs(); renderAsgFilters(); renderAssignments(); renderSubFilters(); renderSubmissions(); }

  /* --------------------------- BÀI TẬP --------------------------- */
  function renderAsgFilters() {
    const opts = '<option value="all">Tất cả vùng</option>' + state.regions.filter((r) => !r.archived)
      .map((r) => '<option value="' + esc(r.id) + '">' + esc(r.short || r.name) + '</option>').join('');
    if (state.asgRegion !== 'all' && !state.regions.some((r) => r.id === state.asgRegion && !r.archived)) state.asgRegion = 'all';
    $('asg-region-filter').innerHTML = opts; $('asg-region-filter').value = state.asgRegion;
    $('asg-filter').value = state.asgFilter;
  }

  function emptyHtml(title, sub) {
    return '<div class="empty"><div class="eic">' + IC('clip') + '</div><b>' + esc(title) + '</b><p>' + esc(sub) + '</p></div>';
  }

  function asgCardHtml(a) {
    const r = regionOf(a.regionId);
    const subs = state.submissions.filter((s) => s.assignmentId === a.id);
    const cnt = { pending: 0, graded: 0, returned: 0 };
    subs.forEach((s) => { if (cnt[s.status] !== undefined) cnt[s.status]++; });
    const scored = subs.filter((s) => (s.status === 'graded' || s.status === 'returned') && typeof s.score === 'number');
    const avg = scored.length ? scored.reduce((t, s) => t + s.score, 0) / scored.length : null;
    const max = Number(a.maxScore) || 10;
    const d = GeoApp.deadlineInfo(a.deadline);
    const done = cnt.graded + cnt.returned;
    const pct = subs.length ? Math.round(done / subs.length * 100) : 0;
    const dlPill = a.status === 'open'
      ? '<span class="pill ' + (d.overdue ? 'err' : d.urgent ? 'warn' : 'ok') + '">' + IC('clock') + esc(d.overdue ? 'Hết hạn · ' + d.text : d.text) + '</span>'
      : GeoApp.statusPill('closed');
    return '<article class="asg-card" data-id="' + esc(a.id) + '">' +
      '<div class="atop"><div><h3>' + esc(a.title) + '</h3>' +
        '<div class="ameta">' +
          '<span class="pill sand"><span class="dotp" style="background:' + esc(r.color) + '"></span>' + esc(r.short || r.name) + '</span>' +
          dlPill +
          '<span>Hạn nộp: <b>' + esc(GeoApp.fmtDateTime(a.deadline)) + '</b></span>' +
          '<span>Thang điểm: <b>' + esc(max) + '</b></span>' +
        '</div></div>' +
        GeoApp.statusPill(a.status === 'open' ? 'open' : 'closed') +
      '</div>' +
      '<p class="adesc">' + esc(a.description || '') + '</p>' +
      '<div class="ameta"><span>Đã nộp <b>' + subs.length + '</b></span><span>Chờ chấm <b class="t-warn">' + cnt.pending + '</b></span><span>Đã chấm <b class="t-ok">' + cnt.graded + '</b></span><span>Cần làm lại <b class="t-err">' + cnt.returned + '</b></span>' +
        (avg !== null ? '<span>Điểm TB <b>' + avg.toFixed(1) + '/' + esc(max) + '</b></span>' : '') + '</div>' +
      '<div class="abody">' +
        '<div class="flex-between small muted mb8"><span>Đã xử lý ' + done + '/' + subs.length + ' bài nộp</span><span>' + pct + '%</span></div>' +
        '<div class="bar mb12"><i style="width:' + pct + '%"></i></div>' +
        '<div class="flex flex-wrap gap-sm">' +
          '<button type="button" class="btn sm ghost" data-act="asg-edit">' + IC('edit') + 'Sửa</button>' +
          '<button type="button" class="btn sm ghost" data-act="asg-toggle">' + IC(a.status === 'open' ? 'lock' : 'unlock') + (a.status === 'open' ? 'Đóng nhận bài' : 'Mở nhận bài') + '</button>' +
          '<button type="button" class="btn sm info" data-act="asg-grade"' + (subs.length ? '' : ' disabled title="Chưa có học sinh nào nộp bài"') + '>' + IC('award') + 'Chấm bài' + (cnt.pending ? ' (' + cnt.pending + ' chờ chấm)' : subs.length ? ' (' + subs.length + ')' : '') + '</button>' +
          '<button type="button" class="btn sm ghost" data-act="asg-del" style="color:var(--red)">' + IC('trash') + 'Xóa</button>' +
        '</div>' +
      '</div></article>';
  }

  function renderAssignments() {
    const host = $('asg-list');
    const q = norm(state.asgQ);
    const rows = state.assignments.filter((a) => {
      if (state.asgFilter !== 'all' && a.status !== state.asgFilter) return false;
      if (state.asgRegion !== 'all' && a.regionId !== state.asgRegion) return false;
      if (!q) return true;
      const r = regionOf(a.regionId);
      return norm([a.title, a.description, r.name, r.short].join(' ')).includes(q);
    }).sort((a, b) => {
      if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
      const da = new Date(a.deadline).getTime(), db = new Date(b.deadline).getTime();
      return a.status === 'open' ? da - db : db - da;
    });
    $('asg-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.assignments.length + ' bài tập';
    if (!rows.length) { host.innerHTML = emptyHtml(state.assignments.length ? 'Không có bài tập phù hợp' : 'Chưa có bài tập nào', state.assignments.length ? 'Thử xóa từ khóa tìm kiếm hoặc đổi bộ lọc.' : 'Nhấn “Giao bài tập mới” để tạo bài tập đầu tiên cho học sinh.'); return; }
    host.innerHTML = rows.map(asgCardHtml).join('');
  }

  function openAsgModal(asg) {
    const isNew = !asg;
    const firstR = state.regions.find((r) => !r.archived) || { id: '' };
    const a = asg || { id: '', title: '', regionId: firstR.id, description: '', deadline: defaultDeadline(), maxScore: 10, status: 'open' };
    const regOpts = state.regions.filter((r) => !r.archived || r.id === a.regionId)
      .map((r) => '<option value="' + esc(r.id) + '"' + (r.id === a.regionId ? ' selected' : '') + '>' + esc(r.name) + '</option>').join('');
    const stOpts = [['open', 'Đang mở (học sinh nộp được)'], ['closed', 'Đã đóng (không nhận bài nữa)']]
      .map((o) => '<option value="' + o[0] + '"' + (o[0] === (a.status || 'open') ? ' selected' : '') + '>' + o[1] + '</option>').join('');
    const body = '<form id="m-form" novalidate autocomplete="off"><div class="form-grid2">' +
      '<div class="field" style="grid-column:1/-1"><label for="m-title">Tên bài tập *</label><input id="m-title" type="text" maxlength="120" value="' + esc(a.title) + '" placeholder="VD: Viết đoạn văn phân tích thế mạnh kinh tế vùng"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-regionId">Vùng đất *</label><select id="m-regionId">' + regOpts + '</select><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-deadline">Hạn nộp *</label><input id="m-deadline" type="datetime-local" value="' + esc(toLocalInput(a.deadline)) + '"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-maxScore">Thang điểm *</label><input id="m-maxScore" type="number" min="1" max="100" step="1" value="' + esc(a.maxScore || 10) + '"><div class="err-msg"></div></div>' +
      '<div class="field"><label for="m-status">Trạng thái</label><select id="m-status">' + stOpts + '</select><div class="err-msg"></div></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="m-description">Đề bài / yêu cầu *</label><textarea id="m-description" rows="5" maxlength="1200" placeholder="Nêu rõ yêu cầu, độ dài và tiêu chí chấm (tối thiểu 20 ký tự)">' + esc(a.description) + '</textarea><div class="err-msg"></div></div>' +
      '</div>' + (isNew ? '<div class="alert info mt12" style="margin-bottom:0">Khi giao bài, toàn bộ học sinh đang hoạt động sẽ nhận được thông báo kèm hạn nộp.</div>' : '') + '</form>';
    GeoApp.modal({
      title: isNew ? 'Giao bài tập mới' : 'Sửa bài tập', wide: true, body,
      footer: '<button type="button" class="btn ghost" data-cancel>Hủy</button><button type="button" class="btn" data-save>' + (isNew ? 'Giao bài tập' : 'Lưu thay đổi') + '</button>',
      onMount(m) {
        const form = m.querySelector('#m-form'), saveBtn = m.querySelector('[data-save]');
        m.querySelector('[data-cancel]').addEventListener('click', GeoApp.closeModal);
        async function save() {
          clearErr(form); const bad = makeBad(form);
          const title = valOf(form, 'title'), regionId = valOf(form, 'regionId'), description = valOf(form, 'description');
          const status = valOf(form, 'status') === 'closed' ? 'closed' : 'open';
          const maxScore = numOf(form, 'maxScore');
          const dd = fromLocalInput(valOf(form, 'deadline'));
          if (title.length < 5) bad('title', 'Tên bài tập cần ít nhất 5 ký tự.');
          if (!state.regions.some((r) => r.id === regionId && (!r.archived || r.id === a.regionId))) bad('regionId', 'Hãy chọn một vùng đất đang hoạt động.');
          if (!dd) bad('deadline', 'Hãy chọn hạn nộp cho bài tập.');
          else if (status === 'open' && new Date(dd).getTime() <= Date.now()) bad('deadline', 'Hạn nộp của bài tập đang mở phải ở tương lai. Hãy chọn thời điểm khác hoặc chuyển trạng thái sang Đã đóng.');
          if (!Number.isInteger(maxScore) || maxScore < 1 || maxScore > 100) bad('maxScore', 'Thang điểm là số nguyên từ 1 đến 100.');
          if (description.length < 20) bad('description', 'Đề bài cần ít nhất 20 ký tự.');
          if (bad.first()) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các trường được đánh dấu đỏ.', 'err'); bad.first().focus(); return; }
          busy(saveBtn, true, 'Đang lưu…');
          try {
            const data = { title, regionId, description, deadline: dd, maxScore, status };
            if (isNew) {
              data.createdBy = user.name;
              const created = await GeoDB.create('assignments', data);
              const r = regionOf(regionId);
              const students = activeStudents();
              for (let i = 0; i < students.length; i++) {
                await GeoDB.create('notifications', {
                  userId: students[i].id, type: 'info', title: 'Bài tập mới: ' + title,
                  body: (r.short || r.name) + ' · Hạn nộp ' + GeoApp.fmtDateTime(created.deadline) + ' · Thang điểm ' + maxScore,
                  link: 'student-submission.html?asg=' + encodeURIComponent(created.id)
                });
              }
              await GeoDB.log(user, 'Giao bài tập', created.title + ' (' + (r.short || r.name) + ')');
              GeoApp.toast('Đã giao bài tập', created.title + ' · đã thông báo cho ' + students.length + ' học sinh.', 'ok');
            } else {
              const updated = await GeoDB.update('assignments', a.id, data);
              await GeoDB.log(user, 'Cập nhật bài tập', updated.title);
              GeoApp.toast('Đã cập nhật bài tập', updated.title, 'ok');
            }
            GeoApp.closeModal();
            await load(); renderAll();
          } catch (err) { busy(saveBtn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : 'Có lỗi xảy ra.', 'err'); }
        }
        saveBtn.addEventListener('click', save);
        form.addEventListener('submit', (e) => { e.preventDefault(); save(); });
      }
    });
  }

  async function toggleAsg(a) {
    const next = a.status === 'open' ? 'closed' : 'open';
    if (next === 'open' && new Date(a.deadline).getTime() <= Date.now()) {
      GeoApp.toast('Không thể mở lại bài tập', 'Hạn nộp đã qua. Hãy bấm “Sửa” để đặt hạn nộp mới trước khi mở nhận bài.', 'err');
      return;
    }
    try {
      await GeoDB.update('assignments', a.id, { status: next });
      await GeoDB.log(user, next === 'open' ? 'Mở nhận bài tập' : 'Đóng nhận bài tập', a.title);
      GeoApp.toast(next === 'open' ? 'Đã mở nhận bài' : 'Đã đóng nhận bài', a.title, 'ok');
    } catch (err) { GeoApp.toast('Thao tác thất bại', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  async function deleteAsg(a) {
    const n = state.submissions.filter((s) => s.assignmentId === a.id).length;
    const ok = await GeoApp.confirm({
      title: 'Xóa bài tập?', danger: true, okText: 'Xóa bài tập', cancelText: 'Hủy',
      html: 'Xóa <b>' + esc(a.title) + '</b>' + (n ? ' cùng ' + n + ' bài nộp của học sinh' : '') + '? Hành động này không thể hoàn tác.'
    });
    if (!ok) return;
    try {
      await GeoDB.remove('assignments', a.id);
      await GeoDB.removeWhere('submissions', (s) => s.assignmentId === a.id);
      await GeoDB.log(user, 'Xóa bài tập', a.title);
      GeoApp.toast('Đã xóa bài tập', a.title, 'ok');
    } catch (err) { GeoApp.toast('Xóa thất bại', err && err.message ? err.message : '', 'err'); }
    await load(); renderAll();
  }

  function jumpToGrade(asgId) {
    state.subAsg = asgId;
    const pend = state.submissions.filter((s) => s.assignmentId === asgId && s.status === 'pending').length;
    state.subStatus = pend ? 'pending' : 'all';
    state.subQ = ''; $('sub-search').value = '';
    renderSubFilters(); renderSubmissions(); switchTab('grade');
  }

  /* --------------------------- CHẤM BÀI --------------------------- */
  function renderSubFilters() {
    const opts = '<option value="all">Tất cả bài tập</option>' + state.assignments.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((a) => '<option value="' + esc(a.id) + '">' + esc(a.title) + '</option>').join('');
    if (state.subAsg !== 'all' && !state.assignments.some((a) => a.id === state.subAsg)) state.subAsg = 'all';
    $('sub-asg').innerHTML = opts; $('sub-asg').value = state.subAsg;
    $('sub-status').value = state.subStatus;
  }

  function subCardHtml(s) {
    const a = asgOf(s.assignmentId) || { title: '(Bài tập đã xóa)', maxScore: 10, regionId: '' };
    const r = regionOf(a.regionId);
    const max = Number(a.maxScore) || 10;
    const scoreVal = typeof s.score === 'number' ? s.score : null;
    const ratio = scoreVal === null ? -1 : scoreVal / max;
    const gradeCls = ratio < 0 ? '' : (ratio >= 0.8 ? 'ok' : ratio >= 0.5 ? 'mid' : 'low');
    const sid = esc(s.id);
    return '<article class="asg-card" id="sub-' + sid + '" data-id="' + sid + '">' +
      '<div class="atop">' +
        '<div class="flex gap-sm"><span class="avatar" style="background:' + esc(s.color || '#e9c77a') + '">' + esc(GeoApp.initials(s.studentName)) + '</span>' +
          '<div><h3 style="font-size:19px;margin-bottom:2px">' + esc(s.studentName) + ' <span class="small muted" style="font-weight:600">· ' + esc(s.className || '—') + '</span></h3>' +
          '<div class="ameta"><span>Bài tập: <b>' + esc(a.title) + '</b></span><span><span class="dotp" style="background:' + esc(r.color) + '"></span> ' + esc(r.short || r.name || '—') + '</span>' +
          '<span>Nộp lúc: <b>' + esc(GeoApp.fmtDateTime(s.submittedAt)) + '</b> · ' + esc(GeoApp.timeAgo(s.submittedAt)) + '</span></div></div></div>' +
        '<div style="text-align:right">' + GeoApp.statusPill(s.status) +
          (scoreVal !== null ? '<div class="mt8"><span class="grade ' + gradeCls + '">' + esc(scoreVal) + '<small>/' + esc(max) + '</small></span></div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="mt12"><div class="small muted mb8" style="font-weight:700">Bài làm của học sinh</div><div class="subcontent">' + esc(s.content || '(Không có nội dung)') + '</div></div>' +
      (s.gradedAt ? '<div class="small muted mt8">' + (s.status === 'returned' ? 'Trả lại lúc ' : 'Chấm lúc ') + esc(GeoApp.fmtDateTime(s.gradedAt)) + (s.gradedBy ? ' · ' + esc(s.gradedBy) : '') + '</div>' : '') +
      '<div class="abody"><div class="form-grid2">' +
        '<div class="field"><label for="sc-' + sid + '">Điểm (0 – ' + esc(max) + ')</label><input id="sc-' + sid + '" type="number" min="0" max="' + esc(max) + '" step="0.25" value="' + (scoreVal !== null ? esc(scoreVal) : '') + '" placeholder="VD: 8.5"><div class="err-msg"></div></div>' +
        '<div class="field"><label for="fb-' + sid + '">Nhận xét cho học sinh</label><textarea id="fb-' + sid + '" rows="2" maxlength="600" placeholder="Nhận xét ưu điểm, góp ý cần sửa (bắt buộc khi trả bài làm lại)">' + esc(s.feedback || '') + '</textarea><div class="err-msg"></div></div>' +
      '</div>' +
      '<div class="form-actions mt12">' +
        '<button type="button" class="btn sm" data-act="grade-save" data-id="' + sid + '">' + IC('check') + (s.status === 'pending' ? 'Chấm &amp; trả kết quả' : 'Lưu điểm &amp; nhận xét') + '</button>' +
        '<button type="button" class="btn sm ghost" data-act="grade-return" data-id="' + sid + '" style="color:var(--warn)">' + IC('rotate') + 'Trả bài &amp; yêu cầu làm lại</button>' +
        '<span class="small muted">Trả bài yêu cầu nhận xét ít nhất 10 ký tự để học sinh biết cần sửa gì.</span>' +
      '</div></div></article>';
  }

  function renderSubmissions() {
    const host = $('sub-list');
    const q = norm(state.subQ);
    const rank = { pending: 0, returned: 1, graded: 2 };
    const rows = state.submissions.filter((s) => {
      if (state.subStatus !== 'all' && s.status !== state.subStatus) return false;
      if (state.subAsg !== 'all' && s.assignmentId !== state.subAsg) return false;
      if (!q) return true;
      const a = asgOf(s.assignmentId) || {};
      return norm([s.studentName, s.className, s.content, a.title].join(' ')).includes(q);
    }).sort((a, b) => {
      const ra = rank[a.status] === undefined ? 3 : rank[a.status], rb = rank[b.status] === undefined ? 3 : rank[b.status];
      if (ra !== rb) return ra - rb;
      const ta = new Date(a.submittedAt).getTime(), tb = new Date(b.submittedAt).getTime();
      return a.status === 'pending' ? ta - tb : tb - ta;
    });
    const pending = state.submissions.filter((s) => s.status === 'pending').length;
    const pcts = state.submissions.filter((s) => typeof s.score === 'number').map((s) => { const a = asgOf(s.assignmentId); return s.score / ((a && Number(a.maxScore)) || 10) * 100; });
    const avg = pcts.length ? Math.round(pcts.reduce((t, v) => t + v, 0) / pcts.length) : null;
    $('sub-count').textContent = 'Hiển thị ' + rows.length + ' / ' + state.submissions.length + ' bài nộp';
    $('sub-avg').textContent = 'Chờ chấm: ' + pending + (avg !== null ? ' · Điểm TB: ' + avg + '%' : '');
    if (!rows.length) {
      host.innerHTML = '<div class="empty"><div class="eic">' + IC('award') + '</div><b>' + (state.submissions.length ? 'Không có bài nộp phù hợp' : 'Chưa có bài nộp nào') + '</b><p>' + (state.submissions.length ? 'Thử xóa từ khóa tìm kiếm hoặc đổi bộ lọc trạng thái / bài tập.' : 'Khi học sinh nộp bài, bài làm sẽ xuất hiện ở đây để thầy cô chấm điểm.') + '</p></div>';
      return;
    }
    host.innerHTML = rows.map(subCardHtml).join('');
  }

  async function gradeSub(subId, mode) {
    const s = state.submissions.find((x) => x.id === subId); if (!s) return;
    const a = asgOf(s.assignmentId) || { title: 'Bài tập', maxScore: 10 };
    const max = Number(a.maxScore) || 10;
    const scEl = $('sc-' + subId), fbEl = $('fb-' + subId); if (!scEl || !fbEl) return;
    [scEl, fbEl].forEach((el) => { const box = el.closest('.field'); box.classList.remove('invalid'); box.querySelector('.err-msg').textContent = ''; el.removeAttribute('aria-invalid'); });
    let first = null;
    const markBad = (el, msg) => { const box = el.closest('.field'); box.classList.add('invalid'); box.querySelector('.err-msg').textContent = msg; el.setAttribute('aria-invalid', 'true'); if (!first) first = el; };
    const scoreRaw = scEl.value.trim(), feedback = fbEl.value.trim();
    let score = null;
    if (scoreRaw !== '') {
      score = Number(scoreRaw.replace(',', '.'));
      if (isNaN(score) || score < 0 || score > max) { markBad(scEl, 'Điểm phải là số trong khoảng 0 – ' + max + '.'); score = null; }
      else score = Math.round(score * 100) / 100;
    }
    if (mode === 'grade' && scoreRaw === '') markBad(scEl, 'Cần nhập điểm cho bài làm này (0 – ' + max + ').');
    if (mode === 'return' && feedback.length < 10) markBad(fbEl, 'Cần nhận xét ít nhất 10 ký tự để học sinh biết cần sửa gì.');
    if (feedback.length > 600) markBad(fbEl, 'Nhận xét tối đa 600 ký tự.');
    if (first) { GeoApp.toast('Chưa lưu được', 'Vui lòng kiểm tra các ô được đánh dấu đỏ.', 'err'); first.focus(); return; }
    const btn = document.querySelector('#sub-' + subId + ' [data-act="' + (mode === 'grade' ? 'grade-save' : 'grade-return') + '"]');
    busy(btn, true, 'Đang lưu…');
    try {
      const finalScore = mode === 'return' ? (score !== null ? score : (typeof s.score === 'number' ? s.score : null)) : score;
      const patch = { score: finalScore, feedback, status: mode === 'grade' ? 'graded' : 'returned', gradedAt: new Date().toISOString(), gradedBy: user.name };
      await GeoDB.update('submissions', s.id, patch);
      await GeoDB.create('notifications', {
        userId: s.userId, type: mode === 'grade' ? 'success' : 'warning',
        title: mode === 'grade' ? 'Bài tập đã được chấm điểm' : 'Bài tập cần làm lại',
        body: a.title + (mode === 'grade' ? ' · Điểm: ' + finalScore + '/' + max + (feedback ? ' · Nhận xét: ' + feedback.slice(0, 90) : '') : ' · ' + feedback.slice(0, 110)),
        link: 'student-submission.html?asg=' + encodeURIComponent(s.assignmentId)
      });
      await GeoDB.log(user, mode === 'grade' ? 'Chấm bài' : 'Trả bài yêu cầu làm lại', s.studentName + ' · ' + a.title + (mode === 'grade' ? ' · ' + finalScore + '/' + max : ''));
      GeoApp.toast(mode === 'grade' ? 'Đã chấm & trả kết quả' : 'Đã trả bài yêu cầu làm lại', s.studentName + ' · ' + a.title + (mode === 'grade' ? ' · ' + finalScore + '/' + max : ''), 'ok');
      await load(); renderAll();
    } catch (err) { busy(btn, false); GeoApp.toast('Lưu thất bại', err && err.message ? err.message : '', 'err'); }
  }

  function highlightSub(sid) {
    const s = state.submissions.find((x) => x.id === sid);
    if (!s) { GeoApp.toast('Không tìm thấy bài nộp', 'Bài nộp này có thể đã bị xóa hoặc dữ liệu mẫu đã được đặt lại.', 'err'); return; }
    state.subStatus = 'all'; state.subAsg = 'all'; state.subQ = ''; $('sub-search').value = '';
    renderSubFilters(); renderSubmissions();
    setTimeout(() => {
      const el = document.getElementById('sub-' + sid); if (!el) return;
      el.style.boxShadow = '0 0 0 3px var(--yellow)'; el.style.transition = 'box-shadow .3s';
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      const sc = document.getElementById('sc-' + sid); if (sc && s.status !== 'graded') sc.focus({ preventScroll: true });
    }, 150);
  }

  /* --------------------------- SỰ KIỆN --------------------------- */
  function bindStatic() {
    document.querySelectorAll('#ta-tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    $('asg-search').addEventListener('input', (e) => { state.asgQ = e.target.value; renderAssignments(); });
    $('asg-filter').addEventListener('change', (e) => { state.asgFilter = e.target.value; renderAssignments(); });
    $('asg-region-filter').addEventListener('change', (e) => { state.asgRegion = e.target.value; renderAssignments(); });
    $('asg-add').addEventListener('click', () => openAsgModal(null));
    $('asg-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn || btn.disabled) return;
      const card = btn.closest('article.asg-card[data-id]'); if (!card) return;
      const a = asgOf(card.dataset.id); if (!a) return;
      const act = btn.dataset.act;
      if (act === 'asg-edit') openAsgModal(a);
      else if (act === 'asg-toggle') await toggleAsg(a);
      else if (act === 'asg-grade') jumpToGrade(a.id);
      else if (act === 'asg-del') await deleteAsg(a);
    });
    $('sub-search').addEventListener('input', (e) => { state.subQ = e.target.value; renderSubmissions(); });
    $('sub-status').addEventListener('change', (e) => { state.subStatus = e.target.value; renderSubmissions(); });
    $('sub-asg').addEventListener('change', (e) => { state.subAsg = e.target.value; renderSubmissions(); });
    $('sub-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn || btn.disabled) return;
      if (btn.dataset.act === 'grade-save') await gradeSub(btn.dataset.id, 'grade');
      else if (btn.dataset.act === 'grade-return') await gradeSub(btn.dataset.id, 'return');
    });
  }

  /* --------------------------- KHỞI ĐỘNG --------------------------- */
  GeoApp.start(async function (ctx) {
    user = ctx.user;
    try {
      await load();
      bindStatic();
      renderAll();
      const tabParam = GeoApp.param('tab'), subParam = GeoApp.param('sub');
      switchTab((tabParam === 'grade' || subParam) ? 'grade' : 'assign');
      if (subParam) highlightSub(subParam);
      if (GeoApp.param('new')) setTimeout(() => openAsgModal(null), 160);
      const pending = state.submissions.filter((s) => s.status === 'pending').length;
      setTimeout(() => {
        if (pending) GeoApp.Buddy.say('Có ' + pending + ' bài nộp đang chờ chấm. Mở tab “Chấm bài & trả bài” để chấm điểm và gửi nhận xét cho học sinh nhé!');
        else GeoApp.Buddy.say('Tất cả bài nộp đã được chấm. Thầy cô có thể giao thêm bài tập mới cho từng vùng đất.');
      }, 900);
    } catch (err) {
      $('asg-list').innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được dữ liệu</b><p>' + esc(err && err.message ? err.message : 'Vui lòng thử lại sau.') + '</p></div>';
    }
  });
})();

/* Trang student-dashboard.html – Dashboard học sinh */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;

  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return 'Chào buổi sáng';
    if (h >= 11 && h < 14) return 'Chào buổi trưa';
    if (h >= 14 && h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  GeoApp.start(async function (ctx) {
    const user = ctx.user;
    const [regions, places, quizResults, assignments, submissions, progress, notifications] = await Promise.all([
      GeoDB.list('regions'), GeoDB.list('places'), GeoDB.list('quizResults'), GeoDB.list('assignments'), GeoDB.list('submissions'), GeoDB.list('progress'), GeoDB.list('notifications')
    ]);
    const visible = regions.filter((r) => r.visible !== false && !r.archived).sort((a, b) => (a.order || 0) - (b.order || 0));
    const regionById = {}; visible.forEach((r) => { regionById[r.id] = r; });
    const pubPlaces = places.filter((p) => p.status === 'published' && regionById[p.regionId]);
    const myProgress = progress.filter((p) => p.userId === user.id);
    const foundRegions = new Set(myProgress.filter((p) => p.type === 'region').map((p) => p.targetId));
    const foundPlaces = new Set(myProgress.filter((p) => p.type === 'place').map((p) => p.targetId));
    const myQuiz = quizResults.filter((q) => q.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const bestQuiz = {}; myQuiz.forEach((q) => { const prev = bestQuiz[q.regionId]; if (!prev || (q.percent || 0) > (prev.percent || 0)) bestQuiz[q.regionId] = q; });
    const mySubs = submissions.filter((s) => s.userId === user.id);
    const openAsg = assignments.filter((a) => a.status === 'open').sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    /* ---- Lời chào ---- */
    const last = (user.name || '').trim().split(/\s+/).slice(-1)[0] || 'bạn';
    const doneCount = visible.filter((r) => foundRegions.has(r.id)).length;
    const foundCount = pubPlaces.filter((p) => foundPlaces.has(p.id)).length;
    $('w-kicker').textContent = 'Học sinh · Lớp ' + (user.className || '—');
    $('w-greet').textContent = greeting() + ', ' + last + '!';
    $('w-sub').textContent = doneCount
      ? 'Em đã mở khóa ' + doneCount + '/' + visible.length + ' vùng đất và khám phá ' + foundCount + '/' + pubPlaces.length + ' địa danh. Hôm nay mình tiếp tục chặng nào?'
      : 'Hành trình khám phá ' + visible.length + ' vùng đất Việt Nam đang chờ em. Chọn vùng đầu tiên trên bản đồ để bắt đầu nhé!';
    const nextRegion = visible.find((r) => !foundRegions.has(r.id));
    if (nextRegion) { $('w-cta-map').href = 'student-region.html?region=' + encodeURIComponent(nextRegion.id); $('w-cta-map').textContent = 'Khám phá ' + (nextRegion.short || nextRegion.name); }
    else { $('w-cta-map').href = 'student-map.html'; $('w-cta-map').textContent = 'Ôn lại bản đồ'; }

    /* ---- Thống kê ---- */
    const avg = myQuiz.length ? Math.round(myQuiz.reduce((s, q) => s + (q.percent || 0), 0) / myQuiz.length) : null;
    const needSubmit = openAsg.filter((a) => { const s = mySubs.find((x) => x.assignmentId === a.id); return !s || s.status === 'returned'; }).length;
    const subCount = openAsg.filter((a) => mySubs.some((x) => x.assignmentId === a.id)).length;
    $('dash-stats').innerHTML =
      '<div class="ok"><span class="ic">' + IC('compass') + '</span><b>' + doneCount + '/' + visible.length + '</b><span>Vùng đất đã mở khóa</span></div>' +
      '<div class="info"><span class="ic">' + IC('pin') + '</span><b>' + foundCount + '/' + pubPlaces.length + '</b><span>Địa danh đã khám phá</span></div>' +
      '<div class="purple"><span class="ic">' + IC('quiz') + '</span><b>' + (avg === null ? '—' : avg + '%') + '</b><span>Điểm quiz trung bình · ' + myQuiz.length + ' bài</span></div>' +
      '<div class="' + (needSubmit ? 'warn' : 'ok') + '"><span class="ic">' + IC('send') + '</span><b>' + needSubmit + '</b><span>Bài tập cần nộp · ' + subCount + '/' + openAsg.length + ' bài đã nộp</span></div>';

    /* ---- Tiến trình thám hiểm ---- */
    const QUESTS = {
      tdmnbb: { label: 'Thung lũng Sương mù', icon: 'mountain' },
      dbsh: { label: 'Đồng bằng Phù sa', icon: 'layers' },
      btb: { label: 'Hang Động Bí ẩn', icon: 'search' },
      dhntb: { label: 'Vịnh San hô', icon: 'sun' },
      tn: { label: 'Cao nguyên Gió', icon: 'cloud' },
      dnb: { label: 'Bến sông lớn', icon: 'target' },
      dbscl: { label: 'Vùng sông nước', icon: 'map' },
      hs: { label: 'Đèn biển Hoàng Sa', icon: 'flag' },
      ts: { label: 'Kho báu giữa biển', icon: 'award' }
    };
    const pct = Math.round(100 * doneCount / (visible.length || 1));
    const current = nextRegion;
    const rail = $('journey-progress');
    $('journey-bar').style.width = pct + '%';
    $('quest-pct').textContent = pct + '%';
    $('quest-pin').style.left = Math.max(3, Math.min(97, pct)) + '%';
    rail.setAttribute('aria-valuenow', String(pct));
    rail.setAttribute('aria-valuetext', 'Hoàn thành ' + pct + '% hành trình ' + visible.length + ' vùng đất');
    rail.classList.toggle('is-full', pct >= 100);
    $('journey-sub').textContent = 'Em đã mở khóa ' + doneCount + '/' + visible.length + ' vùng (' + pct + '% chặng đường)' +
      (current ? '. Chặng tiếp theo: ' + (current.short || current.name) + '.' : '. Em đã đi hết bản đồ — cùng ôn lại nhé!');

    $('quest-nodes').innerHTML = visible.map((r, i) => {
      const done = foundRegions.has(r.id);
      const isCurrent = !done && (!current || current.id === r.id);
      const state = done ? 'is-done' : isCurrent ? 'is-current' : 'is-locked';
      const q = QUESTS[r.id] || { label: r.econLabel, icon: r.sea ? 'globe' : 'pin' };
      const glyph = done ? IC('check') : state === 'is-locked' ? IC('lock') : IC(q.icon);
      const name = r.short || r.name;
      return '<li class="qnode ' + state + '">' +
        (isCurrent ? '<span class="qnode-tag">Hiện tại</span>' : '') +
        '<a class="qnode-link" href="student-region.html?region=' + encodeURIComponent(r.id) + '" title="' + esc(name) + ' — ' + esc(q.label) + (done ? ' (đã mở khóa)' : state === 'is-current' ? ' (chặng hiện tại)' : ' (chưa mở khóa)') + '">' +
        '<span class="qnode-ic">' + glyph + '</span>' +
        '<span class="qnode-name">' + esc(name) + '</span>' +
        '<span class="qnode-quest">' + esc(q.label) + '</span>' +
        '</a></li>';
    }).join('');

    const placeGoal = Math.max(3, Math.ceil(pubPlaces.length * 0.4));
    const tasks = [
      { ok: doneCount > 0, t: 'Mở khóa vùng đất đầu tiên', s: doneCount + '/' + visible.length + ' vùng đã đặt chân', href: 'student-map.html' },
      { ok: foundCount >= placeGoal, t: 'Khám phá ' + placeGoal + ' địa danh', s: foundCount + '/' + pubPlaces.length + ' địa danh', href: 'student-map.html' },
      { ok: myQuiz.length > 0, t: 'Hoàn thành một bài quiz', s: myQuiz.length ? 'Đã làm ' + myQuiz.length + ' bài' : 'Chưa có bài nào', href: 'student-quiz.html' },
      { ok: openAsg.length > 0 && needSubmit === 0, t: 'Nộp hết bài tập đang mở', s: openAsg.length ? (needSubmit ? 'Còn ' + needSubmit + ' bài cần nộp' : 'Đã nộp đủ ' + openAsg.length + ' bài') : 'Chưa có bài tập nào', href: 'student-submission.html' }
    ];
    $('quest-tasks').innerHTML = tasks.map((k) =>
      '<li class="' + (k.ok ? 'ok' : '') + '"><span class="qbox">' + (k.ok ? '✓' : '') + '</span>' +
      '<a href="' + k.href + '"><span class="qt">' + esc(k.t) + '</span><em>' + esc(k.s) + '</em></a></li>'
    ).join('');

    const foundPct = Math.round(100 * foundCount / (pubPlaces.length || 1));
    $('quest-found').innerHTML = foundCount + '<span>/' + pubPlaces.length + '</span>';
    $('quest-found-note').textContent = foundCount ? 'Em đã đặt chân ' + foundPct + '% số địa danh có trên bản đồ.' : 'Chưa có địa danh nào — mở bản đồ để bắt đầu.';
    $('quest-found-bar').style.width = foundPct + '%';

    /* ---- Thẻ hành trình ---- */
    $('journey').innerHTML = visible.map((r) => {
      const done = foundRegions.has(r.id), best = bestQuiz[r.id];
      const rp = pubPlaces.filter((p) => p.regionId === r.id);
      const fp = rp.filter((p) => foundPlaces.has(p.id)).length;
      const bits = [];
      if (best) bits.push('Quiz tốt nhất ' + best.score + '/' + best.total);
      if (rp.length) bits.push(fp + '/' + rp.length + ' địa danh');
      return '<a class="jcard' + (done ? ' done' : '') + '" href="student-region.html?region=' + encodeURIComponent(r.id) + '">' +
        '<div class="jt"><i style="background:' + esc(r.color) + '"></i>' + esc(r.short || r.name) + '</div>' +
        '<div class="js">' + esc(r.sea ? 'Vùng biển đảo — ' + r.econLabel.toLowerCase() : 'Độ cao ≈ ' + r.elev + ' m · ' + r.econLabel.toLowerCase()) + '</div>' +
        '<div class="js">' + (bits.length ? esc(bits.join(' · ')) : 'Chưa có hoạt động nào') + '</div>' +
        '<div class="jfoot"><span>' + IC('key') + ' ' + (done ? esc(r.gadget) : 'Chưa mở khóa') + '</span>' + (done ? '<span class="pill ok">★ Đã mở khóa</span>' : '<span class="pill muted">Chưa mở khóa</span>') + '</div></a>';
    }).join('');

    /* ---- Bài tập sắp tới ---- */
    const subPill = (s) => s ? GeoApp.statusPill(s.status) : '<span class="pill missing">Chưa nộp</span>';
    if (!openAsg.length) {
      $('dash-assignments').innerHTML = '<div class="empty"><div class="eic">' + IC('checkCircle') + '</div><b>Không có bài tập nào đang mở</b><p>Em có thể ôn lại bài cũ hoặc luyện quiz trong lúc chờ bài mới nhé.</p></div>';
    } else {
      $('dash-assignments').innerHTML = openAsg.slice(0, 4).map((a) => {
        const r = regionById[a.regionId] || { short: a.regionId, color: '#e9c77a' };
        const s = mySubs.find((x) => x.assignmentId === a.id);
        const d = GeoApp.deadlineInfo(a.deadline);
        return '<div class="card tight mb12"><div class="flex-between"><div class="flex gap-sm"><span class="dotp" style="background:' + esc(r.color) + '"></span><b>' + esc(a.title) + '</b></div>' + subPill(s) + '</div>' +
          '<div class="ameta mt8"><span>' + IC('pin') + ' ' + esc(r.name || r.short) + '</span><span>' + IC('clock') + ' Hạn: ' + esc(GeoApp.fmtDateTime(a.deadline)) + '</span><span class="pill ' + (d.overdue ? 'err' : d.urgent ? 'warn' : 'sand') + '">' + IC('clock') + ' ' + esc(d.text) + '</span>' + (s && s.status === 'graded' ? '<span class="pill ok">' + IC('award') + ' ' + s.score + '/' + a.maxScore + '</span>' : '') + '</div>' +
          '<div class="mt12"><a class="btn sm ' + (s ? 'ghost' : '') + '" href="student-submission.html?asg=' + encodeURIComponent(a.id) + '">' + (s ? (s.status === 'returned' ? 'Làm lại bài' : s.status === 'pending' ? 'Xem bài đã nộp' : 'Xem điểm & nhận xét') : 'Nộp bài ngay') + '</a></div></div>';
      }).join('');
    }

    /* ---- Quiz gần đây ---- */
    if (!myQuiz.length) {
      $('dash-quiz').innerHTML = '<div class="empty" style="padding:26px 16px"><div class="eic">' + IC('quiz') + '</div><b>Em chưa làm quiz nào</b><p>Thử một bài quiz 4 câu theo vùng để kiểm tra kiến thức nhé.</p><a class="btn sm info" href="student-quiz.html">Bắt đầu quiz</a></div>';
    } else {
      $('dash-quiz').innerHTML = myQuiz.slice(0, 4).map((q) => {
        const tone = (q.percent || 0) >= 75 ? 'ok' : (q.percent || 0) >= 50 ? 'warn' : 'err';
        const r = regionById[q.regionId];
        return '<div class="flex-between" style="padding:9px 0;border-bottom:1px dashed var(--line)"><div><b class="small">' + esc(q.regionName || (r && r.name) || 'Tổng hợp') + '</b><div class="tiny muted">' + esc(GeoApp.timeAgo(q.createdAt)) + ' · ' + q.score + '/' + q.total + ' câu đúng</div></div><span class="pill ' + tone + '">' + (q.percent || 0) + '%</span></div>';
      }).join('') + '<div class="mt12"><a class="btn sm info block" href="student-quiz.html">Luyện thêm quiz</a></div>';
    }

    /* ---- Thông báo ---- */
    const myNotes = notifications.filter((n) => n.userId === '*' || n.userId === user.id).sort((a, b) => {
      const ua = (a.readBy || []).includes(user.id) ? 1 : 0, ub = (b.readBy || []).includes(user.id) ? 1 : 0;
      return ua - ub || new Date(b.createdAt) - new Date(a.createdAt);
    });
    const nIcon = { info: 'info', success: 'checkCircle', warning: 'alertTriangle', err: 'xCircle' };
    if (!myNotes.length) $('dash-notes').innerHTML = '<div class="small muted">Chưa có thông báo nào.</div>';
    else $('dash-notes').innerHTML = myNotes.slice(0, 3).map((n) => {
      const unread = !(n.readBy || []).includes(user.id);
      const type = n.type || 'info';
      return '<a class="nitem' + (unread ? ' unread' : '') + '" href="notifications.html?id=' + encodeURIComponent(n.id) + '" style="text-decoration:none;color:inherit"><span class="nic ' + (type === 'err' ? 'err' : type) + '">' + IC(nIcon[type] || 'bell') + '</span><span class="nb"><b>' + esc(n.title) + '</b><p style="margin-bottom:2px">' + esc((n.body || '').slice(0, 110)) + ((n.body || '').length > 110 ? '…' : '') + '</p><span class="nmeta"><span>' + esc(GeoApp.timeAgo(n.createdAt)) + '</span></span></span>' + (unread ? '<span class="nunread" title="Chưa đọc"></span>' : '') + '</a>';
    }).join('');

    setTimeout(() => {
      if (doneCount === 0) GeoApp.Buddy.say('Chào ' + last + '! Mình là Robinson. Chọn một vùng đất trên bản đồ để bắt đầu hành trình nhé!');
      else if (needSubmit > 0) GeoApp.Buddy.say('Em còn ' + needSubmit + ' bài tập cần nộp đó. Làm xong rồi mình quay lại khám phá tiếp nhé!');
      else GeoApp.Buddy.say('Hành trình của em đang tiến triển tốt lắm! Thử thêm quiz để nâng điểm cao nhất nhé.');
    }, 900);
  });
})();

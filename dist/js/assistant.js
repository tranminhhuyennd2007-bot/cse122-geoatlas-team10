/* ==========================================================================
   Trợ lý Robinson – khung chat tương tác cho nhân vật ở góc màn hình.
   - Engine offline: nhận ý định tiếng Việt + trả lời từ chính dữ liệu app.
   - tuỳ chọn LLM: nếu điền API key trong Cài đặt thì gọi model thật,
     lỗi mạng/key thì tự động quay về engine offline.
   - Chỉ "nói + dẫn đường": không sửa, không xoá, không nộp bài thay người dùng.
   ========================================================================== */
(function () {
  'use strict';

  const G = window.GeoApp;
  const DB = window.GeoDB;
  if (!G || !DB) return;

  const norm = G.norm;
  const IC = G.icon;
  const CFG_KEY = 'geoatlas_ai';
  const LOG_KEY = 'geoatlas_chat_v1';
  const MAX_TURNS = 30;

  /* ------------------------------ cấu hình ------------------------------ */
  const DEFAULT_CFG = { on: true, baseUrl: '', model: '', key: '' };

  function readCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      return {
        on: raw.on !== false,
        baseUrl: String(raw.baseUrl || ''),
        model: String(raw.model || ''),
        key: String(raw.key || '')
      };
    } catch (e) { return Object.assign({}, DEFAULT_CFG); }
  }

  let cfg = readCfg();

  /* ------------------------------- trạng thái ------------------------------- */
  let user = null;
  let page = '';
  let kb = null;
  let kbPromise = null;
  let thread = [];
  let panel = null, logEl = null, chipsEl = null, inputEl = null, sendBtn = null, engEl = null, subEl = null;
  let isOpen = false, busy = false;

  function loadThread() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((m) => m && typeof m.text === 'string').slice(-MAX_TURNS) : [];
    } catch (e) { return []; }
  }
  function saveThread() {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(thread.slice(-MAX_TURNS))); } catch (e) { /* hết chỗ lưu: bỏ qua */ }
  }

  /* ------------------------------- dữ liệu nền ------------------------------- */
  async function getKb() {
    if (kb) return kb;
    if (!kbPromise) {
      kbPromise = DB.snapshot().then((db) => {
        kb = {
          regions: (db.regions || []).filter((r) => r.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0)),
          places: (db.places || []).filter((p) => p.status !== 'draft'),
          lessons: db.lessons || [],
          questions: (db.quizQuestions || []).filter((q) => q.status !== 'draft'),
          results: db.quizResults || [],
          assignments: db.assignments || [],
          submissions: db.submissions || [],
          progress: db.progress || [],
          users: db.users || [],
          settings: db.settings || {}
        };
        return kb;
      }).catch((e) => { console.warn('Không đọc được dữ liệu cho trợ lý', e); kb = null; return null; });
    }
    return kbPromise;
  }

  const fmt = (n, unit) => (n === null || n === undefined || isNaN(n)) ? 'chưa rõ' : String(n).replace('.', ',') + (unit || '');

  function regionPlaces(id) { return kb ? kb.places.filter((p) => p.regionId === id) : []; }
  function regionQuestions(id) { return kb ? kb.questions.filter((q) => q.regionId === id) : []; }
  function myProgress() { return (kb && user) ? kb.progress.filter((p) => p.userId === user.id) : []; }
  function myResults() { return (kb && user) ? kb.results.filter((r) => r.userId === user.id) : []; }
  function unlockedRegionIds() {
    const s = {};
    myProgress().forEach((p) => { if (p.type === 'region' && p.regionId) s[p.regionId] = 1; });
    return s;
  }

  /* ------------------------------ tìm thực thể ------------------------------ */
  function findRegion(q) {
    if (!kb) return null;
    const n = norm(q);
    let best = null;
    kb.regions.forEach((r) => {
      [r.name, r.short, r.code, r.econLabel].forEach((v) => {
        if (!v) return;
        const nv = norm(v);
        if (nv.length > 2 && n.indexOf(nv) >= 0 && (!best || nv.length > best.len)) best = { r: r, len: nv.length };
      });
    });
    if (best) return best.r;
    // từ khoá gợi nhớ: "đồng bằng sông cửu long" -> "cửu long", "hoang sa" ...
    const hint = {
      'tdmnbb': ['dong bang ph phu sa'], 'dbsh': ['song hong', 'ha noi'], 'btb': ['hang dong', 'phong nha'],
      'dhntb': ['vịnh', 'san ho', 'nha trang', 'da nang', 'hoa phuong', 'quang ngai'], 'tn': ['cao nguyen', 'tay nguyen', 'cafe', 'gio'],
      'dnb': ['tp hcm', 'sai gon', 'dong nam bo'], 'dbscl': ['mekong', 'cuu long', 'nam bo'],
      'hs': ['hoang sa'], 'ts': ['truong sa'], 'mnbb': ['fansipan', 'sapa']
    };
    for (const rid in hint) {
      if (hint[rid].some((k) => n.indexOf(norm(k)) >= 0)) {
        const r = kb.regions.find((x) => x.id === rid || x.id.indexOf(rid) >= 0);
        if (r) return r;
      }
    }
    return null;
  }

  function findPlace(q) {
    if (!kb) return null;
    const n = norm(q);
    let best = null;
    kb.places.forEach((p) => {
      const nv = norm(p.name);
      if (nv.length > 3 && n.indexOf(nv) >= 0 && (!best || nv.length > best.len)) best = { p: p, len: nv.length };
    });
    return best ? best.p : null;
  }

  function findRegions(q) {
    if (!kb) return [];
    const out = [];
    kb.regions.forEach((r) => {
      const a = norm(r.name), b = norm(r.short || '');
      if (q.indexOf(a) >= 0 || (b && q.indexOf(b) >= 0)) out.push(r);
    });
    return out;
  }

  /* ------------------------------- soạn câu trả lời ------------------------------- */
  function L(label, value) { return value ? '• ' + label + ': ' + value : ''; }

  function describeRegion(r) {
    const places = regionPlaces(r.id);
    const qs = regionQuestions(r.id);
    const open = !!unlockedRegionIds()[r.id];
    const parts = [
      r.name + (r.sea ? ' — vùng biển đảo' : ' — vùng đất liền') + ' (' + r.order + '/9)',
      L('Vị trí', r.geo),
      L('Độ cao', r.elevLabel),
      L('Khí hậu', r.climate),
      '• Nhiệt TB năm ' + fmt(r.temp, '°C') + ' · mưa ' + fmt(r.rain, ' mm/năm') + ' · dân số ' + fmt(r.pop, ' người/km²'),
      L('Kinh tế', r.econLabel + (r.econ ? ' — ' + r.econ : '')),
      L('Cây trồng, vật nuôi', r.crops),
      L('Cảng & giao thông', r.ports),
      L('Dụng cụ thám hiểm', r.gadget + (r.gadgetDesc ? ': ' + r.gadgetDesc : ''))
    ].filter(Boolean);

    if (r.story) parts.push('• Robinson kể: ' + String(r.story).slice(0, 190) + (String(r.story).length > 190 ? '…' : ''));
    parts.push('• ' + places.length + ' địa danh · ' + qs.length + ' câu quiz' +
      (user && user.role === 'student' ? (open ? ' — vùng này ĐÃ mở khoá rồi' : ' — vùng này còn khoá, hãy dùng dụng cụ thám hiểm để mở') : ''));

    return { text: parts.join('\n'), actions: regionActions(r), source: 'Dữ liệu vùng trong atlas' };
  }

  function weatherAnswer(r) {
    const W = window.GeoApp && window.GeoApp.Weather;
    const now = new Date();
    const p2 = (n) => String(n).padStart(2, '0');
    const today = p2(now.getDate()) + '/' + p2(now.getMonth() + 1) + '/' + now.getFullYear();
    if (!W) return r ? describeRegion(r) : fallback();
    const info = W.info();
    const parts = [
      'Hôm nay ' + today + ' đang là ' + info.name.toLowerCase() + ' (mùa ' + info.months + ' theo lịch dương).',
      '• Đặc trưng: ' + info.feel + ' · dải nhiệt tham khảo ' + info.temp,
      info.live
        ? '• Số liệu thật ' + info.live.place + ': ' + info.live.temp.toFixed(1) + '°C, ' + info.live.label + ', gió ' + Math.round(info.live.wind) + ' km/h.'
        : '• Bật “Thời tiết thật” trong bảng hiệu ứng để lấy nhiệt độ và thời tiết hiện tại từ Open-Meteo.',
      r ? '• Vùng ' + (r.short || r.name) + ': ' + r.climate + ' · nhiệt TB năm ' + fmt(r.temp, '°C') + ', mưa ' + fmt(r.rain, ' mm/năm') + '.' : '',
      '• Hiệu ứng trang đang chạy: ' + (info.enabled ? (info.effects.join(', ') || 'chưa có hạt nào') : 'tắt toàn bộ') + (info.auto ? ' (tự động theo mùa)' : ' (chọn tay)')
    ].filter(Boolean);
    parts.push('Em bấm nút thời tiết ở góc trái dưới màn hình để bật/tắt từng hiệu ứng; mỗi thẻ bài học có nút riêng để thêm thời tiết cho bài đó.');
    const actions = [{ label: 'Mở Cài đặt hiệu ứng', href: 'settings.html', icon: 'settings' }];
    if (r) actions.push({ label: 'Hồ sơ vùng ' + (r.short || r.name), href: 'student-region.html?region=' + encodeURIComponent(r.id), icon: 'book' });
    return { text: parts.join('\n'), actions, source: 'Mùa theo ngày thực + dữ liệu atlas' };
  }

  function regionActions(r) {
    const role = user ? user.role : 'guest';
    const enc = encodeURIComponent(r.id);
    if (role === 'student') {
      return [
        { label: 'Mở trên bản đồ', href: 'student-map.html?region=' + enc, icon: 'map' },
        { label: 'Hồ sơ vùng', href: 'student-region.html?region=' + enc, icon: 'book' },
        { label: 'Làm quiz vùng này', href: 'student-quiz.html?region=' + enc, icon: 'play' }
      ];
    }
    if (role === 'teacher') {
      return [
        { label: 'Quản lý vùng & địa danh', href: 'teacher-region-manage.html?region=' + enc, icon: 'edit' },
        { label: 'Giao bài tập vùng này', href: 'teacher-assignment.html?region=' + enc, icon: 'clip' },
        { label: 'Mở bản đồ lớp', href: 'student-map.html?region=' + enc, icon: 'map' }
      ];
    }
    return [
      { label: 'Quản lý vùng', href: 'teacher-region-manage.html?region=' + enc, icon: 'edit' },
      { label: 'Xem trước như học sinh', href: 'visitor-preview.html?region=' + enc, icon: 'eye' }
    ];
  }

  function describePlace(p) {
    const r = kb.regions.find((x) => x.id === p.regionId);
    const parts = [
      p.name + (r ? ' · thuộc ' + (r.short || r.name) : ''),
      L('Độ cao', p.elev),
      L('Khí hậu', p.climate),
      L('Đặc điểm', p.desc),
      L('Dụng cụ thám hiểm', p.gadgetDesc ? p.gadget + ': ' + p.gadgetDesc : p.gadget)
    ].filter(Boolean);
    const found = myProgress().some((x) => x.type === 'place' && x.targetId === p.id);
    parts.push('• Toạ độ ' + p.lat + ', ' + p.lon + (found ? ' — em đã đặt chân tới đây' : (user && user.role === 'student' ? ' — em chưa khám phá địa danh này' : '')));
    return {
      text: parts.join('\n'),
      actions: r ? [{ label: 'Đi tới vùng này', href: 'student-map.html?region=' + encodeURIComponent(r.id), icon: 'pin' }] : [],
      source: 'Hồ sơ địa danh'
    };
  }

  function compareRegions(a, b) {
    const rows = [
      ['Độ cao TB', fmt(a.elev, ' m'), fmt(b.elev, ' m')],
      ['Nhiệt độ TB năm', fmt(a.temp, '°C'), fmt(b.temp, '°C')],
      ['Lượng mưa', fmt(a.rain, ' mm/năm'), fmt(b.rain, ' mm/năm')],
      ['Mật độ dân số', fmt(a.pop, ' người/km²'), fmt(b.pop, ' người/km²')],
      ['Kinh tế', a.econLabel, b.econLabel],
      ['Địa danh', String(regionPlaces(a.id).length), String(regionPlaces(b.id).length)]
    ];
    const text = 'So sánh ' + (a.short || a.name) + ' và ' + (b.short || b.name) +
      ':\n' + rows.map((r) => '• ' + r[0] + ': ' + r[1] + '  ⟷  ' + r[2]).join('\n');
    return { text: text, actions: regionActions(a).concat(regionActions(b)).slice(0, 2), source: 'Dữ liệu vùng trong atlas' };
  }

  function progressAnswer() {
    const role = user ? user.role : 'guest';
    if (role !== 'student') return pageProfile().about ? { text: 'Bạn đang ở vai ' + G.ROLE_NAME[role] + '. ' + pageProfile().about, actions: [], source: '' } : fallback();
    const ids = unlockedRegionIds();
    const done = kb.regions.filter((r) => ids[r.id]).length;
    const total = kb.regions.length;
    const prog = myProgress();
    const found = {};
    prog.forEach((p) => { if (p.type === 'place' && p.targetId) found[p.targetId] = 1; });
    const foundN = Object.keys(found).length;
    const res = myResults();
    const avg = res.length ? Math.round(res.reduce((s, r) => s + (r.percent || 0), 0) / res.length) : 0;
    const best = res.length ? Math.max.apply(null, res.map((r) => r.percent || 0)) : 0;
    const open = kb.assignments.filter((a) => a.status === 'open');
    const mine = kb.submissions.filter((s) => s.userId === user.id);
    const needSubmit = open.filter((a) => !mine.some((s) => s.assignmentId === a.id)).length;
    const next = kb.regions.find((r) => !ids[r.id]);
    const weakest = res.slice().sort((a, b) => (a.percent || 0) - (b.percent || 0))[0];

    const parts = [
      'Em đã đi được ' + done + '/' + total + ' vùng (' + Math.round(100 * done / (total || 1)) + '% hành trình).',
      '• Địa danh đã khám phá: ' + foundN + '/' + kb.places.length,
      '• Quiz: ' + res.length + ' lượt làm, điểm trung bình ' + avg + '%, cao nhất ' + best + '%',
      '• Bài tập: ' + needSubmit + ' bài cần nộp trong ' + open.length + ' bài đang mở'
    ];
    if (weakest) parts.push('• Điểm thấp nhất là ở ' + weakest.regionName + ' (' + weakest.percent + '%) — vùng này nên ôn lại.');
    if (next) parts.push('Gợi ý bước tiếp theo: mở ' + (next.short || next.name) + ' bằng dụng cụ thám hiểm, rồi làm quiz 4 câu của vùng đó.');
    else parts.push('Em đã đi hết 9 vùng — cùng ôn quiz và xem lại bài nộp nhé!');

    return {
      text: parts.join('\n'),
      actions: next
        ? [{ label: 'Mở ' + (next.short || next.name), href: 'student-map.html?region=' + encodeURIComponent(next.id), icon: 'compass' },
           { label: 'Xem tiến trình', href: 'student-dashboard.html', icon: 'chart' }]
        : [{ label: 'Luyện quiz tổng hợp', href: 'student-quiz.html', icon: 'play' }],
      source: 'Tiến độ của em'
    };
  }

  function assignmentAnswer() {
    const role = user ? user.role : 'guest';
    const open = kb.assignments.filter((a) => a.status === 'open');
    if (role === 'student') {
      const mine = kb.submissions.filter((s) => s.userId === user.id);
      const todo = open.filter((a) => !mine.some((s) => s.assignmentId === a.id));
      const parts = ['Còn ' + todo.length + '/' + open.length + ' bài tập chưa nộp.'];
      todo.slice(0, 4).forEach((a) => {
        const dl = G.deadlineInfo ? G.deadlineInfo(a.deadline) : null;
        parts.push('• ' + a.title + '\n   hạn ' + G.fmtDate(a.deadline) + (dl && dl.label ? ' (' + dl.label + ')' : '') + ' · điểm tối đa ' + a.maxScore);
      });
      if (!todo.length) parts.push('Em đã nộp đủ bài đang mở — giỏi lắm!');
      return { text: parts.join('\n'), actions: [{ label: 'Tới trang Nộp bài', href: 'student-submission.html', icon: 'submit' }], source: 'Bài tập & lịch nộp' };
    }
    const parts = ['Hệ thống có ' + kb.assignments.length + ' bài tập, ' + open.length + ' bài đang mở.'];
    const pending = kb.submissions.filter((s) => s.status === 'submitted' || s.status === 'pending');
    parts.push('• ' + pending.length + ' bài nộp đang chờ chấm.');
    open.slice(0, 4).forEach((a) => parts.push('• ' + a.title + ' — hạn ' + G.fmtDate(a.deadline)));
    return { text: parts.join('\n'), actions: [{ label: 'Tới trang Giao & chấm bài', href: 'teacher-assignment.html', icon: 'clip' }], source: 'Bài tập & lịch nộp' };
  }

  function quizAnswer(r) {
    if (r) {
      const qs = regionQuestions(r.id);
      const mine = myResults().filter((x) => x.regionId === r.id);
      const best = mine.length ? Math.max.apply(null, mine.map((x) => x.percent || 0)) : null;
      return {
        text: (r.short || r.name) + ' có ' + qs.length + ' câu hỏi (trắc nghiệm và đúng/sai).' +
          (best !== null ? '\n• Điểm tốt nhất của em: ' + best + '%' : '\n• Em chưa làm quiz vùng này.') +
          '\n• Mẹo: đọc kỹ phần giải thích sau mỗi câu — atlas ghi rõ lý do đúng/sai.',
        actions: [{ label: 'Bắt đầu quiz ' + (r.short || r.name), href: 'student-quiz.html?region=' + encodeURIComponent(r.id), icon: 'play' }],
        source: 'Ngân hàng câu hỏi'
      };
    }
    const res = myResults();
    const byRegion = {};
    res.forEach((x) => { byRegion[x.regionId] = Math.max(byRegion[x.regionId] || 0, x.percent || 0); });
    const weak = kb.regions.filter((rg) => byRegion[rg.id] !== undefined && byRegion[rg.id] < 75);
    const never = kb.regions.filter((rg) => byRegion[rg.id] === undefined);
    const parts = ['Quiz gồm ' + kb.questions.length + ' câu hỏi phủ ' + kb.regions.length + ' vùng.'];
    if (weak.length) parts.push('• Dưới 75% ở: ' + weak.map((x) => x.short || x.name).join(', ') + ' — nên luyện lại.');
    if (never.length) parts.push('• Chưa làm: ' + never.map((x) => x.short || x.name).join(', '));
    return { text: parts.join('\n'), actions: [{ label: 'Vào Phòng luyện quiz', href: 'student-quiz.html', icon: 'quiz' }], source: 'Ngân hàng câu hỏi' };
  }

  function layerAnswer() {
    const parts = ['Lớp chồng là bản đồ tô màu theo một chỉ tiêu: mỗi vùng được tô một màu tuỳ mức độ (1 → cao nhất).'];
    parts.push('• 4 nhóm: Vùng miền, Địa danh, Khí hậu, Dân số – Kinh tế.');
    parts.push('• Đọc chú giải bên dưới bản đồ để biết màu nào tương ứng mức nào.');
    parts.push('• Mẹo học: bật lớp Khí hậu rồi so với lớp Địa hình — chỗ nào cao hơn thì mát hơn, đó là quy luật "càng lên cao càng lạnh".');
    return { text: parts.join('\n'), actions: [{ label: 'Mở lớp chồng', href: 'student-layers.html', icon: 'layers' }], source: 'Hướng dẫn dùng trang' };
  }

  /* ------------------------------- hồ sơ từng trang ------------------------------- */
  function pageProfile() {
    const P = PROFILES[page] || {};
    return {
      name: P.name || 'trang hiện tại',
      about: P.about || '',
      chips: P.chips || ['Trang này để làm gì?', 'Tôi nên bắt đầu từ đâu?']
    };
  }

  const PROFILES = {
    'student-dashboard': {
      name: 'Bảng điều khiển',
      about: 'Bảng điều khiển tổng hợp tiến trình của em: 4 thẻ số liệu ở đầu trang, dải "Tiến trình thám hiểm" với 9 mốc vùng đất, bảng "Nhiệm vụ chính" và bảng "Địa điểm đã khám phá", cuối trang là thẻ chi tiết từng vùng.',
      chips: ['Tiến trình của em thế nào?', 'Trang này có gì?', 'Kế tiếp nên làm gì?', 'Còn bài tập nào chưa nộp?']
    },
    'student-map': {
      name: 'Bản đồ hành trình',
      about: 'Đây là bản đồ tương tác: bấm vào một vùng để thu phóng, bảng "Các vùng đất" bên phải liệt kê 9 vùng kèm trạng thái đã mở khoá. Thanh tìm kiếm ở giữa cho phép gõ tên tỉnh, thành hoặc địa danh như "Đà Lạt".',
      chips: ['Làm sao mở khoá một vùng?', 'Vùng nào chưa mở?', 'Khu vực nào đông dân nhất?', 'So sánh Tây Nguyên và Đồng bằng sông Cửu Long']
    },
    'student-region': {
      name: 'Hồ sơ vùng đất',
      about: 'Trang hồ sơ vùng hiển thị ảnh, số liệu độ cao – khí hậu – dân số, dụng cụ của Robinson, câu chuyện kể và danh sách địa danh của vùng đó. Nút "Xem trên bản đồ" đưa em quay lại vị trí trên bản đồ.',
      chips: ['Vùng này có gì đặc biệt?', 'Địa danh nào nổi bật?', 'Dụng cụ thám hiểm là gì?']
    },
    'student-quiz': {
      name: 'Phòng luyện quiz',
      about: 'Mỗi vùng có 4 câu (trắc nghiệm và đúng/sai). Chọn vùng rồi bấm bắt đầu; sau mỗi câu em thấy giải thích ngay, cuối bài xem lại toàn bộ. Có cả đề "Trộn 9 vùng" 10 câu để ôn tổng hợp.',
      chips: ['Làm quiz Tây Nguyên', 'Vùng nào em yếu nhất?', 'Quiz có mấy câu?']
    },
    'student-submission': {
      name: 'Nộp bài',
      about: 'Danh sách bài tập giáo viên giao kèm hạn nộp. Chọn bài, dán nội dung hoặc đính kèm tệp rồi bấm nộp. Bài đã nộp hiện trạng thái chờ chấm hoặc đã có điểm.',
      chips: ['Còn bài nào chưa nộp?', 'Hạn nộp bài gần nhất?', 'Trang này để làm gì?']
    },
    'student-layers': {
      name: 'Lớp chồng',
      about: 'Trang xem các lớp bản đồ chuyên đề: địa hình, khí hậu, dân số, kinh tế. Mỗi lớp tô màu 9 vùng theo mức độ, có chú giải để đọc màu.',
      chips: ['Lớp chồng là gì?', 'Vùng nào nóng nhất?', 'Đọc chú giải màu thế nào?']
    },
    'profile': {
      name: 'Hồ sơ cá nhân',
      about: 'Hồ sơ của em: tên, lớp, vai trò, tiến độ học và danh sách hoạt động gần đây. Đây cũng là nơi xem lại điểm quiz từng vùng.',
      chips: ['Tiến trình của em thế nào?', 'Điểm trung bình của em?']
    },
    'settings': {
      name: 'Cài đặt',
      about: 'Chọn giao diện giấy da/nền tối, bật khối "Thời tiết bốn mùa & hiệu ứng" (mưa, tuyết, sương mù, hoa, lá, tia nắng, đom đóm, nền rừng mọi trang, thời tiết thật), tắt bật âm thanh núi rừng và chọn loại nhắc nhở ưu tiên. Riêng mục "Trợ lý Robinson" cho phép dán API key để nâng cấp trợ lý lên mô hình ngôn ngữ thật.',
      chips: ['Hôm nay là mùa gì?', 'Đổi màu nền ở đâu?', 'Bật trợ lý AI thật thế nào?']
    },
    'notifications': {
      name: 'Trung tâm thông báo',
      about: 'Mọi thông báo của hệ thống: bài tập mới, bài được chấm, nhắc hạn nộp và thông báo quản trị. Em có thể đánh dấu đã đọc hoặc xoá từng cái.',
      chips: ['Có thông báo mới không?', 'Trang này để làm gì?']
    },
    'teacher-dashboard': {
      name: 'Bảng điều khiển giáo viên',
      about: 'Tổng quan lớp: số học sinh hoạt động, bài chờ chấm, bài tập đang mở, điểm quiz trung bình, biểu đồ theo vùng và danh sách bài nộp chờ chấm.',
      chips: ['Bao nhiêu bài chờ chấm?', 'Vùng nào học sinh yếu nhất?', 'Trang này có gì?']
    },
    'teacher-assignment': {
      name: 'Giao & chấm bài',
      about: 'Tạo bài tập mới (tiêu đề, vùng, mô tả, hạn nộp, điểm tối đa), xem bài học sinh đã nộp và nhập điểm kèm nhận xét.',
      chips: ['Học sinh nào chưa nộp?', 'Cách chấm một bài?', 'Bài nào sắp tới hạn?']
    },
    'teacher-lesson-build': {
      name: 'Soạn bài học',
      about: 'Soạn nội dung bài học cho từng vùng: tiêu đề, tóm tắt, các ý chính và liên kết tới địa danh. Bài học hiển thị trong hồ sơ vùng khi học sinh mở.',
      chips: ['Soạn bài cho vùng nào?', 'Trang này để làm gì?']
    },
    'teacher-map-build': {
      name: 'Bản đồ & lớp',
      about: 'Quản lý lớp chồng bản đồ: đặt tên lớp, chọn chỉ tiêu, gán màu và mức cho từng vùng. Thay đổi ở đây ảnh hưởng trực tiếp tới bản đồ học sinh nhìn thấy.',
      chips: ['Lớp chồng hoạt động ra sao?', 'Sửa màu một vùng?']
    },
    'teacher-region-manage': {
      name: 'Vùng & địa danh',
      about: 'Sửa hồ sơ 9 vùng và danh bạ địa danh: thêm/xoá địa danh, bật/tắt hiển thị, đổi số liệu độ cao – khí hậu – dân số.',
      chips: ['Thêm địa danh mới ở đâu?', 'Vùng nào có nhiều địa danh nhất?']
    },
    'admin-dashboard': {
      name: 'Bảng điều khiển quản trị',
      about: 'Sức khoẻ hệ thống: số tài khoản theo vai trò, tài khoản chờ duyệt và khoá, số vùng – địa danh – bài học – câu quiz đang hiển thị.',
      chips: ['Có tài khoản nào chờ duyệt?', 'Hệ thống đang có gì?']
    },
    'admin-user-management': {
      name: 'Quản lý tài khoản',
      about: 'Duyệt tài khoản mới, khoá/mở khoá, đổi vai trò cho người dùng. Tab “Lưu vết tài khoản” ghi lại từng lần đăng nhập kèm trình duyệt, hệ điều hành, màn hình, ngôn ngữ và múi giờ, rồi báo những phiên đến từ thiết bị lạ để bạn đánh dấu đã xem.',
      chips: ['Ai đang chờ duyệt?', 'Khoá tài khoản ở đâu?', 'Ai vừa đăng nhập lạ?']
    },
    'admin-config': {
      name: 'Cấu hình hệ thống',
      about: 'Thiết lập chung: lời chào đầu trang, cho phép đăng ký hay không, năm học. Thay đổi áp dụng toàn hệ thống.',
      chips: ['Tắt cho phép đăng ký ở đâu?', 'Đổi lời chào trang chủ?']
    },
    'visitor-preview': {
      name: 'Xem trước',
      about: 'Chế độ xem thử giao diện học sinh mà không cần đăng nhập, dùng để kiểm tra nội dung hiển thị.',
      chips: ['Trang này để làm gì?', 'Mở bản đồ thử']
    }
  };

  /* ------------------------------- ý định (intent) ------------------------------- */
  const INTENTS = [
    { id: 'greet', kw: ['xin chao', 'chao ban', 'chao m', 'chao robinson', 'hello', 'hi ', 'hey', 'aloo'] },
    { id: 'thanks', kw: ['cam on', 'thank', 'hay qua', 'tuyet voi', 'good job'] },
    { id: 'bye', kw: ['tam biet', 'goodbye', 'thoi minh di', 'ket thuc'] },
    { id: 'cap', kw: ['ban lam duoc gi', 'ban biet gi', 'giup toi', 'huong dan', 'tro giup', 'noi duoc gi', 'ky nang', 'gioi han', 'ban la ai', 'ten ban'] },
    { id: 'page', kw: ['trang nay', 'o day lam gi', 'tai trang nay', 'trang nay de', 'trang nay co gi', 'huong dan su dung', 'tac dung'] },
    { id: 'progress', kw: ['tien do', 'tien trinh', 'toi dang o dau', 'minh dang den dau', 'hoc den dau', 'bao nhieu vung', 'da mo khoa', 'kha nang cua toi', 'tong ket'] },
    { id: 'assign', kw: ['bai tap', 'han nop', 'deadline', 'noi bai', 'bai nao', 'chua nop', 'bai nop', 'cham bai'] },
    { id: 'quiz', kw: ['quiz', 'trac nghiem', 'luyen tap', 'de thi', 'lam bai', 'cau hoi', 'diem quiz'] },
    { id: 'score', kw: ['diem cua toi', 'diem trung binh', 'ket qua', 'ty le', 'diem cao nhat', 'bao nhieu diem'] },
    { id: 'climate', kw: ['khi hau', 'nhiet do', 'mua', 'luong mua', 'nong', 'lanh', 'nhiet'] },
    { id: 'econ', kw: ['kinh te', 'nganh', 'cay trong', 'vat nuoi', 'san pham', 'cong nghiep', 'danh bat', 'nuoi trong', 'thuy san', 'gao', 'cafe'] },
    { id: 'geo', kw: ['dia hinh', 'dinh nui', 'day nui', 'song', 'bien', 'dao', 'dien tich', 'vi tri', 'giap', 'mat do dan so', 'dan so', 'dong dan', 'thua dan', 'cao nhat', 'thap nhat'] },
    { id: 'compare', kw: ['so sanh', 'khac nhau', 'giong nhau', 'cao hon', 'nhieu hon', 'lon hon', 'it hon', 'dau la'] },
    { id: 'nav', kw: ['mo ban do', 'toi trang', 'den trang', 'mo trang', 'dua toi', 'di toi', 'chuyen toi', 'mo ho', 'di cho'] },
    { id: 'layer', kw: ['lop chong', 'lop ban do', 'mau sac', 'chu giai', 'to mau', 'layer'] },
    { id: 'unlock', kw: ['mo khoa', 'khoa vung', 'dung cu tham hiem', 'gadget', 'cach mo', 'tai sao khoa', 'chua mo'] },
    { id: 'weather', kw: ['thoi tiet hom nay', 'hom nay', 'nhiet do hom nay', 'bay gio thoi tiet', 'mua nay', 'bon mua', '4 mua', 'xuan ha thu dong', 'mua xuan', 'mua ha', 'mua thu', 'mua dong', 'tuyet roi', 'gio mua'] }
  ];

  function scoreIntents(n) {
    const hits = [];
    INTENTS.forEach((it) => {
      let s = 0;
      it.kw.forEach((k) => { if (n.indexOf(k) >= 0) s += k.length; });
      if (s > 0) hits.push({ id: it.id, s: s });
    });
    return hits.sort((a, b) => b.s - a.s);
  }

  function fallback() {
    const p = pageProfile();
    const chips = p.chips.slice(0, 3);
    return {
      text: 'Câu này Robinson chưa có sẵn trong sổ tay.' + (p.about ? '\n\n' + p.about : '') +
        '\n\nEm thử hỏi theo một trong các kiểu này nhé:\n' + chips.map((c) => '• ' + c).join('\n'),
      actions: [], source: ''
    };
  }

  function answer(raw) {
    const q = String(raw || '');
    const n = norm(q);
    if (!kb) return { text: 'Đang tải dữ liệu atlas, em hỏi lại sau vài giây nhé.', actions: [], chips: [], source: '' };

    const regions = findRegions(n);
    const r = regions[0] || findRegion(q);
    const p = findPlace(q);
    const hits = scoreIntents(n);
    const top = hits.length ? hits[0].id : '';
    let out = null;

    if (top === 'greet') {
      out = { text: 'Chào ' + firstName() + '! Robinson đây.' + (pageProfile().about ? ' ' + shortAbout() : ''), actions: [], source: '' };
    } else if (top === 'thanks') {
      out = { text: 'Không có gì! Cứ gọi Robinson mỗi khi em lạc giữa bản đồ.', actions: [], source: '' };
    } else if (top === 'bye') {
      out = { text: 'Hẹn gặp lại ở chặng tiếp theo. Chúc em học vui!', actions: [], source: '' };
    } else if (top === 'cap') {
      out = {
        text: 'Robinson là người dẫn đường trong GeoAtlas. Em hỏi được:\n' +
          '• Kiến thức địa lý 9 vùng + 16 địa danh (vị trí, độ cao, khí hậu, dân số, kinh tế)\n' +
          '• So sánh giữa hai vùng\n' +
          '• Tiến độ học, điểm quiz, bài tập và hạn nộp của chính em\n' +
          '• Cách dùng từng trang trong app\n' +
          'Robinson chỉ trả lời và dẫn em tới đúng trang — không tự nộp bài hay sửa dữ liệu hộ em.',
        actions: [], source: 'Năng lực trợ lý'
      };
    } else if (top === 'page') {
      const pf = pageProfile();
      out = { text: pf.about || 'Trang này là ' + pf.name + '.', actions: pageActions(), source: 'Hướng dẫn dùng trang' };
    } else if (top === 'layer') {
      out = layerAnswer();
    } else if (top === 'unlock') {
      out = unlockAnswer(r);
    } else if (top === 'weather') {
      out = weatherAnswer(r);
    } else if (regions.length >= 2) {
      out = compareRegions(regions[0], regions[1]);
    } else if (top === 'compare' && regions.length === 1) {
      const other = kb.regions.find((x) => x.id !== regions[0].id);
      out = other ? compareRegions(regions[0], other) : fallback();
    } else if (top === 'progress') {
      out = progressAnswer();
    } else if (top === 'assign') {
      out = assignmentAnswer();
    } else if (top === 'quiz') {
      out = quizAnswer(r);
    } else if (top === 'score') {
      out = scoreAnswer();
    } else if (p) {
      out = describePlace(p);
    } else if (r && (top === 'climate' || top === 'econ' || top === 'geo' || top === 'weather' || !top)) {
      out = describeRegion(r);
    } else if (top === 'nav') {
      out = navAnswer(q, r);
    } else if (r) {
      out = describeRegion(r);
    } else if (top === 'climate' || top === 'geo' || top === 'econ') {
      out = overviewAnswer(metricKind(n));
    } else {
      out = fallback();
    }
    out.chips = suggestChips(top, r);
    return out;
  }

  function shortAbout() {
    const a = pageProfile().about;
    return a ? a.slice(0, 150) + (a.length > 150 ? '…' : '') : '';
  }

  function firstName() {
    const n = user && user.name ? String(user.name).trim().split(/\s+/) : [];
    return n.length ? n[n.length - 1] : 'bạn';
  }

  function pageActions() {
    const map = {
      'student-dashboard': [{ label: 'Xem bản đồ', href: 'student-map.html', icon: 'map' }],
      'student-map': [{ label: 'Luyện quiz', href: 'student-quiz.html', icon: 'quiz' }],
      'student-quiz': [{ label: 'Mở bản đồ', href: 'student-map.html', icon: 'map' }],
      'student-submission': [{ label: 'Xem tiến trình', href: 'student-dashboard.html', icon: 'chart' }],
      'teacher-dashboard': [{ label: 'Chấm bài', href: 'teacher-assignment.html', icon: 'clip' }],
      'admin-dashboard': [{ label: 'Quản lý tài khoản', href: 'admin-user-management.html', icon: 'users' }]
    };
    return map[page] || [];
  }

  function unlockAnswer(r) {
    const ids = unlockedRegionIds();
    const locked = kb.regions.filter((x) => !ids[x.id]);
    if (r) {
      return {
        text: (r.short || r.name) + (ids[r.id] ? ' đã mở khoá rồi — em vào xem thoải mái.' : ' vẫn còn khoá. Để mở, em vào trang hồ sơ vùng rồi bấm "Dùng ' + (r.gadget || 'dụng cụ thám hiểm') + '". Mở khoá xong mới làm được quiz của vùng đó.'),
        actions: [{ label: 'Mở vùng này', href: 'student-map.html?region=' + encodeURIComponent(r.id), icon: 'compass' }],
        source: 'Cách mở khoá vùng'
      };
    }
    return {
      text: 'Vùng đất mở khoá bằng dụng cụ thám hiểm của Robinson, nằm trong hồ sơ vùng. Hiện em còn ' + locked.length + ' vùng chưa mở' +
        (locked.length ? ': ' + locked.slice(0, 5).map((x) => x.short || x.name).join(', ') : '') + '.',
      actions: [{ label: 'Tới bản đồ', href: 'student-map.html', icon: 'map' }],
      source: 'Cách mở khoá vùng'
    };
  }

  function scoreAnswer() {
    const res = myResults();
    if (!res.length) return { text: 'Em chưa làm bài quiz nào. Mở Phòng luyện quiz, chọn một vùng đã mở khoá rồi bắt đầu — mỗi vùng 4 câu.', actions: [{ label: 'Vào Phòng quiz', href: 'student-quiz.html', icon: 'play' }], source: 'Kết quả học tập' };
    const avg = Math.round(res.reduce((s, x) => s + (x.percent || 0), 0) / res.length);
    const lines = res.slice(0, 5).map((x) => '• ' + x.regionName + ': ' + x.score + '/' + x.total + ' (' + x.percent + '%)');
    return { text: 'Điểm trung bình của em là ' + avg + '% qua ' + res.length + ' lượt làm.\n' + lines.join('\n'), actions: [{ label: 'Luyện thêm', href: 'student-quiz.html', icon: 'play' }], source: 'Kết quả học tập' };
  }

  function navAnswer(q, r) {
    const n = norm(q);
    const targets = [
      { k: 'ban do', href: 'student-map.html', label: 'Bản đồ hành trình' },
      { k: 'quiz', href: 'student-quiz.html', label: 'Phòng luyện quiz' },
      { k: 'nop bai', href: 'student-submission.html', label: 'Trang nộp bài' },
      { k: 'lop chong', href: 'student-layers.html', label: 'Lớp chồng' },
      { k: 'ho so', href: 'profile.html', label: 'Hồ sơ cá nhân' },
      { k: 'cai dat', href: 'settings.html', label: 'Cài đặt' },
      { k: 'thong bao', href: 'notifications.html', label: 'Trung tâm thông báo' },
      { k: 'bang dieu khien', href: 'student-dashboard.html', label: 'Bảng điều khiển' }
    ];
    const t = targets.find((x) => n.indexOf(x.k) >= 0);
    if (r) return { text: 'Được, mở ' + (r.short || r.name) + ' cho em đây.', actions: [{ label: 'Đi tới ' + (r.short || r.name), href: 'student-map.html?region=' + encodeURIComponent(r.id), icon: 'arrowRight' }], source: '' };
    if (t) return { text: 'Mời em sang ' + t.label + '.', actions: [{ label: t.label, href: t.href, icon: 'arrowRight' }], source: '' };
    return { text: 'Em muốn tới trang nào? Robinson dẫn được: bản đồ, quiz, nộp bài, lớp chồng, hồ sơ, cài đặt, thông báo.', actions: [], source: '' };
  }

  // "vùng nào ... nhất" -> chọn đúng chỉ tiêu để xếp hạng
  function metricKind(n) {
    if (/(dong dan|dan so|thua dan|dong nhat)/.test(n)) return 'pop';
    if (/(luong mua|mua nhieu|mua nh|nhieu mua|\bmua\b)/.test(n)) return 'rain';
    if (/(nong|lanh|nhiet|do am)/.test(n)) return 'temp';
    if (/(cao|thap|ding|dia hinh|ngan|ruong)/.test(n)) return 'elev';
    if (/(kinh te|gao|cafe|thuy san|cong nghiep|san pham)/.test(n)) return 'econ';
    return 'elev';
  }

  const METRIC = {
    pop: { label: 'mật độ dân số', unit: ' người/km²', get: (r) => r.pop },
    rain: { label: 'lượng mưa trung bình năm', unit: ' mm/năm', get: (r) => r.rain },
    temp: { label: 'nhiệt độ trung bình năm', unit: '°C', get: (r) => r.temp },
    elev: { label: 'độ cao trung bình', unit: ' m', get: (r) => r.elev },
    econ: { label: 'thế mạnh kinh tế', unit: '', get: () => 0 }
  };

  function overviewAnswer(kind) {
    const rs = kb.regions;
    if (!rs.length) return fallback();
    const m = METRIC[kind] || METRIC.elev;
    if (kind === 'econ') {
      const lines = rs.slice(0, 5).map((x) => '• ' + (x.short || x.name) + ': ' + (x.econLabel || '—'));
      return {
        text: 'Thế mạnh kinh tế của từng vùng:\n' + lines.join('\n') + '\n\nEm nói tên vùng để Robinson kể chi tiết hơn.',
        actions: [{ label: 'Mở bản đồ', href: 'student-map.html', icon: 'map' }],
        source: 'Dữ liệu vùng trong atlas'
      };
    }
    const rank = rs.slice().sort((a, b) => (m.get(b) || 0) - (m.get(a) || 0));
    const top3 = rank.slice(0, 3).map((x) => '• ' + (x.short || x.name) + ': ' + fmt(m.get(x), m.unit));
    const low = rank[rank.length - 1];
    return {
      text: 'Xếp theo ' + m.label + ' (cao xuống thấp):\n' + top3.join('\n') +
        (low ? '\n• Thấp nhất: ' + (low.short || low.name) + ' — ' + fmt(m.get(low), m.unit) : '') +
        '\n\nEm muốn hỏi sâu về vùng nào — cứ nói tên vùng.',
      actions: [{ label: 'Mở bản đồ so sánh', href: 'student-map.html', icon: 'map' }],
      source: 'Dữ liệu vùng trong atlas'
    };
  }

  function suggestChips(top, r) {
    const base = pageProfile().chips.slice();
    if (r) base.unshift('So sánh ' + (r.short || r.name) + ' với ' + ((kb.regions.find((x) => x.id !== r.id) || {}).short || 'vùng khác'));
    return base.slice(0, 4);
  }

  /* ------------------------------ LLM (tuỳ chọn) ------------------------------ */
  function llmReady() {
    return !!(cfg.on && cfg.key && cfg.model && /^https:\/\//i.test((cfg.baseUrl || '').trim()));
  }

  function digest() {
    const rows = kb.regions.map((r) => {
      const st = user && user.role === 'student' ? (unlockedRegionIds()[r.id] ? 'đã mở' : 'khoá') : 'n/a';
      return [r.name, r.elev + 'm', r.temp + 'C', r.rain + 'mm', r.pop + '/km2', r.econLabel, st].join(' | ');
    });
    const pf = pageProfile();
    return 'TRANG: ' + pf.name + ' (' + page + '). ' + (pf.about || '') + '\n' +
      'NGƯỜI DÙNG: ' + (user ? G.ROLE_NAME[user.role] + ' ' + user.name : 'khách') + '\n' +
      '9 VÙNG (tên | cao | nhiệt | mưa | dân số | kinh tế | trạng thái):\n' + rows.join('\n') +
      '\nĐỊA DANH: ' + kb.places.map((p) => p.name + ' (' + p.elev + ')').join(', ');
  }

  function systemPrompt() {
    return 'Bạn là Robinson — người dẫn đường trong GeoAtlas, web học Địa lý Việt Nam cho học sinh phổ thông. ' +
      'Xưng "Robinson" hoặc "thầy", gọi người dùng là "em" nếu là học sinh, "thầy/cô" nếu là giáo viên. ' +
      'Trả lời bằng tiếng Việt, tối đa 6 dòng, giọng gần gũi kiểu người đi đảo hoang, có thể dẫn chứng số liệu. ' +
      'Chỉ dựa vào dữ liệu atlas được cung cấp; nếu không biết, nói thẳng và gợi ý trang liên quan trong app. ' +
      'Không tự nhận là đã nộp bài, đổi điểm hay sửa dữ liệu.\n\n' + digest();
  }

  async function askRemote(text, opts) {
    const o = opts || {};
    const base = (cfg.baseUrl || '').trim().replace(/\/+$/, '');
    const res = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify({
        model: cfg.model,
        temperature: o.temperature === undefined ? 0.4 : o.temperature,
        max_tokens: o.maxTokens || 420,
        messages: [{ role: 'system', content: systemPrompt() }]
          .concat(o.history === false ? [] : thread.slice(-10).map((m) => ({ role: m.role === 'me' ? 'user' : 'assistant', content: m.text })))
          .concat([{ role: 'user', content: text }])
      })
    });
    if (!res.ok) throw new Error('API trả về ' + res.status);
    const data = await res.json();
    const out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!out) throw new Error('Phản hồi rỗng');
    return String(out).trim();
  }

  function writeCfg(next) {
    cfg = {
      on: next.on !== false,
      baseUrl: String(next.baseUrl || '').trim(),
      model: String(next.model || '').trim(),
      key: String(next.key || '').trim()
    };
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* hết chỗ lưu */ }
    paintEngine();
    return { on: cfg.on, baseUrl: cfg.baseUrl, model: cfg.model, hasKey: !!cfg.key };
  }

  async function ping() {
    if (!llmReady()) throw new Error('Cần bật công tắc, điền Base URL bắt đầu bằng https://, tên model và API key.');
    const t0 = Date.now();
    const text = await askRemote('Trả lời đúng 2 chữ: Sẵn sàng', { maxTokens: 12, temperature: 0, history: false });
    return { ms: Date.now() - t0, text: text };
  }

  /* --------------------------------- giao diện --------------------------------- */
  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = txt;
    return n;
  }

  function buildPanel() {
    panel = el('section', 'geo-chat');
    panel.id = 'geo-chat';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Trợ lý Robinson');

    const top = el('div', 'gc-top');
    const av = el('span', 'gc-av');
    av.innerHTML = buddySvg();
    const id = el('div', 'gc-id');
    id.appendChild(el('b', null, 'Robinson'));
    subEl = el('span', null, 'Người dẫn đường · ' + pageProfile().name);
    id.appendChild(subEl);
    const x = el('button', 'gc-x');
    x.type = 'button';
    x.setAttribute('aria-label', 'Đóng khung chat');
    x.innerHTML = IC('x');
    x.addEventListener('click', close);
    top.appendChild(av); top.appendChild(id); top.appendChild(x);

    logEl = el('div', 'gc-log');
    logEl.setAttribute('aria-live', 'polite');

    chipsEl = el('div', 'gc-chips');

    const inRow = el('div', 'gc-in');
    inputEl = el('textarea');
    inputEl.rows = 1;
    inputEl.placeholder = 'Hỏi Robinson về vùng đất, bài học hay trang này…';
    inputEl.setAttribute('aria-label', 'Nhập câu hỏi cho Robinson');
    sendBtn = el('button', 'gc-send');
    sendBtn.type = 'button';
    sendBtn.setAttribute('aria-label', 'Gửi câu hỏi');
    sendBtn.innerHTML = IC('send');
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
    });
    inputEl.addEventListener('input', autoGrow);
    sendBtn.addEventListener('click', submit);
    inRow.appendChild(inputEl); inRow.appendChild(sendBtn);

    const foot = el('div', 'gc-foot');
    const eng = el('span', 'gc-eng');
    const dot = el('i');
    engEl = el('span', null, '');
    eng.appendChild(dot); eng.appendChild(engEl);
    const clr = el('button', 'gc-clear', 'Xoá hội thoại');
    clr.type = 'button';
    clr.addEventListener('click', () => { thread = []; saveThread(); logEl.innerHTML = ''; hello(); });
    foot.appendChild(eng); foot.appendChild(clr);

    panel.appendChild(top);
    panel.appendChild(logEl);
    panel.appendChild(chipsEl);
    panel.appendChild(inRow);
    panel.appendChild(foot);
    document.body.appendChild(panel);
    autoGrow();
    paintEngine();
  }

  function buddySvg() {
    const b = document.getElementById('buddy');
    const svg = b ? b.querySelector('svg') : null;
    return svg ? svg.outerHTML : '';
  }

  function paintEngine() {
    if (!engEl) return;
    if (llmReady()) {
      engEl.textContent = 'Đang dùng model ' + cfg.model;
      if (panel) panel.classList.add('remote');
    } else {
      engEl.textContent = 'Sổ tay nội bộ · trả lời offline';
      if (panel) panel.classList.remove('remote');
    }
  }

  function autoGrow() {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(92, inputEl.scrollHeight) + 'px';
  }

  function addMsg(role, text, actions, source) {
    const row = el('div', 'gc-row' + (role === 'me' ? ' me' : ''));
    if (role !== 'me') {
      const m = el('span', 'gc-mini');
      m.innerHTML = buddySvg();
      row.appendChild(m);
    }
    const bub = el('div', 'gc-bub');
    bub.appendChild(document.createTextNode(text));
    if (source) bub.appendChild(el('span', 'gc-src', 'Nguồn: ' + source));
    if (actions && actions.length) {
      const box = el('div', 'gc-acts');
      actions.forEach((a) => {
        const link = el('a', 'gc-act');
        link.href = a.href;
        link.appendChild(iconSpan(a.icon));
        link.appendChild(document.createTextNode(a.label));
        box.appendChild(link);
      });
      bub.appendChild(box);
    }
    row.appendChild(bub);
    logEl.appendChild(row);
    logEl.scrollTop = logEl.scrollHeight;
    return bub;
  }

  function iconSpan(name) {
    const s = el('span');
    s.style.display = 'inline-flex';
    s.innerHTML = IC(name || 'arrowRight');
    const svg = s.querySelector('svg');
    if (svg) { svg.setAttribute('width', '13'); svg.setAttribute('height', '13'); }
    return s;
  }

  function showTyping() {
    const row = el('div', 'gc-row');
    const m = el('span', 'gc-mini');
    m.innerHTML = buddySvg();
    const bub = el('div', 'gc-bub');
    const t = el('span', 'gc-typing');
    t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i'));
    bub.appendChild(t);
    row.appendChild(m); row.appendChild(bub);
    logEl.appendChild(row);
    logEl.scrollTop = logEl.scrollHeight;
    return row;
  }

  function paintChips(list) {
    chipsEl.innerHTML = '';
    (list || []).forEach((c) => {
      const b = el('button', 'gc-chip', c);
      b.type = 'button';
      b.addEventListener('click', () => send(c));
      chipsEl.appendChild(b);
    });
  }

  function hello() {
    const pf = pageProfile();
    const seen = thread.length > 0;
    const text = seen ? 'Mình nói tiếp nhé — em đang ở ' + pf.name + '.' :
      'Chào ' + firstName() + '! Robinson đây. Em đang ở ' + pf.name + '.' + (pf.about ? '\n' + pf.about : '') + '\nCứ hỏi em muốn biết gì về vùng đất, bài học hay cách dùng trang này.';
    addMsg('bot', text, [], '');
    paintChips(pf.chips);
  }

  function replay() {
    thread.forEach((m) => addMsg(m.role === 'me' ? 'me' : 'bot', m.text, [], ''));
    paintChips(pageProfile().chips);
  }

  function open() {
    if (!panel) buildPanel();
    isOpen = true;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('open'));
    const b = document.getElementById('buddy');
    if (b) { b.classList.add('open'); const btn = document.getElementById('buddy-btn'); if (btn) btn.setAttribute('aria-expanded', 'true'); }
    clearDot();
    if (!logEl.children.length) { hello(); replay(); logEl.scrollTop = logEl.scrollHeight; }
    setTimeout(() => inputEl.focus(), 120);
  }

  function close() {
    isOpen = false;
    if (!panel) return;
    panel.classList.remove('open');
    const b = document.getElementById('buddy');
    if (b) { b.classList.remove('open'); const btn = document.getElementById('buddy-btn'); if (btn) btn.setAttribute('aria-expanded', 'false'); }
    setTimeout(() => { if (!isOpen) panel.hidden = true; }, 220);
  }

  function toggle() { isOpen ? close() : open(); }

  function markUnread() {
    if (isOpen) return;
    const b = document.getElementById('buddy');
    if (!b) return;
    const btn = b.querySelector('.buddy-btn');
    if (btn && !btn.querySelector('.buddy-dot')) btn.appendChild(el('span', 'buddy-dot'));
  }
  function clearDot() {
    const b = document.getElementById('buddy');
    if (b) b.querySelectorAll('.buddy-dot').forEach((d) => d.remove());
  }

  async function send(text) {
    const q = String(text || '').trim();
    if (!q || busy) return;
    if (!panel) buildPanel();
    if (!isOpen) open();
    busy = true;
    sendBtn.disabled = true;
    inputEl.value = '';
    autoGrow();

    addMsg('me', q, [], '');
    thread.push({ role: 'me', text: q });
    const typing = showTyping();

    let answerObj = null, remoteText = null, note = '';
    if (llmReady()) {
      try { remoteText = await askRemote(q); }
      catch (e) { note = 'Không gọi được model (' + (e && e.message ? e.message : 'lỗi') + ') — Robinson trả lời từ sổ tay nội bộ.'; }
    }

    await new Promise((res) => setTimeout(res, remoteText ? 0 : 420));
    typing.remove();

    if (remoteText) {
      answerObj = { text: remoteText, actions: pageActions(), source: '' };
    } else {
      answerObj = answer(q);
      if (note) answerObj.text = note + '\n\n' + answerObj.text;
    }

    addMsg('bot', answerObj.text, answerObj.actions, answerObj.source);
    paintChips(answerObj.chips || []);
    thread.push({ role: 'bot', text: answerObj.text });
    if (thread.length > MAX_TURNS) thread = thread.slice(-MAX_TURNS);
    saveThread();

    busy = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  function submit() { send(inputEl.value); }

  /* --------------------------------- khởi động --------------------------------- */
  function hookBuddy() {
    const btn = document.getElementById('buddy-btn');
    if (!btn) return false;
    btn.addEventListener('click', toggle);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) close(); });
    return true;
  }

  // say() nay vừa hiện bong bóng vừa ghi vào lịch sử chat để mở lại vẫn đọc được
  const rawSay = G.Buddy.say;
  G.Buddy.say = function (text, ms) {
    rawSay.call(G.Buddy, text, ms);
    const msg = String(text || '').trim();
    if (!msg) return;
    thread.push({ role: 'bot', text: msg });
    if (thread.length > MAX_TURNS) thread = thread.slice(-MAX_TURNS);
    saveThread();
    if (logEl) addMsg('bot', msg, [], '');
    markUnread();
  };

  function boot() {
    if (!document.body.hasAttribute('data-buddy')) return;
    page = document.body.dataset.page || '';
    thread = loadThread();
    let tries = 0;
    const iv = setInterval(() => {
      if (hookBuddy() || tries++ > 60) clearInterval(iv);
    }, 80);

    const s = G.session.get();
    if (s && s.userId && DB.get) DB.get('users', s.userId).then((u) => { user = u; if (subEl) subEl.textContent = 'Người dẫn đường · ' + pageProfile().name; }).catch(() => {});
    getKb();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.addEventListener('geoatlas:ai-config-changed', () => { cfg = readCfg(); paintEngine(); });
  G.Assistant = { open: open, close: close, ask: send, llmReady: llmReady, readCfg: readCfg, setCfg: writeCfg, ping: ping };
})();

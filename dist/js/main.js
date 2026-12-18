/* ============================================================
   GeoAtlas – Khung ứng dụng dùng chung (GeoApp)
   - Header/nav theo vai trò, footer, phiên đăng nhập, phân quyền
   - Toast, modal, hộp thoại xác nhận, tiện ích định dạng
   - Âm thanh núi rừng (Web Audio, tùy chọn), nền rừng động và bạn đồng hành Robinson
   ============================================================ */
(function () {
  const SESSION_KEY = 'geoatlas_session';
  const THEME_KEY = 'geoatlas_theme';
  const SOUND_KEY = 'geoatlas_sound';
  const ROLE_NAME = { admin: 'Quản trị viên', teacher: 'Giáo viên', student: 'Học sinh', guest: 'Khách' };
  const HOME_BY_ROLE = { admin: 'admin-dashboard.html', teacher: 'teacher-dashboard.html', student: 'student-dashboard.html', guest: 'index.html' };

  /* ------------------------------ ICONS ------------------------------ */
  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5" opacity=".55"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 115 1.6c-.8.7-1.7 1.2-1.7 2.4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
    submit: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-6-6z"/><path d="M14 3v6h6"/><path d="M9 14h6M9 17h4"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17.5 14.5c2.2.4 3.6 1.9 4 4.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 3.8-6 8-6s7.2 2 8 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3h.1a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5h.1a1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8v.1a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 21a2 2 0 003.4 0"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    login: '<path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21c.8-4 3.5-6 7-6 1.4 0 2.7.3 3.8.9"/><path d="M19 14v6M16 17h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 017.5-2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".7" fill="currentColor"/>',
    alertTriangle: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".7" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.6"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.8 9.8 0 0112 6c6.4 0 10 6 10 6a17 17 0 01-3.3 3.9M6.5 6.9A16.6 16.6 0 002 12s3.6 6 10 6c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 19a2 2 0 012-2h13"/><path d="M8 7h7M8 11h5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    mountain: '<path d="M2 20l7-12 4 6 2.5-3.5L22 20H2z"/><path d="M7.5 10.5l2 1.5 1.5-1.5"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 01-.6-8.96A6 6 0 0118 10a4 4 0 01-.5 8H7z"/>',
    thermometer: '<path d="M10 14V5a2 2 0 114 0v9a4 4 0 11-4 0z"/><circle cx="12" cy="17" r="1.4" fill="currentColor"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    barChart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
    volumeX: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 1v-7L3 5z"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a2 2 0 002 2h10a2 2 0 002-2V9"/><path d="M10 13h4"/>',
    play: '<path d="M6 4l14 8-14 8V4z"/>',
    shuffle: '<path d="M3 7h4l10 10h4"/><path d="M17 13l4 4-4 4"/><path d="M3 17h4l3-3M14 9l3-2h4"/><path d="M17 3l4 4-4 4"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 105 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    tool: '<path d="M14.5 6.5a4 4 0 015.5 5.5l-8.5 8.5-4-4L16 8"/><path d="M6.5 6.5L3 3l2 5-2.5 2.5 3 3L8 11l5 2-2-5 2.5-2.5-3-3L8 5 6.5 6.5z"/>',
    file: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-6-6z"/><path d="M14 3v6h6"/>',
    message: '<path d="M21 12a8 8 0 01-8 8H4l2-4a8 8 0 1115-4z"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    rotate: '<path d="M3 12a9 9 0 0115.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    grip: '<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',
    megaphone: '<path d="M3 10v4l4 1 8 4V5L7 9l-4 1z"/><path d="M15 8.5a4 4 0 010 7"/><path d="M6 15l1 5h3l-1-4"/>',
    clip: '<path d="M9 5h10a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h1"/><rect x="8" y="3" width="8" height="4" rx="1"/>'
  };
  function icon(name, cls) {
    const d = P[name] || P.info;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  /* --------------------------- HELPERS --------------------------- */
  const esc = (s) => String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (iso) => { if (!iso) return '—'; const d = new Date(iso); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
  const fmtDateTime = (iso) => { if (!iso) return '—'; const d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
  const fmtTime = (iso) => { if (!iso) return '—'; const d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  function timeAgo(iso) {
    if (!iso) return '—';
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' ngày trước';
    return fmtDate(iso);
  }
  function deadlineInfo(iso) {
    const ms = new Date(iso).getTime() - Date.now();
    if (ms <= 0) {
      const h = Math.floor(-ms / 3600000);
      const t = h < 24 ? Math.max(1, h) + ' giờ' : Math.floor(h / 24) + ' ngày';
      return { overdue: true, urgent: true, text: 'Đã hết hạn ' + t + ' trước', short: 'Hết hạn' };
    }
    const h = Math.floor(ms / 3600000);
    if (h < 1) return { overdue: false, urgent: true, text: 'Còn dưới 1 giờ', short: 'Sắp hết hạn' };
    if (h < 24) return { overdue: false, urgent: true, text: 'Còn ' + h + ' giờ', short: 'Sắp hết hạn' };
    return { overdue: false, urgent: false, text: 'Còn ' + Math.floor(h / 24) + ' ngày', short: 'Còn hạn' };
  }
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(-2).map((w) => w[0] || '').join('').toUpperCase();
  const param = (name) => new URLSearchParams(location.search).get(name);
  function debounce(fn, ms) { let t; return function () { clearTimeout(t); const a = arguments, c = this; t = setTimeout(() => fn.apply(c, a), ms || 200); }; }
  function statusPill(status) {
    const map = {
      pending: ['Chờ chấm', 'warn'], graded: ['Đã chấm', 'ok'], returned: ['Cần làm lại', 'err'], missing: ['Chưa nộp', 'muted'], submitted: ['Đã nộp', 'info'],
      open: ['Đang mở', 'ok'], closed: ['Đã đóng', 'err'], published: ['Đã đăng', 'ok'], draft: ['Bản nháp', 'warn'], archived: ['Lưu trữ', 'err'],
      active: ['Hoạt động', 'ok'], locked: ['Đã khóa', 'err'], guest: ['Chờ duyệt', 'warn'], success: ['Thành công', 'ok'], info: ['Thông tin', 'info'], warning: ['Cảnh báo', 'warn'], err: ['Lỗi', 'err']
    };
    const m = map[status] || [status || '—', 'muted'];
    return '<span class="pill ' + m[1] + '">' + esc(m[0]) + '</span>';
  }

  /* --------------------------- SESSION --------------------------- */
  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, at: Date.now() }));
  }
  function clearSession() { localStorage.removeItem(SESSION_KEY); }
  async function logout() {
    const s = getSession();
    if (s) { const u = await GeoDB.get('users', s.userId).catch(() => null); if (u) GeoDB.log(u, 'Đăng xuất', u.email); }
    clearSession();
    location.href = 'index.html';
  }

  /* --------------------------- THEME --------------------------- */
  function applyTheme() {
    const t = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    return t;
  }
  function setTheme(t) {
    localStorage.setItem(THEME_KEY, t === 'light' ? 'light' : 'dark');
    applyTheme();
  }

  /* --------------------------- TOAST --------------------------- */
  function toast(title, msg, type) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.setAttribute('role', 'status');
    el.innerHTML = icon(type === 'err' ? 'alertTriangle' : type === 'ok' ? 'checkCircle' : type === 'info' ? 'info' : 'compass') +
      '<div><small>GeoAtlas</small><b>' + esc(title) + '</b>' + (msg ? '<p>' + esc(msg) + '</p>' : '') + '</div>';
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, type === 'err' ? 4800 : 3400);
  }

  /* --------------------------- MODAL --------------------------- */
  let modalEl = null, lastFocus = null;
  function closeModal() {
    if (!modalEl) return;
    modalEl.remove(); modalEl = null; document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    document.removeEventListener('keydown', onModalKey);
  }
  function onModalKey(e) { if (e.key === 'Escape' && modalEl) closeModal(); }
  function modal(opts) {
    closeModal();
    lastFocus = document.activeElement;
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.innerHTML = '<div class="modal ' + (opts.wide ? 'wide ' : '') + (opts.narrow ? 'narrow ' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || 'Hộp thoại') + '">' +
      '<div class="mhead"><h3>' + esc(opts.title || '') + '</h3><button class="icon-btn" data-close aria-label="Đóng">' + icon('x') + '</button></div>' +
      '<div class="mbody">' + (opts.body || '') + '</div>' +
      (opts.footer ? '<div class="mfoot">' + opts.footer + '</div>' : '') + '</div>';
    back.addEventListener('mousedown', (e) => { if (e.target === back) closeModal(); });
    back.querySelector('[data-close]').addEventListener('click', closeModal);
    document.body.appendChild(back);
    document.body.classList.add('no-scroll');
    modalEl = back;
    document.addEventListener('keydown', onModalKey);
    if (typeof opts.onMount === 'function') opts.onMount(back.querySelector('.modal'), back);
    const f = back.querySelector('input:not([type=hidden]), select, textarea, button.btn:not([data-close])');
    if (f) setTimeout(() => f.focus(), 40);
    return back;
  }
  function confirm(opts) {
    return new Promise((resolve) => {
      const done = (v) => { closeModal(); resolve(v); };
      modal({
        title: opts.title || 'Xác nhận', narrow: true,
        body: '<p style="margin:0;color:var(--muted)">' + (opts.html || esc(opts.message || '')) + '</p>',
        footer: '<button class="btn ghost" data-cancel>' + esc(opts.cancelText || 'Hủy') + '</button><button class="btn ' + (opts.danger ? 'danger' : '') + '" data-ok>' + esc(opts.okText || 'Đồng ý') + '</button>',
        onMount(m, back) {
          m.querySelector('[data-cancel]').addEventListener('click', () => done(false));
          m.querySelector('[data-ok]').addEventListener('click', () => done(true));
          back.addEventListener('mousedown', (e) => { if (e.target === back) resolve(false); });
        }
      });
    });
  }

  /* --------------------------- SOUND (Web Audio: âm thanh núi rừng) --------------------------- */
  const Sound = (() => {
    let ctx = null, master = null, on = localStorage.getItem(SOUND_KEY) === 'on', birdTimer = null;

    function noiseBuffer(seconds) {
      const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
      }
      return buf;
    }

    function birdNote(when, f0, f1, dur, pan, vol) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, when);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), when + dur * 0.82);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      let out = g;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
      o.connect(g); out.connect(master); o.start(when); o.stop(when + dur + 0.06);
    }

    function scheduleBirds(delay) {
      if (birdTimer) clearTimeout(birdTimer);
      if (!on || !ctx) return;
      const patterns = [
        [[2500, 3300, 0.13], [2900, 3700, 0.1]],
        [[1950, 2700, 0.15], [2550, 2150, 0.12], [3100, 3700, 0.1]],
        [[3500, 2900, 0.11], [2950, 3520, 0.13]],
        [[2200, 2800, 0.2]]
      ];
      function next() {
        if (!on || !ctx) return;
        if (!document.hidden && ctx.state === 'running') {
          const pat = patterns[Math.floor(Math.random() * patterns.length)];
          const pan = Math.random() * 1.3 - 0.65;
          let t = ctx.currentTime + 0.05;
          pat.forEach((n) => { birdNote(t, n[0], n[1], n[2], pan, 0.03 + Math.random() * 0.025); t += n[2] + 0.07 + Math.random() * 0.1; });
        }
        birdTimer = setTimeout(next, 2400 + Math.random() * 4600);
      }
      birdTimer = setTimeout(next, delay === undefined ? 1200 : delay);
    }

    function build() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      const buf = noiseBuffer(4);

      // Gió lùa qua rừng thông: nhiễu lọc dải, âm lượng và cao độ trôi chậm theo LFO
      const windSrc = ctx.createBufferSource(); windSrc.buffer = buf; windSrc.loop = true;
      const windBP = ctx.createBiquadFilter(); windBP.type = 'bandpass'; windBP.frequency.value = 460; windBP.Q.value = 0.65;
      const windGain = ctx.createGain(); windGain.gain.value = 0.42;
      const windLfo = ctx.createOscillator(); windLfo.frequency.value = 0.08;
      const windLfoG = ctx.createGain(); windLfoG.gain.value = 0.2; windLfo.connect(windLfoG); windLfoG.connect(windGain.gain);
      const windSweep = ctx.createOscillator(); windSweep.frequency.value = 0.043;
      const windSweepG = ctx.createGain(); windSweepG.gain.value = 130; windSweep.connect(windSweepG); windSweepG.connect(windBP.frequency);
      windSrc.connect(windBP); windBP.connect(windGain); windGain.connect(master);
      windSrc.start(); windLfo.start(); windSweep.start();

      // Ngọn lá xào xạc
      const leafSrc = ctx.createBufferSource(); leafSrc.buffer = buf; leafSrc.loop = true;
      const leafBP = ctx.createBiquadFilter(); leafBP.type = 'bandpass'; leafBP.frequency.value = 2500; leafBP.Q.value = 0.55;
      const leafGain = ctx.createGain(); leafGain.gain.value = 0.05;
      const leafLfo = ctx.createOscillator(); leafLfo.frequency.value = 0.13;
      const leafLfoG = ctx.createGain(); leafLfoG.gain.value = 0.036; leafLfo.connect(leafLfoG); leafLfoG.connect(leafGain.gain);
      leafSrc.connect(leafBP); leafBP.connect(leafGain); leafGain.connect(master);
      leafSrc.start(); leafLfo.start();

      // Suối núi róc rách
      const brookSrc = ctx.createBufferSource(); brookSrc.buffer = buf; brookSrc.loop = true; brookSrc.playbackRate.value = 1.35;
      const brookBP = ctx.createBiquadFilter(); brookBP.type = 'bandpass'; brookBP.frequency.value = 1350; brookBP.Q.value = 1.2;
      const brookGain = ctx.createGain(); brookGain.gain.value = 0.1;
      const brookLfo = ctx.createOscillator(); brookLfo.frequency.value = 0.85;
      const brookLfoG = ctx.createGain(); brookLfoG.gain.value = 0.045; brookLfo.connect(brookLfoG); brookLfoG.connect(brookGain.gain);
      brookSrc.connect(brookBP); brookBP.connect(brookGain); brookGain.connect(master);
      brookSrc.start(); brookLfo.start();

      // Hợp âm trầm ấm làm nền nhẹ
      [[110, 0.032], [164.81, 0.02], [220, 0.011]].forEach(([f, v]) => {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = v; o.connect(g); g.connect(master); o.start();
      });
      return true;
    }

    function play() {
      if (!build()) return;
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.18, ctx.currentTime, 0.5);
      scheduleBirds(900);
    }

    function refresh() {
      document.querySelectorAll('[data-sound-toggle]').forEach((b) => {
        if (b.classList.contains('forest-sound')) {
          b.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>' + (on ? 'Đang phát âm thanh núi rừng' : 'Bật âm thanh núi rừng') + '</span>';
        } else {
          b.innerHTML = '<span class="sr-only">' + (on ? 'Tắt âm thanh núi rừng' : 'Bật âm thanh núi rừng') + '</span>' + icon(on ? 'volume' : 'volumeX');
        }
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.title = on ? 'Tắt âm thanh núi rừng' : 'Bật âm thanh núi rừng';
      });
      document.body.classList.toggle('sound-on', on);
    }

    function set(v) {
      on = !!v; localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
      if (on) play();
      else {
        if (birdTimer) { clearTimeout(birdTimer); birdTimer = null; }
        if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.25); }
      }
      refresh();
    }

    function toggle() {
      set(!on);
      toast(on ? 'Đã bật âm thanh núi rừng' : 'Đã tắt âm thanh núi rừng', on ? 'Tiếng suối, gió rừng và chim hót đồng hành cùng em.' : '', 'info');
    }

    // Nếu người dùng đã bật âm thanh trước đó, tự khởi động ở thao tác chạm/phím đầu tiên (đúng chính sách autoplay)
    if (on) {
      const kick = () => {
        document.removeEventListener('pointerdown', kick); document.removeEventListener('keydown', kick);
        if (on && !ctx) play();
      };
      document.addEventListener('pointerdown', kick);
      document.addEventListener('keydown', kick);
    }

    return { get on() { return on; }, set, toggle, refresh };
  })();

  /* --------------------------- NỀN RỪNG ĐỘNG (toàn trang) --------------------------- */
  const FX_BACK_PINES = [[18, 300, .82, '#1d4c47'], [104, 300, .64, '#18433f'], [196, 300, .9, '#1d4c47'], [300, 300, .56, '#173f3b'], [420, 300, .7, '#1c4944'], [545, 300, .5, '#163d39'], [650, 300, .72, '#1c4944'], [765, 300, .54, '#163d39'], [880, 300, .82, '#1d4c47'], [996, 300, .6, '#18433f'], [1110, 300, .88, '#1d4c47'], [1225, 300, .62, '#18433f'], [1330, 300, .8, '#1c4944'], [1420, 300, .66, '#173f3b']];
  const FX_FRONT_PINES = [[-12, 300, 1.0, '#0d2725'], [92, 300, .72, '#0a201e'], [178, 300, .58, '#0d2725'], [286, 300, .46, '#0a201e'], [398, 300, .4, '#0d2725'], [520, 300, .52, '#0a201e'], [645, 300, .44, '#0d2725'], [760, 300, .56, '#0a201e'], [878, 300, .66, '#0d2725'], [992, 300, .48, '#0a201e'], [1104, 300, .74, '#0d2725'], [1220, 300, .58, '#0a201e'], [1330, 300, .9, '#0d2725'], [1452, 300, .8, '#0a201e']];
  const FX_FLIES = [[8, 62, 14, -18, 7, -1.2], [18, 48, -12, -22, 8, -3.4], [27, 72, 10, -14, 6, -2.2], [38, 56, -16, -20, 9, -4.1], [49, 66, 12, -16, 7, -.8], [58, 44, -10, -24, 8, -5.2], [66, 70, 14, -12, 6, -2.9], [76, 54, -12, -20, 9, -1.6], [84, 64, 10, -16, 7, -3.8], [92, 46, -14, -22, 8, -.5], [12, 40, 8, -18, 9, -4.6], [70, 36, -8, -20, 7, -2.4]];

  function pineBandSvg(defId, items) {
    return '<svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs><g id="' + defId + '"><rect x="-4" y="-28" width="8" height="28" fill="#0a1c1a"/>' +
      '<path d="M0 -156 L35 -86 L21 -86 L47 -28 L-47 -28 L-21 -86 L-35 -86 Z" fill="currentColor"/></g></defs>' +
      items.map((it) => '<use href="#' + defId + '" style="color:' + it[3] + '" transform="translate(' + it[0] + ' 300) scale(' + it[2] + ')"/>').join('') +
      '</svg>';
  }

  function renderForestBackdrop() {
    if (document.querySelector('.fx-forest')) return;
    const el = document.createElement('div');
    el.className = 'fx-forest';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="fx-glow"></div>' +
      '<div class="fx-ridge fx-ridge-far"><svg viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true"><path d="M0 320 L90 236 L190 282 L320 178 L450 264 L580 206 L700 276 L840 188 L980 262 L1120 200 L1270 268 L1360 236 L1440 272 L1440 420 L0 420 Z" fill="#2f6a63"/></svg></div>' +
      '<div class="fx-mist fx-mist-1"></div>' +
      '<div class="fx-ridge fx-ridge-mid"><svg viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true"><path d="M0 360 L120 292 L240 332 L380 246 L520 322 L660 270 L800 340 L940 262 L1080 330 L1220 270 L1360 322 L1440 292 L1440 420 L0 420 Z" fill="#1f4d4b"/></svg></div>' +
      '<div class="fx-mist fx-mist-2"></div>' +
      '<div class="fx-pines fx-pines-back">' + pineBandSvg('fxPineB', FX_BACK_PINES) + '</div>' +
      '<div class="fx-pines fx-pines-front">' + pineBandSvg('fxPineF', FX_FRONT_PINES) + '</div>' +
      '<div class="fx-flies">' + FX_FLIES.map((f) => '<span style="--x:' + f[0] + '%;--y:' + f[1] + '%;--dx:' + f[2] + 'px;--dy:' + f[3] + 'px;--t:' + f[4] + 's;--d:' + f[5] + 's"></span>').join('') + '</div>' +
      '<div class="fx-veil"></div>';
    document.body.insertBefore(el, document.body.firstChild);
  }

  /* --------------------------- HEADER / FOOTER --------------------------- */
  const NAV = {
    guest: [
      ['index.html', 'Trang chủ'], ['visitor-preview.html', 'Bản đồ mẫu'], ['index.html#hanh-trinh', 'Hành trình'], ['index.html#vai-tro', 'Vai trò']
    ],
    student: [
      ['student-dashboard.html', 'Dashboard'], ['student-map.html', 'Bản đồ'], ['student-layers.html', 'Lớp chồng'], ['student-quiz.html', 'Quiz'], ['student-submission.html', 'Nộp bài']
    ],
    teacher: [
      ['teacher-dashboard.html', 'Dashboard'], ['teacher-region-manage.html', 'Vùng & địa danh'], ['teacher-map-build.html', 'Bản đồ & lớp'], ['teacher-lesson-build.html', 'Bài học'], ['teacher-assignment.html', 'Giao & chấm bài']
    ],
    admin: [
      ['admin-dashboard.html', 'Dashboard'], ['admin-user-management.html', 'Tài khoản'], ['admin-config.html', 'Cấu hình']
    ]
  };

  async function renderHeader(user, page) {
    const role = user ? user.role : 'guest';
    const items = NAV[role] || NAV.guest;
    const navHtml = items.map(([href, label]) => {
      const active = href.split('#')[0] === page + '.html' && !href.includes('#');
      return '<a href="' + href + '"' + (active ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
    }).join('');
    let acct = '';
    if (user) {
      let unread = 0;
      try {
        const ns = await GeoDB.list('notifications', (n) => (n.userId === '*' || n.userId === user.id) && !(n.readBy || []).includes(user.id));
        unread = ns.length;
      } catch (e) { unread = 0; }
      acct = '<button class="icon-btn" data-sound-toggle aria-label="Âm thanh núi rừng"></button>' +
        '<a class="icon-btn" href="notifications.html" aria-label="Thông báo' + (unread ? ' (' + unread + ' chưa đọc)' : '') + '" title="Thông báo">' + icon('bell') + (unread ? '<span class="dot-badge">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</a>' +
        '<details class="acct-menu"><summary aria-label="Tài khoản">' +
        '<span class="avatar" style="background:' + esc(user.color || '#e9c77a') + '">' + esc(initials(user.name)) + '</span>' +
        '<span class="who"><b>' + esc(user.name) + '</b><span>' + esc(ROLE_NAME[user.role]) + (user.className ? ' · ' + esc(user.className) : '') + '</span></span>' + icon('chevronDown') +
        '</summary><div class="menu"><div class="who2"><b>' + esc(user.name) + '</b><span>' + esc(user.email) + '</span></div>' +
        '<a href="profile.html">' + icon('user') + 'Hồ sơ cá nhân</a>' +
        '<a href="settings.html">' + icon('settings') + 'Cài đặt</a>' +
        '<a href="notifications.html">' + icon('bell') + 'Thông báo' + (unread ? ' <span class="pill sand" style="margin-left:auto">' + unread + '</span>' : '') + '</a>' +
        '<div class="sep"></div>' +
        '<a href="' + (role === 'student' ? 'student-map.html' : role === 'teacher' ? 'teacher-dashboard.html' : 'admin-dashboard.html') + '">' + icon('compass') + 'Không gian làm việc</a>' +
        '<button type="button" data-logout>' + icon('logout') + 'Đăng xuất</button></div></details>';
    } else {
      acct = '<a class="hbtn" href="login.html">' + icon('login') + 'Đăng nhập</a><a class="hbtn solid" href="register.html">Đăng ký</a>';
    }
    const header = document.createElement('header');
    header.className = 'top';
    header.innerHTML = '<div class="row">' +
      '<a class="brand" href="' + (user ? HOME_BY_ROLE[role] : 'index.html') + '" aria-label="GeoAtlas – Trang chủ"><span class="bell" aria-hidden="true"></span><span><b>GEOATLAS</b><small>Robinson &amp; Friday</small></span></a>' +
      '<nav class="nav" aria-label="Điều hướng chính">' + navHtml + '</nav>' +
      '<div class="acct">' + acct + '</div></div>';
    document.body.insertBefore(header, document.body.firstChild);
    Sound.refresh();
    header.querySelectorAll('[data-sound-toggle]').forEach((b) => b.addEventListener('click', () => Sound.toggle()));
    document.querySelectorAll('.forest-sound').forEach((b) => b.addEventListener('click', () => Sound.toggle()));
    const lo = header.querySelector('[data-logout]');
    if (lo) lo.addEventListener('click', async () => { const yes = await confirm({ title: 'Đăng xuất?', message: 'Em có chắc muốn đăng xuất khỏi GeoAtlas không?', okText: 'Đăng xuất', danger: true }); if (yes) logout(); });
    const menu = header.querySelector('.acct-menu');
    if (menu) {
      document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
      menu.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    }
  }

  function renderFooter() {
    if (document.body.dataset.noFooter !== undefined) return;
    const f = document.createElement('footer');
    f.className = 'foot';
    f.innerHTML = '<div class="shell"><div class="fgrid">' +
      '<div><a class="brand" href="index.html"><span class="bell" aria-hidden="true"></span><span><b>GEOATLAS</b><small>Robinson &amp; Friday</small></span></a>' +
      '<p style="max-width:300px;margin:0">Hành trình học Địa lý Việt Nam cùng Robinson và Friday — bản đồ tương tác, bài học gắn với từng vùng đất và quiz có giải thích.</p></div>' +
      '<div><h4>Khám phá</h4><a href="visitor-preview.html">Bản đồ mẫu</a><a href="index.html#hanh-trinh">9 vùng đất</a><a href="index.html#cach-hoc">Cách học</a><a href="register.html">Tạo tài khoản</a></div>' +
      '<div><h4>Vai trò</h4><a href="login.html">Học sinh</a><a href="login.html">Giáo viên</a><a href="login.html">Quản trị viên</a><a href="login.html">Đăng nhập</a></div>' +
      '<div><h4>Hỗ trợ</h4><a href="forgot-password.html">Quên mật khẩu</a><a href="settings.html">Cài đặt</a><a href="notifications.html">Thông báo</a><a href="403.html">Trang 403</a></div>' +
      '</div><div class="bottom"><span>© 2026 GeoAtlas · Đồ án học phần CSE122 — Trần Minh Huyền (2551271165)</span><span>Dữ liệu địa lý mang tính minh họa phục vụ học tập.</span></div></div>';
    document.body.appendChild(f);
  }

  /* --------------------------- BUDDY (Robinson) --------------------------- */
  const BUDDY_SVG = '<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="73" rx="21" ry="4.5" fill="rgba(0,0,0,.28)"/>' +
    '<path d="M21 73c1-15 9-21 19-21s18 6 19 21H21z" fill="#d9735a"/><path d="M34 53l6 9 6-9" fill="none" stroke="#e9c77a" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="40" cy="41" r="14.5" fill="#f2c9a0"/>' +
    '<path d="M31 45c2 10 16 10 18 0-2 4-6 5-9 5s-7-1-9-5z" fill="#f4efe1"/>' +
    '<circle cx="34.5" cy="41" r="1.7" fill="#1b2927"/><circle cx="45.5" cy="41" r="1.7" fill="#1b2927"/>' +
    '<path d="M28 37c0-11 24-11 24 0z" fill="#e9c77a"/><path d="M22 38c0-4 8-5 18-5s18 1 18 5c0 2-8 3-18 3s-18-1-18-3z" fill="#e9c77a"/><path d="M28 35c4-3 20-3 24 0" fill="none" stroke="#c9992e" stroke-width="2"/></svg>';
  const Buddy = {
    say(text, ms) {
      const b = document.getElementById('buddy');
      if (!b) return;
      const bub = b.querySelector('.bubble');
      if (bub) bub.textContent = text;
      b.classList.add('walk');
      setTimeout(() => b.classList.remove('walk'), 700);
      b.classList.add('show-b');
      clearTimeout(Buddy._t);
      Buddy._t = setTimeout(() => b.classList.remove('show-b'), ms || 6500);
    }
  };
  function renderBuddy() {
    if (!document.body.hasAttribute('data-buddy') || document.getElementById('buddy')) return;
    const b = document.createElement('div');
    b.id = 'buddy'; b.className = 'buddy'; b.setAttribute('aria-live', 'polite');
    b.innerHTML = '<div class="bubble"></div>' + BUDDY_SVG;
    document.body.appendChild(b);
  }

  /* --------------------------- BOOT --------------------------- */
  async function resolveUser() {
    const s = getSession();
    if (!s) return null;
    let user = null;
    try { user = await GeoDB.get('users', s.userId); } catch (e) { user = null; }
    if (!user || user.status === 'locked') { clearSession(); return null; }
    return user;
  }

  async function start(fn) {
    applyTheme();
    renderForestBackdrop();
    try { await GeoDB.init(); } catch (e) { console.error(e); }
    const user = await resolveUser();
    const page = document.body.dataset.page || '';
    const roles = (document.body.dataset.roles || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (roles.includes('guest')) {
      if (user) { location.replace(HOME_BY_ROLE[user.role] || 'index.html'); return; }
    } else if (roles.length) {
      if (!user) {
        const next = page + '.html' + location.search;
        location.replace('login.html?next=' + encodeURIComponent(next));
        return;
      }
      if (!roles.includes('any') && !roles.includes(user.role)) {
        location.replace('403.html?from=' + encodeURIComponent(page + '.html'));
        return;
      }
    }
    await renderHeader(user, page);
    renderFooter();
    renderBuddy();
    if (typeof fn === 'function') {
      try { await fn({ user, page }); }
      catch (e) { console.error(e); toast('Có lỗi xảy ra', e && e.message ? e.message : 'Vui lòng thử lại.', 'err'); }
    }
  }

  window.GeoApp = {
    icon, esc, norm, initials, param, debounce, fmtDate, fmtDateTime, fmtTime, timeAgo, deadlineInfo, statusPill,
    ROLE_NAME, HOME_BY_ROLE,
    toast, modal, closeModal, confirm,
    session: { get: getSession, set: setSession, clear: clearSession },
    logout, applyTheme, setTheme, Sound, Buddy, start
  };

  // Trang xác thực (login/forgot-password) không gọi GeoApp.start vẫn có nền rừng và giao diện đã lưu
  applyTheme();
  renderForestBackdrop();
})();

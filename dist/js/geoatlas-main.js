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
    clip: '<path d="M9 5h10a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h1"/><rect x="8" y="3" width="8" height="4" rx="1"/>',
    snow: '<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11"/><path d="M9.2 4.2L12 6.4l2.8-2.2M9.2 19.8L12 17.6l2.8 2.2"/>',
    leaf: '<path d="M5 19c0-8.5 5.2-14 14-14 0 9.2-5.4 14-14 14z"/><path d="M5 19c3.8-3.9 7-6.2 11-8.2"/>',
    blossom: '<circle cx="12" cy="6.9" r="2.7"/><circle cx="16.9" cy="10.5" r="2.7"/><circle cx="15" cy="16.4" r="2.7"/><circle cx="9" cy="16.4" r="2.7"/><circle cx="7.1" cy="10.5" r="2.7"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
    rain: '<path d="M7 15.6a4.4 4.4 0 01-.6-8.8A6 6 0 0118 7.8a4 4 0 01-.5 8"/><path d="M9 18.4l-1 2.6M13 18.4l-1 2.6M17 18.4l-1 2.6"/>',
    mist: '<path d="M3 7.5h13M6 11.5h15M4 15.5h12M8 19.5h10"/>'
  };
  function icon(name, cls) {
    const d = P[name] || P.info;
    return '<svg class="icn ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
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
    if (s) { const u = await GeoDB.get('users', s.userId).catch(() => null); if (u) { GeoDB.log(u, 'Đăng xuất', u.email); GeoDB.trail(u, 'logout'); } }
    clearSession();
    location.href = 'index.html';
  }

  /* --------------------------- THEME --------------------------- */
  function applyTheme() {
    const t = localStorage.getItem(THEME_KEY) || 'light';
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

  /* Nhạc nền sống sót qua lượt chuyển trang: ý định bật/tắt và vị trí phát nằm trong localStorage. */
  const Sound = (() => {
    const MUSIC_KEY = 'geoatlas_music';
    const MUSIC_POS_KEY = 'geoatlas_music_pos';
    const MUSIC_SRC = 'assets/audio/sao-meo-tay-bac.mp3';
    const audio = new Audio();
    audio.preload = 'none';
    audio.loop = true;
    audio.volume = 0.4;
    let requested = false;
    let attempt = 0;
    let lastSave = 0;
    let gestureArmed = false;
    let pendingSeek = false;

    function readPref() { try { return localStorage.getItem(MUSIC_KEY) === '1'; } catch (e) { return false; } }
    function writePref(on) { try { localStorage.setItem(MUSIC_KEY, on ? '1' : '0'); } catch (e) { /* bộ nhớ đầy */ } }
    function readPos() {
      try {
        const p = parseFloat(localStorage.getItem(MUSIC_POS_KEY));
        return isFinite(p) && p > 0 ? p : NaN;
      } catch (e) { return NaN; }
    }

    function savePos() {
      if (!requested || !isFinite(audio.currentTime) || audio.currentTime <= 0) return;
      if (audio.paused && lastSave > 0) return;
      lastSave = Date.now();
      try { localStorage.setItem(MUSIC_POS_KEY, String(Math.round(audio.currentTime * 100) / 100)); } catch (e) { /* bỏ qua */ }
    }

    /* Trang mới tải lại từ đầu nên nhảy đúng chỗ trang cũ dừng trước khi phát, tránh nghe lại từ giây 0. */
    function resumePos() {
      if (!pendingSeek) return;
      const d = audio.duration;
      const p = readPos();
      if (!isFinite(p)) { pendingSeek = false; return; }
      if (!isFinite(d) || d <= 0) return;
      pendingSeek = false;
      try { audio.currentTime = p % d; } catch (e) { /* tệp chưa seekable */ }
    }

    function ensureSrc() {
      if (!audio.getAttribute('src')) {
        audio.preload = 'auto';
        audio.src = MUSIC_SRC;
      }
    }

    function play() {
      ensureSrc();
      resumePos();
      return audio.play();
    }

    /* Autoplay bị chặn khi sang trang mới thì giữ nguyên ý định bật và tự phát ở cú chạm/phím đầu tiên. */
    function armGesture() {
      if (gestureArmed) return;
      gestureArmed = true;
      const events = ['pointerdown', 'click', 'keydown', 'touchstart'];
      const wake = () => {
        events.forEach((ev) => window.removeEventListener(ev, wake, true));
        gestureArmed = false;
        if (readPref() && audio.paused) play().catch(() => { /* trình duyệt vẫn chặn */ });
      };
      events.forEach((ev) => window.addEventListener(ev, wake, true));
    }

    function refresh() {
      const on = requested;
      document.querySelectorAll('[data-sound-toggle], #lh-music-toggle').forEach((button) => {
        const label = on ? 'Tắt nhạc nền' : 'Bật nhạc nền';
        button.innerHTML = icon(on ? 'volume' : 'volumeX');
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(on));
        button.title = label;
      });
      document.body.classList.toggle('sound-on', on);
      const checkbox = document.getElementById('st-sound');
      if (checkbox) checkbox.checked = on;
      const status = document.getElementById('st-sound-state');
      if (status) status.textContent = on ? 'Đang phát nhạc nền' : 'Đang tắt';
    }

    async function set(enabled) {
      const current = ++attempt;
      requested = enabled;
      writePref(enabled);
      if (!enabled) {
        pendingSeek = false;
        audio.pause();
        try { localStorage.removeItem(MUSIC_POS_KEY); } catch (e) { /* bỏ qua */ }
        refresh();
        return;
      }
      try {
        await play();
      } catch (error) {
        if (current !== attempt) return;
        armGesture();
      }
      if (current === attempt) refresh();
    }

    function boot() {
      requested = readPref();
      if (requested) {
        pendingSeek = isFinite(readPos());
        ensureSrc();
        play().catch(() => armGesture());
      }
      refresh();
    }

    audio.addEventListener('loadedmetadata', resumePos);
    audio.addEventListener('playing', () => {
      resumePos();
      savePos();
      refresh();
    });
    audio.addEventListener('pause', () => {
      if (!requested || !isFinite(audio.currentTime) || audio.currentTime <= 0) return;
      lastSave = Date.now();
      try { localStorage.setItem(MUSIC_POS_KEY, String(Math.round(audio.currentTime * 100) / 100)); } catch (e) { /* bỏ qua */ }
    });
    audio.addEventListener('timeupdate', () => { if (Date.now() - lastSave > 500) savePos(); });
    audio.addEventListener('error', () => {
      if (!requested) return;
      requested = false;
      pendingSeek = false;
      ++attempt;
      writePref(false);
      audio.removeAttribute('src');
      audio.load();
      refresh();
      toast('Không tải được nhạc nền', 'Hãy bấm nút loa để thử lại.', 'info');
    });

    /* Lưu chính xác vị trí phát ngay trước khi chuyển trang để trang kế tiếp nối liền mạch. */
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a && requested && !audio.paused) savePos();
    }, true);
    /* Chỉ tab đang nhìn thấy phát nhạc, nên mở nhiều tab không bị hai lớp nhạc chồng nhau. */
    document.addEventListener('visibilitychange', () => {
      if (!requested) return;
      if (document.hidden) { savePos(); audio.pause(); }
      else play().catch(() => armGesture());
    });
    window.addEventListener('beforeunload', savePos);
    window.addEventListener('pagehide', savePos);

    return { refresh, set, boot, toggle() { return set(!requested); } };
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

  /* ============ THỜI TIẾT 4 MÙA THEO NGÀY THỰC + KHỐI HIỆU ỨNG ============ */
  const FX_KEY = 'geoatlas_fx';
  const FX_LESSON_KEY = 'geoatlas_lesson_fx';
  const FX_DEFAULT = {
    on: true, auto: true, tint: true, forest: false, lessons: true, live: false,
    rain: false, snow: false, mist: false, petals: false, leaves: false, rays: false, flies: false
  };
  // Quy ước khí hậu Việt Nam: xuân 2–4, hạ 5–7, thu 8–10, đông 11–1 (dương lịch)
  const seasonOf = (date) => { const m = (date || new Date()).getMonth() + 1; return (m === 1 || m >= 11) ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn'; };
  const SEASON_META = {
    spring: {
      name: 'Mùa xuân', icon: 'blossom', months: 'tháng 2 – 4', temp: '17–24 °C', feel: 'ẩm, mưa phùn, hoa nở',
      about: 'Từ tháng 2 đến tháng 4, miền Bắc bước vào mùa xuân: trời nồm, mưa phùn bay lất phất, cây cối đâm chồi nảy lộc.',
      auto: { rain: .55, snow: 0, mist: .9, petals: 1, leaves: .15, rays: .4, flies: .2 }
    },
    summer: {
      name: 'Mùa hạ', icon: 'sun', months: 'tháng 5 – 7', temp: '26–37 °C', feel: 'nóng ẩm, mưa rào và dông',
      about: 'Tháng 5 đến tháng 7 là mùa hạ: nắng gắt, nhiệt độ cao, kèm mưa rào, dông và bão ở ven biển miền Trung.',
      auto: { rain: 1, snow: 0, mist: .25, petals: 0, leaves: .35, rays: 1, flies: .55 }
    },
    autumn: {
      name: 'Mùa thu', icon: 'leaf', months: 'tháng 8 – 10', temp: '21–29 °C', feel: 'mát, nắng vàng, lá đổi màu',
      about: 'Tháng 8 đến tháng 10 là mùa thu: trời trong, nắng nhẹ, tiết bắt đầu hanh khô và cây chuyển màu lá.',
      auto: { rain: .4, snow: 0, mist: .6, petals: 0, leaves: 1, rays: .75, flies: .3 }
    },
    winter: {
      name: 'Mùa đông', icon: 'snow', months: 'tháng 11 – 1', temp: '11–19 °C', feel: 'lạnh khô, sương muối vùng cao',
      about: 'Tháng 11 đến tháng 1 là mùa đông: miền Bắc lạnh và khô, vùng núi cao có sương muối, băng giá và tuyết rất hiếm.',
      auto: { rain: .5, snow: 0, mist: 1, petals: 0, leaves: .25, rays: .2, flies: 0 }
    }
  };
  const FX_CONTROLS = [
    { key: 'rain', label: 'Mưa', icon: 'rain', hint: 'Mưa rào hoặc mưa phùn rơi khắp trang', seasonal: true },
    { key: 'snow', label: 'Tuyết rơi', icon: 'snow', hint: 'Mô phỏng băng giá vùng núi cao phía Bắc', seasonal: true },
    { key: 'mist', label: 'Sương mù', icon: 'mist', hint: 'Dải sương trôi chậm phía sau nội dung', seasonal: true },
    { key: 'petals', label: 'Hoa rơi', icon: 'blossom', hint: 'Cánh hoa mùa xuân bay trong gió', seasonal: true },
    { key: 'leaves', label: 'Lá vàng', icon: 'leaf', hint: 'Lá khô rụng nghiêng theo gió thu', seasonal: true },
    { key: 'rays', label: 'Tia nắng', icon: 'sun', hint: 'Quầng sáng mặt trời quét nhẹ xuống trang', seasonal: true },
    { key: 'flies', label: 'Đom đóm', icon: 'sparkles', hint: 'Chấm sáng lập loè ở phần dưới trang', seasonal: true },
    { key: 'tint', label: 'Sắc màu theo mùa', icon: 'thermometer', hint: 'Phủ tông lạnh/ấm nhẹ cho toàn bộ giao diện', seasonal: false },
    { key: 'forest', label: 'Nền rừng thông', icon: 'mountain', hint: 'Đưa phông rừng của trang chủ sang mọi trang', seasonal: false },
    { key: 'lessons', label: 'Hiệu ứng cho bài học', icon: 'book', hint: 'Mặc định bật thời tiết trong từng thẻ bài; em vẫn tắt riêng từng bài được', seasonal: false },
    { key: 'live', label: 'Thời tiết thật', icon: 'globe', hint: 'Lấy nhiệt độ & kiểu thời tiết hiện tại từ Open-Meteo (cần mạng)', seasonal: false }
  ];
  const WMO_LABEL = {
    0: 'trời quang', 1: 'gần quang', 2: 'mây rải rác', 3: 'nhiều mây',
    45: 'sương mù', 48: 'sương mù đóng băng',
    51: 'mưa phùn nhẹ', 53: 'mưa phùn', 55: 'mưa phùn dày', 56: 'mưa phùn băng giá', 57: 'mưa phùn băng giá',
    61: 'mưa nhỏ', 63: 'mưa vừa', 65: 'mưa to', 66: 'mưa băng giá', 67: 'mưa băng giá nặng',
    71: 'tuyết nhỏ', 73: 'tuyết vừa', 75: 'tuyết to', 76: 'tuyết rất dày', 77: 'tuyết hạt',
    80: 'mưa rào', 81: 'mưa rào vừa', 82: 'mưa rào dữ', 85: 'mưa tuyết', 86: 'mưa tuyết dày',
    95: 'dông', 96: 'dông kèm mưa đá', 99: 'dông mưa đá dữ'
  };

  const Weather = (function () {
    const rnd = (min, max, dp) => Number((min + Math.random() * (max - min)).toFixed(dp === undefined ? 1 : dp));
    let pref = readPref();
    let lessonPref = readLessonPref();
    let seasonKey = seasonOf();
    let live = null;
    let hudEl = null;

    function readPref() {
      try { return Object.assign({}, FX_DEFAULT, JSON.parse(localStorage.getItem(FX_KEY) || '{}') || {}); }
      catch (e) { return Object.assign({}, FX_DEFAULT); }
    }
    function writePref() { try { localStorage.setItem(FX_KEY, JSON.stringify(pref)); } catch (e) { /* bộ nhớ đầy */ } }
    function readLessonPref() {
      try { return JSON.parse(localStorage.getItem(FX_LESSON_KEY) || '{}') || {}; } catch (e) { return {}; }
    }
    function writeLessonPref() { try { localStorage.setItem(FX_LESSON_KEY, JSON.stringify(lessonPref)); } catch (e) { /* bộ nhớ đầy */ } }
    const base = () => ({ rain: 0, snow: 0, mist: 0, petals: 0, leaves: 0, rays: 0, flies: 0 });

    function fromLive(levels) {
      if (!live) return levels;
      const c = live.code, out = Object.assign({}, levels);
      out.snow = (c >= 71 && c <= 77) || c === 85 || c === 86 ? 1 : 0;
      out.rain = out.snow ? 0 : ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) ? (c >= 65 && c <= 67 || c >= 82 ? 1 : .6) : 0;
      out.mist = (c === 45 || c === 48) ? 1 : levels.mist * .5;
      out.rays = c <= 2 ? 1 : levels.rays * .4;
      return out;
    }
    function levels() {
      if (!pref.on) return base();
      const s = pref.auto ? Object.assign(base(), SEASON_META[seasonKey].auto)
        : Object.keys(base()).reduce((acc, k) => { acc[k] = pref[k] ? 1 : 0; return acc; }, base());
      return pref.live ? fromLive(s) : s;
    }

    /* ---------------- lớp hạt ---------------- */
    function rep(n, make) { let out = ''; for (let i = 0; i < n; i++) out += make(i); return out; }
    const rainHtml = (a) => '<div class="fx-rain">' + rep(Math.round(28 + a * 44), () =>
      '<span style="--x:' + rnd(-2, 101, 1) + '%;--t:' + rnd(.55, 1.05, 2) + 's;--dl:' + rnd(0, 2, 2) + 's;--h:' + rnd(8, 14, 1) + 'vh;--o:' + rnd(.22, .55, 2) + '"></span>') + '</div>';
    const snowHtml = (a) => '<div class="fx-snow">' + rep(Math.round(18 + a * 28), () =>
      '<span style="--x:' + rnd(-3, 101, 1) + '%;--t:' + rnd(8, 18, 1) + 's;--dl:' + rnd(-18, 0, 1) + 's;--s:' + rnd(3, 7, 1) + 'px;--dx:' + rnd(-8, 8, 1) + 'vw;--o:' + rnd(.4, .9, 2) + '"></span>') + '</div>';
    const fallerHtml = (cls, n) => '<div class="' + cls + '">' + rep(n, () =>
      '<span style="--x:' + rnd(-2, 101, 1) + '%;--t:' + rnd(10, 22, 1) + 's;--dl:' + rnd(-22, 0, 1) + 's;--s:' + rnd(8, 15, 1) + 'px;--dx:' + rnd(-14, 14, 1) + 'vw;--r:' + rnd(0, 360, 0) + 'deg"></span>') + '</div>';
    const mistHtml = (a) => '<div class="fx-fog">' + rep(a > .7 ? 3 : 2, (i) =>
      '<span class="fog fog-' + (i + 1) + '" style="--o:' + rnd(.32, .7, 2) + ';--t:' + rnd(40, 78, 0) + 's"></span>') + '</div>';
    const beamsHtml = () => '<div class="fx-beams"><span style="--o:' + rnd(.28, .62, 2) + '"></span></div>';
    const fliesHtml = (a) => '<div class="fx-glowflies">' + rep(Math.round(8 + a * 10), () =>
      '<span style="--x:' + rnd(3, 95, 1) + '%;--y:' + rnd(34, 92, 1) + '%;--t:' + rnd(5, 11, 1) + 's;--dl:' + rnd(-11, 0, 1) + 's;--dx:' + rnd(-7, 7, 1) + 'vw;--dy:' + rnd(-6, 2, 1) + 'vh"></span>') + '</div>';

    function layerPair() {
      let back = document.querySelector('.fx-weather-back');
      let front = document.querySelector('.fx-weather-front');
      if (!back) {
        back = document.createElement('div'); back.className = 'fx-weather-back'; back.setAttribute('aria-hidden', 'true');
        const forest = document.querySelector('.fx-forest');
        if (forest && forest.parentNode === document.body) document.body.insertBefore(back, forest.nextSibling);
        else document.body.insertBefore(back, document.body.firstChild);
      }
      if (!front) { front = document.createElement('div'); front.className = 'fx-weather-front'; front.setAttribute('aria-hidden', 'true'); document.body.appendChild(front); }
      return [back, front];
    }

    function renderLayer() {
      const pair = layerPair(), a = levels();
      const back = [], front = [];
      if (pref.on && pref.tint) back.push('<div class="fx-tint"></div>');
      if (a.mist > 0) back.push(mistHtml(a.mist));
      if (a.rays > 0) back.push(beamsHtml());
      if (a.rain > 0) front.push(rainHtml(a.rain));
      if (a.snow > 0) front.push(snowHtml(a.snow));
      if (a.petals > 0) front.push(fallerHtml('fx-petal', Math.round(10 + a.petals * 16)));
      if (a.leaves > 0) front.push(fallerHtml('fx-leaf', Math.round(8 + a.leaves * 14)));
      if (a.flies > 0) front.push(fliesHtml(a.flies));
      pair[0].innerHTML = back.join('');
      pair[1].innerHTML = front.join('');
    }

    /* ---------------- hiệu ứng trong từng bài học ---------------- */
    function lessonFxHtml() {
      const a = levels(), out = [];
      if (a.rain > 0) out.push(rainHtml(a.rain * .6));
      if (a.snow > 0) out.push(snowHtml(.5));
      if (a.petals > 0) out.push(fallerHtml('fx-petal', 7));
      if (a.leaves > 0) out.push(fallerHtml('fx-leaf', 6));
      if (a.mist > .5) out.push(mistHtml(.6));
      return out.join('');
    }
    function lessonOn(id) {
      const k = String(id);
      return Object.prototype.hasOwnProperty.call(lessonPref, k) ? !!lessonPref[k] : !!pref.lessons;
    }
    function paintLesson(item) {
      const id = item.dataset.lesson;
      let ov = item.querySelector(':scope > .fx-lesson');
      if (!ov) { ov = document.createElement('span'); ov.className = 'fx-lesson'; ov.setAttribute('aria-hidden', 'true'); item.insertBefore(ov, item.firstChild); }
      const on = !!pref.on && lessonOn(id);
      ov.innerHTML = on ? lessonFxHtml() : '';
      item.classList.toggle('fx-on', on);
      let btn = item.querySelector('[data-lesson-fx]');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'btn xs ghost lesson-fx-btn'; btn.setAttribute('data-lesson-fx', '');
        const row = item.querySelector('.mt12');
        if (row) row.appendChild(btn); else item.appendChild(btn);
      }
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? 'Tắt hiệu ứng thời tiết cho bài này' : 'Bật hiệu ứng thời tiết cho bài này';
      btn.innerHTML = icon(on ? 'cloud' : 'sparkles') + (on ? 'Đang có thời tiết' : 'Thêm thời tiết cho bài');
    }
    function paintLessons(root) {
      (root && root.querySelectorAll ? root : document).querySelectorAll('.lesson-item[data-lesson]').forEach(paintLesson);
    }
    function toggleLesson(id) {
      const next = !lessonOn(id);
      lessonPref[String(id)] = next;
      writeLessonPref();
      paintLessons(document);
      toast(next ? 'Đã thêm thời tiết cho bài' : 'Đã tắt thời tiết của bài', next ? SEASON_META[seasonKey].name + ' hôm nay sẽ chạy trong thẻ bài này.' : 'Thẻ bài trở về dạng chữ thuần.', 'info');
      return next;
    }
    let watchTimer = null;
    function watchLessons() {
      if (!window.MutationObserver || document.body.dataset.wxWatch === '1') return;
      document.body.dataset.wxWatch = '1';
      new MutationObserver(() => {
        if (watchTimer) return;
        watchTimer = setTimeout(() => {
          watchTimer = null;
          const items = document.querySelectorAll('.lesson-item[data-lesson]');
          for (let i = 0; i < items.length; i++) {
            const first = items[i].firstElementChild;
            if (!first || !first.classList.contains('fx-lesson')) { paintLesson(items[i]); return; }
          }
        }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------------- HUD + bảng điều khiển ---------------- */
    function swHtml(key, label) {
      return '<label class="switch"><input type="checkbox" data-fx="' + key + '" aria-label="' + esc(label) + '"><span class="sl"></span></label>';
    }
    function rowHtml(c) {
      return '<div class="wx-row" data-fx-row="' + c.key + '"><div class="wx-lb">' + icon(c.icon) +
        '<div><b>' + esc(c.label) + '</b><span>' + esc(c.hint) + '</span></div></div>' + swHtml(c.key, c.label) + '</div>';
    }
    function controlsHtml() {
      const seasonal = FX_CONTROLS.filter((c) => c.seasonal), fixed = FX_CONTROLS.filter((c) => !c.seasonal);
      return '<div class="wx-row wx-master" data-fx-row="on"><div class="wx-lb">' + icon('sparkles') +
        '<div><b>Hiệu ứng thời tiết</b><span>Tắt để trang trở về giao diện tĩnh hoàn toàn.</span></div></div>' + swHtml('on', 'Bật hiệu ứng thời tiết') + '</div>' +
        '<div class="wx-row" data-fx-row="auto"><div class="wx-lb">' + icon('calendar') +
        '<div><b>Tự động theo ngày hôm nay</b><span class="wx-auto-hint"></span></div></div>' + swHtml('auto', 'Tự động theo mùa của ngày hôm nay') + '</div>' +
        '<h4 class="wx-sub">Hiệu ứng</h4><div class="wx-grid">' + seasonal.map(rowHtml).join('') + '</div>' +
        '<h4 class="wx-sub">Khác</h4><div class="wx-grid">' + fixed.map(rowHtml).join('') + '</div>';
    }
    function statusLine() {
      const s = SEASON_META[seasonKey];
      if (live) return (live.place + ' ' + Math.round(live.temp) + '° · ' + live.label);
      return 'Nay ' + fmtDate(new Date().toISOString()) + ' · ' + s.temp;
    }
    function syncHud() {
      if (!hudEl) return;
      const s = SEASON_META[seasonKey];
      const pill = hudEl.querySelector('.wx-pill');
      if (pill) {
        pill.querySelector('.wx-ic').innerHTML = icon(s.icon);
        pill.querySelector('b').textContent = pref.on ? s.name : 'Hiệu ứng đang tắt';
        pill.querySelector('small').textContent = statusLine();
        pill.setAttribute('aria-label', 'Thời tiết & hiệu ứng – ' + s.name);
      }
      hudEl.querySelector('#wx-name').textContent = s.name + ' · ' + s.months;
      hudEl.querySelector('#wx-feel').textContent = s.feel;
      hudEl.querySelector('#wx-about').textContent = s.about;
      const liveBox = hudEl.querySelector('#wx-live');
      if (liveBox) {
        liveBox.hidden = !pref.live;
        liveBox.textContent = pref.live ? (live ? 'Đang dùng số liệu thật: ' + live.place + ' ' + live.temp.toFixed(1) + '°C, ' + live.label + ', gió ' + Math.round(live.wind) + ' km/h.' : 'Đang lấy số liệu Open-Meteo…') : '';
      }
    }
    function syncControls() {
      document.querySelectorAll('[data-fx]').forEach((input) => {
        const key = input.dataset.fx;
        const meta = FX_CONTROLS.filter((c) => c.key === key)[0];
        input.checked = !!pref[key];
        input.disabled = key === 'on' ? false : !pref.on;
        const row = input.closest('[data-fx-row]');
        if (row) row.classList.toggle('dim', input.disabled);
      });
      document.querySelectorAll('.wx-auto-hint').forEach((el) => {
        el.textContent = pref.auto ? 'Đang chạy theo mùa của hôm nay: ' + SEASON_META[seasonKey].name + '. Tắt để chọn tay.' : 'Đang chọn tay — mọi hiệu ứng bên dưới đều bật được bất kể mùa.';
      });
    }
    function mountHud() {
      if (hudEl || document.getElementById('wx')) return;
      const s = SEASON_META[seasonKey];
      const el = document.createElement('div');
      el.className = 'wx'; el.id = 'wx';
      const loggedIn = !!getSession();
      el.innerHTML =
        '<div class="wx-panel" id="wx-panel" role="dialog" aria-label="Thời tiết và hiệu ứng" hidden>' +
          '<div class="wx-head"><span class="wx-ic lg"></span><div class="wx-grow"><b id="wx-name">' + esc(s.name) + '</b><small id="wx-feel"></small></div>' +
          '<button type="button" class="icon-btn" id="wx-close" aria-label="Đóng bảng thời tiết"></button></div>' +
          '<p class="wx-about" id="wx-about"></p><p class="wx-live" id="wx-live" hidden></p>' +
          controlsHtml() +
          '<div class="wx-foot">' + (loggedIn ? '<a class="small" href="settings.html">Mở trang Cài đặt</a>' : '<span class="small">Đăng nhập để lưu chung trong Cài đặt</span>') +
          '<button type="button" class="btn xs ghost" id="wx-off">Tắt hết hiệu ứng</button></div>' +
        '</div>' +
        '<button type="button" class="wx-pill" id="wx-pill" aria-expanded="false" aria-controls="wx-panel">' +
        '<span class="wx-ic"></span><span class="wx-tx"><b>' + esc(s.name) + '</b><small></small></span></button>';
      document.body.appendChild(el);
      hudEl = el;
      el.querySelector('#wx-close').innerHTML = icon('x');
      const panel = el.querySelector('#wx-panel'), pill = el.querySelector('#wx-pill');
      const setOpen = (open) => { panel.hidden = !open; pill.setAttribute('aria-expanded', String(open)); if (open) setTimeout(() => panel.querySelector('input:not([disabled])')?.focus(), 30); };
      pill.addEventListener('click', () => setOpen(panel.hidden));
      el.querySelector('#wx-close').addEventListener('click', () => { setOpen(false); pill.focus(); });
      el.querySelector('#wx-off').addEventListener('click', () => {
        pref.on = false; writePref(); apply(); setOpen(false);
        toast('Đã tắt hiệu ứng thời tiết', 'Mở lại nút thời tiết góc trái để bật từng thứ em thích.', 'info');
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
      document.addEventListener('click', (e) => { if (!panel.hidden && !el.contains(e.target)) setOpen(false); });
      syncHud();
      syncControls();
    }

    /* ---------------- thời tiết thật (Open-Meteo) ---------------- */
    function fetchLive() {
      const coord = (document.body.dataset.wxCoord || '21.0285,105.8542').split(',');
      const place = document.body.dataset.wxPlace || 'Hà Nội';
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 5000);
      fetch('https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(coord[0]) + '&longitude=' + encodeURIComponent(coord[1]) +
        '&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FBangkok', { signal: ctl.signal })
        .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then((j) => {
          clearTimeout(timer);
          const c = j && j.current; if (!c) throw new Error('no data');
          live = { temp: c.temperature_2m, code: c.weather_code, wind: c.wind_speed_10m, label: WMO_LABEL[c.weather_code] || 'thay đổi theo giờ', place };
          renderLayer(); syncHud();
        })
        .catch(() => {
          clearTimeout(timer);
          live = null;
          if (pref.live) { pref.live = false; writePref(); syncControls(); }
          renderLayer(); syncHud();
          toast('Không lấy được thời tiết thật', 'Trang vẫn chạy theo mùa của lịch: ' + SEASON_META[seasonKey].name + '.', 'warn');
        });
    }

    function apply() {
      seasonKey = seasonOf();
      const root = document.documentElement;
      root.setAttribute('data-season', seasonKey);
      root.setAttribute('data-wx', pref.on ? 'on' : 'off');
      document.body.classList.toggle('fx-forest-all', !!pref.forest);
      renderLayer();
      syncHud();
      syncControls();
      paintLessons(document);
    }
    function boot() {
      apply();
      mountHud();
      watchLessons();
      if (pref.live) fetchLive();
      if (!boot._tick) boot._tick = setInterval(() => { if (seasonOf() !== seasonKey) { apply(); toast('Trang đổi sang ' + SEASON_META[seasonKey].name.toLowerCase(), 'Thời tiết mô phỏng bám theo ngày thực.', 'info'); } }, 60000);
    }

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (!t || !t.dataset || !t.hasAttribute('data-fx')) return;
      const key = t.dataset.fx;
      pref[key] = !!t.checked;
      writePref();
      if (key === 'live') { live = null; apply(); if (pref.live) fetchLive(); }
      else apply();
      const meta = FX_CONTROLS.filter((c) => c.key === key)[0];
      if (key !== 'live') toast((pref[key] ? 'Đã bật ' : 'Đã tắt ') + (meta ? meta.label.toLowerCase() : 'hiệu ứng'), key === 'forest' ? 'Áp dụng cho mọi trang trong trình duyệt này.' : 'Lựa chọn được lưu trên trình duyệt này.', 'info');
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('[data-lesson-fx]');
      if (!btn) return;
      const item = btn.closest('.lesson-item');
      if (item && item.dataset.lesson) toggleLesson(item.dataset.lesson);
    });

    return {
      boot, apply, toggleLesson, lessonOn, controlsHtml,
      info() {
        const s = SEASON_META[seasonKey], a = levels();
        const on = Object.keys(a).filter((k) => a[k] > 0).map((k) => (FX_CONTROLS.filter((c) => c.key === k)[0] || {}).label).filter(Boolean);
        return { key: seasonKey, name: s.name, months: s.months, temp: s.temp, feel: s.feel, about: s.about, effects: on, auto: !!pref.auto, enabled: !!pref.on, live };
      }
    };
  })();

  /* --------------------------- HEADER / FOOTER --------------------------- */
  const NAV = {
    guest: [
      ['index.html', 'Trang chủ'], ['visitor-preview.html', 'Bản đồ mẫu'], ['hanh-trinh.html', 'Hành trình'], ['hanh-trinh.html#vai-tro', 'Vai trò']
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
      acct = '<button class="icon-btn" data-sound-toggle aria-label="Nhạc nền"></button>' +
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
    const oldHeader = document.querySelector('header.top');
    if (oldHeader) oldHeader.remove();
    document.body.insertBefore(header, document.body.firstChild);
    Sound.refresh();
    document.querySelectorAll('[data-sound-toggle]').forEach((b) => b.addEventListener('click', () => Sound.toggle()));
    const lo = header.querySelector('[data-logout]');
    if (lo) lo.addEventListener('click', async () => { const yes = await confirm({ title: 'Đăng xuất?', message: 'Em có chắc muốn đăng xuất khỏi GeoAtlas không?', okText: 'Đăng xuất', danger: true }); if (yes) logout(); });
    const menu = header.querySelector('.acct-menu');
    if (menu) {
      document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
      menu.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    }
  }

  function renderFooter() {
    const oldFooter = document.querySelector('footer.foot');
    if (oldFooter) oldFooter.remove();
    if (document.body.dataset.noFooter !== undefined) return;
    const f = document.createElement('footer');
    f.className = 'foot';
    f.innerHTML = '<div class="shell"><div class="fgrid">' +
      '<div><a class="brand" href="index.html"><span class="bell" aria-hidden="true"></span><span><b>GEOATLAS</b><small>Robinson &amp; Friday</small></span></a>' +
      '<p style="max-width:300px;margin:0">Hành trình học Địa lý Việt Nam cùng Robinson và Friday — bản đồ tương tác, bài học gắn với từng vùng đất và quiz có giải thích.</p></div>' +
      '<div><h4>Khám phá</h4><a href="visitor-preview.html">Bản đồ mẫu</a><a href="hanh-trinh.html">9 vùng đất</a><a href="hanh-trinh.html#cach-hoc">Cách học</a><a href="register.html">Tạo tài khoản</a></div>' +
      '<div><h4>Vai trò</h4><a href="login.html">Học sinh</a><a href="login.html">Giáo viên</a><a href="login.html">Quản trị viên</a><a href="login.html">Đăng nhập</a></div>' +
      '<div><h4>Hỗ trợ</h4><a href="forgot-password.html">Quên mật khẩu</a><a href="settings.html">Cài đặt</a><a href="notifications.html">Thông báo</a><a href="403.html">Trang 403</a></div>' +
      '</div><div class="bottom"><span>© 2026 GeoAtlas · Đồ án học phần CSE122 — Nhóm 10 Ngoan-Xinh-Yêu</span><span>Dữ liệu địa lý mang tính minh họa phục vụ học tập.</span></div></div>';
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
    const oldBuddy = document.getElementById('buddy');
    if (!document.body.hasAttribute('data-buddy')) { if (oldBuddy) oldBuddy.remove(); return; }
    if (oldBuddy) return;
    const b = document.createElement('div');
    b.id = 'buddy'; b.className = 'buddy'; b.setAttribute('aria-live', 'polite');
    b.innerHTML = '<div class="bubble"></div>' +
      '<button type="button" class="buddy-btn" id="buddy-btn" aria-expanded="false" aria-controls="geo-chat" aria-label="Mở trợ lý Robinson">' + BUDDY_SVG +
      '<span class="buddy-hint" aria-hidden="true">Hỏi Robinson</span></button>';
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
    Weather.boot();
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

  /* --------------------------- ROUTER (CHUYỂN CẢNH KHÔNG RELOAD) --------------------------- */
  const Router = (() => {
    const CORE_SCRIPTS = /(^|\/)(seed|api|geoatlas-main)\.js(\?|$)/i;
    const BODY_ATTRS = ['data-page', 'data-roles', 'data-buddy', 'data-no-footer', 'class'];
    let navigating = false;

    function isInternalHtml(url) {
      if (!url || url.origin !== location.origin) return false;
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
      const p = url.pathname || '';
      return p.endsWith('.html') || p.endsWith('/');
    }

    function syncHead(doc) {
      document.title = doc.title || document.title;
      // Thêm stylesheet mới nếu trang đích cần (ví dụ leaflet.css)
      doc.querySelectorAll('link[rel="stylesheet"][href]').forEach((lnk) => {
        const href = lnk.getAttribute('href');
        if (!href) return;
        const abs = new URL(href, location.href).href;
        const exists = Array.from(document.querySelectorAll('link[rel="stylesheet"][href]'))
          .some((el) => el.href === abs);
        if (!exists) {
          const copy = document.createElement('link');
          copy.rel = 'stylesheet';
          copy.href = href;
          document.head.appendChild(copy);
        }
      });
    }

    function syncBodyAttrs(doc) {
      BODY_ATTRS.forEach((attr) => {
        if (doc.body.hasAttribute(attr)) document.body.setAttribute(attr, doc.body.getAttribute(attr));
        else document.body.removeAttribute(attr);
      });
    }

    function loadScript(el) {
      return new Promise((resolve) => {
        const src = el.getAttribute('src');
        if (src) {
          if (CORE_SCRIPTS.test(src)) { resolve(); return; }
          const s = document.createElement('script');
          // Gắn tham số nhỏ để trình duyệt chạy lại module của trang mới
          const sep = src.includes('?') ? '&' : '?';
          s.src = /vendor\//i.test(src) ? src : src + sep + '_ga=' + Date.now();
          s.onload = () => resolve();
          s.onerror = () => resolve();
          document.body.appendChild(s);
          return;
        }
        // Inline script không phải core
        const code = el.textContent || '';
        if (code.trim()) {
          try {
            const s = document.createElement('script');
            s.textContent = code;
            document.body.appendChild(s);
            s.remove();
          } catch (e) { console.error(e); }
        }
        resolve();
      });
    }

    async function runPageScripts(doc) {
      // Dọn các script module cũ do Router gắn vào
      document.querySelectorAll('script[data-ga-dyn]').forEach((el) => el.remove());
      const scripts = Array.from(doc.querySelectorAll('body script, head script'))
        .filter((el) => {
          const src = el.getAttribute('src');
          if (src) return !CORE_SCRIPTS.test(src);
          return !/geoatlas_theme/.test(el.textContent || '');
        });
      for (const el of scripts) {
        const before = document.body.children.length;
        await loadScript(el);
        if (document.body.children.length > before) {
          const last = document.body.lastElementChild;
          if (last && last.tagName === 'SCRIPT') last.setAttribute('data-ga-dyn', '1');
        }
      }
    }

    async function navigate(href, opts) {
      const o = opts || {};
      let target;
      try { target = new URL(href, location.href); } catch (e) { location.href = href; return; }
      if (!isInternalHtml(target)) { location.href = href; return; }
      if (target.pathname === location.pathname && target.search === location.search) {
        if (target.hash) {
          const el = document.querySelector(target.hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      if (navigating) return;
      navigating = true;

      const main = document.querySelector('main#main') || document.querySelector('main');
      if (main) main.classList.add('ga-page-leaving');

      let html = null;
      try {
        const res = await fetch(target.href, { credentials: 'same-origin' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        html = await res.text();
      } catch (e) {
        // Fallback an toàn nếu chạy qua file:// hoặc lỗi mạng
        location.href = target.href;
        return;
      }

      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = doc.querySelector('main#main') || doc.querySelector('main');
      if (!main || !nextMain) {
        location.href = target.href;
        return;
      }

      // Chờ hiệu ứng mờ dần kết thúc (ngắn gọn, mượt mà)
      await new Promise((r) => setTimeout(r, 180));

      closeModal();
      syncHead(doc);
      syncBodyAttrs(doc);
      main.innerHTML = nextMain.innerHTML;
      main.className = nextMain.className || '';
      if (!o.skipPush) history.pushState({ gaUrl: target.href }, '', target.href);

      // Chạy script của trang mới (trong đó GeoApp.start sẽ tự render header/footer/buddy mới)
      await runPageScripts(doc);

      if (target.hash) {
        const el = document.querySelector(target.hash);
        if (el) el.scrollIntoView({ behavior: 'auto' });
        else window.scrollTo(0, 0);
      } else {
        window.scrollTo(0, 0);
      }

      main.classList.remove('ga-page-leaving');
      main.classList.add('ga-page-entering');
      setTimeout(() => main.classList.remove('ga-page-entering'), 380);
      Sound.refresh();
      navigating = false;
    }

    function boot() {
      if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        if (a.hasAttribute('download') || (a.getAttribute('target') && a.getAttribute('target') !== '_self')) return;
        const raw = a.getAttribute('href') || '';
        if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) return;
        let url;
        try { url = new URL(a.href, location.href); } catch (err) { return; }
        if (!isInternalHtml(url)) return;
        e.preventDefault();
        navigate(url.href);
      });

      window.addEventListener('popstate', () => {
        navigate(location.href, { skipPush: true });
      });
    }

    return { navigate, boot };
  })();

  window.GeoApp = {
    icon, esc, norm, initials, param, debounce, fmtDate, fmtDateTime, fmtTime, timeAgo, deadlineInfo, statusPill,
    ROLE_NAME, HOME_BY_ROLE,
    toast, modal, closeModal, confirm,
    session: { get: getSession, set: setSession, clear: clearSession },
    logout, applyTheme, setTheme, Sound, Buddy, Weather, Router, seasonOf, start
  };

  // Trang xác thực (login/forgot-password) không gọi GeoApp.start vẫn có nền rừng và giao diện đã lưu
  applyTheme();
  renderForestBackdrop();
  Weather.boot();
  Sound.boot();
  Router.boot();
})();

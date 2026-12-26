/* ============================================================
   GeoAtlas – Mock API (GeoDB)
   Mô phỏng backend bằng localStorage, dữ liệu khởi tạo từ window.GEO_SEED.
   Mọi thao tác đều bất đồng bộ (có độ trễ nhỏ) để UI có trạng thái đang tải.
   ============================================================ */
(function () {
  const KEY = 'geoatlas_db_v1';
  const PREFIX = {
    users: 'u', regions: 'rg', places: 'pl', mapLayers: 'layer', layerData: 'ld', lessons: 'ls',
    quizQuestions: 'q', quizResults: 'qr', assignments: 'asg', submissions: 'sub', progress: 'pg',
    notifications: 'nt', auditLogs: 'au', loginTrail: 'lt'
  };

  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const uid = (prefix) => prefix + '_' + Date.now().toString(36) + rand(100, 999).toString(36);

  /* Nhận diện thiết bị/trình duyệt từ UA – dùng cho lưu vết tài khoản */
  const BROWSERS = [
    ['Edge Edg', /Edg(?:e|A|iOS)?\/([\d.]+)/],
    ['Opera', /OPR\/([\d.]+)/],
    ['Brave', /Brave\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+)[^)]*Safari/]
  ];
  function deviceInfo() {
    const ua = navigator.userAgent || '';
    let browser = 'Trình duyệt khác', major = '';
    for (let i = 0; i < BROWSERS.length; i++) {
      const m = ua.match(BROWSERS[i][1]);
      if (m) { browser = BROWSERS[i][0]; major = String(m[1] || '').split('.')[0]; break; }
    }
    let os = 'Hệ điều hành khác';
    if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
    else if (/Windows/.test(ua)) os = 'Windows (phiên bản cũ)';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Mac OS X/.test(ua)) os = 'macOS';
    else if (/CrOS/.test(ua)) os = 'ChromeOS';
    else if (/Linux/.test(ua)) os = 'Linux';
    const w = window.screen ? screen.width : 0, h = window.screen ? screen.height : 0;
    const dpr = window.devicePixelRatio ? ' @' + (Math.round(window.devicePixelRatio * 100) / 100) + 'x' : '';
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
    const label = browser + (major ? ' ' + major : '') + ' · ' + os;
    return {
      label, browser, major, os,
      screen: w && h ? w + '×' + h + dpr : '—',
      lang: navigator.languages && navigator.languages.length ? navigator.languages.join(', ') : (navigator.language || '—'),
      tz: tz || '—',
      touch: 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0
    };
  }

  function seed() {
    if (!window.GEO_SEED) throw new Error('Thiếu dữ liệu seed (assets/data/seed.js)');
    const db = clone(window.GEO_SEED);
    delete db.version; delete db.seededAt;
    return db;
  }

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const db = JSON.parse(raw);
      if (!db || db._version !== window.GEO_SEED.version) return null;
      return db;
    } catch (e) { return null; }
  }

  function write(db) {
    db._version = window.GEO_SEED.version;
    localStorage.setItem(KEY, JSON.stringify(db));
    return db;
  }

  function ensure() {
    let db = read();
    if (!db) {
      db = seed();
      db._version = window.GEO_SEED.version;
      write(db);
    } else {
      syncSeed(db);
    }
    return db;
  }

  /* ---- nạp thêm dữ liệu seed mới vào DB đã có, không xoá tiến độ người dùng ---- */
  const SEED_PATCH = [
    { entity: 'regions', id: 'ts', from: { center: [10.0, 114.0], radius: 160000 }, to: { center: [10.1, 113.4], radius: 260000 } },
    { entity: 'lessons', id: 'ls_hs', from: { layerCodes: ['economy'], placeIds: [] }, to: { layerCodes: ['economy', 'terrain'], placeIds: ['hs_phulam', 'hs_luoiliem'] } },
    { entity: 'lessons', id: 'ls_ts', from: { layerCodes: ['economy'], placeIds: [] }, to: { layerCodes: ['economy', 'climate'], placeIds: ['ts_truongsalon', 'ts_sinhton', 'ts_songtutay'] } }
  ];
  const sameAs = (row, from) => Object.keys(from).every((key) => JSON.stringify(row[key]) === JSON.stringify(from[key]));

  function syncSeed(db) {
    let changed = false;
    (window.GEO_SEED.places || []).forEach((row) => {
      const list = db.places || (db.places = []);
      if (!list.some((item) => item.id === row.id)) { list.push(clone(row)); changed = true; }
    });
    SEED_PATCH.forEach((patch) => {
      const row = (db[patch.entity] || []).find((item) => item.id === patch.id);
      if (row && sameAs(row, patch.from)) {
        Object.keys(patch.to).forEach((key) => { row[key] = clone(patch.to[key]); });
        changed = true;
      }
    });
    if (changed) write(db);
    return db;
  }

  const DB = {
    KEY,
    uid,
    clone,
    /** Khởi tạo DB (lần đầu sẽ gieo dữ liệu mẫu). */
    async init() {
      await sleep(rand(60, 120));
      ensure();
      return true;
    },
    /** Đọc toàn bộ (bản sao) – dùng khi cần tính toán phức tạp. */
    async snapshot() {
      await sleep(rand(80, 160));
      return clone(ensure());
    },
    async list(entity, predicate) {
      await sleep(rand(70, 150));
      const db = ensure();
      const arr = db[entity] || [];
      const out = typeof predicate === 'function' ? arr.filter(predicate) : arr;
      return clone(out);
    },
    async get(entity, id) {
      await sleep(rand(50, 110));
      const db = ensure();
      const item = (db[entity] || []).find((x) => x.id === id);
      return item ? clone(item) : null;
    },
    async create(entity, data) {
      await sleep(rand(120, 240));
      const db = ensure();
      if (!PREFIX[entity]) throw new Error('Thực thể không hợp lệ: ' + entity);
      const now = new Date().toISOString();
      const item = Object.assign({}, clone(data), {
        id: (data && data.id) || uid(PREFIX[entity]),
        createdAt: (data && data.createdAt) || now,
        updatedAt: now
      });
      db[entity] = db[entity] || [];
      db[entity].push(item);
      write(db);
      return clone(item);
    },
    async update(entity, id, patch) {
      await sleep(rand(110, 220));
      const db = ensure();
      const arr = db[entity] || [];
      const i = arr.findIndex((x) => x.id === id);
      if (i === -1) throw new Error('Không tìm thấy bản ghi ' + id);
      const prev = arr[i];
      const next = Object.assign({}, prev, clone(patch), { id: prev.id, createdAt: prev.createdAt, updatedAt: new Date().toISOString() });
      arr[i] = next;
      write(db);
      return clone(next);
    },
    async remove(entity, id) {
      await sleep(rand(110, 220));
      const db = ensure();
      const arr = db[entity] || [];
      const i = arr.findIndex((x) => x.id === id);
      if (i === -1) throw new Error('Không tìm thấy bản ghi ' + id);
      const [removed] = arr.splice(i, 1);
      write(db);
      return clone(removed);
    },
    /** Xóa nhiều bản ghi theo điều kiện. */
    async removeWhere(entity, predicate) {
      const db = ensure();
      const arr = db[entity] || [];
      const keep = arr.filter((x) => !predicate(x));
      const removed = arr.length - keep.length;
      db[entity] = keep;
      write(db);
      return removed;
    },
    async getSettings() {
      await sleep(rand(40, 90));
      return clone(ensure().settings);
    },
    async updateSettings(patch) {
      await sleep(rand(120, 220));
      const db = ensure();
      db.settings = Object.assign({}, db.settings, clone(patch), { updatedAt: new Date().toISOString() });
      write(db);
      return clone(db.settings);
    },
    /** Ghi nhật ký hoạt động (audit log). */
    async log(user, action, detail) {
      try {
        const db = ensure();
        const entry = {
          id: uid('au'), userId: user ? user.id : 'guest', userName: user ? user.name : 'Khách',
          role: user ? user.role : 'guest', action, detail: detail || '', createdAt: new Date().toISOString()
        };
        db.auditLogs = db.auditLogs || [];
        db.auditLogs.unshift(entry);
        if (db.auditLogs.length > 300) db.auditLogs.length = 300;
        write(db);
        return entry;
      } catch (e) { return null; }
    },
    /** Lưu vết đăng nhập/đăng xuất/đăng ký kèm thông tin thiết bị. */
    async trail(user, action) {
      try {
        const db = ensure();
        const dev = deviceInfo();
        const now = new Date().toISOString();
        const u = user ? (db.users || []).find((x) => x.id === user.id) : null;
        const known = (u && Array.isArray(u.devices)) ? u.devices : [];
        const logins = (db.loginTrail || []).filter((t) => u && t.userId === u.id && t.action === 'login').length;
        const firstLogin = action === 'login' && !logins && !(u && u.lastLoginAt);
        const newDevice = !known.includes(dev.label);
        const strange = action === 'login' && (firstLogin || newDevice);
        const entry = {
          id: uid('lt'),
          userId: u ? u.id : (user && user.id) || 'guest',
          userName: u ? u.name : (user && user.name) || 'Khách',
          email: u ? (u.email || '') : ((user && user.email) || ''),
          role: u ? u.role : 'guest',
          action, device: dev.label, browser: dev.browser, os: dev.os, screen: dev.screen,
          lang: dev.lang, tz: dev.tz, touch: dev.touch,
          firstLogin, newDevice,
          selfRegistered: !!(u && u.selfRegistered),
          strange, reviewed: !strange,
          createdAt: now
        };
        if (u) {
          if (action === 'login') {
            u.lastLoginAt = now;
            u.loginCount = (u.loginCount || 0) + 1;
            if (newDevice) u.devices = known.concat(dev.label).slice(-8);
          } else if (action === 'logout') {
            u.lastLogoutAt = now;
          }
        }
        db.loginTrail = db.loginTrail || [];
        db.loginTrail.unshift(entry);
        if (db.loginTrail.length > 400) db.loginTrail.length = 400;
        if (strange) {
          db.notifications = db.notifications || [];
          (db.users || []).filter((a) => a.role === 'admin' && a.id !== entry.userId).forEach((a) => {
            db.notifications.unshift({
              id: uid('nt'), userId: a.id, type: 'warning',
              title: 'Đăng nhập lạ cần xem: ' + entry.userName,
              body: entry.email + ' vừa đăng nhập từ ' + entry.device + (entry.firstLogin ? ' (lần đầu tiên)' : ' (thiết bị chưa từng thấy)') + '. Mở tab Lưu vết tài khoản để kiểm tra.',
              link: 'admin-user-management.html?tab=trail', readBy: [], createdAt: now
            });
          });
          if (db.notifications.length > 300) db.notifications.length = 300;
        }
        write(db);
        return entry;
      } catch (e) { return null; }
    },
    /** Đánh dấu đã kiểm tra cho các bản ghi lưu vết. */
    async reviewTrail(ids) {
      const db = ensure();
      const all = !Array.isArray(ids);
      const set = all ? null : new Set(ids);
      let changed = 0;
      (db.loginTrail || []).forEach((t) => {
        if (t.reviewed === true) return;
        if (all || set.has(t.id)) { t.reviewed = true; t.reviewedAt = new Date().toISOString(); changed++; }
      });
      if (changed) write(db);
      return changed;
    },
    /** Khôi phục dữ liệu mẫu ban đầu. */
    async reset() {
      await sleep(rand(150, 300));
      const db = seed();
      write(db);
      return true;
    }
  };

  window.GeoDB = DB;
})();

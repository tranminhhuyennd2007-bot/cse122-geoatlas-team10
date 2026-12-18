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
    notifications: 'nt', auditLogs: 'au'
  };

  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const uid = (prefix) => prefix + '_' + Date.now().toString(36) + rand(100, 999).toString(36);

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
    }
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

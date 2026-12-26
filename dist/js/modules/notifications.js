/* Trang notifications.html – Trung tâm thông báo */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = GeoApp.esc, IC = GeoApp.icon;
  const TYPES = ['info', 'success', 'warning', 'err'];
  const TYPE_LABEL = { info: 'Thông tin', success: 'Thành công', warning: 'Cảnh báo', err: 'Lỗi' };
  const TYPE_ICON = { info: 'info', success: 'checkCircle', warning: 'alertTriangle', err: 'xCircle' };
  const TYPE_PILL = { info: 'info', success: 'ok', warning: 'warn', err: 'err' };

  const state = { items: [], tab: 'all', type: 'all', focusId: GeoApp.param('id') || '', busy: false };
  let user = null;

  const isRead = (n) => (n.readBy || []).includes(user.id);
  const typeOf = (n) => TYPES.indexOf(n.type) >= 0 ? n.type : 'info';

  function sortItems() {
    state.items.sort((a, b) => {
      const ua = isRead(a) ? 1 : 0, ub = isRead(b) ? 1 : 0;
      return ua - ub || new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function filtered() {
    return state.items.filter((n) => {
      if (state.tab === 'unread' && isRead(n)) return false;
      if (state.type !== 'all' && typeOf(n) !== state.type) return false;
      return true;
    });
  }

  function unreadCount() { return state.items.filter((n) => !isRead(n)).length; }

  function updateBell() {
    const unread = unreadCount();
    const bell = document.querySelector('.acct .icon-btn[href="notifications.html"]');
    if (bell) {
      bell.innerHTML = IC('bell') + (unread ? '<span class="dot-badge">' + (unread > 9 ? '9+' : unread) + '</span>' : '');
      bell.setAttribute('aria-label', 'Thông báo' + (unread ? ' (' + unread + ' chưa đọc)' : ''));
    }
    const pill = document.querySelector('.acct-menu .menu a[href="notifications.html"] .pill');
    if (pill) { if (unread) pill.textContent = String(unread); else pill.remove(); }
  }

  function renderHeader() {
    const all = state.items.length, unread = unreadCount();
    $('cnt-all').textContent = String(all);
    $('cnt-unread').textContent = String(unread);
    document.querySelectorAll('#nt-tabs button').forEach((b) => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('nt-readall').disabled = unread === 0 || state.busy;
    $('nt-readall').textContent = unread ? 'Đánh dấu tất cả đã đọc (' + unread + ')' : 'Tất cả đã đọc';
  }

  function itemHtml(n) {
    const type = typeOf(n), read = isRead(n), unread = !read, broadcast = n.userId === '*';
    const focused = state.focusId && state.focusId === n.id;
    const link = n.link || '';
    return '<a class="nitem' + (unread ? ' unread' : '') + '" href="' + esc(link || '#') + '" data-id="' + esc(n.id) + '" style="text-decoration:none;color:inherit' + (focused ? ';box-shadow:0 0 0 2px var(--yellow)' : '') + '">' +
      '<span class="nic ' + type + '" aria-hidden="true">' + IC(TYPE_ICON[type]) + '</span>' +
      '<span class="nb"><b>' + esc(n.title || 'Thông báo') + '</b>' +
      '<p>' + esc(n.body || '') + '</p>' +
      '<span class="nmeta">' +
        '<span>' + esc(GeoApp.timeAgo(n.createdAt)) + '</span>' +
        '<span>' + esc(GeoApp.fmtDateTime(n.createdAt)) + '</span>' +
        '<span class="pill ' + TYPE_PILL[type] + '">' + TYPE_LABEL[type] + '</span>' +
        (broadcast ? '<span class="pill sand">Chung</span>' : '') +
        (read ? '<span class="pill muted">Đã đọc</span>' : '') +
      '</span></span>' +
      (unread ? '<span class="nunread" title="Chưa đọc"></span>' : '') +
    '</a>';
  }

  function renderList() {
    const list = filtered(), host = $('nt-list');
    const totalAll = state.items.length, unread = unreadCount();
    $('nt-count').textContent = 'Hiển thị ' + list.length + ' / ' + totalAll + ' thông báo';
    if (!list.length) {
      const noUnread = state.tab === 'unread' && unread === 0;
      const filteredOut = totalAll > 0 && (state.type !== 'all' || state.tab !== 'all');
      host.innerHTML = '<div class="empty"><div class="eic">' + IC(noUnread ? 'checkCircle' : 'bell') + '</div><b>' +
        (noUnread ? 'Em đã đọc hết thông báo!' : filteredOut ? 'Không có thông báo phù hợp bộ lọc' : 'Chưa có thông báo nào') + '</b><p>' +
        (noUnread ? 'Hiện không còn thông báo nào chưa đọc. Thông báo mới sẽ xuất hiện tại đây khi giáo viên giao bài hoặc chấm bài.' :
          filteredOut ? 'Em thử chọn “Tất cả” hoặc đổi loại thông báo để xem thêm nhé.' :
          'Khi giáo viên giao bài, chấm điểm hoặc hệ thống cập nhật nội dung mới, thông báo sẽ xuất hiện tại đây.') + '</p>' +
        (filteredOut && !noUnread ? '<button type="button" class="btn sm ghost" id="nt-clear-filter">Xóa bộ lọc</button>' : '') + '</div>';
      const cf = $('nt-clear-filter');
      if (cf) cf.addEventListener('click', () => { state.tab = 'all'; state.type = 'all'; $('nt-type').value = 'all'; renderHeader(); renderList(); });
      return;
    }
    host.innerHTML = list.map(itemHtml).join('');
  }

  function renderAll() { sortItems(); renderHeader(); renderList(); updateBell(); }

  function scrollToFocus() {
    if (!state.focusId) return;
    const el = document.querySelector('#nt-list .nitem[data-id="' + state.focusId + '"]');
    if (el) setTimeout(() => { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); } }, 180);
  }

  async function markRead(id) {
    const n = state.items.find((x) => x.id === id);
    if (!n || isRead(n)) return n || null;
    const readBy = (n.readBy || []).concat(user.id);
    await GeoDB.update('notifications', id, { readBy });
    n.readBy = readBy;
    return n;
  }

  async function markAllRead() {
    if (state.busy) return;
    const unread = state.items.filter((n) => !isRead(n));
    if (!unread.length) return;
    state.busy = true; renderHeader();
    const btn = $('nt-readall'), old = btn.textContent;
    btn.innerHTML = '<span class="spinner sm"></span>Đang đánh dấu…';
    try {
      for (const n of unread) {
        const readBy = (n.readBy || []).concat(user.id);
        await GeoDB.update('notifications', n.id, { readBy });
        n.readBy = readBy;
      }
      GeoApp.toast('Đã đánh dấu đã đọc', unread.length + ' thông báo đã được chuyển sang trạng thái đã đọc.', 'ok');
    } catch (err) {
      GeoApp.toast('Không thể cập nhật', err && err.message ? err.message : 'Có lỗi xảy ra, em thử lại nhé.', 'err');
      btn.innerHTML = old;
    } finally { state.busy = false; }
    renderAll();
  }

  GeoApp.start(async function (ctx) {
    user = ctx.user;
    try {
      const all = await GeoDB.list('notifications', (n) => n.userId === '*' || n.userId === user.id);
      state.items = all;
      renderAll();
      scrollToFocus();
      if (state.focusId) {
        const el = document.querySelector('#nt-list .nitem[data-id="' + state.focusId + '"]');
        if (!el) GeoApp.toast('Không tìm thấy thông báo', 'Thông báo em vừa chọn có thể đã bị xóa hoặc không gửi cho tài khoản này.', 'info');
      }
    } catch (err) {
      $('nt-list').innerHTML = '<div class="empty"><div class="eic">' + IC('alertTriangle') + '</div><b>Không tải được thông báo</b><p>' + esc(err && err.message ? err.message : 'Vui lòng tải lại trang để thử lại.') + '</p></div>';
      return;
    }

    document.querySelectorAll('#nt-tabs button').forEach((b) => b.addEventListener('click', () => {
      state.tab = b.dataset.tab === 'unread' ? 'unread' : 'all';
      renderHeader(); renderList();
    }));
    $('nt-type').addEventListener('change', () => { state.type = TYPES.indexOf($('nt-type').value) >= 0 ? $('nt-type').value : 'all'; renderHeader(); renderList(); });
    $('nt-readall').addEventListener('click', markAllRead);

    $('nt-list').addEventListener('click', async (e) => {
      const a = e.target.closest('a.nitem[data-id]');
      if (!a) return;
      e.preventDefault();
      const id = a.dataset.id;
      const n = state.items.find((x) => x.id === id);
      if (!n) return;
      try {
        const wasFocus = state.focusId; state.focusId = '';
        await markRead(id);
        if (n.link) { location.href = n.link; return; }
        if (wasFocus) { /* giữ nguyên highlight đã bỏ */ }
        renderAll();
        GeoApp.toast('Đã đánh dấu đã đọc', 'Thông báo “' + (n.title || '') + '” đã được đánh dấu.', 'info');
      } catch (err) {
        GeoApp.toast('Không thể cập nhật', err && err.message ? err.message : 'Có lỗi xảy ra, em thử lại nhé.', 'err');
      }
    });

    setTimeout(() => {
      const unread = unreadCount();
      if (unread === 0) GeoApp.Buddy.say('Em đã đọc hết thông báo rồi. Khi có bài mới hoặc điểm mới, mình sẽ báo ngay tại đây nhé!');
      else GeoApp.Buddy.say('Em còn ' + unread + ' thông báo chưa đọc. Bấm vào từng thông báo để xem chi tiết và mở nội dung liên quan nhé!');
    }, 900);
  });
})();

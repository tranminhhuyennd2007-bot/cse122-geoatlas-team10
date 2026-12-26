/* Xử lý các trang xác thực: login.html, register.html, forgot-password.html */
(function () {
  const page = document.body.dataset.page;
  const IC = GeoApp.icon;
  const $ = (id) => document.getElementById(id);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const COLORS = ['#1E6BFF', '#2ECC71', '#FFB703', '#00B4D8', '#A66CFF', '#FF6B6B', '#06D6A0', '#FF9F1C'];

  /* ---------- Tiện ích dùng chung ---------- */
  function showMsg(el, type, html) { if (!el) return; el.className = 'msg show ' + type; el.innerHTML = html; }
  function hideMsg(el) { if (!el) return; el.className = 'msg'; el.innerHTML = ''; }
  function setErr(id, on) {
    const field = $(id);
    if (!field) return;
    field.classList.toggle('invalid', !!on);
    const input = field.querySelector('input');
    const error = field.querySelector('.err-msg');
    if (!input || !error) return;
    error.id ||= id + '-error';
    const descriptions = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter((value) => value && value !== error.id);
    if (on) descriptions.push(error.id);
    input.setAttribute('aria-invalid', String(!!on));
    if (descriptions.length) input.setAttribute('aria-describedby', descriptions.join(' '));
    else input.removeAttribute('aria-describedby');
  }
  function busy(btn, on, loadingText) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span>' + (loadingText || 'Đang xử lý…'); }
    else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }
  function pwScore(v) {
    let s = 0;
    if (v.length >= 6) s++;
    if (v.length >= 10) s++;
    if (/[A-Za-z]/.test(v) && /\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return Math.min(s, 4);
  }
  document.querySelectorAll('[data-pw-toggle]').forEach(function (btn) {
    btn.innerHTML = IC('eye');
    btn.addEventListener('click', function () {
      const input = btn.parentElement.querySelector('input');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.innerHTML = IC(show ? 'eyeOff' : 'eye');
      btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
  });

  /* ============================ LOGIN ============================ */
  if (page === 'login') {
    const form = $('login-form'), msg = $('login-msg'), btn = $('login-submit');
    document.querySelectorAll('.qa').forEach(function (q) {
      q.addEventListener('click', function () {
        $('email').value = q.dataset.email; $('password').value = q.dataset.pw;
        setErr('f-email', false); setErr('f-password', false); hideMsg(msg);
        $('password').focus();
        GeoApp.toast('Đã điền tài khoản demo', q.dataset.email, 'info');
      });
    });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      hideMsg(msg);
      const email = $('email').value.trim().toLowerCase();
      const pw = $('password').value;
      const eOk = EMAIL_RE.test(email), pOk = pw.length > 0;
      setErr('f-email', !eOk); setErr('f-password', !pOk);
      if (!eOk || !pOk) { showMsg(msg, 'err', 'Vui lòng kiểm tra lại email và mật khẩu.'); return; }
      busy(btn, true, 'Đang kiểm tra…');
      try {
        const users = await GeoDB.list('users');
        const user = users.find((u) => (u.email || '').toLowerCase() === email);
        if (!user) { showMsg(msg, 'err', 'Email này chưa được đăng ký. Em có thể <a href="register.html">tạo tài khoản mới</a>.'); return; }
        if (user.password !== pw) { showMsg(msg, 'err', 'Mật khẩu chưa đúng. Em thử lại hoặc dùng <a href="forgot-password.html">Quên mật khẩu</a>.'); setErr('f-password', true); return; }
        if (user.status === 'locked') { showMsg(msg, 'err', 'Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên để được mở lại.'); return; }
        if (user.status === 'pending') { showMsg(msg, 'warn', 'Tài khoản giảng viên đang chờ quản trị viên duyệt. Em quay lại sau khi được duyệt nhé.'); return; }
        GeoApp.session.set(user);
        GeoDB.log(user, 'Đăng nhập', GeoApp.ROLE_NAME[user.role] + (user.className ? ' · ' + user.className : ''));
        GeoDB.trail(user, 'login');
        const next = GeoApp.param('next');
        const shared = ['profile.html', 'settings.html', 'notifications.html'];
        const okNext = next && /^[a-z0-9\-]+\.html(\?.*)?$/i.test(next) && (shared.includes(next.split('?')[0]) || next.indexOf(user.role + '-') === 0);
        GeoApp.toast('Đăng nhập thành công', 'Chào ' + user.name + '!', 'ok');
        setTimeout(function () { location.href = okNext ? next : GeoApp.HOME_BY_ROLE[user.role]; }, 350);
      } catch (err) {
        showMsg(msg, 'err', 'Không thể đăng nhập lúc này: ' + (err.message || 'lỗi không xác định') + '. Vui lòng thử lại.');
      } finally { busy(btn, false); }
    });
  }

  /* ============================ REGISTER ============================ */
  if (page === 'register') {
    const form = $('reg-form'), msg = $('reg-msg'), btn = $('reg-submit');
    const pwInput = $('password'), meter = $('pw-meter'), hint = $('pw-hint');
    const classLabel = $('class-label'), classInput = $('className');

    function syncRole() {
      const role = (form.querySelector('input[name="role"]:checked') || {}).value || 'student';
      if (role === 'teacher') { classLabel.textContent = 'Bộ môn / lớp phụ trách (không bắt buộc)'; classInput.placeholder = 'vd: Địa lý 12A1'; }
      else { classLabel.textContent = 'Lớp'; classInput.placeholder = 'vd: 12A1'; }
      setErr('f-class', false);
    }
    form.querySelectorAll('input[name="role"]').forEach((r) => r.addEventListener('change', syncRole));
    syncRole();

    pwInput.addEventListener('input', function () {
      const s = pwScore(pwInput.value);
      meter.className = 'pw-meter' + (pwInput.value ? ' s' + s : '');
      hint.textContent = !pwInput.value ? 'Tối thiểu 6 ký tự.' : s <= 1 ? 'Mật khẩu yếu — hãy dài hơn 6 ký tự.' : s === 2 ? 'Mật khẩu trung bình — thêm số hoặc ký tự đặc biệt.' : s === 3 ? 'Mật khẩu khá tốt.' : 'Mật khẩu mạnh!';
      if (pwInput.value.length >= 6) setErr('f-password', false);
    });

    // Kiểm tra chính sách đăng ký
    GeoApp.start(async function () {
      try {
        const st = await GeoDB.getSettings();
        if (st && st.allowRegistration === false) {
          form.hidden = true;
          $('reg-alt').hidden = true;
          const box = $('reg-closed');
          box.hidden = false;
          box.innerHTML = IC('lock') + '<div><b>Hệ thống tạm đóng đăng ký tài khoản mới.</b><br>Quản trị viên đã tắt tính năng đăng ký. Nếu em đã có tài khoản, hãy <a href="login.html">đăng nhập</a>; nếu chưa, vui lòng quay lại sau.</div>';
        }
      } catch (e) {
        showMsg(msg, 'err', 'Không tải được biểu mẫu đăng ký. <a href="register.html">Thử lại</a>.');
        return;
      } finally { $('reg-loading').hidden = true; }
      if (!$('reg-closed').hidden) return;
      form.hidden = false;

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (btn.disabled) return;
        hideMsg(msg);
        const role = (form.querySelector('input[name="role"]:checked') || {}).value || 'student';
        const name = $('name').value.trim();
        const email = $('email').value.trim().toLowerCase();
        const className = $('className').value.trim();
        const pw = $('password').value, confirm = $('confirm').value, agree = $('agree').checked;
        const vName = name.length >= 2, vEmail = EMAIL_RE.test(email), vClass = role === 'teacher' ? true : className.length >= 1;
        const vPw = pw.length >= 6, vConfirm = confirm === pw && confirm.length > 0, vAgree = agree;
        setErr('f-name', !vName); setErr('f-email', !vEmail); setErr('f-class', !vClass);
        setErr('f-password', !vPw); setErr('f-confirm', !vConfirm); setErr('f-agree', !vAgree);
        if (!(vName && vEmail && vClass && vPw && vConfirm && vAgree)) {
          showMsg(msg, 'err', 'Vui lòng kiểm tra các ô được đánh dấu đỏ.');
          form.querySelector('[aria-invalid="true"]').focus();
          return;
        }
        busy(btn, true, 'Đang tạo tài khoản…');
        try {
          const users = await GeoDB.list('users');
          if (users.some((u) => (u.email || '').toLowerCase() === email)) {
            setErr('f-email', true); showMsg(msg, 'err', 'Email này đã được sử dụng. Em hãy dùng email khác hoặc <a href="login.html">đăng nhập</a>.'); return;
          }
          const user = await GeoDB.create('users', {
            name, email, password: pw, role, className: className || (role === 'teacher' ? 'Giảng viên' : ''),
            status: role === 'teacher' ? 'pending' : 'active', selfRegistered: true,
            color: COLORS[Math.floor(Math.random() * COLORS.length)]
          });
          GeoDB.log(user, 'Đăng ký', GeoApp.ROLE_NAME[role] + (user.className ? ' · ' + user.className : ''));
          GeoDB.trail(user, 'register');
          if (role === 'teacher') {
            const admins = users.filter((u) => u.role === 'admin');
            for (const a of admins) {
              await GeoDB.create('notifications', { userId: a.id, title: 'Tài khoản giảng viên mới đang chờ duyệt', body: name + ' (' + email + ') vừa đăng ký tài khoản giảng viên' + (className ? ' — ' + className : '') + '. Hãy vào Quản lý tài khoản để duyệt hoặc từ chối.', type: 'warning', link: 'admin-user-management.html' });
            }
            form.hidden = true; $('reg-alt').hidden = true;
            const done = $('reg-done'); done.hidden = false;
            done.innerHTML = '<div class="alert ok">' + IC('checkCircle') + '<div><b>Đăng ký thành công!</b><br>Tài khoản giảng viên <b>' + GeoApp.esc(email) + '</b> đang ở trạng thái <b>Chờ duyệt</b>. Quản trị viên sẽ duyệt tài khoản, sau đó em có thể đăng nhập để soạn bài và giao bài tập.</div></div>' +
              '<a class="btn big block mt16" href="login.html">Đến trang đăng nhập</a><a class="btn ghost block mt12" href="index.html">Về trang chủ</a>';
            GeoApp.toast('Đã gửi yêu cầu đăng ký', 'Tài khoản giảng viên cần quản trị viên duyệt.', 'ok');
          } else {
            GeoApp.session.set(user);
            GeoDB.trail(user, 'login');
            GeoApp.toast('Chào mừng ' + name + '!', 'Tài khoản học sinh đã sẵn sàng.', 'ok');
            setTimeout(function () { location.href = 'student-dashboard.html'; }, 500);
          }
        } catch (err) {
          showMsg(msg, 'err', 'Không thể tạo tài khoản: ' + (err.message || 'lỗi không xác định') + '. Vui lòng thử lại.');
        } finally { busy(btn, false); }
      });
    });
  }

  /* ============================ FORGOT PASSWORD ============================ */
  if (page === 'forgot-password') {
    const msg = $('fp-msg'), stepsBar = $('fp-steps');
    const forms = [$('fp-step1'), $('fp-step2'), $('fp-step3')], done = $('fp-done'), alt = $('fp-alt');
    const OTP = '123456';
    let state = { email: '', user: null, timer: null, left: 0 };

    function go(step) {
      hideMsg(msg);
      forms.forEach((f, i) => { f.hidden = i !== step - 1; });
      Array.from(stepsBar.children).forEach((d, i) => { d.className = i + 1 < step ? 'done' : (i + 1 === step ? 'on' : ''); });
      if (step === 4) {
        stepsBar.querySelectorAll('div').forEach((d) => { d.className = 'done'; });
        done.hidden = false; alt.hidden = true;
        $('fp-title').textContent = 'Đặt lại thành công';
      }
    }
    function startCountdown(sec) {
      clearInterval(state.timer);
      state.left = sec;
      const cd = $('fp-countdown'), resend = $('fp-resend');
      function tick() {
        if (state.left <= 0) { clearInterval(state.timer); cd.textContent = 'Có thể gửi lại mã'; resend.disabled = false; return; }
        cd.textContent = 'Gửi lại sau ' + state.left + 's'; resend.disabled = true; state.left--;
      }
      tick(); state.timer = setInterval(tick, 1000);
    }
    function otpValue() { return Array.from(document.querySelectorAll('#fp-otp-inputs input')).map((i) => i.value).join(''); }
    function resetOtp() { document.querySelectorAll('#fp-otp-inputs input').forEach((i) => { i.value = ''; }); }

    // OTP inputs: tự chuyển ô, xóa lùi, dán
    const otpInputs = Array.from(document.querySelectorAll('#fp-otp-inputs input'));
    otpInputs.forEach(function (inp, idx) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '').slice(0, 1);
        setErr('f-fp-otp', false);
        if (inp.value && idx < otpInputs.length - 1) otpInputs[idx + 1].focus();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && idx > 0) otpInputs[idx - 1].focus();
      });
      inp.addEventListener('paste', function (e) {
        const t = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
        if (!t) return;
        e.preventDefault();
        t.split('').forEach((ch, i) => { if (otpInputs[i]) otpInputs[i].value = ch; });
        otpInputs[Math.min(t.length, 5)].focus();
      });
    });

    // Bước 1: gửi OTP
    $('fp-step1').addEventListener('submit', async function (e) {
      e.preventDefault();
      hideMsg(msg);
      const email = $('fp-email').value.trim().toLowerCase();
      const ok = EMAIL_RE.test(email);
      setErr('f-fp-email', !ok);
      if (!ok) { showMsg(msg, 'err', 'Vui lòng nhập email hợp lệ.'); return; }
      const btn = $('fp-send'); busy(btn, true, 'Đang gửi mã…');
      try {
        const users = await GeoDB.list('users');
        const user = users.find((u) => (u.email || '').toLowerCase() === email);
        if (!user) { showMsg(msg, 'err', 'Không tìm thấy tài khoản với email này. Em kiểm tra lại hoặc <a href="register.html">đăng ký mới</a>.'); return; }
        if (user.status === 'locked') { showMsg(msg, 'err', 'Tài khoản đang bị khóa nên không thể khôi phục mật khẩu. Vui lòng liên hệ quản trị viên.'); return; }
        state.email = email; state.user = user;
        resetOtp(); setErr('f-fp-otp', false);
        $('fp-otp-note').innerHTML = IC('mail') + '<div><b>Mã OTP mô phỏng đã được gửi tới ' + GeoApp.esc(email) + ':</b> <span style="font-size:18px;font-weight:800;letter-spacing:.18em">' + OTP + '</span><br><span class="small">Trong hệ thống thật, mã sẽ được gửi qua email. Ở bản demo, mã hiển thị ngay tại đây.</span></div>';
        go(2); startCountdown(45);
        setTimeout(() => otpInputs[0].focus(), 60);
        GeoApp.toast('Đã gửi mã OTP', 'Mã mô phỏng: ' + OTP, 'info');
      } catch (err) { showMsg(msg, 'err', 'Không gửi được mã: ' + (err.message || 'lỗi không xác định')); }
      finally { busy(btn, false); }
    });

    $('fp-resend').addEventListener('click', function () {
      resetOtp(); setErr('f-fp-otp', false); hideMsg(msg);
      startCountdown(45); otpInputs[0].focus();
      GeoApp.toast('Đã gửi lại mã OTP', 'Mã mô phỏng vẫn là: ' + OTP, 'info');
    });
    $('fp-back1').addEventListener('click', function () { clearInterval(state.timer); go(1); $('fp-email').focus(); });

    // Bước 2: xác minh OTP
    $('fp-step2').addEventListener('submit', function (e) {
      e.preventDefault();
      hideMsg(msg);
      const val = otpValue();
      if (val.length !== 6) { setErr('f-fp-otp', true); showMsg(msg, 'err', 'Em hãy nhập đủ 6 chữ số của mã OTP.'); return; }
      if (val !== OTP) { setErr('f-fp-otp', true); showMsg(msg, 'err', 'Mã OTP chưa đúng. Em kiểm tra lại hoặc bấm "Gửi lại mã".'); return; }
      clearInterval(state.timer);
      go(3); setTimeout(() => $('fp-pw').focus(), 60);
    });

    // Bước 3: đặt mật khẩu mới
    const fpPw = $('fp-pw'), fpMeter = $('fp-pw-meter');
    fpPw.addEventListener('input', function () { const s = pwScore(fpPw.value); fpMeter.className = 'pw-meter' + (fpPw.value ? ' s' + s : ''); if (fpPw.value.length >= 6) setErr('f-fp-pw', false); });
    $('fp-step3').addEventListener('submit', async function (e) {
      e.preventDefault();
      hideMsg(msg);
      const pw = fpPw.value, pw2 = $('fp-pw2').value;
      const okPw = pw.length >= 6, ok2 = pw2 === pw && pw2.length > 0;
      setErr('f-fp-pw', !okPw); setErr('f-fp-pw2', !ok2);
      if (!okPw || !ok2) { showMsg(msg, 'err', 'Vui lòng kiểm tra lại mật khẩu mới.'); return; }
      if (pw === OTP) { setErr('f-fp-pw', true); showMsg(msg, 'err', 'Mật khẩu mới không nên trùng mã OTP. Em chọn mật khẩu khác an toàn hơn nhé.'); return; }
      const btn = $('fp-save'); busy(btn, true, 'Đang lưu…');
      try {
        await GeoDB.update('users', state.user.id, { password: pw });
        GeoDB.log(state.user, 'Đặt lại mật khẩu', 'Khôi phục qua OTP mô phỏng');
        GeoDB.trail(state.user, 'reset');
        go(4);
        $('fp-done-msg').innerHTML = IC('checkCircle') + '<div><b>Mật khẩu đã được đặt lại!</b><br>Tài khoản <b>' + GeoApp.esc(state.email) + '</b> có thể đăng nhập bằng mật khẩu mới ngay bây giờ.</div>';
        GeoApp.toast('Đặt lại mật khẩu thành công', 'Em hãy đăng nhập bằng mật khẩu mới.', 'ok');
      } catch (err) { showMsg(msg, 'err', 'Không thể đặt lại mật khẩu: ' + (err.message || 'lỗi không xác định')); }
      finally { busy(btn, false); }
    });
  }
})();

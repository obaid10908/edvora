/* تسجيل الدخول: هاتف (رمز SMS) · بريد وكلمة مرور · Google */
document.addEventListener('DOMContentLoaded', () => {
  const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const form = $('auth-form'), pform = $('phone-form'), err = $('auth-err'), perr = $('phone-err');
  let mode = q.get('mode') === 'register' ? 'register' : 'login';
  let method = q.get('method') === 'email' ? 'email' : 'phone';
  let busy = false, confirmation = null, verifier = null, fullPhone = '', cooldown = 0, timer = 0;
  // نقبل فقط صفحات الموقع نفسه كوجهة بعد الدخول
  const nx = q.get('next') || '';
  const next = /^(dashboard|invoice|convert|settings|index|ai-chat)\.html(\?id=[A-Za-z0-9_-]+)?$/.test(nx) ? nx : 'dashboard.html';
  const go = () => location.replace(next);
  const up = () => mode === 'register';

  function render() {
    $('auth-title').textContent = E.t(up() ? 'authTitleUp' : 'authTitleIn');
    $('auth-submit').textContent = E.t(up() ? 'signup' : 'login');
    $('name-row').hidden = !up(); $('pname-row').hidden = !up() || !!confirmation; $('forgot').hidden = up();
    form.elements.password.autocomplete = up() ? 'new-password' : 'current-password';
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    document.querySelectorAll('[data-method]').forEach(b => b.setAttribute('aria-pressed', b.dataset.method === method));
    form.hidden = method !== 'email'; pform.hidden = method !== 'phone';
    $('step-phone').hidden = !!confirmation; $('step-code').hidden = !confirmation; $('code-actions').hidden = !confirmation;
    $('phone-submit').textContent = E.t(busy ? 'sending' : confirmation ? 'verify' : 'sendCode');
    $('code-to').textContent = confirmation ? E.t('codeSent') + ' ' + fullPhone : '';
    $('resend').textContent = E.t('resend') + (cooldown ? ` (${cooldown})` : ''); $('resend').disabled = cooldown > 0;
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; err.textContent = perr.textContent = ''; render(); });
  document.querySelectorAll('[data-method]').forEach(b => b.onclick = () => { method = b.dataset.method; err.textContent = perr.textContent = ''; render(); });
  document.addEventListener('langchange', () => { err.textContent = perr.textContent = ''; render(); });
  $('show-pass').onchange = e => form.elements.password.type = e.target.checked ? 'text' : 'password';

  // لا ننتظر Firestore أكثر من 2.5 ثانية: إن تأخر أو تعذّر الاتصال به لا يتعطّل الانتقال
  const saveProfile = (u, name, extra) => Promise.race([
    E.db.collection('users').doc(u.uid).set(Object.assign({ name: name || u.displayName || '', email: u.email || '' }, extra || {}), { merge: true }).catch(e => console.warn(e)),
    new Promise(res => setTimeout(res, 2500))
  ]);
  async function run(fn, out) {
    if (!E.auth) return out.textContent = E.t('fbOff');
    busy = true; out.textContent = ''; setBusy(true);
    try { await fn(); go(); }
    catch (e) { busy = false; out.textContent = E.err(e); setBusy(false); }
  }
  function setBusy(b) { $('auth-submit').disabled = $('google').disabled = $('phone-submit').disabled = b; render(); }

  /* ---------- البريد ---------- */
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), pass = form.elements.password.value;
    if (!email || !form.elements.email.validity.valid) { err.textContent = E.t('auth/invalid-email'); return form.elements.email.focus(); }
    if (pass.length < 6) { err.textContent = E.t('auth/weak-password'); return form.elements.password.focus(); }
    run(async () => {
      if (up()) {
        const { user } = await E.auth.createUserWithEmailAndPassword(email, pass);
        if (name) await user.updateProfile({ displayName: name });
        await saveProfile(user, name);
      } else await E.auth.signInWithEmailAndPassword(email, pass);
    }, err);
  });
  $('google').onclick = () => run(async () => { const r = await E.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); await saveProfile(r.user); }, method === 'email' ? err : perr);
  $('forgot').onclick = async () => {
    const email = form.elements.email.value.trim();
    if (!email) return err.textContent = E.t('needEmail');
    try { E.auth.languageCode = E.lang; await E.auth.sendPasswordResetEmail(email); E.toast(E.t('resetSent')); }
    catch (e) { err.textContent = E.err(e); }
  };

  /* ---------- الهاتف ---------- */
  function e164() {
    const cc = pform.elements.cc.value;
    let n = pform.elements.phone.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    if (n.startsWith('00')) n = n.slice(2);
    if (n.startsWith(cc) && n.length > cc.length + 6) n = n.slice(cc.length);   // كتب الرمز مع الرقم
    n = n.replace(/^0+/, '');
    return n.length >= 7 && n.length <= 12 ? '+' + cc + n : '';
  }
  function freshVerifier() {
    try { if (verifier) verifier.clear(); } catch (e) {}
    $('recaptcha').innerHTML = '';
    verifier = new firebase.auth.RecaptchaVerifier($('recaptcha'), { size: 'invisible' });
    return verifier;
  }
  function startCooldown() {
    cooldown = 45; clearInterval(timer);
    timer = setInterval(() => { cooldown = Math.max(0, cooldown - 1); if (!cooldown) clearInterval(timer); render(); }, 1000); render();
  }
  async function sendCode() {
    if (!E.auth) return perr.textContent = E.t('fbOff');
    const num = e164(); if (!num) { perr.textContent = E.t('phoneNeed'); return pform.elements.phone.focus(); }
    busy = true; perr.textContent = ''; setBusy(true);
    try {
      E.auth.languageCode = E.lang;
      confirmation = await E.auth.signInWithPhoneNumber(num, freshVerifier());
      fullPhone = num; startCooldown();
    } catch (e) { perr.textContent = E.err(e); console.warn(e); try { verifier && verifier.clear(); } catch (x) {} verifier = null; }
    busy = false; setBusy(false);
    if (confirmation) pform.elements.code.focus();
  }
  async function verify() {
    const code = pform.elements.code.value.replace(/\D/g, '');
    if (code.length !== 6) { perr.textContent = E.t('codeNeed'); return pform.elements.code.focus(); }
    run(async () => {
      const { user } = await confirmation.confirm(code);
      const name = pform.elements.name.value.trim();
      if (name && !user.displayName) await user.updateProfile({ displayName: name }).catch(() => {});
      await saveProfile(user, name, { phone: user.phoneNumber || fullPhone });
    }, perr);
  }
  pform.addEventListener('submit', ev => { ev.preventDefault(); if (!busy) confirmation ? verify() : sendCode(); });
  $('resend').onclick = () => { if (!cooldown && !busy) { confirmation = null; pform.elements.code.value = ''; sendCode(); } };
  $('change-num').onclick = () => { confirmation = null; cooldown = 0; clearInterval(timer); pform.elements.code.value = ''; perr.textContent = ''; render(); pform.elements.phone.focus(); };

  render();
  E.onUser(u => { if (u && !busy) go(); });
});

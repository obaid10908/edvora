document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('set-form'), f = n => form.elements[n];
  const submit = form.querySelector('[type=submit]');
  submit.disabled = true;
  E.onUser(u => {
    if (!u) return;
    f('email').value = u.email || ''; f('name').value = u.displayName || '';
    if (!u.email) { f('email').closest('label').hidden = true; document.getElementById('reset-pass').hidden = true; }
    if (u.phoneNumber) { f('phone').value = u.phoneNumber; f('phone').readOnly = true; }
    E.data.profile().then(p => {
      f('name').value = p.name || u.displayName || ''; f('phone').value = u.phoneNumber || p.phone || '';
      const n = p.notifs || { n1: true, n2: true, n3: false };
      ['n1', 'n2', 'n3'].forEach(k => f(k).checked = !!n[k]); submit.disabled = false;
    }).catch(e => E.toast(E.err(e)));
  });
  form.addEventListener('submit', async ev => {
    ev.preventDefault(); submit.disabled = true;
    try {
      const name = f('name').value.trim();
      await E.user.updateProfile({ displayName: name });
      await E.data.saveProfile({ name, email: E.user.email || '', phone: f('phone').value.trim(), notifs: { n1: f('n1').checked, n2: f('n2').checked, n3: f('n3').checked } });
      E.toast(E.t('saved'));
      document.querySelector('.chip span') && (document.querySelector('.chip span').textContent = name);
    } catch (e) { E.toast(E.err(e)); }
    submit.disabled = false;
  });
  document.getElementById('reset-pass').onclick = () => {
    if (!E.user.email) return E.toast(E.t('noEmailAcct'));
    E.auth.languageCode = E.lang;
    E.auth.sendPasswordResetEmail(E.user.email).then(() => E.toast(E.t('resetSent'))).catch(e => E.toast(E.err(e)));
  };
});

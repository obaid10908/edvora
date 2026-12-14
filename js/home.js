document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);

  /* ---------- بيانات التواصل (من js/site-config.js) ---------- */
  const info = $('contact-info'), S = window.SITE || {};
  const li = (icon, label, val, href, ltr) => `<li><i class="ico sm">${E.icon(E.ICON[icon], 22)}</i><div><small>${E.esc(label)}</small>${href ? `<a href="${E.esc(href)}" ${/^http/.test(href) ? 'target="_blank" rel="noopener"' : ''}${ltr ? ' dir="ltr"' : ''}>${E.esc(val)}</a>` : `<span>${E.esc(val)}</span>`}</div></li>`;
  function renderInfo() {
    info.innerHTML = [
      S.email && li('mail', E.t('cEmailL'), S.email, 'mailto:' + S.email, true),
      S.phone && li('phone', E.t('cPhoneL'), S.phone, 'tel:' + S.phone.replace(/\s/g, ''), true),
      S.instagram && li('insta', 'Instagram', '@' + S.instagram, 'https://www.instagram.com/' + encodeURIComponent(S.instagram) + '/', true),
      S.tiktok && li('tiktok', 'TikTok', '@' + S.tiktok, 'https://www.tiktok.com/@' + encodeURIComponent(S.tiktok), true),
      li('globe', E.t('cAddrL'), E.t('cAddrV'))
    ].filter(Boolean).join('');
  }
  renderInfo(); document.addEventListener('langchange', renderInfo);

  /* ---------- نموذج التواصل ---------- */
  const form = $('contact-form');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const btn = form.querySelector('button'), v = n => form.elements[n].value.trim();
    btn.disabled = true;
    try {
      await E.db.collection('messages').add({ name: v('name'), email: v('email'), message: '', createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      form.reset(); E.toast(E.t('msgSent'));
    } catch (e) { E.toast(E.t(e && e.code === 'permission-denied' ? 'permission-denied' : 'msgFail')); }
    btn.disabled = false;
  });

  /* ---------- أزرار تتبدّل حسب حالة الدخول ---------- */
  E.onUser(u => document.querySelectorAll('[data-auth-cta]').forEach(a => {
    a.href = u ? 'dashboard.html' : 'login.html?mode=register';
    a.dataset.i18n = u ? 'goDash' : 'signup'; a.textContent = E.t(a.dataset.i18n);
  }));

  /* ---------- حركة GSAP الخاصة بالرئيسية ---------- */
  E.libs.then(() => {
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (E.reduced || !gs || !ST) return;
  const intro = gs.timeline({ defaults: { ease: 'power3.out' } });
  intro.from('.hero .eyebrow', { y: 18, opacity: 0, duration: .6 })
    .from('.hero h1', { y: 34, opacity: 0, duration: .9 }, '-=.35')
    .from('.hero .lead, .hero .row', { y: 24, opacity: 0, duration: .7, stagger: .12 }, '-=.55')
    .from('.belt, .belt-note', { opacity: 0, duration: 1 }, '-=.6')
    .from('.scan, .badge', { opacity: 0, scale: .96, duration: .7 }, '-=.7');
  gs.to('.hero', { yPercent: -10, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } });

  // شريط الميزات المتحرك
  const mq = document.querySelector('.mq-track');
  if (mq) {
    mq.innerHTML += mq.innerHTML + mq.innerHTML + mq.innerHTML;
    gs.to(mq, { xPercent: -50, ease: 'none', duration: 34, repeat: -1 });
  }
  // خط التقدم في «كيف تعمل»
  const line = document.querySelector('.steps-line');
  if (line) gs.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps-wrap', start: 'top 75%', end: 'bottom 55%', scrub: .4 } });
  // الأرقام الكبيرة في الخطوات
  gs.utils.toArray('.steps b').forEach(b => gs.from(b, { scale: .4, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: b, start: 'top 88%', once: true } }));
  // الهيدر يلتقط الحجم الصحيح بعد تحميل الخطوط
  if (document.fonts) document.fonts.ready.then(() => ST.refresh());
  });
});

/* النواة المشتركة لكل الصفحات: اللغة، الثيم، الهيدر، Firebase، الحركة */
(function () {
  'use strict';
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const root = document.documentElement;
  const E = window.E = { user: null };
  E.lang = store.get('edv-lang') === 'en' ? 'en' : 'ar';
  E.t = k => (window.STR[k] ? window.STR[k][E.lang === 'ar' ? 0 : 1] : k);
  E.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  E.money = n => E.lang === 'ar' ? (+n || 0).toFixed(3) + ' ر.ع.' : 'OMR ' + (+n || 0).toFixed(3);
  E.date = iso => iso ? iso.split('-').reverse().join('/') : '';
  E.time = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return ''; let h = +m[1]; const ap = h >= 12 ? (E.lang === 'ar' ? 'م' : 'PM') : (E.lang === 'ar' ? 'ص' : 'AM'); h = h % 12 || 12; return h + ':' + m[2] + ' ' + ap; };
  E.nowTime = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  E.name = u => u ? (u.displayName || u.email || u.phoneNumber || '') : '';
  E.r3 = n => Math.round(n * 1000) / 1000;
  E.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  E.err = e => { console.error(e); if (e && window.STR[e.code]) return E.t(e.code); return E.t('genericErr') + (e && (e.code || e.message) ? ' [' + (e.code || e.message) + ']' : ''); };

  const I = E.icon = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.3 2.6 2 4.3 5 4.5"/>'
  };
  const LOGO = '<a class="logo" href="index.html" aria-label="Edvora"><img src="assets/logo.svg" width="36" height="36" alt=""><span>Edvora</span></a>';

  /* ---------- الثيم واللغة ---------- */
  const applyTheme = t => { root.dataset.theme = t; document.dispatchEvent(new CustomEvent('themechange')); };
  E.toggleTheme = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('edv-theme', t); applyTheme(t); renderHeader(); };
  E.translate = (scope = document) => {
    root.lang = E.lang; root.dir = E.lang === 'ar' ? 'rtl' : 'ltr';
    scope.querySelectorAll('[data-i18n]').forEach(el => el.textContent = E.t(el.dataset.i18n));
    scope.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = E.t(el.dataset.i18nPh));
    scope.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', E.t(el.dataset.i18nAria)));
  };
  E.toggleLang = () => {
    E.lang = E.lang === 'ar' ? 'en' : 'ar'; store.set('edv-lang', E.lang);
    E.translate(); renderHeader(); renderFooter();
    document.dispatchEvent(new CustomEvent('langchange'));
  };

  /* ---------- الهيدر والفوتر الموحدان ---------- */
  let authKnown = false, menuOpen = false;
  const page = location.pathname.split('/').pop() || 'index.html';
  const link = (href, key) => `<a href="${href}" ${href === page ? 'aria-current="page"' : ''}>${E.esc(E.t(key))}</a>`;
  function renderHeader() {
    const h = document.getElementById('site-header'); if (!h) return;
    const u = E.user;
    const nav = [link('index.html', 'nHome'), link('index.html#about', 'nAbout'), link('index.html#how', 'nHow'), link('index.html#stores', 'nStores'), link('index.html#contact', 'nContact'), link('convert.html', 'nConvert'), link('ai-chat.html', 'nAI'), u ? link('dashboard.html', 'nDash') : ''].join('');
    let acc = '<span class="skeleton" style="width:120px;height:36px"></span>';
    if (authKnown) acc = u
      ? `<a class="chip" href="settings.html" title="${E.esc(u.email || u.phoneNumber || '')}"><b>${E.esc((E.name(u) || '?').replace(/^\+/, '').charAt(0).toUpperCase())}</b><span>${E.esc(u.displayName || E.t('account'))}</span></a><button class="btn ghost sm" data-act="logout">${E.t('logout')}</button>`
      : `<a class="btn ghost sm" href="login.html">${E.t('login')}</a><a class="btn sm" href="login.html?mode=register">${E.t('signup')}</a>`;
    h.innerHTML = `<div class="bar">${LOGO}<nav id="mainnav" class="${menuOpen ? 'open' : ''}" aria-label="Main">${nav}<div class="navacc">${acc}</div></nav>
      <div class="tools"><button class="icon-btn" data-act="lang" aria-label="${E.t('langAria')}">${I(ICON.globe)}<span>${E.lang === 'ar' ? 'EN' : 'ع'}</span></button>
      <button class="icon-btn" data-act="theme" aria-label="${E.t('themeAria')}">${I(root.dataset.theme === 'dark' ? ICON.sun : ICON.moon)}</button>
      <div class="deskacc">${acc}</div>
      <button class="icon-btn burger" data-act="menu" aria-label="${E.t('menu')}" aria-expanded="${menuOpen}" aria-controls="mainnav">${I(ICON.menu)}</button></div></div>`;
  }
  const socials = () => { const S = window.SITE || {}, a = [];
    if (S.instagram) a.push(`<a href="https://www.instagram.com/${encodeURIComponent(S.instagram)}/" target="_blank" rel="noopener" aria-label="Instagram @${E.esc(S.instagram)}">${I(ICON.insta, 22)}</a>`);
    if (S.tiktok) a.push(`<a href="https://www.tiktok.com/@${encodeURIComponent(S.tiktok)}" target="_blank" rel="noopener" aria-label="TikTok @${E.esc(S.tiktok)}">${I(ICON.tiktok, 22)}</a>`);
    if (S.email) a.push(`<a href="mailto:${E.esc(S.email)}" aria-label="${E.esc(S.email)}">${I(ICON.mail, 22)}</a>`);
    if (S.phone) a.push(`<a href="tel:${E.esc(S.phone.replace(/\s/g, ''))}" aria-label="${E.esc(S.phone)}">${I(ICON.phone, 22)}</a>`);
    return a.join(''); };
  E.socials = socials; E.ICON = ICON;
  function renderFooter() {
    const f = document.getElementById('site-footer'); if (!f) return;
    f.innerHTML = `<div class="wrap foot"><div>${LOGO}<p>${E.t('footTag')}</p></div>
      <nav aria-label="Footer">${link('index.html#about', 'nAbout')}${link('index.html#solutions', 'nSolutions')}${link('convert.html', 'nConvert')}${link('dashboard.html', 'nDash')}${link('index.html#contact', 'nContact')}</nav>
      <div class="social" aria-label="Social">${socials()}</div>
      <small>${E.t('footRights')}</small></div>`;
  }
  /* زر Edvora AI العائم: يظهر في كل الصفحات (للزوار والمسجّلين) ويفتح ai-chat.html */
  function renderFab() {
    if (page === 'ai-chat.html' || document.getElementById('ai-fab')) return;
    if (!document.querySelector('link[href$="css/ai-chat.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/ai-chat.css'; document.head.appendChild(l); }
    const a = document.createElement('a'); a.id = 'ai-fab'; a.href = 'ai-chat.html'; a.dataset.i18nAria = 'aiFabAria'; a.setAttribute('aria-controls', 'ai-pop'); a.setAttribute('aria-expanded', 'false');
    a.innerHTML = '<img src="assets/edvora-ai-64.png" width="34" height="34" alt=""><span data-i18n="aiFab"></span>';
    const pop = document.createElement('div'); pop.id = 'ai-pop'; pop.hidden = true; pop.innerHTML = '<iframe title="Edvora AI" allow="clipboard-write"></iframe>';
    document.body.append(a, pop);
    const fr = pop.firstChild;
    const setOpen = o => {   // نفس صفحة ai-chat.html داخل iframe: نفس الحساب ونفس المحادثات في كل الصفحات
      pop.hidden = !o; a.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('ai-open', o);
      if (o && !fr.getAttribute('src')) fr.src = 'ai-chat.html?embed=1&from=' + encodeURIComponent(page);
    };
    a.addEventListener('click', ev => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return; ev.preventDefault(); setOpen(pop.hidden); });
    addEventListener('message', ev => { if (ev.origin === location.origin && ev.data && ev.data.edvora === 'close') { setOpen(false); a.focus(); } });
    addEventListener('keydown', ev => { if (ev.key === 'Escape' && !pop.hidden) setOpen(false); });
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (ev.target.closest('#mainnav a')) { menuOpen = false; document.getElementById('mainnav').classList.remove('open'); }
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'theme') E.toggleTheme();
    if (a === 'lang') E.toggleLang();
    if (a === 'menu') { menuOpen = !menuOpen; renderHeader(); }
    if (a === 'logout' && E.auth) E.auth.signOut().then(() => location.href = 'index.html');
  });

  E.toast = msg => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'show'; clearTimeout(t._h); t._h = setTimeout(() => t.className = '', 3800);
  };

  /* ---------- Firebase: جلسة واحدة مشتركة بين كل الصفحات ---------- */
  const subs = [];
  E.onUser = cb => { subs.push(cb); if (authKnown) cb(E.user); };
  const emit = u => {
    E.user = u; authKnown = true; renderHeader();
    if (u) document.body.classList.add('authed');
    if (!u && document.body.dataset.protected !== undefined && E.auth) {
      location.replace('login.html?next=' + encodeURIComponent(page + location.search)); return;
    }
    subs.forEach(cb => cb(u));
  };
  function initFirebase() {
    if (!window.firebase || !window.firebaseConfig) { emit(null); E.toast(E.t('fbOff')); return; }
    firebase.initializeApp(window.firebaseConfig);
    try { if (window.firebaseConfig.measurementId && firebase.analytics) firebase.analytics(); } catch (e) { /* التحليلات اختيارية */ }
    E.auth = firebase.auth(); E.db = firebase.firestore();
    E.auth.onAuthStateChanged(emit);
  }
  const userRef = () => E.db.collection('users').doc(E.user.uid);
  const invRef = () => userRef().collection('invoices');
  E.data = {
    list: () => invRef().get().then(s => s.docs.map(d => Object.assign({}, d.data(), { id: d.id })).sort((a, b) => ((b.date || '') + ' ' + (b.time || '')).localeCompare((a.date || '') + ' ' + (a.time || '')))),
    get: id => invRef().doc(id).get().then(d => d.exists ? Object.assign({}, d.data(), { id: d.id }) : null),
    add: inv => invRef().add(Object.assign({}, inv, { createdAt: firebase.firestore.FieldValue.serverTimestamp() })),
    remove: id => invRef().doc(id).delete(),
    profile: () => userRef().get().then(d => d.exists ? d.data() : {}),
    saveProfile: p => userRef().set(p, { merge: true })
  };
  /* يبني فاتورة إلكترونية: أسعار الأصناف شاملة الضريبة */
  E.makeInvoice = ({ number, store: st, date, time, payment, items, total, vatRate = 5, source }) => {
    const t = E.r3(total), sub = E.r3(t / (1 + vatRate / 100));
    return { number: number || 'INV-' + String(date || '').replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000)), store: st, date, time: time || '', payment, items, vatRate, subtotal: sub, vat: E.r3(t - sub), total: t, currency: 'OMR', source };
  };

  /* ---------- GSAP + Lenis (تعمل الصفحة بدونهما أيضًا) ---------- */
  function initMotion() {
    const hdr = document.getElementById('site-header');
    const onScroll = () => hdr && hdr.classList.toggle('scrolled', (window.scrollY || 0) > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (E.reduced) return;
    const gs = window.gsap, ST = window.ScrollTrigger;
    if (gs && ST) gs.registerPlugin(ST);
    if (window.Lenis) {
      const lenis = E.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
      if (gs && ST) { lenis.on('scroll', ST.update); gs.ticker.add(t => lenis.raf(t * 1000)); gs.ticker.lagSmoothing(0); }
      else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
      // روابط الأقسام (#about أو index.html#about) تنزلق بنعومة
      document.addEventListener('click', ev => {
        const a = ev.target.closest('a[href*="#"]'); if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey) return;
        const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash || u.hash === '#') return;
        const el = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (!el) return;
        ev.preventDefault(); lenis.scrollTo(el, { offset: -64, duration: 1.2 }); history.replaceState(null, '', u.hash);
      });
    }
    if (!(gs && ST)) return;
    try { motionExtras(gs, ST); } catch (err) { console.warn('[Edvora] motion', err); }
  }
  function motionExtras(gs, ST) {
    // ميل خفيف للبطاقات حسب سرعة التمرير (من Lenis)
    if (E.lenis && document.querySelector('.card, .stores li, .rowcard')) { const sk = gs.quickTo('.card, .stores li, .rowcard', 'skewY', { duration: .6, ease: 'power3.out' }); let t; E.lenis.on('scroll', ({ velocity }) => { sk(Math.max(-2.2, Math.min(2.2, velocity * .12))); clearTimeout(t); t = setTimeout(() => sk(0), 120); }); }
    // شريط تقدم التمرير
    const bar = document.createElement('i'); bar.id = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    gs.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });
    // ظهور العناصر دفعات متتابعة
    const items = gs.utils.toArray('.reveal');
    if (items.length) {
      gs.set(items, { opacity: 0, y: 34 });
      ST.batch(items, { start: 'top 90%', once: true, onEnter: b => gs.to(b, { opacity: 1, y: 0, duration: .85, ease: 'power3.out', stagger: .09, overwrite: true }) });
    }
    // إمالة خفيفة للبطاقات مع المؤشر (للفأرة فقط)
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) gs.utils.toArray('.card, .stores li').forEach(c => {
      const rx = gs.quickTo(c, 'rotationX', { duration: .5, ease: 'power3.out' }), ry = gs.quickTo(c, 'rotationY', { duration: .5, ease: 'power3.out' });
      gs.set(c, { transformPerspective: 800 });
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 5); rx(-((e.clientY - r.top) / r.height - .5) * 5); });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
    // أزرار مغناطيسية
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) gs.utils.toArray('.btn.pill, .cta .btn, .stage .btn').forEach(b => {
      const xt = gs.quickTo(b, 'x', { duration: .45, ease: 'power3.out' }), yt = gs.quickTo(b, 'y', { duration: .45, ease: 'power3.out' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .22); yt((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', () => { xt(0); yt(0); });
    });
    // عناوين الأقسام: كشف بقناع
    gs.utils.toArray('.shead h2, .cta h2').forEach(h => gs.fromTo(h, { clipPath: 'inset(0 0 100% 0)', y: 24 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true }, onComplete: () => h.style.clipPath = 'none' }));
    // أيقونات بإزاحة خفيفة مع التمرير
    gs.utils.toArray('.card .ico, .rowcard .ico').forEach(i => gs.fromTo(i, { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: i, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // أقسام ملوّنة: خلفية بإزاحة بطيئة
    gs.utils.toArray('.cta, .health').forEach(sec => gs.fromTo(sec, { backgroundPositionY: '0%' }, { backgroundPositionY: '100%', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // ستارة انتقال بين الصفحات (لا تُستخدم في صفحة الدخول)
    if (document.body.hasAttribute('data-auth')) return document.dispatchEvent(new CustomEvent('motionready'));
    const cur = document.createElement('div'); cur.id = 'curtain'; cur.innerHTML = '<img src="assets/logo.svg" width="56" height="56" alt="">'; document.body.appendChild(cur);
    cur.style.pointerEvents = 'none'; gs.set(cur, { opacity: 1 });
    gs.to(cur, { opacity: 0, duration: .6, delay: .12, ease: 'power2.out' });
    gs.from('#site-header .bar', { y: -20, opacity: 0, duration: .7, ease: 'power3.out', delay: .2 });
    document.addEventListener('click', ev => {
      const a = ev.target.closest('a[href]'); if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      ev.preventDefault(); cur.style.pointerEvents = 'all';
      gs.to(cur, { opacity: 1, duration: .35, ease: 'power2.in', onComplete: () => { location.href = u.href; } });
      setTimeout(() => { cur.style.pointerEvents = 'none'; gs.to(cur, { opacity: 0, duration: .3 }); }, 2500);
    });
    addEventListener('pageshow', e => { if (e.persisted) { cur.style.pointerEvents = 'none'; gs.to(cur, { opacity: 0, duration: .3 }); } });
    document.dispatchEvent(new CustomEvent('motionready'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    E.libs = window.EDV_LIBS || Promise.resolve({});
    renderFab(); E.translate(); renderHeader(); renderFooter(); initFirebase(); E.libs.then(initMotion);
  });
})();

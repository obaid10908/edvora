/* يحمّل GSAP وScrollTrigger وLenis: نسخة محلية من js/vendor أولًا، ثم عدة CDN احتياطية. */
(function () {
  const V = { gsap: '3.12.5', lenis: '1.1.14' };
  const LIBS = {
    gsap: ['js/vendor/gsap.min.js', `https://cdn.jsdelivr.net/npm/gsap@${V.gsap}/dist/gsap.min.js`, `https://cdnjs.cloudflare.com/ajax/libs/gsap/${V.gsap}/gsap.min.js`, `https://unpkg.com/gsap@${V.gsap}/dist/gsap.min.js`],
    ScrollTrigger: ['js/vendor/ScrollTrigger.min.js', `https://cdn.jsdelivr.net/npm/gsap@${V.gsap}/dist/ScrollTrigger.min.js`, `https://cdnjs.cloudflare.com/ajax/libs/gsap/${V.gsap}/ScrollTrigger.min.js`, `https://unpkg.com/gsap@${V.gsap}/dist/ScrollTrigger.min.js`],
    Lenis: ['js/vendor/lenis.min.js', `https://cdn.jsdelivr.net/npm/lenis@${V.lenis}/dist/lenis.min.js`, `https://unpkg.com/lenis@${V.lenis}/dist/lenis.min.js`, `https://cdnjs.cloudflare.com/ajax/libs/lenis/${V.lenis}/lenis.min.js`]
  };
  const load = name => new Promise(res => {
    const urls = LIBS[name].slice();
    (function next() {
      if (window[name]) return res(true);
      const u = urls.shift(); if (!u) return res(false);
      // Lenis (lenis.min.js) يعرّف متغيرات عامة مثل class E فتحجب window.E الخاص بالموقع وتتعطل الأزرار.
      // لذلك نحمّله داخل دالة معزولة بحيث لا يتسرّب منه إلا window.Lenis.
      if (name === 'Lenis') {
        fetch(u).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(code => {
          const s = document.createElement('script');
          s.text = '(function(){' + code + '\n})();';
          document.head.appendChild(s); s.remove();
          window[name] ? res(true) : next();
        }).catch(next);
        return;
      }
      const s = document.createElement('script'); s.src = u; s.async = false;
      s.onload = () => window[name] ? res(true) : next(); s.onerror = () => { s.remove(); next(); };
      document.head.appendChild(s);
    })();
  });
  window.EDV_LIBS = Promise.all([load('gsap').then(ok => ok ? load('ScrollTrigger') : false), load('Lenis')]).then(([g, l]) => {
    const st = { gsap: !!(g && window.gsap), lenis: !!l };
    document.documentElement.dataset.motion = (st.gsap ? 'g' : '') + (st.lenis ? 'l' : '');
    if (!st.gsap || !st.lenis) console.warn('[Edvora] مكتبات الحركة لم تُحمَّل كاملة:', st, '— شغّل download-vendor.sh لتنزيلها محليًا.');
    return st;
  });
})();

/* ناقل الفواتير: ورقية يمين الماسح ← تتفكك إلى جزيئات ← بيانات إلكترونية يساره */
document.addEventListener('DOMContentLoaded', () => {
  const stage = document.querySelector('.stage'); if (!stage) return;
  const belt = stage.querySelector('.belt'), codes = belt.querySelector('.codes'), cardsEl = belt.querySelector('.cards');
  const canvas = belt.querySelector('.fx'), ctx = canvas.getContext('2d');
  const numEl = stage.querySelector('.badge .num'), pctEl = stage.querySelector('.badge .pct');
  const reduced = E.reduced, $ = E.esc;

  const DATA = [
    { id:'cafe', bg:'linear-gradient(160deg,#3B1D6E,#1A0E33)', rot:'-3deg', kind:'', date:'2026-12-08', time:'09:41', pay:'card', no:'0417',
      store:['مقهى النخيل','Nakheel Café'], type:['إيصال حراري','Thermal receipt'], line:['حبر يبهت مع الوقت','Ink that fades with time'],
      items:[['لاتيه','Latte',2,1.8],['كرواسون','Croissant',1,1.2],['ماء','Water',1,0.2]] },
    { id:'pharmacy', bg:'linear-gradient(150deg,#7C3AED,#C4B5FD 130%)', rot:'2.5deg', kind:'', date:'2026-12-05', time:'17:12', pay:'cash', no:'2291', stamp:['مدفوع','PAID'],
      store:['صيدلية النور','Al Noor Pharmacy'], type:['فاتورة صيدلية','Pharmacy receipt'], line:['تحتاجها وقت التأمين','Needed for insurance claims'],
      items:[['فيتامين سي','Vitamin C',1,4.5],['مرهم','Ointment',1,2.3],['كمامات','Masks',2,0.75]] },
    { id:'market', bg:'linear-gradient(135deg,#1E1B2E,#4C1D95)', rot:'-1.5deg', kind:'', date:'2026-12-10', time:'19:26', pay:'card', no:'8804',
      store:['سوق مسقط','Muscat Market'], type:['فاتورة مشتريات','Grocery receipt'], line:['تضيع وسط الأكياس','Lost among the shopping bags'],
      items:[['أرز 5 كجم','Rice 5 kg',1,3.2],['حليب','Milk',2,0.45],['خبز','Bread',1,0.6],['زيت','Oil',1,2.4]] },
    { id:'electronics', bg:'radial-gradient(120% 90% at 20% 110%,#6D28D9,#2E1065 60%,#140A2B)', rot:'3deg', kind:'ruled', date:'2026-11-28', time:'13:05', pay:'card', no:'1056', stamp:['ضمان','WARRANTY'],
      store:['الخليج للإلكترونيات','Gulf Electronics'], type:['فاتورة ضمان','Warranty invoice'], line:['لا ضمان بلا فاتورة','No receipt, no warranty'],
      items:[['سماعات','Headphones',1,18.5],['كابل شحن','Charging cable',2,1.9]] },
    { id:'fashion', bg:'linear-gradient(200deg,#A78BFA,#5B21B6)', rot:'-2.5deg', kind:'carbon', date:'2026-11-22', time:'16:48', pay:'card', no:'0362',
      store:['سما للأزياء','Sama Fashion'], type:['دفتر كربوني','Carbon-copy book'], line:['نسخة باهتة بخط اليد','A faint handwritten copy'],
      items:[['قميص','Shirt',2,9.9],['حزام','Belt',1,6.5]] },
    { id:'fuel', bg:'linear-gradient(120deg,#0F0C1A,#3B2A63)', rot:'1.8deg', kind:'', date:'2026-12-02', time:'07:55', pay:'card', no:'7730',
      store:['محطة الواحة','Oasis Fuel Station'], type:['قصاصة وقود','Fuel slip'], line:['ورقة صغيرة سهلة الضياع','A tiny slip, easy to lose'],
      items:[['وقود 95','Fuel 95',1,8]] }
  ];
  DATA.forEach(d => {
    d.total = E.r3(d.items.reduce((s, x) => s + x[2] * x[3], 0));
    d.sub = E.r3(d.total / 1.05); d.vat = E.r3(d.total - d.sub);
    d.fields = 8 + d.items.length * 3;
  });

  const cardEls = [], codeEls = [];
  DATA.forEach(() => {
    const c = document.createElement('div'); c.className = 'card-p'; cardsEl.appendChild(c); cardEls.push(c);
    const k = document.createElement('div'); k.className = 'code digi'; codes.appendChild(k); codeEls.push(k);
  });
  function paint() {
    const L = E.lang === 'ar' ? 0 : 1, f = n => n.toFixed(3);
    DATA.forEach((d, i) => {
      const inv = 'INV-2026-' + d.no;
      cardEls[i].style.background = d.bg;
      cardEls[i].innerHTML = `<div class="desk" dir="${L ? 'ltr' : 'rtl'}">
        <div class="title"><small>${$(d.type[L])}</small><strong>${$(d.line[L])}</strong></div>
        <div class="dstat"><div><b>${f(d.total)}</b><span>${L ? 'OMR on paper' : 'ر.ع. على الورق'}</span></div><div><b>${d.items.length}</b><span>${L ? 'items' : 'أصناف'}</span></div></div>
        <div class="paper ${d.kind}" style="--rot:${d.rot}">
          <h4>${$(d.store[L])}</h4><div class="c">${L ? 'Muscat, Oman' : 'مسقط، سلطنة عُمان'}</div><hr>
          <p><span>${L ? 'No.' : 'رقم'}</span><span dir="ltr">${inv}</span></p><p><span>${L ? 'Date' : 'التاريخ'}</span><span dir="ltr" class="dt">${E.date(d.date)} ${E.time(d.time).replace(' ', '')}</span></p><hr>
          ${d.items.map(x => `<p><span>${$(x[L])} ×${x[2]}</span><span>${f(x[2] * x[3])}</span></p>`).join('')}<hr>
          <p><span>${L ? 'VAT 5%' : 'ضريبة 5%'}</span><span>${f(d.vat)}</span></p><p class="tot"><span>${L ? 'TOTAL' : 'الإجمالي'}</span><span>${f(d.total)}</span></p>
          <div class="bars-c"></div>${d.stamp ? `<span class="stamp">${$(d.stamp[L])}</span>` : ''}
        </div></div>`;
      codeEls[i].innerHTML = `<div class="dg" dir="${L ? 'ltr' : 'rtl'}">
        <div class="dg-top"><div><small>${E.t('eDigital')}</small><strong>${$(d.store[L])}</strong></div><span class="dg-ok"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>${E.t('eSaved')}</span></div>
        <dl class="dg-meta"><div><dt>${E.t('dNo')}</dt><dd dir="ltr">${inv}</dd></div><div><dt>${E.t('dDate')}</dt><dd dir="ltr">${E.date(d.date)}</dd></div><div><dt>${E.t('dTime')}</dt><dd>${E.time(d.time)}</dd></div></dl>
        <ul class="dg-items">${d.items.map(x => `<li><span>${$(x[L])}</span><em>×${x[2]}</em><b>${f(x[2] * x[3])}</b></li>`).join('')}</ul>
        <div class="dg-total"><span>${E.t('grand')}</span><b>${L ? 'OMR ' : ''}${f(d.total)}${L ? '' : ' ر.ع.'}</b></div>
      </div>`;
    });
    shown = -1; current = -1;
  }

  /* --- الهندسة --- */
  let W = 0, H = 0, cw = 0, ch = 0, gap = 0, Lx = 0, dpr = 1, off = null, radius = 16;
  function measure() {
    W = innerWidth; const mobile = W < 768;
    if (!mobile) {
      stage.style.removeProperty('--cw'); stage.style.removeProperty('--ch');
      const copy = stage.querySelector('.hero').offsetHeight;
      const top = Math.max(copy + 80, stage.clientHeight * .36);
      const w = Math.max(360, Math.min(W * .46, (stage.clientHeight - top - 34) * 1.57));
      stage.style.setProperty('--top', top + 'px'); stage.style.setProperty('--cw', w + 'px'); stage.style.setProperty('--ch', w / 1.57 + 'px');
      stage.style.minHeight = Math.max(640, top + w / 1.57 + 34) + 'px';
    } else {
      ['--cw', '--ch', '--top'].forEach(p => stage.style.removeProperty(p)); stage.style.minHeight = '';
      const top = stage.querySelector('.hero').offsetHeight + 74;
      stage.style.setProperty('--top', top + 'px'); stage.style.minHeight = top + W * .54 + 56 + 'px';
    }
    const r = cardEls[0].getBoundingClientRect(); cw = r.width; ch = r.height;
    gap = W * (mobile ? .07 : .0475); Lx = stage.clientWidth / 2; radius = mobile ? W * .016 : W * .016;
    H = belt.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = belt.clientWidth * dpr; canvas.height = H * dpr;
    if (off === null) off = Lx - .62 * cw;
  }

  /* --- الحركة والتفاعل --- */
  let vel = 0, hover = 0, hovering = false, drag = null, last = 0, shown = -1, current = -1, visible = true;
  belt.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  belt.addEventListener('pointerleave', () => hovering = false);
  belt.addEventListener('pointerdown', e => { belt.setPointerCapture(e.pointerId); drag = { x: e.clientX, t: performance.now() }; vel = 0; belt.classList.add('drag'); });
  belt.addEventListener('pointermove', e => {
    if (!drag) return;
    const now = performance.now(), dx = e.clientX - drag.x;
    off += dx; vel = dx / Math.max(8, now - drag.t) * 1000 * .8 + vel * .2; drag = { x: e.clientX, t: now };
  });
  const release = () => { if (drag && performance.now() - drag.t > 100) vel = 0; drag = null; belt.classList.remove('drag'); };
  belt.addEventListener('pointerup', release); belt.addEventListener('pointercancel', release);
  belt.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); vel -= e.deltaX * 6; } }, { passive: false });

  /* --- الجزيئات --- */
  const COLORS = ['#4C1D95', '#5B21B6', '#6D28D9', '#7C3AED', '#A78BFA', '#DDD6FE', '#F5F3FF'];
  const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sparks = [];
  function drawFx(xs, t, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    const R = .3 * cw, CELL = 3, top = 70, rows = Math.ceil(ch / CELL);
    xs.forEach((x, i) => {
      const cut = Math.min(cw, Math.max(0, Lx - x));
      if (cut <= 0 || x + cw <= Lx) return;
      const g = ctx.createLinearGradient(Lx, 0, Lx + 150, 0);
      g.addColorStop(0, 'rgba(124,58,237,.42)'); g.addColorStop(1, 'rgba(124,58,237,0)');
      ctx.fillStyle = g; ctx.fillRect(Lx, top, Math.min(150, x + cw - Lx), ch);
      const from = Math.floor(cut / CELL), to = Math.ceil(Math.min(cw, cut + R) / CELL), tw = Math.floor(t * 9) + 97;
      for (let gx = from; gx < to; gx++) {
        const sx = x + gx * CELL, d = sx - Lx; if (d < -CELL || d > R) continue;
        const p = Math.pow(1 - Math.max(0, d) / R, 1.7);
        for (let row = -5; row < rows + 5; row++) {
          const out = row < 0 ? -row : row >= rows ? row - rows + 1 : 0;
          if (hash(gx, row, i) >= (out ? p * .16 * (1 - out / 6) : p * .92)) continue;
          if (!reduced && hash(gx, row, tw) < .22) continue;
          const h2 = hash(row, gx, i + 31), s = 1.1 + h2 * 1.7;
          ctx.fillStyle = COLORS[d < 10 ? 4 + Math.floor(h2 * 3) : Math.floor(h2 * h2 * 7)];
          const jx = reduced ? 0 : (hash(gx, row, 5) - .5) * 1.6, jy = reduced ? 0 : (hash(row, gx, 7) - .5) * 1.6;
          ctx.fillRect(sx + jx, top + row * CELL + jy, s, s);
        }
      }
      if (!reduced) for (let k = 0; k < 3; k++) if (Math.random() < .7)
        sparks.push({ x: Lx + Math.random() * 30, y: top - 10 + Math.random() * (ch + 20), vx: -30 + Math.random() * 70 + vel * .6, vy: (Math.random() - .5) * 50, s: .8 + Math.random() * 1.8, c: COLORS[Math.random() * 7 | 0], life: .3 + Math.random() * .8 });
    });
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k]; s.life -= dt; if (s.life <= 0) { sparks.splice(k, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; ctx.globalAlpha = Math.min(1, s.life * 2.2); ctx.fillStyle = s.c; ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (!visible) return;
    hover += ((hovering ? 1 : 0) - hover) * Math.min(1, dt * 4);
    if (!drag) {
      const target = reduced ? 0 : -.075 * W * (1 - .65 * hover);
      vel += (target - vel) * (1 - Math.exp(-2.2 * dt)); off += vel * dt;
    }
    const span = cw + gap, period = span * DATA.length, mod = (a, n) => ((a % n) + n) % n;
    let active = -1, prog = 0;
    const xs = DATA.map((d, i) => mod(off + i * span + span, period) - span);
    xs.forEach((x, i) => {
      const cut = Math.min(cw, Math.max(0, Lx - x)), c = cardEls[i], k = codeEls[i];
      c.style.transform = k.style.transform = `translate3d(${x}px,0,0)`;
      c.style.clipPath = cut > 0 ? `inset(0 0 0 ${cut}px round 0 ${radius}px ${radius}px 0)` : '';
      c.style.webkitMaskImage = c.style.maskImage = cut > 0 ? `linear-gradient(90deg,transparent ${cut}px,#000 ${cut + 26}px)` : '';
      k.style.clipPath = `inset(0 ${cw - cut}px 0 0)`; k.style.visibility = cut > 0 ? 'visible' : 'hidden';
      if (cut > 0 && cut < cw) { active = i; prog = cut / cw; }
    });
    if (active >= 0) {
      const target = DATA[active].fields * prog;
      if (active !== current) { current = active; shown = target; }
      else shown += (target - shown) * Math.min(1, dt * 14);
      numEl.textContent = Math.round(shown) + ' ' + E.t('fieldsN');
      pctEl.textContent = Math.round(prog * 100) + '%';
    }
    drawFx(xs, now / 1000, dt);
  }

  paint(); measure();
  if (document.fonts) document.fonts.ready.then(measure);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 80); });
  document.addEventListener('langchange', () => { paint(); measure(); });
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(stage);
  requestAnimationFrame(frame);
});

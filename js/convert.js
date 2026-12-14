/* تحويل صورة الفاتورة الورقية: OCR داخل المتصفح ← مراجعة ← حفظ */
(function () {
  const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/[‎‏]/g, '');
  const money = s => (s.match(/\d+[.,]\d{2,3}(?!\d)/g) || []).map(n => +n.replace(',', '.'));
  const TOTAL = /(grand\s*total|total|amount due|net|الإجمالي|الاجمالي|المجموع|الصافي|المبلغ)/i;
  const SKIP = /(sub\s*-?total|vat|tax|change|cash|card|visa|ضريب|الباقي|نقد|بطاقة|قبل)/i;

  /* استخلاص الحقول من النص (تقديري — يراجعه المستخدم) */
  function parseReceipt(text) {
    const lines = digits(text).split('\n').map(l => l.trim()).filter(Boolean);
    const out = { store: '', date: '', time: '', number: '', total: '', items: [], payment: 'card' };
    out.store = (lines.find(l => (l.match(/\p{L}/gu) || []).length >= 3 && !/invoice|receipt|فاتورة|إيصال/i.test(l)) || '').replace(/[^\p{L}\p{N} &'.-]/gu, '').trim().slice(0, 80);
    const all = lines.join('\n');
    let m = all.match(/(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})/), y, mo, d;
    if (m) [, y, mo, d] = m; else if ((m = all.match(/(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})/))) [, d, mo, y] = m;
    if (y && +mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) out.date = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const tm = all.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)(?:[:.][0-5]\d)?\s*(am|pm|ص|م)?(?!\d)/i);
    if (tm && !/\d[.]\d{3}\b/.test(tm[0])) {
      let hh = +tm[1]; const ap = (tm[3] || '').toLowerCase();
      if ((ap === 'pm' || ap === 'م') && hh < 12) hh += 12; if ((ap === 'am' || ap === 'ص') && hh === 12) hh = 0;
      out.time = String(hh).padStart(2, '0') + ':' + tm[2];
    }
    m = all.match(/(?:invoice|receipt|bill|رقم الفاتورة|فاتورة رقم)\s*(?:no\.?|#|:)?\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{2,})/i) || all.match(/\b([A-Z]{2,4}-\d[\d-]{2,})\b/);
    if (m && /\d/.test(m[1])) out.number = m[1];
    const totals = lines.filter(l => TOTAL.test(l) && !/sub\s*-?total|قبل|ضريب|vat/i.test(l)).flatMap(money);
    const nums = lines.flatMap(money);
    if (totals.length) out.total = Math.max(...totals); else if (nums.length) out.total = Math.max(...nums);
    for (const l of lines) {
      if (TOTAL.test(l) || SKIP.test(l) || /\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/.test(l)) continue;
      const p = money(l); if (!p.length) continue;
      let name = l.replace(/\d+[.,]\d{2,3}/g, '').replace(/(ر\.ع\.?|OMR|RO)\b/gi, ''), qty = 1;
      const qm = name.match(/(?:[x×]\s*(\d{1,2})\b)|(?:\b(\d{1,2})\s*[x×])/i);
      if (qm) { qty = +(qm[1] || qm[2]) || 1; name = name.replace(qm[0], ''); }
      name = name.replace(/[^\p{L}\p{N} %.-]/gu, ' ').replace(/\s+/g, ' ').trim();
      if ((name.match(/\p{L}/gu) || []).length < 2) continue;
      out.items.push({ name: name.slice(0, 60), qty, price: Math.round(p[p.length - 1] / qty * 1000) / 1000 });
    }
    if (/cash|نقد/i.test(all) && !/visa|card|بطاقة/i.test(all)) out.payment = 'cash';
    return out;
  }
  window.parseReceipt = parseReceipt;

  document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id), form = $('cv-form'), drop = $('drop'), file = $('file'), f = n => form.elements[n];
    let busy = false, statusKey = '', raf = 0, saving = false, source = 'manual';
    const setStatus = k => { statusKey = k; $('status').textContent = k ? E.t(k) : ''; };
    const label = () => { $('save').textContent = E.t(saving ? 'saving' : E.user ? 'save' : 'loginToSave'); };

    function addItem(it = { name: '', qty: 1, price: '' }) {
      const row = document.createElement('div'); row.className = 'item';
      row.innerHTML = '<input class="n" maxlength="60" data-i18n-aria="colItem" data-i18n-ph="colItem"><input class="q" type="number" min="1" step="1" data-i18n-aria="colQty"><input class="p" type="number" min="0" step="0.001" data-i18n-aria="colPrice" data-i18n-ph="colPrice"><button type="button" data-i18n-aria="removeItem">×</button>';
      row.querySelector('.n').value = it.name; row.querySelector('.q').value = it.qty; row.querySelector('.p').value = it.price;
      row.querySelector('button').onclick = () => { row.remove(); check(); };
      $('items').appendChild(row); E.translate(row);
    }
    const items = () => [...$('items').children].map(r => ({ name: r.querySelector('.n').value.trim(), qty: +r.querySelector('.q').value || 1, price: +r.querySelector('.p').value || 0 })).filter(i => i.name);
    function check() {
      const its = items(), sum = its.reduce((s, i) => s + i.qty * i.price, 0);
      $('mismatch').textContent = its.length && Math.abs(sum - +f('total').value) > .005 ? `${E.t('mismatch')} (${sum.toFixed(3)})` : '';
    }
    function fill(d) {
      form.hidden = false; $('items').innerHTML = ''; $('cv-err').textContent = '';
      ['store', 'date', 'time', 'number', 'total', 'payment'].forEach(k => f(k).value = d[k] ?? '');
      f('vatRate').value = d.vatRate ?? 5;
      (d.items && d.items.length ? d.items : [undefined]).forEach(addItem); label(); check();
    }

    /* نفس أنيميشن الماسح: خط يمسح الصورة وتتطاير منه الجزيئات */
    function animate() {
      const c = $('pfx'), ctx = c.getContext('2d'), img = $('pimg'), line = drop.querySelector('.pline');
      const w = c.width = img.clientWidth, h = c.height = img.clientHeight, cols = ['#4C1D95', '#6D28D9', '#7C3AED', '#A78BFA', '#DDD6FE'];
      drop.classList.add('scanning'); cancelAnimationFrame(raf);
      (function tick(t) {
        if (!busy) { drop.classList.remove('scanning'); ctx.clearRect(0, 0, w, h); return; }
        const x = E.reduced ? w / 2 : (Math.sin((t || 0) / 900 - Math.PI / 2) + 1) / 2 * w;
        line.style.transform = `translateX(${x}px)`; ctx.clearRect(0, 0, w, h);
        for (let gx = 0; gx < 30; gx++) for (let y = 0; y < h; y += 4) {
          if (Math.random() > Math.pow(1 - gx / 30, 1.7) * .75) continue;
          ctx.fillStyle = cols[Math.random() * cols.length | 0]; const s = 1 + Math.random() * 1.8; ctx.fillRect(x + gx * 3, y + Math.random() * 2, s, s);
        }
        if (!E.reduced) raf = requestAnimationFrame(tick);
      })(0);
    }

    async function read(img) {
      if (!img || busy) return;
      if (!img.type.startsWith('image/') || img.size > 10 * 1024 * 1024) return setStatus('badFile');
      busy = true; form.hidden = true; $('raw').hidden = true; $('choose').disabled = $('manual').disabled = true;
      const pimg = $('pimg');
      if (pimg.src) URL.revokeObjectURL(pimg.src);
      pimg.src = URL.createObjectURL(img); $('drop-empty').hidden = true; $('preview').hidden = false;
      setStatus('reading'); $('prog').hidden = false; $('prog').value = 0;
      let worker;
      try {
        await pimg.decode(); animate();
        if (!window.Tesseract) throw new Error('ocr unavailable');
        worker = await Tesseract.createWorker(['ara', 'eng'], 1, { logger: m => { if (m.status === 'recognizing text') $('prog').value = m.progress; } });
        const { data } = await worker.recognize(img);
        $('raw').hidden = false; $('raw').querySelector('pre').textContent = data.text;
        if (!data.text.trim()) throw new Error('empty');
        fill(parseReceipt(data.text)); source = 'scan'; setStatus('readOk');
      } catch (e) { console.warn(e); source = 'manual'; fill({ payment: 'card' }); setStatus('readFail'); }
      finally { if (worker) worker.terminate(); busy = false; $('prog').hidden = true; $('choose').disabled = $('manual').disabled = false; drop.classList.remove('scanning'); $('pfx').width = 0; }
    }

    $('choose').onclick = () => file.click();
    drop.onclick = () => { if (!busy) file.click(); };
    file.onchange = () => { read(file.files[0]); file.value = ''; };
    ['dragover', 'dragleave', 'drop'].forEach(n => drop.addEventListener(n, e => { e.preventDefault(); drop.classList.toggle('over', n === 'dragover'); if (n === 'drop') read(e.dataTransfer.files[0]); }));
    $('manual').onclick = () => { source = 'manual'; setStatus(''); fill({ payment: 'card', date: new Date().toLocaleDateString('en-CA'), time: E.nowTime() }); f('store').focus(); };
    $('add-item').onclick = () => addItem();
    form.addEventListener('input', check);

    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const d = { store: f('store').value.trim(), date: f('date').value, time: f('time').value, number: f('number').value.trim(), payment: f('payment').value, total: +f('total').value, vatRate: +f('vatRate').value || 0, items: items(), source };
      if (!d.store || !d.date || !(d.total > 0)) return $('cv-err').textContent = E.t('needFields');
      if (!E.user) {
        try { sessionStorage.setItem('edv-draft', JSON.stringify(d)); } catch (e) {}
        return location.href = 'login.html?next=convert.html';
      }
      saving = true; $('save').disabled = true; label();
      try {
        const ref = await E.data.add(E.makeInvoice(d));
        try { sessionStorage.removeItem('edv-draft'); } catch (e) {}
        location.href = 'invoice.html?id=' + ref.id;
      } catch (e) { $('cv-err').textContent = E.err(e); saving = false; $('save').disabled = false; label(); }
    });
    document.addEventListener('langchange', () => { setStatus(statusKey); label(); check(); });
    let draftDone = false;
    E.onUser(() => {
      label();
      if (draftDone) return; draftDone = true;
      try { const s = sessionStorage.getItem('edv-draft'); if (s) fill(JSON.parse(s)); } catch (e) {}
    });
  });
})();

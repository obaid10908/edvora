document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id') || '', box = document.getElementById('invoice'), esc = E.esc;
  let inv = null, loaded = false;
  function render() {
    if (!loaded) return;
    if (!inv) return box.innerHTML = `<p class="panel">${E.t('notFound')}</p>`;
    const items = inv.items || [];
    box.innerHTML = `<article class="panel receipt">
      <header><div><h1>${esc(inv.store)}</h1><span class="muted">${E.t('eReceipt')}${inv.source === 'sample' ? `<span class="tag">${E.t('sample')}</span>` : ''}</span></div><img src="assets/logo.svg" width="48" height="48" alt="Edvora"></header>
      <dl class="meta"><div><dt>${E.t('dNo')}</dt><dd><bdi>${esc(inv.number)}</bdi></dd></div><div><dt>${E.t('dDate')}</dt><dd><bdi>${esc(E.date(inv.date))}</bdi></dd></div>${inv.time ? `<div><dt>${E.t('dTime')}</dt><dd><bdi>${esc(E.time(inv.time))}</bdi></dd></div>` : ''}<div><dt>${E.t('dPay')}</dt><dd>${E.t(inv.payment === 'cash' ? 'pay_cash' : 'pay_card')}</dd></div></dl>
      ${items.length ? `<div class="scroll"><table><thead><tr><th>${E.t('colItem')}</th><th>${E.t('colQty')}</th><th>${E.t('colPrice')}</th><th>${E.t('colTotal')}</th></tr></thead><tbody>${items.map(x => `<tr><td>${esc(x.name)}</td><td>${+x.qty}</td><td>${(+x.price).toFixed(3)}</td><td>${(x.qty * x.price).toFixed(3)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="totals"><div><span>${E.t('subtotal')}</span><span>${E.money(inv.subtotal)}</span></div><div><span>${E.t('vat')} (${+inv.vatRate}%)</span><span>${E.money(inv.vat)}</span></div><div><span>${E.t('grand')}</span><span>${E.money(inv.total)}</span></div></div>
    </article>
    <div class="row noprint" style="margin-top:16px"><button class="btn" id="pdf">${E.t('dlPdf')}</button><button class="btn ghost" id="json">${E.t('dlJson')}</button><button class="btn ghost" id="del">${E.t('del')}</button></div>
    <p class="muted noprint" style="margin-top:8px">${E.t('pdfHint')}</p>`;
    document.getElementById('pdf').onclick = () => { const t = document.title; document.title = inv.number; print(); document.title = t; };
    document.getElementById('json').onclick = () => {
      const { createdAt, id: _, ...data } = inv, a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = String(inv.number).replace(/[^\w-]/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    document.getElementById('del').onclick = () => { if (confirm(E.t('delAsk'))) E.data.remove(inv.id).then(() => location.href = 'dashboard.html').catch(e => E.toast(E.err(e))); };
  }
  document.addEventListener('langchange', render);
  E.onUser(u => {
    if (!u) return;
    (/^[A-Za-z0-9_-]+$/.test(id) ? E.data.get(id) : Promise.resolve(null)).then(d => { inv = d; loaded = true; render(); }).catch(e => { loaded = true; render(); E.toast(E.err(e)); });
  });
});

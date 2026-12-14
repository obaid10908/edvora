document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id), esc = E.esc;
  let all = [], loaded = false;
  const row = i => `<li><a href="invoice.html?id=${encodeURIComponent(i.id)}"><b aria-hidden="true">${esc((i.store || '?').charAt(0))}</b><span class="grow"><span>${esc(i.store)}${i.source === 'sample' ? `<span class="tag">${E.t('sample')}</span>` : ''}</span><small><bdi>${esc(i.number)}</bdi> · <bdi>${esc(E.date(i.date))}</bdi>${i.time ? ` · <bdi>${esc(E.time(i.time))}</bdi>` : ''}</small></span><strong>${esc(E.money(i.total))}</strong></a></li>`;

  function render() {
    $('hello').textContent = E.t('hello') + (E.user && E.user.displayName ? '، ' + E.user.displayName : '');
    if (E.lang === 'en') $('hello').textContent = $('hello').textContent.replace('،', ',');
    if (!loaded) return;
    const month = new Date().toLocaleDateString('en-CA').slice(0, 7), sum = a => E.r3(a.reduce((s, i) => s + (+i.total || 0), 0));
    $('s-count').textContent = all.length; $('s-total').textContent = E.money(sum(all));
    $('s-month').textContent = E.money(sum(all.filter(i => (i.date || '').startsWith(month))));
    $('del-sample').hidden = !all.some(i => i.source === 'sample');
    $('add-sample').hidden = all.length > 0;
    const months = [...Array(6)].map((_, k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + k); return d; });
    const totals = months.map(d => sum(all.filter(i => (i.date || '').startsWith(d.toLocaleDateString('en-CA').slice(0, 7)))));
    const max = Math.max(1, ...totals);
    $('bars').innerHTML = months.map((d, k) => `<div><span>${totals[k].toFixed(1)}</span><i style="height:${totals[k] / max * 80}%"></i><span>${d.toLocaleDateString(E.lang === 'ar' ? 'ar-OM' : 'en-GB', { month: 'short' })}</span></div>`).join('');
    $('latest').innerHTML = all.slice(0, 4).map(row).join('') || `<li class="empty muted">${E.t('emptyT')}</li>`;
    const sel = $('f-store').value;
    $('f-store').innerHTML = `<option value="">${E.t('allStores')}</option>` + [...new Set(all.map(i => i.store))].map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    $('f-store').value = sel;
    filter();
  }
  function filter() {
    const q = $('q').value.trim().toLowerCase(), s = $('f-store').value, from = $('from').value, to = $('to').value;
    const list = all.filter(i => (!q || (i.number + ' ' + i.store).toLowerCase().includes(q)) && (!s || i.store === s) && (!from || i.date >= from) && (!to || i.date <= to));
    $('count').textContent = all.length ? `${E.t('results')}: ${list.length} / ${all.length}` : '';
    $('rows').innerHTML = list.map(row).join('') || `<li class="empty"><strong>${E.t(all.length ? 'noMatch' : 'emptyT')}</strong>${all.length ? '' : `<p>${E.t('emptyH')}</p>`}</li>`;
  }
  const load = () => E.data.list().then(l => { all = l; loaded = true; render(); }).catch(e => { loaded = true; render(); E.toast(E.err(e)); });

  ['q', 'f-store', 'from', 'to'].forEach(id => $(id).addEventListener('input', filter));
  $('reset').onclick = () => { ['q', 'f-store', 'from', 'to'].forEach(id => $(id).value = ''); filter(); };
  $('add-sample').onclick = async ev => {
    ev.target.disabled = true;
    const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
    const S = [['مقهى النخيل', 2, 'لاتيه', 2, 1.8, '09:41'], ['صيدلية النور', 6, 'فيتامين سي', 1, 4.5, '17:12'], ['سوق مسقط', 19, 'أرز 5 كجم', 1, 3.2, '19:26'], ['الخليج للإلكترونيات', 41, 'سماعات', 1, 18.5, '13:05'], ['محطة الواحة', 70, 'وقود 95', 1, 8, '07:55']];
    try {
      for (const [store, ago, name, qty, price, time] of S) await E.data.add(E.makeInvoice({ store, date: day(ago), time, payment: 'card', items: [{ name, qty, price }], total: qty * price, source: 'sample' }));
    } catch (e) { E.toast(E.err(e)); }
    ev.target.disabled = false; load();
  };
  $('del-sample').onclick = async () => {
    try { await Promise.all(all.filter(i => i.source === 'sample').map(i => E.data.remove(i.id))); } catch (e) { E.toast(E.err(e)); }
    load();
  };
  document.addEventListener('langchange', render);
  E.onUser(u => { if (u) { render(); load(); } });
});

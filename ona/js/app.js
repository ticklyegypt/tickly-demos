/* ONA — the app screens */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = window.IC;
  window.LANG = 'ar';
  window.t = (k, v) => { let s = (I18N[LANG] && I18N[LANG][k]) || I18N.ar[k] || k; if (v) Object.keys(v).forEach(x => s = s.replace('{' + x + '}', v[x])); return s; };
  const t = window.t;
  const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  window.fmtNum = (v) => (Math.abs(v) < 100 && Math.abs(v - Math.round(v)) > 0.004 ? nf2 : nf0).format(v || 0); // whole pounds for totals; shared discounts no longer show as .15
  window.fmtMoney = (v) => fmtNum(v) + ' ' + t('cur');
  const money = (v) => '<span class="num">' + fmtNum(v) + '</span> <small>' + t('cur') + '</small>';
  const loc = () => LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  window.fmtDate = (iso, time) => { const d = new Date(iso); const o = { day: 'numeric', month: 'short', year: 'numeric' }; if (time) { o.hour = 'numeric'; o.minute = '2-digit'; } return new Intl.DateTimeFormat(loc(), o).format(d); };
  const fmtTime = (iso) => new Intl.DateTimeFormat(loc(), { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
  window.fmtMonth = (mk) => { const [y, m] = mk.split('-').map(Number); return new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1)); };
  const fmtMonthShort = (d) => new Intl.DateTimeFormat(loc(), { month: 'short' }).format(d);
  const catName = (id) => { const c = ST.settings.categories.find(x => x.id === id); return c ? (c[LANG] || c.ar || c.en) : ''; };
  const vib = (n) => { try { navigator.vibrate && navigator.vibrate(n || 12); } catch (e) { } };

  const CHANNELS = [['instagram', 'ig'], ['whatsapp', 'wa'], ['store', 'store'], ['facebook', 'fb'], ['tiktok', 'tiktok'], ['other', 'dots']];
  const PAYS = [['cash', 'cash'], ['instapay', 'zap'], ['wallet', 'phone'], ['card', 'card'], ['cod', 'truck'], ['other', 'dots']];
  const EXTYPES = [['packaging', 'box'], ['delivery', 'truck'], ['ads', 'megaphone'], ['materials', 'scissors'], ['bazaar', 'tent'], ['other', 'dots']];
  const METALS = ['gold', 'silver', 'rose', 'other'];
  const COLORS = ['#B48A45', '#2A231C', '#D9B874', '#8A7F72', '#C9A15A', '#E6CB8B', '#6E5A3E'];

  const A = window.A = { cart: [], period: 'this_month', custom: null, pfilter: 'all', psort: 'new', q: '', sq: '', scat: 'all', rq: '', rper: 'all', eper: 'this_month', lfilter: 'all' };

  /* ---------------- shell ---------------- */
  function applyLangTheme() {
    LANG = ST.settings.lang || 'ar';
    document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    let th = ST.settings.theme || 'light';
    if (th === 'auto') th = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = th;
    $('meta[name=theme-color]').setAttribute('content', th === 'dark' ? '#12100D' : '#FBF7EF');
  }
  function toast(msg, icon) {
    $$('.toast').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = (IC[icon || 'check']) + '<span>' + esc(msg) + '</span>';
    document.body.appendChild(d); setTimeout(() => d.remove(), 2400);
  }
  A.toast = toast;
  const DESK = () => matchMedia('(min-width: 1024px)').matches;
  A.isDesk = DESK;
  // Tickly signature (maker credit)
  try { const k = new URLSearchParams(location.search).get('tk'); if (/^[abc]$/.test(k || '')) document.documentElement.dataset.tk = k; } catch (e) { }
  function tk() {
    return '<span class="tk-by">' + t('made_by_label') + '</span>' +
      '<span class="tk" dir="ltr"><img class="tk-m" src="img/tickly-mark.png" alt="" aria-hidden="true">' +
      '<i class="tk-w" role="img" aria-label="Tickly"></i></span>';
  }
  function nav() {
    const r = (location.hash.slice(2) || 'home').split('/')[0];
    const desk = DESK(); const deskOwn = ['receipts', 'restock'];
    const deskOwn2 = { orders: 'orders', order: 'orders', owed: 'orders', profit: 'profit', bazaar: 'bazaar', event: 'bazaar' };
    let tab = { home: 'home', products: 'products', product: 'products', sell: 'sell', expenses: 'expenses' }[r] || 'more';
    if (desk && deskOwn.includes(r)) tab = r;
    if (desk && deskOwn2[r]) tab = deskOwn2[r];
    const b = (id, ic, label, cls) => '<button class="' + (cls || '') + (tab === id ? ' on' : '') + '" onclick="A.go(\'' + id + '\')">' + IC[ic] + '<span>' + t(label) + '</span></button>';
    return '<nav class="tabs"><div class="dk dk-brand"><img src="img/logo-word.png" alt="ONA"></div>' + b('home', 'home', 'nav_home') + b('products', 'gem', 'nav_products') +
      '<button class="sellbtn ' + (tab === 'sell' ? 'on' : '') + '" onclick="A.go(\'sell\')"><i>' + IC.bag + '</i><span>' + t('nav_sell') + '</span></button>' +
      b('expenses', 'wallet', 'nav_expenses') + b('orders', 'inbox', 'nav_orders', 'dk') + b('receipts', 'receipt', 'sales_history', 'dk') + b('profit', 'trend', 'nav_profit', 'dk') + b('bazaar', 'tent', 'nav_bazaar', 'dk') + b('restock', 'truck', 'nav_restock', 'dk') + b('more', 'grid', 'nav_more') +
      '<div class="dk dk-foot"><button class="iconbtn" title="' + esc(t('theme')) + '" onclick="A.toggleTheme()">' + IC.moon + '</button><button class="iconbtn" title="' + esc(t('language')) + '" onclick="A.setLang(\'' + (LANG === 'ar' ? 'en' : 'ar') + '\')">' + IC.globe + '</button><button class="iconbtn" title="' + esc(t('settings')) + '" onclick="A.go(\'settings\')">' + IC.cog + '</button>' + syncDot() + '</div></nav>';
  }
  try { matchMedia('(min-width: 1024px)').addEventListener('change', () => { if (!sheets.length && $('#app .screen')) render(); }); } catch (e) { }
  A.go = (r) => { vib(6); if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; };
  function demoBanner() { return ST.settings.demo ? '<div class="demo">' + IC.sparkle.replace('<svg', '<svg width="18" height="18"') + '<b>' + t('demo_banner') + '</b><button onclick="A.clearAll(true)">' + t('demo_clear') + '</button></div>' : ''; }
  function syncDot() { if (!DB.signedIn()) return ''; return '<span class="syncdot ' + DB.status + '" title="' + esc(t(DB.status === 'synced' ? 'synced' : DB.status === 'syncing' ? 'syncing' : 'offline')) + '"></span>'; }
  function header(title, opts) {
    opts = opts || {};
    return '<div class="top">' + (opts.back ? '<button class="iconbtn" onclick="history.back()">' + IC.back.replace('<svg', LANG === 'ar' ? '<svg style="transform:scaleX(-1)"' : '<svg') + '</button>' : '') +
      '<div style="flex:1;min-width:0"><h1>' + title + '</h1>' + (opts.sub ? '<div class="sub">' + opts.sub + '</div>' : '') + '</div>' + (opts.right || '') + '</div>';
  }
  function img(key, cls) { return '<img ' + (cls ? 'class="' + cls + '" ' : '') + 'data-blob="' + esc(key) + '" alt="" loading="lazy" style="opacity:0;transition:opacity .25s">'; }
  function productThumb(p, size) { const ph = (p.photos || [])[0]; return ph ? img((size === 'full' ? 'photo:' : 'thumb:') + ph) : '<div class="ph-empty">' + IC.gem + '</div>'; }
  async function hydrate(root) {
    for (const el of $$('img[data-blob]', root || document)) {
      if (el.dataset.done) continue; el.dataset.done = 1;
      DB.blob(el.dataset.blob).then(v => { if (v) { el.src = v; el.onload = () => el.style.opacity = 1; } else el.replaceWith(Object.assign(document.createElement('div'), { className: 'ph-empty', innerHTML: IC.gem })); });
    }
  }

  /* ---------------- sheets ---------------- */
  const sheets = [];
  function openSheet(o) {
    const ov = document.createElement('div'); ov.className = 'overlay';
    const sh = document.createElement('div'); sh.className = 'sheet' + (o.full ? ' full' : '');
    sh.innerHTML = '<div class="grab"></div><div class="sh"><h2>' + (o.title || '') + '</h2><button class="iconbtn" data-close>' + IC.x + '</button></div><div class="sb">' + (o.body || '') + '</div>' + (o.foot ? '<div class="sf">' + o.foot + '</div>' : '');
    document.body.append(ov, sh); document.body.style.overflow = 'hidden';
    const rec = { ov, sh, onClose: o.onClose };
    ov.onclick = () => closeSheet(); $('[data-close]', sh).onclick = () => closeSheet();
    sheets.push(rec); hydrate(sh);
    history.pushState({ sheet: sheets.length }, '');
    return sh;
  }
  function closeSheet(fromPop) {
    const rec = sheets.pop(); if (!rec) return;
    rec.ov.classList.add('closing'); rec.sh.classList.add('closing');
    setTimeout(() => { rec.ov.remove(); rec.sh.remove(); if (!sheets.length) document.body.style.overflow = ''; }, 220);
    rec.onClose && rec.onClose();
    if (!fromPop) { A._skipPop = true; history.back(); }
  }
  A.closeSheet = () => closeSheet();
  window.addEventListener('popstate', () => { if (A._skipPop) { A._skipPop = false; return; } if (sheets.length) closeSheet(true); });
  function confirmSheet(title, msg, okLabel, danger) {
    return new Promise(res => {
      let done = false;
      const sh = openSheet({ title, body: '<p class="muted" style="margin:0 0 6px">' + esc(msg) + '</p>', foot: '<div class="btnrow"><button class="btn" data-n>' + t('cancel') + '</button><button class="btn ' + (danger ? 'dark' : 'primary') + '" data-y>' + esc(okLabel || t('confirm')) + '</button></div>', onClose: () => { if (!done) res(false); } });
      $('[data-y]', sh).onclick = () => { done = true; res(true); closeSheet(); };
      $('[data-n]', sh).onclick = () => closeSheet();
    });
  }

  /* ---------------- router ---------------- */
  function render() {
    applyLangTheme();
    const parts = (location.hash.slice(2) || 'home').split('/');
    const r = parts[0];
    const app = $('#app');
    if (!ST.settings.onboarded && !ST.P.length) { app.innerHTML = welcome(); return; }
    let html = '';
    try {
      if (r === 'home') html = home();
      else if (r === 'products') html = products();
      else if (r === 'product') html = productPage(parts[1]);
      else if (r === 'sell') html = sell();
      else if (r === 'expenses') html = expenses();
      else if (r === 'more') html = more();
      else if (r === 'receipts') html = receipts();
      else if (r === 'restock') html = restock();
      else if (r === 'activity') html = activity();
      else if (r === 'settings') html = settings();
      else if (window.ROUTES && ROUTES[r]) html = ROUTES[r](parts);
      else html = home();
    } catch (e) { console.error(e); html = '<div class="screen"><div class="empty">' + esc(e.message) + '</div></div>'; }
    app.innerHTML = html + nav() + (r === 'sell' ? cartBar() : r === 'bazaar' && A.bzCartBar ? A.bzCartBar() : '');
    hydrate(app);
    if (A._scrollTop) { window.scrollTo(0, 0); const sc = $('.screen', app); if (sc) sc.classList.add('enter'); }
  }
  A.render = render;
  window.addEventListener('hashchange', () => { while (sheets.length) { const rec = sheets.pop(); rec.ov.remove(); rec.sh.remove(); } document.body.style.overflow = ''; A._scrollTop = true; render(); A._scrollTop = false; });

  /* ---------------- welcome ---------------- */
  function welcome() {
    return '<div class="welcome"><div class="langsw"><button class="chip" onclick="A.setLang(\'' + (LANG === 'ar' ? 'en' : 'ar') + '\')">' + (LANG === 'ar' ? 'English' : 'العربية') + '</button></div>' +
      '<img src="img/logo-full.png" alt="ONA"><h1>' + t('welcome_title') + '</h1><p>' + t('welcome_sub') + '</p>' +
      '<button class="wopt primary" onclick="A.startDemo()"><i>' + IC.sparkle + '</i><div><b>' + t('welcome_demo') + '</b><span>' + t('welcome_demo_sub') + '</span></div></button>' +
      '<button class="wopt" onclick="A.startEmpty()"><i>' + IC.plus + '</i><div><b>' + t('welcome_empty') + '</b><span>' + t('welcome_empty_sub') + '</span></div></button>' +
      '<div class="credit">' + tk() + '</div></div>';
  }
  A.setLang = async (l) => { await ST.saveSettings({ lang: l }); render(); };
  A.startDemo = async () => {
    $('#app').innerHTML = '<div class="boot"><div class="center"><img src="img/logo-mark.png" style="width:120px;margin:0 auto 18px"><div class="muted" id="prog">' + t('generating') + '</div></div></div>';
    await seedDemo(p => { const e = $('#prog'); if (e) e.textContent = t('generating') + ' ' + Math.round(p * 100) + '%'; });
    await ST.load(); location.hash = '#/home'; render();
  };
  A.startEmpty = async () => { await ST.saveSettings({ onboarded: true, demo: false }); location.hash = '#/home'; render(); };

  /* ---------------- dashboard ---------------- */
  function periodChips(cur, fn, list) {
    return '<div class="chips">' + (list || ['today', 'd7', 'this_month', 'last_month', 'this_year', 'custom']).map(k => '<button class="chip ' + (cur === k ? 'on' : '') + '" onclick="' + fn + '(\'' + k + '\')">' + t(k) + '</button>').join('') + '</div>';
  }
  function delta(cur, prev, light, invert) {
    if (!prev) return ''; const d = (cur - prev) / Math.abs(prev) * 100; if (!isFinite(d)) return '';
    const good = invert ? d <= 0 : d >= 0;
    return '<span class="delta ' + (light ? 'light ' : '') + (good ? '' : 'down') + '"><span class="num">' + (d >= 0 ? '▲' : '▼') + ' ' + Math.abs(d).toFixed(0) + '%</span></span>';
  }
  function curRange() { return ST.range(A.period, A.custom); }
  function home() {
    const r = curRange(); const st = ST.stats(r); const pv = ST.stats(ST.prevRange(r)); const stock = ST.stockStats(); const prof = ST.canSeeProfit();
    const hr = new Date().getHours(); const greet = t(hr < 12 ? 'good_morning' : 'good_evening');
    const rangeLbl = A.period === 'custom' ? fmtDate(new Date(r.from).toISOString()) + ' – ' + fmtDate(new Date(r.to - 1).toISOString()) : t(A.period);
    let h = '<div class="screen">' + '<div class="top"><img class="brandmark" src="img/logo-word.png" alt="ONA"><div class="dk-greet"><h1>' + greet + '</h1><div class="sub">' + fmtDate(new Date().toISOString()) + '</div></div><div style="flex:1"></div>' + syncDot() + '<button class="iconbtn" onclick="A.toggleTheme()">' + IC.moon + '</button><button class="iconbtn" onclick="A.go(\'receipts\')">' + IC.receipt + '</button></div>' +
      demoBanner() + '<div class="m-greet" style="margin:-2px 2px 12px"><div class="muted" style="font-size:13px">' + greet + ' · ' + fmtDate(new Date().toISOString()) + '</div></div>' +
      (A.homeExtras ? A.homeExtras() : '') + periodChips(A.period, 'A.setPeriod') + '<div class="dash"><div class="d d-hero">';
    h += '<div class="hero"><svg class="spark" viewBox="0 0 24 24" fill="none" stroke="#E6CB8B" stroke-width=".6"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 18M15 3l-3 18"/></svg>' +
      '<div class="lbl">' + (prof ? t('net_profit') : t('revenue')) + ' · ' + rangeLbl + ' ' + delta(prof ? st.net : st.revenue, prof ? pv.net : pv.revenue) + '</div>' +
      '<div class="big"><span class="num">' + fmtNum(prof ? st.net : st.revenue) + '</span> <small>' + t('cur') + '</small></div>' +
      '<div class="row"><div>' + t('revenue') + '<b class="num">' + fmtNum(st.revenue) + '</b></div><div>' + t('expenses') + '<b class="num">' + fmtNum(st.expenses) + '</b></div><div>' + t('orders') + '<b class="num">' + st.orders + '</b></div></div></div></div>';
    const kpi = (ic, l, v, s) => '<div class="kpi"><div class="l"><span class="ic">' + IC[ic] + '</span>' + l + '</div><div class="v">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '</div>';
    h += '<div class="d d-kpis"><div class="kpis">' +
      (prof ? kpi('trend', t('gross_profit'), money(st.gross), t('margin') + ' <span class="num">' + Math.round(st.margin * 100) + '%</span> ' + delta(st.gross, pv.gross, true)) : '') +
      (prof ? kpi('coins', t('cogs'), money(st.cogs), '') : '') +
      kpi('gem', t('pieces_sold'), '<span class="num">' + st.pieces + '</span>', delta(st.pieces, pv.pieces, true)) +
      kpi('bag', t('avg_order'), money(st.avg), delta(st.avg, pv.avg, true)) +
      kpi('tag', t('discounts'), money(st.discounts), '') +
      kpi('return', t('returns'), money(st.returns), '<span class="num">' + st.returnsCount + '</span> ' + t('pieces')) + '</div></div>';
    // monthly chart (desktop puts stock value + channels beside it)
    h += '<div class="d d-chart"><div class="card"><h3>' + t('monthly') + '</h3>' + monthlyChart(ST.monthly(12), prof) + '<div class="legend"><span><i style="background:linear-gradient(#E6CB8B,#A97E3A)"></i>' + t('revenue') + '</span>' + (prof ? '<span><i style="background:var(--ink)"></i>' + t('net_profit') + '</span>' : '') + '<span><i style="background:#D9CDB8"></i>' + t('expenses') + '</span></div></div></div><div class="d d-side">';
    // stock value
    h += '<div class="card"><h3><span class="grow">' + t('stock_value') + '</span><small><span class="num">' + stock.pieces + '</span> ' + t('pieces_in_stock') + '</small></h3>' +
      '<div class="two"><div><div class="muted" style="font-size:12.5px">' + t('at_price') + '</div><div style="font-size:22px;font-weight:700">' + money(stock.retail) + '</div></div>' +
      (prof ? '<div><div class="muted" style="font-size:12.5px">' + t('at_cost') + '</div><div style="font-size:22px;font-weight:700">' + money(stock.cost) + '</div></div>' : '') + '</div>' +
      (prof ? '<div class="calc" style="margin:14px 0 0"><div>' + t('expected_profit') + '<b class="num">' + fmtMoney(stock.potential) + '</b></div><div>' + t('margin') + '<b class="num">' + (stock.retail ? Math.round(stock.potential / stock.retail * 100) : 0) + '%</b></div></div>' : '') + '</div>';
    // channels
    h += '<div class="card"><h3>' + t('by_channel') + '</h3>' + donut(st.byChannel, k => t('ch_' + k)) + '</div></div>';
    // best sellers
    h += '<div class="d d-half"><div class="section-title"><span>' + t('best_sellers') + '</span></div>';
    h += st.best.length ? '<div class="list">' + st.best.slice(0, 5).map((b, i) => '<button class="li" onclick="A.go(\'product/' + b.pid + '\')"><span class="rank">' + (i + 1) + '</span><div class="thumb">' + (b.photo ? img('thumb:' + b.photo) : '') + '</div><div class="t"><b>' + esc(b.name) + '</b><span><span class="num">' + b.qty + '</span> ' + t('pieces') + '</span></div><div class="e">' + money(b.revenue) + (prof ? '<span>' + t('profit') + ' <span class="num">' + fmtNum(b.profit) + '</span></span>' : '') + '</div></button>').join('') + '</div>' : '<div class="card muted center">' + t('no_sales') + '</div>';
    h += '</div>';
    // low stock
    const low = stock.out.concat(stock.low);
    h += '<div class="d d-half"><div class="section-title"><span>' + t('low_stock_list') + '</span>' + (low.length ? '<a onclick="A.go(\'restock\')">' + t('see_all') + '</a>' : '') + '</div>';
    h += low.length ? '<div class="list">' + low.slice(0, 5).map(p => productRow(p)).join('') + '</div>' : '<div class="card muted center" style="font-size:14px">' + IC.check.replace('<svg', '<svg width="18" style="vertical-align:-4px;color:var(--ok)"') + ' ' + t('all_good_stock') + '</div>';
    h += '</div>';
    // breakdowns
    h += '<div class="d d-third"><div class="card"><h3>' + t('by_category') + '</h3>' + bars(st.byCat, k => catName(k) || k, st.revenue) + '</div></div>';
    h += '<div class="d d-third"><div class="card"><h3>' + t('by_payment') + '</h3>' + bars(st.byPayment, k => t('pay_' + k), st.revenue) + '</div></div>';
    h += '<div class="d d-third"><div class="card"><h3><span class="grow">' + t('expense_breakdown') + '</span><small>' + money(st.expenses) + '</small></h3>' + bars(st.byExpType, k => t('ex_' + k), st.expenses) + '</div></div>';
    const slow = ST.slowMovers(30);
    if (slow.length) h += '<div class="d d-full"><div class="section-title"><span>' + t('slow_movers') + ' · <span style="font-weight:400">' + t('slow_hint') + '</span></span><a onclick="A.go(\'profit\')">' + t('nav_profit') + '</a></div><div class="list slowlist">' + slow.slice(0, 6).map(p => productRow(p)).join('') + '</div></div>';
    h += '</div><div class="credit" style="margin-top:28px">' + tk() + '</div>';
    return h + '</div>';
  }
  A.setPeriod = (k) => {
    if (k === 'custom') {
      const today = new Date().toISOString().slice(0, 10); const c = A.custom || { from: today.slice(0, 8) + '01', to: today };
      const sh = openSheet({ title: t('custom'), body: '<div class="two"><div class="field"><label>' + t('from') + '</label><input type="date" id="cf" value="' + c.from + '"></div><div class="field"><label>' + t('to') + '</label><input type="date" id="ct" value="' + c.to + '"></div></div>', foot: '<button class="btn primary block" id="ca">' + t('apply') + '</button>' });
      $('#ca', sh).onclick = () => { A.custom = { from: $('#cf', sh).value, to: $('#ct', sh).value }; A.period = 'custom'; closeSheet(); render(); };
      return;
    }
    A.period = k; render();
  };
  A.toggleTheme = async () => { const dark = document.documentElement.dataset.theme === 'dark'; await ST.saveSettings({ theme: dark ? 'light' : 'dark' }); render(); };
  function productRow(p) {
    const s = ST.stockOf(p); const st = ST.stockState(p);
    return '<button class="li" onclick="A.go(\'product/' + p.id + '\')"><div class="thumb">' + productThumb(p) + '</div><div class="t"><b>' + esc(p.name) + '</b><span>' + esc(p.sku) + ' · ' + esc(catName(p.cat)) + '</span></div><span class="badge ' + (st === 'ok' ? '' : st) + '"><span class="num">' + s + '</span> ' + t('pieces') + '</span></button>';
  }
  function monthlyChart(data, prof) {
    const W = 340, H = 170, pb = 22, pt = 10; const mx = Math.max(1, ...data.map(d => Math.max(d.revenue, d.expenses, d.net)));
    const mn = Math.min(0, ...data.map(d => d.net)); const span = mx - mn; const y = v => pt + (mx - v) / span * (H - pb - pt);
    const bw = W / data.length;
    let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" direction="ltr"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6CB8B"/><stop offset="1" stop-color="#A97E3A"/></linearGradient></defs>';
    s += '<line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--line2)"/>';
    data.forEach((d, i) => {
      const x = i * bw; const h1 = y(0) - y(d.revenue); const h2 = y(0) - y(d.expenses);
      s += '<rect x="' + (x + bw * .18) + '" y="' + y(d.revenue) + '" width="' + bw * .38 + '" height="' + Math.max(h1, 1) + '" rx="3" fill="url(#gg)"/>';
      s += '<rect x="' + (x + bw * .58) + '" y="' + y(d.expenses) + '" width="' + bw * .22 + '" height="' + Math.max(h2, 1) + '" rx="2" fill="#D9CDB8" opacity=".8"/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(fmtMonthShort(d.date)) + '</text>';
    });
    if (prof) { const pts = data.map((d, i) => (i * bw + bw / 2) + ',' + y(d.net)).join(' '); s += '<polyline points="' + pts + '" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>'; data.forEach((d, i) => s += '<circle cx="' + (i * bw + bw / 2) + '" cy="' + y(d.net) + '" r="2.6" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/>'); }
    const last = data[data.length - 1]; s += '<text x="' + W + '" y="' + (y(mx) + 8) + '" text-anchor="end" style="font-size:10px">' + esc(fmtNum(mx)) + '</text>';
    return s + '</svg>';
  }
  function donut(map, labelFn) {
    const e = Object.entries(map).sort((a, b) => b[1] - a[1]); const tot = e.reduce((a, x) => a + x[1], 0);
    if (!tot) return '<div class="muted center" style="padding:10px">' + t('none') + '</div>';
    const cols = ['#B48A45', '#1F1A15', '#E6CB8B', '#8A7F72', '#D9B874', '#6E5A3E'];
    let a0 = -Math.PI / 2, s = '<svg viewBox="0 0 120 120">';
    e.forEach(([k, v], i) => { const a1 = a0 + v / tot * Math.PI * 2; const large = a1 - a0 > Math.PI ? 1 : 0; const r = 52, R2 = 60; const p = (a, rr) => (60 + Math.cos(a) * rr) + ' ' + (60 + Math.sin(a) * rr);
      if (e.length === 1) s += '<circle cx="60" cy="60" r="44" fill="none" stroke="' + cols[0] + '" stroke-width="22"/>';
      else s += '<path d="M' + p(a0, 55) + ' A55 55 0 ' + large + ' 1 ' + p(a1, 55) + ' L' + p(a1, 33) + ' A33 33 0 ' + large + ' 0 ' + p(a0, 33) + 'Z" fill="' + (k === 'whatsapp' ? '#2F9E62' : cols[i % cols.length]) + '" stroke="var(--card)" stroke-width="2"/>'; a0 = a1; });
    s += '</svg>';
    return '<div class="donutwrap">' + s + '<div class="lg">' + e.map(([k, v], i) => '<div><i style="background:' + (k === 'whatsapp' ? '#2F9E62' : cols[i % cols.length]) + '"></i><span>' + esc(labelFn(k)) + '</span><b class="num">' + Math.round(v / tot * 100) + '%</b></div>').join('') + '</div></div>';
  }
  function bars(map, labelFn, total) {
    const e = Object.entries(map).sort((a, b) => b[1] - a[1]);
    if (!e.length) return '<div class="muted center" style="padding:6px">' + t('none') + '</div>';
    return e.map(([k, v]) => '<div class="brow"><div class="h"><span>' + esc(labelFn(k)) + '</span><b>' + money(v) + '</b></div><div class="bar"><i style="width:' + (total ? Math.max(2, v / total * 100) : 0) + '%"></i></div></div>').join('');
  }

  /* ---------------- products ---------------- */
  function products() {
    let list = ST.P.slice();
    const q = A.q.trim().toLowerCase();
    if (q) list = list.filter(p => (p.name + ' ' + p.sku + ' ' + catName(p.cat)).toLowerCase().includes(q));
    if (A.pfilter === 'low') list = list.filter(p => ST.stockState(p) !== 'ok'); else if (A.pfilter !== 'all') list = list.filter(p => p.cat === A.pfilter);
    const sold = {}; if (A.psort === 'best') ST.SALES.forEach(s => s.items.forEach(i => sold[i.pid] = (sold[i.pid] || 0) + i.qty));
    list.sort(A.psort === 'name' ? (a, b) => a.name.localeCompare(b.name) : A.psort === 'stock' ? (a, b) => ST.stockOf(a) - ST.stockOf(b) : A.psort === 'best' ? (a, b) => (sold[b.id] || 0) - (sold[a.id] || 0) : (a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const total = ST.P.reduce((a, p) => a + (ST.isSet(p) ? 0 : ST.stockOf(p)), 0); // a set's pieces are already counted in their own products
    let h = '<div class="screen">' + header(t('products'), { sub: '<span class="num">' + ST.P.length + '</span> · <span class="num">' + total + '</span> ' + t('pieces_in_stock'), right: '<button class="iconbtn gold" onclick="A.editProduct()">' + IC.plus + '</button>' }) + demoBanner();
    h += '<div class="ptools"><div class="search">' + IC.search + '<input placeholder="' + t('search') + '" value="' + esc(A.q) + '" oninput="A.q=this.value;A.refreshGrid()"></div>';
    h += '<div class="chips">' + [['all', t('all')], ['low', t('low_stock')]].concat(ST.settings.categories.map(c => [c.id, c[LANG] || c.ar])).map(([k, l]) => '<button class="chip ' + (A.pfilter === k ? 'on' : '') + '" onclick="A.pfilter=\'' + k + '\';A.render()">' + esc(l) + '</button>').join('') + '</div>';
    h += '<div class="psort"><select class="chip" style="border:0;appearance:none;-webkit-appearance:none;padding-inline:14px" onchange="A.psort=this.value;A.render()">' + ['new', 'name', 'stock', 'best'].map(k => '<option value="' + k + '"' + (A.psort === k ? ' selected' : '') + '>' + t('sort') + ': ' + t('sort_' + k) + '</option>').join('') + '</select></div></div>';
    h += '<div id="pgrid">' + (DESK() && list.length ? productTable(list) : productGrid(list)) + '</div>';
    return h + '</div>';
  }
  function productGrid(list) {
    if (!list.length) return ST.P.length ? '<div class="empty">' + IC.search + '<b>' + t('none') + '</b></div>' : '<div class="empty">' + IC.gem + '<b>' + t('no_products') + '</b>' + t('no_products_sub') + '<div class="sp"></div><button class="btn primary" onclick="A.editProduct()">' + IC.plus + t('add_product') + '</button></div>';
    return '<div class="grid">' + list.map(p => { const s = ST.stockOf(p), st = ST.stockState(p); return '<button class="pcard" onclick="A.go(\'product/' + p.id + '\')"><div class="ph">' + productThumb(p) + (st !== 'ok' ? '<span class="badge ' + st + '">' + t(st === 'out' ? 'out_of_stock' : 'low_stock') + '</span>' : '') + '</div><div class="in"><div class="nm">' + esc(p.name) + '</div><div class="pr"><b>' + money(p.price) + '</b><span><span class="num">' + s + '</span> ' + t('pieces') + '</span></div></div></button>'; }).join('') + '</div>';
  }
  function productTable(list) {
    const prof = ST.canSeeProfit();
    const th = (l, cls) => '<th' + (cls ? ' class="' + cls + '"' : '') + '>' + l + '</th>';
    let h = '<div class="tablewrap"><table class="ptable"><thead><tr>' + th(t('product')) + th(t('sku')) + th(t('category')) + (prof ? th(t('cost'), 'n') : '') + th(t('price'), 'n') + (prof ? th(t('profit'), 'n') : '') + th(t('stock'), 'n') + th('', 'a') + '</tr></thead><tbody>';
    h += list.map(p => {
      const s = ST.stockOf(p), st = ST.stockState(p); const pc = ST.costOf(p); const pr = (+p.price || 0) - pc; const m = +p.price ? Math.round(pr / p.price * 100) : 0;
      const vn = ST.isSet(p) ? 0 : (p.variants || []).length;
      return '<tr onclick="A.go(\'product/' + p.id + '\')"><td><div class="pcell"><div class="thumb">' + productThumb(p) + '</div><div><b>' + esc(p.name) + '</b>' + (ST.isSet(p) ? '<span>' + t('set_of', { n: p.bundle.length }) + '</span>' : '') + (vn > 1 ? '<span><span class="num">' + vn + '</span> ' + t('variants_n') + '</span>' : '') + '</div></div></td>' +
        '<td class="muted"><span class="num">' + esc(p.sku) + '</span></td><td>' + esc(catName(p.cat)) + '</td>' +
        (prof ? '<td class="n">' + money(pc) + '</td>' : '') + '<td class="n"><b>' + money(p.price) + '</b></td>' +
        (prof ? '<td class="n">' + money(pr) + '<span class="sub"><span class="num">' + m + '%</span></span></td>' : '') +
        '<td class="n"><span class="badge ' + (st === 'ok' ? '' : st) + '"><span class="num">' + s + '</span> ' + t('pieces') + '</span></td>' +
        '<td class="a"><button class="btn sm primary" onclick="event.stopPropagation();A.quickSell(\'' + p.id + '\')">' + IC.bag + t('sell') + '</button></td></tr>';
    }).join('');
    return h + '</tbody></table></div>';
  }
  A.refreshGrid = () => { clearTimeout(A._qt); A._qt = setTimeout(() => { const y = scrollY; const caret = document.activeElement; render(); const inp = $('.search input'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } scrollTo(0, y); }, 180); };

  function productPage(id) {
    const p = ST.product(id); if (!p || p._del) return '<div class="screen">' + header('', { back: true }) + '<div class="empty">' + t('none') + '</div></div>';
    const prof = ST.canSeeProfit(); const so = ST.soldOf(p.id); const st = ST.stockState(p); const pc = ST.costOf(p);
    let h = '<div class="screen">' + header('', { back: true, right: '<button class="iconbtn" onclick="A.shareCard(\'' + p.id + '\')">' + IC.share + '</button><button class="iconbtn" onclick="A.editProduct(\'' + p.id + '\')">' + IC.edit + '</button>' });
    const photos = p.photos || [];
    h += '<div class="pp"><div class="pp-media"><div class="gallery" onscroll="A.galScroll(this)">' + (photos.length ? photos.map(ph => img('photo:' + ph)).join('') : '<div class="ph-empty">' + IC.gem + '</div>') + '</div>';
    if (photos.length > 1) h += '<div class="dots">' + photos.map((_, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join('') + '</div>';
    h += '</div><div class="pp-info"><h2 class="ptitle">' + esc(p.name) + '</h2><div class="pmeta"><span class="num">' + esc(p.sku) + '</span>' + (p.cat ? '<span>·</span><span>' + esc(catName(p.cat)) + '</span>' : '') + '<span class="badge ' + (st === 'ok' ? '' : st) + '">' + t(st === 'ok' ? 'in_stock' : st === 'low' ? 'low_stock' : 'out_of_stock') + '</span></div>';
    if (p.note) h += '<p class="muted" style="margin:-6px 0 14px">' + esc(p.note) + '</p>';
    h += '<div class="card"><div class="' + (prof ? 'three' : 'two') + '">' + (prof ? '<div><div class="muted" style="font-size:12px">' + t('cost') + '</div><b style="font-size:18px">' + money(pc) + '</b></div>' : '') + '<div><div class="muted" style="font-size:12px">' + t('price') + '</div><b style="font-size:18px">' + money(p.price) + '</b></div>' + (prof ? '<div><div class="muted" style="font-size:12px">' + t('profit') + ' · <span class="num">' + (p.price ? Math.round((p.price - pc) / p.price * 100) : 0) + '%</span></div><b style="font-size:18px;color:var(--gold-d)">' + money(p.price - pc) + '</b></div>' : '') + '</div></div>';
    h += '<div class="stat3"><div>' + t('sold') + '<b class="num">' + so.qty + '</b></div><div>' + t('revenue') + '<b class="num">' + fmtNum(so.revenue) + '</b></div><div>' + (prof ? t('profit') + '<b class="num">' + fmtNum(so.profit) + '</b>' : t('stock') + '<b class="num">' + ST.stockOf(p) + '</b>') + '</div></div>';
    if (ST.isSet(p)) {
      h += '<div class="section-title"><span>' + t('set_pieces') + ' · ' + t('sets_ready', { n: ST.stockOf(p) }) + '</span></div><div class="list">' + p.bundle.map(c => { const cp = ST.product(c.pid); const cv = ST.variant(c.pid, c.vid); if (!cp || cp._del) return '<div class="li"><div class="t"><b>' + t('missing_piece') + '</b></div></div>'; return '<button class="li" onclick="A.go(\'product/' + cp.id + '\')"><div class="thumb">' + productThumb(cp) + '</div><div class="t"><b>' + esc(cp.name) + '</b><span>' + esc(ST.variantLabel(cv) || '') + (ST.variantLabel(cv) ? ' · ' : '') + '× <span class="num">' + c.qty + '</span></span></div><span class="badge ' + (+cv.qty < c.qty ? 'out' : '') + '"><span class="num">' + (+cv.qty || 0) + '</span> ' + t('pieces') + '</span></button>'; }).join('') + '</div>';
    } else {
    h += '<div class="section-title"><span>' + t('stock') + ' · <span class="num">' + ST.stockOf(p) + '</span> ' + t('pieces') + '</span><a onclick="A.adjustSheet(\'' + p.id + '\')">' + t('adjust_stock') + '</a></div><div class="list">' +
      p.variants.map(v => '<div class="li"><div class="t"><b>' + esc(ST.variantLabel(v) || t('default_variant')) + '</b><span>' + t('low_alert_at') + ' <span class="num">' + ST.lowAt(p) + '</span></span></div><span class="badge ' + (+v.qty <= 0 ? 'out' : +v.qty <= ST.lowAt(p) ? 'low' : '') + '"><span class="num">' + (+v.qty || 0) + '</span> ' + t('pieces') + '</span>' + (ST.heldOf(v.id) ? '<span class="badge held"><span class="num">' + ST.heldOf(v.id) + '</span> ' + t('held') + '</span>' : '') + '<button class="iconbtn" style="width:36px;height:36px;border-radius:11px" onclick="A.adjustSheet(\'' + p.id + '\',\'' + v.id + '\')">' + IC.plus + '</button></div>').join('') + '</div>';
    }
    h += '<div class="btnrow" style="margin-bottom:8px"><button class="btn" onclick="A.shareCard(\'' + p.id + '\')">' + IC.image + t('share_card') + '</button><button class="btn primary" onclick="A.quickSell(\'' + p.id + '\')">' + IC.bag + t('sell') + '</button></div></div></div>';
    const logs = ST.log.filter(l => l.pid === p.id && !l._del).slice(0, 30);
    h += '<div class="section-title"><span>' + t('stock_history') + '</span></div>' + (logs.length ? '<div class="list log">' + logs.map(logRow).join('') + '</div>' : '<div class="card muted center">' + t('none') + '</div>');
    h += '<button class="btn ghost block danger" style="margin-top:6px" onclick="A.delProduct(\'' + p.id + '\')">' + IC.trash + t('archive_product') + '</button>';
    return h + '</div>';
  }
  A.galScroll = (el) => { const i = Math.round(Math.abs(el.scrollLeft) / el.clientWidth); $$('.dots i').forEach((d, j) => d.classList.toggle('on', i === j)); };
  function logRow(l) {
    const p = ST.product(l.pid); const v = p && p.variants.find(x => x.id === l.vid);
    const nm = p ? p.name : (l.name || '—'); const vl = v ? ST.variantLabel(v) : '';
    const typeLbl = t('ev_' + l.type) + (l.reason ? ' · ' + t('reason_' + l.reason) : '') + (l.ref ? ' #' + l.ref : '');
    return '<div class="li"><div class="t"><b>' + esc(nm) + (vl ? ' <span class="muted" style="font-weight:400">· ' + esc(vl) + '</span>' : '') + '</b><span>' + esc(typeLbl) + ' · ' + fmtDate(l.date, true) + (l.note ? ' · ' + esc(l.note) : '') + '</span></div><div class="e ' + (l.change > 0 ? 'pos' : 'neg') + '"><span class="num" style="font-size:15px;color:inherit">' + (l.change > 0 ? '+' : '') + l.change + '</span>' + (l.after != null ? '<span>= <span class="num">' + l.after + '</span></span>' : '') + '</div></div>';
  }
  A.delProduct = async (id) => { if (await confirmSheet(t('archive_product'), t('are_you_sure') + ' ' + t('cant_undo'), t('delete'), true)) { await ST.deleteProduct(id); toast(t('product_deleted')); history.back(); } };

  /* product editor */
  A.editProduct = (id) => {
    const p = id ? JSON.parse(JSON.stringify(ST.product(id))) : { name: '', cat: (ST.settings.categories[0] || {}).id || '', cost: '', price: '', photos: [], note: '', lowStock: '', hasVariants: false, variants: [{ id: ST.uid('v'), metal: '', color: '', size: '', qty: '' }] };
    A.form = { p, isNew: !id, newPhotos: {}, removed: [], isSet: ST.isSet(p) };
    const sh = openSheet({ title: id ? t('edit_product') : t('add_product'), full: true, body: '<div id="pf"></div>', foot: '<button class="btn primary block" onclick="A.saveProduct()">' + IC.check + t('save') + '</button>' });
    drawForm();
  };
  function drawForm() {
    const f = A.form, p = f.p, prof = ST.canSeeProfit();
    const ph = p.photos.map((id, i) => '<div class="p">' + (f.newPhotos[id] ? '<img src="' + f.newPhotos[id].thumb + '">' : img('thumb:' + id)) + '<button class="x" onclick="A.rmPhoto(' + i + ')">' + IC.x + '</button>' + (i === 0 ? '<span class="cover">' + (LANG === 'ar' ? 'الغلاف' : 'Cover') + '</span>' : '<button class="cover" style="background:rgba(20,15,10,.6)" onclick="A.coverPhoto(' + i + ')">★</button>') + '</div>').join('');
    let h = '<div class="field"><label>' + t('photos') + '</label><div class="photos">' + ph + '<label class="add">' + IC.camera + t('add_photos') + '<input type="file" accept="image/*" multiple hidden onchange="A.addPhotos(this)"></label></div><div class="hint">' + t('photos_hint') + '</div></div>';
    h += '<div class="field"><label>' + t('product_name') + '</label><input id="f_name" value="' + esc(p.name) + '" oninput="A.form.p.name=this.value" placeholder="' + (LANG === 'ar' ? 'مثال: قلادة القمر' : 'e.g. Moon necklace') + '"></div>';
    h += '<div class="field"><label>' + t('category') + '</label><div class="pick">' + ST.settings.categories.map(c => '<button class="' + (p.cat === c.id ? 'on' : '') + '" onclick="A.form.p.cat=\'' + c.id + '\';A.drawForm()">' + esc(c[LANG] || c.ar) + '</button>').join('') + '</div></div>';
    h += '<div class="toggle" onclick="A.toggleSet()"><span>' + t('is_set') + '<small class="muted" style="display:block;font-size:12px;font-weight:400">' + t('is_set_sub') + '</small></span><div class="sw ' + (f.isSet ? 'on' : '') + '"></div></div>';
    if (f.isSet) {
      const bl = p.bundle || [];
      h += '<div class="field"><label>' + t('set_pieces') + '</label><div class="list" style="margin:0 0 10px">' + (bl.length ? bl.map((c, i) => { const cp = ST.product(c.pid); const cv = ST.variant(c.pid, c.vid); if (!cp || !cv) return ''; return '<div class="li"><div class="thumb">' + productThumb(cp) + '</div><div class="t"><b>' + esc(cp.name) + '</b><span>' + esc(ST.variantLabel(cv)) + (ST.variantLabel(cv) ? ' · ' : '') + '<span class="num">' + (+cv.qty || 0) + '</span> ' + t('in_stock') + '</span></div><div class="stepper"><button onclick="A.bq(' + i + ',-1)">' + (c.qty === 1 ? IC.trash : IC.minus) + '</button><b class="num">' + c.qty + '</b><button onclick="A.bq(' + i + ',1)">' + IC.plus + '</button></div></div>'; }).join('') : '<div class="li muted" style="font-size:13.5px">' + t('set_empty') + '</div>') + '</div><button class="btn sm" onclick="A.pickPiece()">' + IC.plus + t('add_piece') + '</button></div>';
      h += '<div class="field"><label>' + t('set_price') + '</label><input inputmode="decimal" value="' + esc(p.price) + '" oninput="A.form.p.price=A.n(this.value);A.calc()" placeholder="0"></div>';
      if (prof) h += '<div id="calc">' + calcBox() + '</div>';
      h += '<div class="hint" style="margin:-4px 0 16px">' + t('set_stock_hint', { n: bl.length ? ST.setCount({ bundle: bl }) : 0 }) + '</div>';
    } else {
    h += '<div class="two">' + (prof ? '<div class="field"><label>' + t('cost') + '</label><input inputmode="decimal" value="' + esc(p.cost) + '" oninput="A.form.p.cost=A.n(this.value);A.calc()" placeholder="0"></div>' : '') + '<div class="field"><label>' + t('price') + '</label><input inputmode="decimal" value="' + esc(p.price) + '" oninput="A.form.p.price=A.n(this.value);A.calc()" placeholder="0"></div></div>';
    if (prof) h += '<div id="calc">' + calcBox() + '</div>';
    h += '<div class="toggle" onclick="A.toggleVariants()"><span>' + t('has_variants') + '</span><div class="sw ' + (p.hasVariants ? 'on' : '') + '"></div></div>';
    if (p.hasVariants) {
      h += p.variants.map((v, i) => '<div class="var">' + (p.variants.length > 1 ? '<button class="rm" onclick="A.rmVariant(' + i + ')">' + IC.x + '</button>' : '') +
        '<div class="field"><label>' + t('metal') + '</label><div class="pick">' + METALS.map(m => '<button class="' + (v.metal === m ? 'on' : '') + '" onclick="A.setVar(' + i + ',\'metal\',\'' + m + '\')">' + t('metal_' + m) + '</button>').join('') + '</div></div>' +
        '<div class="three"><div class="field"><label>' + t('color') + '</label><input value="' + esc(v.color) + '" oninput="A.form.p.variants[' + i + '].color=this.value"></div><div class="field"><label>' + t('size') + '</label><input value="' + esc(v.size) + '" oninput="A.form.p.variants[' + i + '].size=this.value"></div><div class="field"><label>' + t('qty') + '</label><input inputmode="numeric" value="' + esc(v.qty) + '" oninput="A.form.p.variants[' + i + '].qty=A.int(this.value)"></div></div></div>').join('');
      h += '<button class="btn sm" style="margin-bottom:14px" onclick="A.addVariant()">' + IC.plus + t('add_variant') + '</button>';
    } else {
      h += '<div class="field"><label>' + t('qty') + ' (' + t('stock') + ')</label><input inputmode="numeric" value="' + esc(p.variants[0].qty) + '" oninput="A.form.p.variants[0].qty=A.int(this.value)" placeholder="0"></div>';
    }
    }
    h += '<div class="two"><div class="field"><label>' + t('low_alert_at') + '</label><input inputmode="numeric" value="' + esc(p.lowStock) + '" placeholder="' + ST.settings.lowStock + '" oninput="A.form.p.lowStock=this.value===\'\'?\'\':A.int(this.value)"></div><div class="field"><label>' + t('sku') + '</label><input value="' + esc(p.sku || '') + '" placeholder="' + (LANG === 'ar' ? 'تلقائي' : 'Automatic') + '" oninput="A.form.p.sku=this.value"></div></div>';
    h += '<div class="field"><label>' + t('product_note') + ' <span class="muted">(' + t('optional') + ')</span></label><textarea oninput="A.form.p.note=this.value">' + esc(p.note) + '</textarea></div>';
    const el = $('#pf'); el.innerHTML = h; hydrate(el);
  }
  A.drawForm = drawForm;
  A.n = (v) => { v = String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/,/g, '.').replace(/[^\d.]/g, ''); return v === '' ? '' : +v; };
  A.int = (v) => { const x = A.n(v); return x === '' ? '' : Math.max(0, Math.round(x)); };
  function calcBox() { const p = A.form.p; const cost = A.form.isSet ? ST.setCost({ bundle: p.bundle || [] }) : (+p.cost || 0); const pr = (+p.price || 0) - cost; const m = +p.price ? pr / p.price * 100 : 0; return '<div class="calc ' + (pr < 0 ? 'neg' : '') + '">' + (A.form.isSet ? '<div>' + t('cost') + '<b class="num">' + fmtMoney(cost) + '</b></div>' : '') + '<div>' + t('profit') + ' ' + t('per_piece') + '<b class="num">' + fmtMoney(pr) + '</b></div><div>' + t('margin') + '<b class="num">' + Math.round(m) + '%</b></div></div>'; }
  A.calc = () => { const c = $('#calc'); if (c) c.innerHTML = calcBox(); };
  A.toggleSet = () => { const f = A.form; f.isSet = !f.isSet; if (f.isSet) f.p.bundle = f.p.bundle || []; drawForm(); };
  A.bq = (i, d) => { const b = A.form.p.bundle; b[i].qty += d; if (b[i].qty <= 0) b.splice(i, 1); drawForm(); };
  A.pickPiece = () => {
    const self = A.form.p.id; const list = ST.P.filter(x => !ST.isSet(x) && x.id !== self);
    const body = list.length ? '<div class="list">' + list.map(x => '<div class="li" style="flex-wrap:wrap"><div class="thumb">' + productThumb(x) + '</div><div class="t"><b>' + esc(x.name) + '</b><span>' + catName(x.cat) + '</span></div><div class="pick" style="flex-basis:100%;margin-top:8px">' + x.variants.map(v => '<button onclick="A.addPiece(\'' + x.id + '\',\'' + v.id + '\')">' + esc(ST.variantLabel(v) || t('add')) + ' · <span class="num">' + (+v.qty || 0) + '</span></button>').join('') + '</div></div>').join('') + '</div>' : '<div class="empty">' + t('no_products') + '</div>';
    openSheet({ title: t('add_piece'), body });
  };
  A.addPiece = (pid, vid) => { const b = A.form.p.bundle = A.form.p.bundle || []; const ex = b.find(c => c.vid === vid); if (ex) ex.qty++; else b.push({ pid, vid, qty: 1 }); closeSheet(); drawForm(); };
  A.toggleVariants = () => { const p = A.form.p; p.hasVariants = !p.hasVariants; if (p.hasVariants && !p.variants[0].metal) p.variants[0].metal = 'gold'; if (!p.hasVariants) { const tot = p.variants.reduce((a, v) => a + (+v.qty || 0), 0); p.variants = [Object.assign(p.variants[0], { qty: tot, metal: '', color: '', size: '' })]; } drawForm(); };
  A.addVariant = () => { A.form.p.variants.push({ id: ST.uid('v'), metal: 'gold', color: '', size: '', qty: '' }); drawForm(); };
  A.rmVariant = (i) => { A.form.p.variants.splice(i, 1); drawForm(); };
  A.setVar = (i, k, v) => { A.form.p.variants[i][k] = v; drawForm(); };
  A.rmPhoto = (i) => { const id = A.form.p.photos.splice(i, 1)[0]; if (!A.form.newPhotos[id]) A.form.removed.push(id); drawForm(); };
  A.coverPhoto = (i) => { const ph = A.form.p.photos; ph.unshift(ph.splice(i, 1)[0]); drawForm(); };
  async function compress(file, max, q) {
    const src = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
    const im = await R.loadImg(src); if (!im) return null;
    const sc = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0, c.width, c.height);
    let out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
    return out;
  }
  A.compress = compress;
  A.addPhotos = async (inp) => {
    const files = Array.from(inp.files || []); inp.value = '';
    for (const f of files) { const full = await compress(f, 1200, .8); const thumb = await compress(f, 360, .78); if (!full) continue; const id = ST.uid('ph'); A.form.newPhotos[id] = { full, thumb }; A.form.p.photos.push(id); }
    drawForm();
  };
  A.saveProduct = async () => {
    const f = A.form, p = f.p;
    if (!String(p.name).trim()) return toast(t('name_required'), 'alert');
    if (p.price === '' || p.price == null) return toast(t('price_required'), 'alert');
    p.name = p.name.trim(); p.cost = +p.cost || 0; p.price = +p.price || 0;
    if (f.isSet) {
      if ((p.bundle || []).reduce((a, c) => a + c.qty, 0) < 2) return toast(t('set_need_two'), 'alert');
      p.cost = 0; p.hasVariants = false; p.variants = [Object.assign(p.variants[0], { qty: 0, metal: '', color: '', size: '' })];
    } else delete p.bundle;
    p.variants.forEach(v => v.qty = +v.qty || 0);
    for (const id of Object.keys(f.newPhotos)) { if (!p.photos.includes(id)) continue; await DB.setBlob('photo:' + id, f.newPhotos[id].full); await DB.setBlob('thumb:' + id, f.newPhotos[id].thumb); }
    for (const id of f.removed) { DB.remove('photo:' + id); DB.remove('thumb:' + id); }
    const saved = await ST.upsertProduct(p, f.isNew);
    closeSheet(); vib(20); toast(t('product_saved'));
    if (f.isNew) location.hash = '#/product/' + saved.id; else render();
  };

  /* adjust stock */
  A.adjustSheet = (pid, vid) => {
    const p = ST.product(pid); vid = vid || p.variants[0].id; A.adj = { pid, vid, dir: 1, qty: 1, reason: 'restock' };
    const sh = openSheet({ title: t('adjust_stock'), body: '<div id="adj"></div>', foot: '<button class="btn primary block" onclick="A.saveAdjust()">' + t('save') + '</button>' });
    drawAdj();
  };
  function drawAdj() {
    const a = A.adj, p = ST.product(a.pid); const v = p.variants.find(x => x.id === a.vid);
    let h = '';
    if (p.variants.length > 1) h += '<div class="field"><label>' + t('variant') + '</label><div class="pick">' + p.variants.map(x => '<button class="' + (x.id === a.vid ? 'on' : '') + '" onclick="A.adj.vid=\'' + x.id + '\';A.drawAdj()">' + esc(ST.variantLabel(x) || t('default_variant')) + ' · <span class="num">' + x.qty + '</span></button>').join('') + '</div></div>';
    h += '<div class="seg" style="margin-bottom:16px"><button class="' + (a.dir > 0 ? 'on' : '') + '" onclick="A.adj.dir=1;A.adj.reason=\'restock\';A.drawAdj()">' + t('restock') + '</button><button class="' + (a.dir < 0 ? 'on' : '') + '" onclick="A.adj.dir=-1;A.adj.reason=\'damaged\';A.drawAdj()">' + t('remove_stock') + '</button></div>';
    h += '<div class="center" style="margin:6px 0 18px"><div class="stepper" style="transform:scale(1.35)"><button onclick="A.adj.qty=Math.max(1,A.adj.qty-1);A.drawAdj()">' + IC.minus + '</button><b class="num">' + a.qty + '</b><button onclick="A.adj.qty++;A.drawAdj()">' + IC.plus + '</button></div><div class="muted" style="margin-top:18px;font-size:13px">' + t('current') + ': <span class="num">' + v.qty + '</span> → <b class="num">' + Math.max(0, v.qty + a.dir * a.qty) + '</b></div></div>';
    const reasons = a.dir > 0 ? ['restock', 'count'] : ['damaged', 'lost', 'gift', 'count'];
    h += '<div class="field"><label>' + t('reason') + '</label><div class="pick">' + reasons.map(r => '<button class="' + (a.reason === r ? 'on' : '') + '" onclick="A.adj.reason=\'' + r + '\';A.drawAdj()">' + t('reason_' + r) + '</button>').join('') + '</div></div>';
    h += '<div class="field"><label>' + t('note') + ' <span class="muted">(' + t('optional') + ')</span></label><input id="adjnote" value="' + esc(a.note || '') + '" oninput="A.adj.note=this.value"></div>';
    $('#adj').innerHTML = h;
  }
  A.drawAdj = drawAdj;
  A.saveAdjust = async () => { const a = A.adj; await ST.adjust(a.pid, a.vid, a.dir * a.qty, a.reason, a.note); closeSheet(); vib(15); toast(t('saved')); render(); };

  /* share card */
  A.shareCard = async (pid) => {
    const p = ST.product(pid);
    const sh = openSheet({ title: t('share_card'), body: '<div class="rprev" style="max-width:300px" id="scw"><div class="center muted" style="padding:60px">' + t('generating') + '</div></div>', foot: '<button class="btn primary block" id="scs">' + IC.share + t('share') + '</button>' });
    const c = await R.shareCard(p); const w = $('#scw', sh); if (!w) return; w.innerHTML = ''; c.style.width = '100%'; w.appendChild(c);
    $('#scs', sh).onclick = async () => { const b = await R.toBlob(c, 'image/jpeg', .92); shareFile(b, 'ONA-' + (p.sku || 'product') + '.jpg', p.name + ' — ' + fmtMoney(p.price)); };
  };

  /* ---------------- sell ---------------- */
  function sell() {
    let list = ST.P.slice();
    const q = A.sq.trim().toLowerCase(); if (q) list = list.filter(p => (p.name + ' ' + p.sku).toLowerCase().includes(q));
    if (A.scat !== 'all') list = list.filter(p => p.cat === A.scat);
    list.sort((a, b) => (ST.stockOf(b) > 0) - (ST.stockOf(a) > 0));
    let h = '<div class="screen" style="padding-bottom:calc(var(--navh) + 110px)">' + header(t('new_sale'), { right: '<button class="iconbtn" onclick="A.go(\'receipts\')">' + IC.receipt + '</button>' }) + demoBanner();
    h += '<div class="search">' + IC.search + '<input placeholder="' + t('search') + '" value="' + esc(A.sq) + '" oninput="A.sq=this.value;A.refreshGrid()"></div>';
    h += '<div class="chips">' + [['all', t('all')]].concat(ST.settings.categories.map(c => [c.id, c[LANG] || c.ar])).map(([k, l]) => '<button class="chip ' + (A.scat === k ? 'on' : '') + '" onclick="A.scat=\'' + k + '\';A.render()">' + esc(l) + '</button>').join('') + '</div>';
    if (!list.length) return h + '<div class="empty">' + IC.gem + '<b>' + t(ST.P.length ? 'none' : 'no_products') + '</b>' + (ST.P.length ? '' : '<div class="sp"></div><button class="btn primary" onclick="A.editProduct()">' + IC.plus + t('add_product') + '</button>') + '</div></div>';
    h += '<div class="grid">' + list.map(p => { const s = ST.stockOf(p); const inCart = A.cart.filter(c => c.pid === p.id).reduce((a, c) => a + c.qty, 0); return '<button class="pcard" style="' + (s <= 0 ? 'opacity:.45' : '') + '" onclick="A.tapSell(\'' + p.id + '\')"><div class="ph">' + productThumb(p) + (inCart ? '<span class="cnt num">' + inCart + '</span>' : '') + (s <= 0 ? '<span class="badge out">' + t('out_of_stock') + '</span>' : s <= ST.lowAt(p) ? '<span class="badge low">' + t('only_left', { n: s }) + '</span>' : '') + '</div><div class="in"><div class="nm">' + esc(p.name) + '</div><div class="pr"><b>' + money(p.price) + '</b><span><span class="num">' + s + '</span> ' + t('pieces') + '</span></div></div></button>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function cartBar() {
    if (!A.cart.length) return '';
    const n = A.cart.reduce((a, c) => a + c.qty, 0), tot = A.cart.reduce((a, c) => a + c.qty * c.price, 0);
    return '<div class="cartbar"><div class="t"><span><span class="num">' + n + '</span> ' + t('pieces') + '</span><b>' + money(tot) + '</b></div><button class="btn primary" onclick="A.checkout()">' + t('checkout') + IC.chev.replace('<svg', LANG === 'ar' ? '<svg style="transform:scaleX(-1)"' : '<svg') + '</button></div>';
  }
  /* pieces of one variant already used by the cart, directly or inside a set */
  const cartUse = (vid, cart) => (cart || A.cart).reduce((a, c) => { const p = ST.product(c.pid); if (ST.isSet(p)) return a + p.bundle.filter(b => b.vid === vid).reduce((x, b) => x + b.qty * c.qty, 0); return a + (c.vid === vid ? c.qty : 0); }, 0);
  const availFor = (pid, vid, cart) => {
    const p = ST.product(pid);
    if (ST.isSet(p)) return ST.setCount(p, (v) => cartUse(v, cart) + ST.heldOf(v));
    const v = p.variants.find(x => x.id === vid); return (+v.qty || 0) - cartUse(vid, cart) - ST.heldOf(vid);
  };
  A.availFor = availFor; A.cartUse = cartUse;
  A.quickSell = (pid) => { location.hash = '#/sell'; setTimeout(() => A.tapSell(pid), 60); };
  A.tapSell = (pid) => {
    const p = ST.product(pid);
    if (ST.isSet(p)) return A.addToCart(pid, p.variants[0].id);
    const vs = p.variants.filter(v => +v.qty > 0);
    if (!vs.length) return toast(t('out_of_stock'), 'alert');
    if (p.variants.length === 1 || vs.length === 1) return A.addToCart(pid, vs[0].id);
    const sh = openSheet({ title: esc(p.name), body: '<div class="muted" style="margin:-6px 0 12px">' + t('choose_variant') + '</div><div class="list">' + p.variants.map(v => '<button class="li" ' + (+v.qty > 0 ? 'onclick="A.addToCart(\'' + pid + '\',\'' + v.id + '\');A.closeSheet()"' : 'disabled style="opacity:.4"') + '><div class="t"><b>' + esc(ST.variantLabel(v) || t('default_variant')) + '</b><span><span class="num">' + v.qty + '</span> ' + t('available') + '</span></div>' + IC.plus.replace('<svg', '<svg class="chev"') + '</button>').join('') + '</div>' });
  };
  A.addToCart = (pid, vid) => {
    if (availFor(pid, vid) <= 0) { const p = ST.product(pid); const v = p.variants.find(x => x.id === vid); const held = ST.isSet(p) ? 0 : ST.heldOf(vid); return toast(held ? t('held_for_orders', { n: held }) : t('not_enough', { n: ST.isSet(p) ? ST.setCount(p) : v.qty }), 'alert'); }
    const ex = A.cart.find(c => c.vid === vid); if (ex) ex.qty++; else A.cart.push({ pid, vid, qty: 1, price: ST.product(pid).price });
    vib(10); const y = scrollY; render(); scrollTo(0, y);
  };
  A.checkout = () => {
    A.co = A.co || { channel: 'instagram', payment: 'instapay', discountType: 'amount', discountValue: '', name: '', phone: '', note: '' };
    openSheet({ title: t('checkout'), full: true, body: '<div id="co"></div>', foot: '<div id="cofoot"></div>' });
    drawCheckout();
  };
  function drawCheckout() {
    const c = A.co; if (!A.cart.length) { closeSheet(); render(); return; }
    const sub = A.cart.reduce((a, x) => a + x.qty * x.price, 0); const disc = Math.min(sub, c.discountType === 'percent' ? sub * (+c.discountValue || 0) / 100 : (+c.discountValue || 0)); const tot = sub - disc;
    let h = '<div style="margin-bottom:16px">' + A.cart.map((x, i) => { const p = ST.product(x.pid); const v = p.variants.find(y => y.id === x.vid); return '<div class="citem"><div class="thumb">' + productThumb(p) + '</div><div class="t"><b>' + esc(p.name) + '</b><span>' + esc(ST.variantLabel(v)) + (ST.variantLabel(v) ? ' · ' : '') + '<input inputmode="decimal" value="' + x.price + '" style="width:78px;border:1px solid var(--line);border-radius:8px;padding:2px 6px;background:var(--bg);font-size:13px" onchange="A.cart[' + i + '].price=+A.n(this.value)||0;A.drawCheckout()"> ' + t('cur') + '</span></div><div class="stepper"><button onclick="A.cq(' + i + ',-1)">' + (x.qty === 1 ? IC.trash : IC.minus) + '</button><b class="num">' + x.qty + '</b><button onclick="A.cq(' + i + ',1)">' + IC.plus + '</button></div></div>'; }).join('') + '</div>';
    h += '<div class="field"><label>' + t('channel') + '</label><div class="pick">' + CHANNELS.map(([k, ic]) => '<button class="' + (c.channel === k ? 'on' : '') + '" onclick="A.co.channel=\'' + k + '\';A.drawCheckout()">' + IC[ic] + t('ch_' + k) + '</button>').join('') + '</div></div>';
    h += '<div class="field"><label>' + t('payment') + '</label><div class="pick">' + PAYS.map(([k, ic]) => '<button class="' + (c.payment === k ? 'on' : '') + '" onclick="A.co.payment=\'' + k + '\';A.drawCheckout()">' + IC[ic] + t('pay_' + k) + '</button>').join('') + '</div></div>';
    h += '<div class="field"><label>' + t('discount') + '</label><div style="display:flex;gap:10px"><div class="seg" style="flex:none;width:160px"><button class="' + (c.discountType === 'amount' ? 'on' : '') + '" onclick="A.co.discountType=\'amount\';A.drawCheckout()">' + t('cur') + '</button><button class="' + (c.discountType === 'percent' ? 'on' : '') + '" onclick="A.co.discountType=\'percent\';A.drawCheckout()">%</button></div><input class="input" style="flex:1;min-width:0" inputmode="decimal" placeholder="0" value="' + esc(c.discountValue) + '" onchange="A.co.discountValue=A.n(this.value);A.drawCheckout()"></div></div>';
    h += '<div class="two"><div class="field"><label>' + t('customer_name') + '</label><input value="' + esc(c.name) + '" oninput="A.co.name=this.value" placeholder="' + t('optional') + '"></div><div class="field"><label>' + t('customer_phone') + '</label><input inputmode="tel" value="' + esc(c.phone) + '" oninput="A.co.phone=this.value" placeholder="01xxxxxxxxx"></div></div>';
    h += '<div class="field"><label>' + t('note') + '</label><input value="' + esc(c.note) + '" oninput="A.co.note=this.value" placeholder="' + t('optional') + '"></div>';
    $('#co').innerHTML = h; hydrate($('#co'));
    $('#cofoot').innerHTML = '<div class="sumrow"><span>' + t('subtotal') + '</span><span>' + money(sub) + '</span></div>' + (disc ? '<div class="sumrow"><span>' + t('discount') + '</span><span>− ' + money(disc) + '</span></div>' : '') + '<div class="sumrow big" style="margin-bottom:12px"><span>' + t('total') + '</span><span>' + money(tot) + '</span></div><button class="btn primary block" id="cobtn" onclick="A.completeSale()">' + IC.check + t('complete_sale') + '</button>';
  }
  A.drawCheckout = drawCheckout;
  A.cq = (i, d) => { const x = A.cart[i]; if (d > 0 && availFor(x.pid, x.vid) <= 0) { return toast(t('not_enough', { n: ST.stockOf(ST.product(x.pid)) }), 'alert'); } x.qty += d; if (x.qty <= 0) A.cart.splice(i, 1); drawCheckout(); };
  A.completeSale = async () => {
    const b = $('#cobtn'); if (b) b.disabled = true;
    const c = A.co;
    const sale = await ST.createSale({ items: A.cart, channel: c.channel, payment: c.payment, discountType: c.discountType, discountValue: c.discountValue, name: c.name.trim(), phone: c.phone.trim(), note: c.note.trim() });
    A.cart = []; A.co = null; vib([20, 40, 30]);
    closeSheet(); render();
    setTimeout(() => showReceipt(sale, true), 260);
  };

  /* ---------------- receipts ---------------- */
  async function showReceipt(sale, fresh) {
    const st = ST.saleStatus(sale);
    const body = (fresh ? '<div class="success"><div class="ring">' + IC.check + '</div><h2>' + t('sale_done') + '</h2><p>' + t('receipt') + ' <span class="num">#' + sale.no + '</span> · ' + money(sale.total) + '</p></div>' : '') +
      '<div class="actions4">' + '<button class="wa" onclick="A.rcWa(\'' + sale.id + '\')"><i>' + IC.wa + '</i>' + t('send_whatsapp') + '</button><button onclick="A.rcShare(\'' + sale.id + '\')"><i>' + IC.image + '</i>' + t('share_image') + '</button><button onclick="A.rcPdf(\'' + sale.id + '\')"><i>' + IC.pdf + '</i>' + t('pdf') + '</button><button onclick="A.rcPrint(\'' + sale.id + '\')"><i>' + IC.print + '</i>' + t('print_receipt') + '</button></div>' +
      '<div class="rprev" id="rcw"><div class="center muted" style="padding:80px 0">' + t('generating') + '</div></div>' +
      '<button class="btn block gift-btn" onclick="A.giftSheet(\'' + sale.id + '\')">' + IC.gift + t('gift_receipt') + '</button><div class="sp"></div>' +
      (!fresh && st !== 'returned' ? '<button class="btn block" onclick="A.returnSheet(\'' + sale.id + '\')">' + IC.return + t('return_items') + '</button>' : '');
    const sh = openSheet({ title: t('receipt') + ' <span class="num">#' + sale.no + '</span>', full: true, body, foot: fresh ? '<button class="btn primary block" onclick="A.closeSheet()">' + IC.plus + t('new_sale_again') + '</button>' : '' });
    const c = await R.receipt(sale); const w = $('#rcw', sh); if (w) { w.innerHTML = ''; w.appendChild(c); }
  }
  A.showReceipt = (id) => showReceipt(ST.sales.find(s => s.id === id));
  const findSale = (id) => ST.sales.find(s => s.id === id);
  async function shareFile(blob, name, text) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name, text: text || '' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  A.shareFile = shareFile;
  function receiptText(s) {
    const S = ST.settings; const L = [];
    L.push((S.shopName || 'ONA') + ' — ' + t('receipt') + ' #' + s.no, fmtDate(s.date, true), '');
    s.items.forEach(i => L.push('• ' + i.name + (i.vlabel ? ' (' + i.vlabel + ')' : '') + '  ' + i.qty + ' × ' + fmtMoney(i.price)));
    L.push(''); if (s.discount) L.push(t('discount') + ': − ' + fmtMoney(s.discount)); if (s.fee) L.push(t('delivery_fee') + ': ' + fmtMoney(s.fee));
    L.push(t('total') + ': ' + fmtMoney(s.total), t('payment') + ': ' + t('pay_' + s.payment), '', S.receiptFooter || t('thank_you')); R.contacts().forEach(x => L.push(x));
    return L.join('\n');
  }
  const waPhone = (p) => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '20' + d.slice(1); return d; };
  A.rcWa = async (id) => {
    const s = findSale(id);
    // with a phone number, open her chat directly with the receipt text; the image can be shared with "Share image"
    if (s.customer.phone) { window.open('https://wa.me/' + waPhone(s.customer.phone) + '?text=' + encodeURIComponent(receiptText(s)), '_blank'); return; }
    const c = await R.receipt(s); const b = await R.toBlob(c); shareFile(b, 'ONA-receipt-' + s.no + '.png', receiptText(s));
  };
  A.rcShare = async (id) => { const s = findSale(id); const c = await R.receipt(s); shareFile(await R.toBlob(c), 'ONA-receipt-' + s.no + '.png'); };
  async function loadScript(src) { if ($('script[src="' + src + '"]')) return; await new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  A.rcPdf = async (id) => {
    const s = findSale(id); toast(t('generating'), 'pdf');
    await loadScript('vendor/jspdf.umd.min.js');
    const c = await R.receipt(s); const wmm = 80, hmm = c.height / c.width * wmm;
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: [wmm, hmm], orientation: 'portrait' });
    pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, wmm, hmm);
    shareFile(pdf.output('blob'), 'ONA-receipt-' + s.no + '.pdf');
  };
  A.rcPrint = async (id) => {
    const s = findSale(id); const c = await R.receipt(s, { print: true, scale: 2 });
    let pa = $('#printarea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printarea'; document.body.appendChild(pa); }
    pa.style.setProperty('--pw', (ST.settings.printerWidth == 58 ? 48 : 72) + 'mm');
    const im = new Image(); im.onload = () => setTimeout(() => window.print(), 100); im.src = c.toDataURL('image/png'); pa.innerHTML = ''; pa.appendChild(im);
  };
  A.returnSheet = (id) => {
    const s = findSale(id); A.ret = { id, q: s.items.map(() => 0) };
    openSheet({ title: t('return_title') + ' <span class="num">#' + s.no + '</span>', body: '<div id="ret"></div>', foot: '<div id="retf"></div>' });
    drawReturn();
  };
  function drawReturn() {
    const r = A.ret, s = findSale(r.id);
    $('#ret').innerHTML = s.items.map((it, i) => { const left = it.qty - ST.returnedQty(s, i); return '<div class="citem"><div class="thumb">' + (it.photo ? img('thumb:' + it.photo) : '') + '</div><div class="t"><b>' + esc(it.name) + '</b><span>' + esc(it.vlabel) + (it.vlabel ? ' · ' : '') + '<span class="num">' + left + '</span> / <span class="num">' + it.qty + '</span></span></div>' + (left > 0 ? '<div class="stepper"><button onclick="A.rq(' + i + ',-1)">' + IC.minus + '</button><b class="num">' + r.q[i] + '</b><button onclick="A.rq(' + i + ',1)">' + IC.plus + '</button></div>' : '<span class="badge out">' + t('returned') + '</span>') + '</div>'; }).join('') +
      '<div class="field" style="margin-top:14px"><label>' + t('note') + '</label><input oninput="A.ret.note=this.value" value="' + esc(r.note || '') + '"></div>';
    hydrate($('#ret'));
    const items = r.q.map((q, idx) => ({ idx, qty: q })).filter(x => x.qty > 0);
    $('#retf').innerHTML = '<div class="sumrow big" style="margin-bottom:12px"><span>' + t('refund') + '</span><span>' + money(ST.refundFor(s, items)) + '</span></div><div class="btnrow"><button class="btn" onclick="A.retAll()">' + t('void_sale') + '</button><button class="btn primary" onclick="A.saveReturn()">' + t('confirm') + '</button></div>';
  }
  A.rq = (i, d) => { const s = findSale(A.ret.id); const left = s.items[i].qty - ST.returnedQty(s, i); A.ret.q[i] = Math.max(0, Math.min(left, A.ret.q[i] + d)); drawReturn(); };
  A.retAll = () => { const s = findSale(A.ret.id); A.ret.q = s.items.map((it, i) => it.qty - ST.returnedQty(s, i)); drawReturn(); };
  A.saveReturn = async () => {
    const s = findSale(A.ret.id); const items = A.ret.q.map((q, idx) => ({ idx, qty: q })).filter(x => x.qty > 0);
    if (!items.length) return toast(t('nothing_to_return'), 'alert');
    await ST.returnSale(s, items, A.ret.note); closeSheet(); closeSheet(); vib(20); toast(t('return_done')); render();
  };
  function receipts() {
    let list = ST.SALES.slice();
    if (A.rper !== 'all') { const r = ST.range(A.rper); list = list.filter(s => ST.inRange(s.date, r)); }
    const q = A.rq_.trim().toLowerCase();
    if (q) list = list.filter(s => ('#' + s.no + ' ' + s.no + ' ' + s.customer.name + ' ' + s.customer.phone + ' ' + s.items.map(i => i.name).join(' ')).toLowerCase().includes(q));
    let h = '<div class="screen">' + header(t('sales_history'), { back: true, sub: '<span class="num">' + list.length + '</span> ' + t('receipts') + ' · ' + money(list.reduce((a, s) => a + s.total, 0)) });
    h += '<div class="search">' + IC.search + '<input placeholder="' + t('search_receipts') + '" value="' + esc(A.rq_) + '" oninput="A.rq_=this.value;A.refreshGrid()"></div>';
    h += periodChips(A.rper, 'A.setRper', ['all', 'today', 'd7', 'this_month', 'last_month']);
    if (!list.length) return h + '<div class="empty">' + IC.receipt + '<b>' + t('no_sales') + '</b></div></div>';
    let lastDay = '';
    h += list.slice(0, 300).map(s => {
      const day = fmtDate(s.date); let pre = '';
      if (day !== lastDay) { pre = (lastDay ? '</div>' : '') + '<div class="section-title"><span>' + day + '</span></div><div class="list">'; lastDay = day; }
      const st = ST.saleStatus(s); const n = s.items.reduce((a, i) => a + i.qty, 0);
      return pre + '<button class="li" onclick="A.showReceipt(\'' + s.id + '\')"><div class="thumb">' + (s.items[0].photo ? img('thumb:' + s.items[0].photo) : '') + '</div><div class="t"><b><span class="num">#' + s.no + '</span> · ' + esc(s.customer.name || s.items[0].name) + '</b><span>' + fmtTime(s.date) + ' · <span class="num">' + n + '</span> ' + t('pieces') + ' · ' + t('ch_' + s.channel) + '</span></div><div class="e">' + money(s.total) + (st !== 'ok' ? '<span><span class="badge out">' + t(st === 'returned' ? 'returned' : 'partly_returned') + '</span></span>' : '<span>' + t('pay_' + s.payment) + '</span>') + '</div></button>';
    }).join('') + '</div>';
    return h + '</div>';
  }
  A.rq_ = '';
  A.setRper = (k) => { A.rper = k; render(); };

  /* ---------------- expenses ---------------- */
  function expenses() {
    let list = ST.EXP.slice();
    if (A.eper !== 'all') { const r = ST.range(A.eper); list = list.filter(e => ST.inRange(e.date, r)); }
    const total = list.reduce((a, e) => a + +e.amount, 0); const by = {}; list.forEach(e => by[e.type] = (by[e.type] || 0) + +e.amount);
    let h = '<div class="screen">' + header(t('expenses'), { right: '<button class="iconbtn gold" onclick="A.editExpense()">' + IC.plus + '</button>' }) + demoBanner();
    h += periodChips(A.eper, 'A.setEper', ['this_month', 'last_month', 'this_year', 'all']);
    h += '<div class="exp-top"><div class="hero" style="padding-bottom:18px"><div class="lbl">' + t('expenses') + ' · ' + t(A.eper) + '</div><div class="big">' + '<span class="num">' + fmtNum(total) + '</span> <small>' + t('cur') + '</small></div></div>';
    if (list.length) h += '<div class="card">' + bars(by, k => t('ex_' + k), total) + '</div>';
    h += '</div>';
    if (!list.length) return h + '<div class="empty">' + IC.wallet + '<b>' + t('no_expenses') + '</b><div class="sp"></div><button class="btn primary" onclick="A.editExpense()">' + IC.plus + t('add_expense') + '</button></div></div>';
    let lastM = '';
    h += list.map(e => { const m = ST.monthKey(e.date); let pre = ''; if (m !== lastM) { pre = (lastM ? '</div>' : '') + '<div class="section-title"><span>' + fmtMonth(m) + '</span></div><div class="list">'; lastM = m; } const ic = (EXTYPES.find(x => x[0] === e.type) || EXTYPES[EXTYPES.length - 1])[1]; return pre + '<button class="li" onclick="A.editExpense(\'' + e.id + '\')"><span class="ico">' + IC[ic] + '</span><div class="t"><b>' + t('ex_' + e.type) + '</b><span>' + fmtDate(e.date) + (e.note ? ' · ' + esc(e.note) : '') + '</span></div><div class="e">' + money(e.amount) + (e.photo ? '<span>' + IC.image.replace('<svg', '<svg width="14" style="vertical-align:-2px"') + '</span>' : '') + '</div></button>'; }).join('') + '</div>';
    return h + '</div>';
  }
  A.setEper = (k) => { A.eper = k; render(); };
  A.editExpense = (id) => {
    const e = id ? Object.assign({}, ST.expenses.find(x => x.id === id)) : { amount: '', type: 'packaging', date: new Date().toISOString(), note: '', photo: null };
    A.ef = { e, isNew: !id, newPhoto: null };
    openSheet({ title: id ? t('edit') : t('add_expense'), body: '<div id="ef"></div>', foot: '<div class="btnrow">' + (id ? '<button class="btn danger" style="flex:0 0 56px;padding:0" onclick="A.delExpense()">' + IC.trash + '</button>' : '') + '<button class="btn primary" onclick="A.saveExpense()">' + IC.check + t('save') + '</button></div>' });
    drawExp();
  };
  function drawExp() {
    const e = A.ef.e;
    let h = '<div class="field"><label>' + t('amount') + '</label><div style="position:relative"><input id="exa" inputmode="decimal" value="' + esc(e.amount) + '" oninput="A.ef.e.amount=A.n(this.value)" style="font-size:28px;font-weight:700;padding:14px 16px" placeholder="0"><span class="muted" style="position:absolute;inset-inline-end:16px;top:22px">' + t('cur') + '</span></div></div>';
    h += '<div class="field"><label>' + t('expense_type') + '</label><div class="pick">' + EXTYPES.map(([k, ic]) => '<button class="' + (e.type === k ? 'on' : '') + '" onclick="A.ef.e.type=\'' + k + '\';A.drawExp()">' + IC[ic] + t('ex_' + k) + '</button>').join('') + '</div></div>';
    h += '<div class="field"><label>' + t('date') + '</label><input type="date" value="' + e.date.slice(0, 10) + '" onchange="A.ef.e.date=new Date(this.value+\'T12:00:00\').toISOString()"></div>';
    h += '<div class="field"><label>' + t('note') + '</label><input value="' + esc(e.note) + '" oninput="A.ef.e.note=this.value" placeholder="' + t('optional') + '"></div>';
    h += '<div class="field"><label>' + t('receipt_photo') + '</label><div class="photos">' + (A.ef.newPhoto ? '<div class="p"><img src="' + A.ef.newPhoto + '"><button class="x" onclick="A.ef.newPhoto=null;A.ef.e.photo=null;A.drawExp()">' + IC.x + '</button></div>' : e.photo ? '<div class="p" onclick="A.viewPhoto(\'photo:' + e.photo + '\')">' + img('photo:' + e.photo) + '<button class="x" onclick="event.stopPropagation();A.ef.e.photo=null;A.drawExp()">' + IC.x + '</button></div>' : '<label class="add">' + IC.camera + t('add_photos') + '<input type="file" accept="image/*" hidden onchange="A.expPhoto(this)"></label>') + '</div></div>';
    $('#ef').innerHTML = h; hydrate($('#ef'));
  }
  A.drawExp = drawExp;
  A.expPhoto = async (inp) => { const f = inp.files[0]; if (!f) return; A.ef.newPhoto = await compress(f, 1400, .8); drawExp(); };
  A.viewPhoto = async (key) => { const v = await DB.blob(key); if (v) openSheet({ title: '', body: '<img src="' + v + '" style="width:100%;border-radius:16px">' }); };
  A.saveExpense = async () => {
    const f = A.ef, e = f.e; if (!(+e.amount > 0)) return toast(t('amount_required'), 'alert');
    e.amount = +e.amount;
    if (f.newPhoto) { const id = ST.uid('ph'); await DB.setBlob('photo:' + id, f.newPhoto); e.photo = id; }
    await ST.saveExpense(e, f.isNew); closeSheet(); vib(15); toast(t('expense_saved')); render();
  };
  A.delExpense = async () => { const id = A.ef.e.id; if (await confirmSheet(t('delete'), t('are_you_sure'), t('delete'), true)) { await ST.deleteExpense(id); closeSheet(); toast(t('deleted')); render(); } };

  /* ---------------- more ---------------- */
  function more() {
    const row = (ic, title, sub, act) => '<button class="li" onclick="' + act + '"><span class="ico">' + IC[ic] + '</span><div class="t"><b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>' + IC.chev.replace('<svg', '<svg class="chev"') + '</button>';
    const lowN = ST.stockStats(); const ln = lowN.low.length + lowN.out.length;
    let h = '<div class="screen narrow">' + header(t('more')) + demoBanner();
    h += '<div class="list">' + row('receipt', t('sales_history'), '<span class="num">' + ST.SALES.length + '</span> ' + t('receipts'), "A.go('receipts')") + row('truck', t('restock_list'), ln ? '<span class="num">' + ln + '</span> · ' + t('restock_sub') : t('all_good_stock'), "A.go('restock')") + row('history', t('all_activity'), '', "A.go('activity')") + '</div>' + (A.moreExtras ? A.moreExtras(row) : '');
    h += '<div class="list">' + row('pdf', t('monthly_report'), t('monthly_report_sub'), 'A.reportSheet()') + row('excel', t('export_excel'), t('export_excel_sub'), 'A.exportExcel()') + '</div>';
    h += '<div class="list">' + row('cog', t('settings'), t('shop_info') + ' · ' + t('language') + ' · ' + t('theme'), "A.go('settings')") + '</div>';
    h += '<div class="card" style="display:flex;gap:12px;align-items:center"><span class="ico" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--goldbg);color:var(--gold-d)">' + IC.cloud + '</span><div style="flex:1"><b style="font-size:14.5px">' + t('cloud') + '</b><div class="muted" style="font-size:12.5px">' + (DB.signedIn() ? t('cloud_on') + ' · ' + esc(DB.userEmail()) : t('cloud_off')) + '</div></div>' + syncDot() + '</div>';
    if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) h += '<div class="card" style="display:flex;gap:12px;align-items:center"><img src="img/icon-192.png" style="width:44px;border-radius:12px"><div><b style="font-size:14.5px">' + t('install_app') + '</b><div class="muted" style="font-size:12.5px">' + (A.installEvt ? '' : t('install_ios')) + '</div></div>' + (A.installEvt ? '<button class="btn sm primary" onclick="A.install()">' + t('add') + '</button>' : '') + '</div>';
    h += '<div class="credit" style="margin-top:30px">' + tk() + '<span class="tk-v num">v' + APP_VERSION + '</span></div>';
    return h + '</div>';
  }
  A.install = async () => { if (A.installEvt) { A.installEvt.prompt(); A.installEvt = null; render(); } };

  /* restock */
  function restockItems() {
    const out = [];
    ST.P.forEach(p => !ST.isSet(p) && p.variants.forEach(v => { const low = ST.lowAt(p); if ((+v.qty || 0) <= low) { const key = p.id + v.id; const need = A.need && A.need[key] != null ? A.need[key] : Math.max(1, low * 2 - (+v.qty || 0)); out.push({ key, pid: p.id, name: p.name, sku: p.sku, vlabel: ST.variantLabel(v), qty: +v.qty || 0, need, photo: (p.photos || [])[0], cost: +p.cost || 0 }); } }));
    return out.sort((a, b) => a.qty - b.qty);
  }
  function restock() {
    const items = restockItems(); A.need = A.need || {};
    let h = '<div class="screen narrow">' + header(t('restock_list'), { back: true, sub: t('restock_sub') });
    if (!items.length) return h + '<div class="empty">' + IC.check + '<b>' + t('all_good_stock') + '</b></div></div>';
    h += '<div class="list">' + items.map(it => '<div class="li"><div class="thumb">' + (it.photo ? img('thumb:' + it.photo) : '') + '</div><div class="t"><b>' + esc(it.name) + '</b><span>' + esc([it.vlabel, t('current') + ': ' + it.qty].filter(Boolean).join(' · ')) + '</span></div><div class="stepper"><button onclick="A.setNeed(\'' + it.key + '\',' + (it.need - 1) + ')">' + IC.minus + '</button><b class="num">' + it.need + '</b><button onclick="A.setNeed(\'' + it.key + '\',' + (it.need + 1) + ')">' + IC.plus + '</button></div></div>').join('') + '</div>';
    if (ST.canSeeProfit()) h += '<div class="card"><div class="sumrow"><span>' + t('at_cost') + '</span><b>' + money(items.reduce((a, i) => a + i.need * i.cost, 0)) + '</b></div></div>';
    h += '<div class="btnrow"><button class="btn" onclick="A.restockText()">' + IC.wa + t('send_whatsapp') + '</button><button class="btn primary" onclick="A.restockImage()">' + IC.image + t('share_image') + '</button></div>';
    return h + '</div>';
  }
  A.setNeed = (k, v) => { A.need[k] = Math.max(0, v); const y = scrollY; render(); scrollTo(0, y); };
  A.restockText = () => { const items = restockItems().filter(i => i.need > 0); const txt = t('supplier_msg') + ' — ' + fmtDate(new Date().toISOString()) + '\n\n' + items.map(i => '• ' + i.name + (i.vlabel ? ' (' + i.vlabel + ')' : '') + ' — ' + i.need).join('\n'); window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); };
  A.restockImage = async () => { const items = restockItems().filter(i => i.need > 0); const c = await R.restock(items); shareFile(await R.toBlob(c), 'ONA-restock.png'); };

  /* activity */
  function activity() {
    const types = ['all', 'sale', 'restock', 'adjust', 'return', 'edit', 'add'];
    let list = ST.log.filter(l => !l._del); if (A.lfilter !== 'all') list = list.filter(l => l.type === A.lfilter);
    let h = '<div class="screen narrow">' + header(t('all_activity'), { back: true });
    h += '<div class="chips">' + types.map(k => '<button class="chip ' + (A.lfilter === k ? 'on' : '') + '" onclick="A.lfilter=\'' + k + '\';A.render()">' + (k === 'all' ? t('all') : t('ev_' + k)) + '</button>').join('') + '</div>';
    h += list.length ? '<div class="list log">' + list.slice(0, 200).map(logRow).join('') + '</div>' : '<div class="empty">' + IC.history + '<b>' + t('none') + '</b></div>';
    return h + '</div>';
  }

  /* report */
  A.reportSheet = () => {
    const months = []; const d = new Date(); for (let i = 0; i < 12; i++) months.push(ST.monthKey(new Date(d.getFullYear(), d.getMonth() - i, 1)));
    openSheet({ title: t('monthly_report'), body: '<div class="muted" style="margin:-6px 0 12px">' + t('choose_month') + '</div><div class="list">' + months.map(m => { const st = ST.stats(ST.range('month', m)); return '<button class="li" onclick="A.makeReport(\'' + m + '\',this)"><span class="ico">' + IC.pdf + '</span><div class="t"><b>' + fmtMonth(m) + '</b><span>' + t('revenue') + ' ' + fmtMoney(st.revenue) + '</span></div>' + IC.download.replace('<svg', '<svg class="chev"') + '</button>'; }).join('') + '</div>' });
  };
  A.makeReport = async (m, el) => {
    const sp = el.querySelector('.t span'); const old = sp.textContent; sp.textContent = t('generating');
    try {
      await loadScript('vendor/jspdf.umd.min.js');
      const pages = await R.report(m);
      const pdf = new jspdf.jsPDF({ unit: 'pt', format: 'a4' });
      pages.forEach((c, i) => { if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 595.28, 841.89); });
      await shareFile(pdf.output('blob'), 'ONA-report-' + m + '.pdf');
    } catch (e) { console.error(e); toast(e.message, 'alert'); }
    sp.textContent = old;
  };

  /* excel */
  A.exportExcel = async () => {
    toast(t('generating'), 'excel');
    await loadScript('vendor/xlsx.full.min.js');
    const ar = LANG === 'ar'; const prof = ST.canSeeProfit();
    const H = (o) => o;
    const prods = []; ST.P.forEach(p => p.variants.forEach(v => { const r = { [t('sku')]: p.sku, [t('product_name')]: p.name, [t('category')]: catName(p.cat), [t('variant')]: ST.variantLabel(v), [t('qty')]: +v.qty || 0, [t('price')]: p.price }; if (prof) { r[t('cost')] = p.cost; r[t('profit')] = p.price - p.cost; r[t('at_cost')] = (+v.qty || 0) * p.cost; } r[t('at_price')] = (+v.qty || 0) * p.price; prods.push(r); }));
    const rec = ST.SALES.slice().reverse().map(s => ({ [t('receipt_no')]: s.no, [t('date')]: fmtDate(s.date, true), [t('customer_name')]: s.customer.name, [t('customer_phone')]: s.customer.phone, [t('channel')]: t('ch_' + s.channel), [t('payment')]: t('pay_' + s.payment), [t('subtotal')]: s.subtotal, [t('discount')]: s.discount, [t('total')]: s.total, [t('returns')]: (s.returns || []).reduce((a, r) => a + r.amount, 0), [t('note')]: s.note }));
    const lines = []; ST.SALES.slice().reverse().forEach(s => s.items.forEach((i, idx) => { const r = { [t('receipt_no')]: s.no, [t('date')]: fmtDate(s.date), [t('sku')]: i.sku, [t('product_name')]: i.name, [t('variant')]: i.vlabel, [t('qty')]: i.qty, [t('returned')]: ST.returnedQty(s, idx), [t('price')]: i.price, [t('total')]: i.qty * i.price }; if (prof) { r[t('cost')] = i.cost; r[t('profit')] = (i.price - i.cost) * (i.qty - ST.returnedQty(s, idx)); } lines.push(r); }));
    const exps = ST.EXP.slice().reverse().map(e => ({ [t('date')]: fmtDate(e.date), [t('expense_type')]: t('ex_' + e.type), [t('amount')]: +e.amount, [t('note')]: e.note }));
    const logs = ST.log.filter(l => !l._del).slice().reverse().map(l => { const p = ST.product(l.pid); const v = p && p.variants.find(x => x.id === l.vid); return { [t('date')]: fmtDate(l.date, true), [t('product_name')]: p ? p.name : l.name || '', [t('variant')]: v ? ST.variantLabel(v) : '', [t('reason')]: t('ev_' + l.type) + (l.reason ? ' · ' + t('reason_' + l.reason) : ''), [t('qty')]: l.change, [t('receipt_no')]: l.ref || '', [t('note')]: l.note || '' }; });
    const wb = XLSX.utils.book_new(); if (ar) wb.Workbook = { Views: [{ RTL: true }] };
    const add = (rows, name) => { const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]); ws['!cols'] = Object.keys(rows[0] || {}).map(() => ({ wch: 18 })); if (ar) ws['!views'] = [{ RTL: true }]; XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31)); };
    add(prods, t('products')); add(rec, t('receipts')); add(lines, t('items')); add(exps, t('expenses')); add(logs, t('stock_history'));
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    shareFile(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'ONA-data-' + new Date().toISOString().slice(0, 10) + '.xlsx');
  };

  /* settings */
  function settings() {
    const S = ST.settings; const f = (k, label, ph, type) => '<div class="field"><label>' + label + '</label><input ' + (type ? 'inputmode="' + type + '" ' : '') + 'value="' + esc(S[k]) + '" placeholder="' + esc(ph || '') + '" onchange="A.setS(\'' + k + '\',this.value)"></div>';
    let h = '<div class="screen narrow">' + header(t('settings'), { back: true });
    h += '<div class="section-title mt0"><span>' + t('shop_info') + '</span></div><div class="card">' + f('shopName', t('shop_name')) + f('receiptFooter', t('receipt_footer'), t('thank_you')) +
      '<div class="field"><label>' + t('printer_width') + '</label><div class="seg"><button class="' + (S.printerWidth == 58 ? 'on' : '') + '" onclick="A.setS(\'printerWidth\',58,1)">58 mm</button><button class="' + (S.printerWidth != 58 ? 'on' : '') + '" onclick="A.setS(\'printerWidth\',80,1)">80 mm</button></div></div>' +
      '<div class="field" style="margin:0"><label>' + t('low_default') + '</label><input inputmode="numeric" value="' + esc(S.lowStock) + '" onchange="A.setS(\'lowStock\',A.int(this.value)||0)"></div></div>';
    h += '<div class="section-title" id="contacts"><span>' + t('contact_details') + '</span></div><div class="card"><div class="hint" style="margin:0 0 14px">' + t('contact_hint') + '</div>' + f('instagram', t('instagram'), '@username') + f('whatsapp', t('whatsapp_number'), '01xxxxxxxxx', 'tel') + f('tiktok', t('ch_tiktok'), '@username') + f('phone', t('phone'), '01xxxxxxxxx', 'tel') + '<div class="field" style="margin:0"><label>' + t('address') + '</label><input value="' + esc(S.address) + '" placeholder="' + t('optional') + '" onchange="A.setS(\'address\',this.value)"></div></div>';
    h += '<div class="section-title"><span>' + t('language') + ' · ' + t('theme') + '</span></div><div class="card"><div class="seg" style="margin-bottom:12px"><button class="' + (LANG === 'ar' ? 'on' : '') + '" onclick="A.setS(\'lang\',\'ar\',1)">العربية</button><button class="' + (LANG === 'en' ? 'on' : '') + '" onclick="A.setS(\'lang\',\'en\',1)">English</button></div><div class="seg">' + ['light', 'dark', 'auto'].map(k => '<button class="' + ((S.theme || 'light') === k ? 'on' : '') + '" onclick="A.setS(\'theme\',\'' + k + '\',1)">' + t('theme_' + k) + '</button>').join('') + '</div></div>';
    h += '<div class="section-title"><span>' + t('categories') + '</span></div><div class="list">' + S.categories.map((c, i) => '<div class="li"><div class="t"><b>' + esc(c[LANG] || c.ar) + '</b><span>' + esc(LANG === 'ar' ? c.en : c.ar) + '</span></div><button class="iconbtn" style="width:36px;height:36px;box-shadow:none;color:var(--bad)" onclick="A.rmCat(' + i + ')">' + IC.trash + '</button></div>').join('') + '<div class="li"><input class="input" id="newcat" placeholder="' + t('add_category') + '" style="flex:1"><button class="btn sm primary" onclick="A.addCat()">' + IC.plus + '</button></div></div>';
    h += '<div class="section-title"><span>' + t('cloud') + '</span></div><div class="card"><div style="display:flex;gap:10px;align-items:center">' + syncDot() + '<div style="flex:1"><b style="font-size:14.5px">' + (DB.signedIn() ? t('cloud_on') : t('cloud_off')) + '</b><div class="muted" style="font-size:12.5px">' + (DB.signedIn() ? esc(DB.userEmail()) : t('cloud_off_sub')) + '</div></div></div>' + (DB.signedIn() ? '<div class="sp"></div><button class="btn block" onclick="A.signOut()">' + IC.out + t('sign_out') + '</button>' : '') + '</div>';
    h += '<div class="section-title"><span>' + t('data') + '</span></div><div class="list"><button class="li" onclick="A.loadDemo()"><span class="ico">' + IC.sparkle + '</span><div class="t"><b>' + t('load_demo') + '</b></div></button><button class="li" onclick="A.clearAll()"><span class="ico" style="background:var(--badbg);color:var(--bad)">' + IC.trash + '</span><div class="t"><b style="color:var(--bad)">' + t('clear_all') + '</b><span>' + t('clear_all_sub') + '</span></div></button></div>';
    h += '<div class="credit">' + tk() + '<span class="tk-v num">v' + APP_VERSION + '</span></div>';
    return h + '</div>';
  }
  A.setS = async (k, v, rerender) => { await ST.saveSettings({ [k]: v }); toast(t('saved')); if (rerender) render(); };
  A.addCat = async () => { const v = $('#newcat').value.trim(); if (!v) return; const cats = ST.settings.categories.concat([{ id: 'c' + Date.now().toString(36), ar: v, en: v }]); await ST.saveSettings({ categories: cats }); render(); };
  A.rmCat = async (i) => { const cats = ST.settings.categories.slice(); const c = cats[i]; if (!(await confirmSheet(t('delete'), (c[LANG] || c.ar) + ' — ' + t('are_you_sure'), t('delete'), true))) return; cats.splice(i, 1); await ST.saveSettings({ categories: cats }); render(); };
  A.clearAll = async (fromDemo) => {
    if (!(await confirmSheet(fromDemo ? t('demo_clear') : t('clear_all'), t('clear_all_sub') + '. ' + t('cant_undo'), t('delete'), true))) return;
    const keep = { lang: ST.settings.lang, theme: ST.settings.theme, shopName: ST.settings.shopName, instagram: ST.settings.instagram, whatsapp: ST.settings.whatsapp, tiktok: ST.settings.tiktok, address: ST.settings.address, phone: ST.settings.phone, receiptFooter: ST.settings.receiptFooter, printerWidth: ST.settings.printerWidth, lowStock: ST.settings.lowStock };
    await DB.wipe(); DB._blobCache.clear(); await ST.load(); await ST.saveSettings(Object.assign(keep, { demo: false, onboarded: true, skuCounter: 0 }));
    A.cart = []; toast(t('cleared')); location.hash = '#/home'; render();
  };
  A.loadDemo = async () => { if (ST.P.length && !(await confirmSheet(t('load_demo'), t('clear_all_sub') + '. ' + t('cant_undo'), t('confirm'), true))) return; await DB.wipe(); DB._blobCache.clear(); await ST.load(); await ST.saveSettings({ lang: LANG, theme: ST.settings.theme }); A.startDemo(); };
  A.signOut = async () => { await DB.signOut(); location.reload(); };

  /* ---------------- login ---------------- */
  function loginScreen(err) {
    $('#app').innerHTML = '<div class="welcome"><div class="langsw"><button class="chip" onclick="A.loginLang()">' + (LANG === 'ar' ? 'English' : 'العربية') + '</button></div><img src="img/logo-full.png" alt="ONA"><h1>' + t('sign_in') + '</h1><p></p>' +
      '<div class="field"><label>' + t('email') + '</label><input id="le" type="email" autocomplete="username"></div><div class="field"><label>' + t('password') + '</label><input id="lp" type="password" autocomplete="current-password"></div>' +
      (err ? '<div class="demo" style="background:var(--badbg);color:var(--bad)">' + esc(err) + '</div>' : '') +
      '<button class="btn primary block" id="lb">' + t('sign_in') + '</button><div class="credit">' + tk() + '</div></div>';
    $('#lb').onclick = async () => {
      $('#lb').disabled = true;
      try { await DB.signIn($('#le').value.trim(), $('#lp').value); } catch (e) { return loginScreen(t('sign_in_err')); }
      boot();
    };
  }
  A.loginLang = () => { ST.settings.lang = LANG === 'ar' ? 'en' : 'ar'; applyLangTheme(); loginScreen(); };

  /* ---------------- boot ---------------- */
  async function boot() {
    await DB.init();
    await ST.load(); applyLangTheme();
    // demo made by an older version has no orders or bazaar yet: make it again so every new screen has something to show
    if (!DB.cloudConfigured && ST.settings.demo && !ST.settings.demoV && !(ST.orders || []).length && !(ST.events || []).length) {
      const keep = { lang: ST.settings.lang, theme: ST.settings.theme };
      await DB.wipe(); DB._blobCache.clear(); await ST.load(); await ST.saveSettings(keep);
      $('#app').innerHTML = '<div class="boot"><div class="center"><img src="img/logo-mark.png" style="width:120px;margin:0 auto 18px"><div class="muted">' + t('generating') + '</div></div></div>';
      await seedDemo(() => { }); await ST.load(); applyLangTheme();
    }
    if (DB.cloudConfigured) {
      if (!DB.signedIn()) return loginScreen();
      try {
        const role = await DB.role();
        if (!role) { await DB.signOut(); return loginScreen(t('no_access')); }
        ST.role = role;
      } catch (e) { /* offline: keep going with what's on the phone */ }
      DB.onStatus(() => { $$('.syncdot').forEach(d => d.className = 'syncdot ' + DB.status); });
      const changed = await DB.pull(); if (changed) await ST.load();
      setInterval(async () => { if (document.visibilityState === 'visible' && !sheets.length) { if (await DB.pull()) { await ST.load(); render(); } } }, 45000);
      document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && !sheets.length && await DB.pull()) { await ST.load(); render(); } });
    }
    render();
  }
  /* shared helpers for the extra screens in plus.js */
  A._h = { esc, money, header, img, productThumb, openSheet, closeSheet, confirmSheet, toast, periodChips, hydrate, shareFile, fmtTime, catName, productRow, vib, CHANNELS, PAYS, waPhone, demoBanner, tk, DESK, loadScript, receiptText, showReceipt, delta, bars, syncDot, $, $$ };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); A.installEvt = e; });
  window.addEventListener('DOMContentLoaded', boot);
})();

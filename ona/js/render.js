/* ONA — images made on the phone: receipts, share cards, monthly report pages, demo photos */
(function () {
  const GOLD = ['#8E6A2E', '#C9A15A', '#E6CB8B', '#A97E3A'];
  const INK = '#1F1A15', MUTED = '#8A7F72', LINE = '#E7DDCB', IVORY = '#FFFDF8';
  const FONT = '"IBM Plex Sans Arabic", system-ui, sans-serif';
  const SERIF = '"Cormorant Garamond", Georgia, serif';
  const imgCache = new Map();

  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    if (!src.startsWith('data:') || src.length < 200000) imgCache.set(src, p);
    return p;
  }
  async function fontsReady() {
    try { await Promise.all([document.fonts.load('600 20px "IBM Plex Sans Arabic"'), document.fonts.load('400 20px "IBM Plex Sans Arabic"'), document.fonts.load('700 20px "IBM Plex Sans Arabic"'), document.fonts.load('600 20px "Cormorant Garamond"')]); } catch (e) { }
  }
  function goldGrad(ctx, x0, y0, x1, y1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, GOLD[0]); g.addColorStop(.45, GOLD[1]); g.addColorStop(.6, GOLD[2]); g.addColorStop(1, GOLD[3]); return g; }
  function mk(w, h, scale) { const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale; const ctx = c.getContext('2d'); ctx.scale(scale, scale); return { c, ctx }; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function coverImg(ctx, img, x, y, w, h) { const r = Math.max(w / img.width, h / img.height); const iw = img.width * r, ih = img.height * r; ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }

  /* text helper that respects RTL */
  function T(ctx, rtl) {
    ctx.direction = rtl ? 'rtl' : 'ltr';
    return function (text, x, y, o) {
      o = o || {};
      ctx.font = (o.weight || 400) + ' ' + (o.size || 16) + 'px ' + (o.serif ? SERIF : FONT);
      ctx.fillStyle = o.color || INK;
      ctx.textBaseline = o.base || 'alphabetic';
      let align = o.align || 'start';
      ctx.textAlign = align;
      let s = String(text == null ? '' : text);
      if (o.maxW) { while (ctx.measureText(s).width > o.maxW && s.length > 1) s = s.slice(0, -2) + '…'; }
      ctx.fillText(s, x, y);
      return ctx.measureText(s).width;
    };
  }
  function wrap(ctx, text, maxW, font) {
    ctx.font = font; const words = String(text).split(' '); const lines = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }

  const R = {};

  /* ---------- Receipt ---------- */
  R.receipt = async function (sale, opts) {
    opts = opts || {};
    await fontsReady();
    const S = ST.settings, t = window.t, fmt = window.fmtMoney, rtl = window.LANG === 'ar';
    const print = !!opts.print;
    const W = 600, P = 36;
    const thumbs = await Promise.all(sale.items.map(async it => it.photo ? loadImg(await DB.blob('thumb:' + it.photo)) : null));
    const logo = await loadImg('img/logo-full.png');
    // measure height
    let h = 40 + 190 + 110 + (sale.customer.name || sale.customer.phone ? 40 : 0) + 30;
    h += sale.items.length * 100 + 20 + 150 + ((sale.returns || []).length ? 44 : 0) + (sale.note ? 50 : 0) + 170;
    const { c, ctx } = mk(W, h, opts.scale || 2);
    ctx.fillStyle = print ? '#fff' : IVORY; ctx.fillRect(0, 0, W, h);
    if (!print) { ctx.strokeStyle = goldGrad(ctx, 0, 0, W, 0); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(W, 3); ctx.stroke(); }
    const tx = T(ctx, rtl);
    const S0 = rtl ? W - P : P, E0 = rtl ? P : W - P; // start / end x
    const ink = print ? '#000' : INK, muted = print ? '#333' : MUTED;
    let y = 40;
    if (logo) { const lh = 170, lw = logo.width * lh / logo.height; ctx.drawImage(logo, (W - lw) / 2, y, lw, lh); }
    y += 200;
    tx(t('receipt'), W / 2, y, { size: 15, align: 'center', color: muted, weight: 500 });
    y += 40;
    tx(t('receipt_no'), S0, y, { size: 15, color: muted }); tx('#' + sale.no, E0, y, { size: 20, weight: 700, color: ink, align: 'end' });
    y += 34;
    tx(t('date'), S0, y, { size: 15, color: muted }); tx(window.fmtDate(sale.date, true), E0, y, { size: 16, color: ink, align: 'end', weight: 500 });
    y += 36;
    if (sale.customer.name || sale.customer.phone) { tx(t('customer'), S0, y, { size: 15, color: muted }); tx([sale.customer.name, sale.customer.phone].filter(Boolean).join(' · '), E0, y, { size: 16, color: ink, align: 'end', weight: 500, maxW: 360 }); y += 40; }
    // divider
    const dash = () => { ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = print ? '#999' : '#D8C49A'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(P, y); ctx.lineTo(W - P, y); ctx.stroke(); ctx.restore(); };
    y += 4; dash(); y += 26;
    sale.items.forEach((it, idx) => {
      const th = thumbs[idx]; const tsz = 72; const tx0 = rtl ? W - P - tsz : P;
      ctx.save(); rr(ctx, tx0, y, tsz, tsz, 12); ctx.clip(); ctx.fillStyle = '#F1EADD'; ctx.fillRect(tx0, y, tsz, tsz); if (th) { if (print) ctx.filter = 'grayscale(1)'; coverImg(ctx, th, tx0, y, tsz, tsz); } ctx.restore();
      const nx = rtl ? W - P - tsz - 16 : P + tsz + 16;
      tx(it.name, nx, y + 26, { size: 18, weight: 600, color: ink, maxW: 300 });
      if (it.vlabel) tx(it.vlabel, nx, y + 50, { size: 14, color: muted, maxW: 300 });
      tx(it.qty + ' × ' + fmt(it.price), nx, y + (it.vlabel ? 72 : 52), { size: 14, color: muted });
      tx(fmt(it.qty * it.price), E0, y + 26, { size: 18, weight: 600, color: ink, align: 'end' });
      const rq = ST.returnedQty(sale, idx); if (rq) tx(t('returned') + ' ' + rq, E0, y + 52, { size: 13, color: '#B4533F', align: 'end' });
      y += 100;
    });
    dash(); y += 36;
    tx(t('subtotal'), S0, y, { size: 16, color: muted }); tx(fmt(sale.subtotal), E0, y, { size: 16, color: ink, align: 'end' }); y += 32;
    if (sale.discount) { tx(t('discount') + (sale.discountType === 'percent' ? ' (' + sale.discountValue + '%)' : ''), S0, y, { size: 16, color: muted }); tx('− ' + fmt(sale.discount), E0, y, { size: 16, color: ink, align: 'end' }); y += 32; }
    else y += 0;
    y += 14;
    if (!print) { ctx.fillStyle = '#F5EEDF'; rr(ctx, P - 10, y - 8, W - 2 * P + 20, 62, 14); ctx.fill(); }
    tx(t('total'), S0, y + 32, { size: 19, weight: 600, color: ink });
    ctx.save(); const tw = (() => { ctx.font = '700 30px ' + FONT; return ctx.measureText(fmt(sale.total)).width; })();
    tx(fmt(sale.total), E0, y + 34, { size: 30, weight: 700, align: 'end', color: print ? '#000' : goldGrad(ctx, rtl ? P : W - P - tw, 0, rtl ? P + tw : W - P, 0) }); ctx.restore();
    y += 90;
    const rets = (sale.returns || []); if (rets.length) { const r = rets.reduce((a, x) => a + x.amount, 0); tx(t('returns'), S0, y, { size: 15, color: '#B4533F' }); tx('− ' + fmt(r), E0, y, { size: 15, color: '#B4533F', align: 'end' }); y += 44; }
    tx(t('payment') + ': ' + t('pay_' + sale.payment) + '   ·   ' + t('ch_' + sale.channel), W / 2, y, { size: 14, color: muted, align: 'center' });
    y += 30;
    if (sale.note) { tx(sale.note, W / 2, y + 10, { size: 14, color: muted, align: 'center', maxW: W - 2 * P }); y += 50; }
    y += 20;
    ctx.strokeStyle = print ? '#999' : goldGrad(ctx, W / 2 - 60, 0, W / 2 + 60, 0); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 60, y); ctx.lineTo(W / 2 + 60, y); ctx.stroke();
    y += 44;
    tx(S.receiptFooter || t('thank_you'), W / 2, y, { size: 20, weight: 600, align: 'center', color: ink, maxW: W - 2 * P });
    y += 34;
    const contact = [S.instagram, S.phone].filter(Boolean).join('   ·   ');
    if (contact) tx(contact, W / 2, y, { size: 15, align: 'center', color: muted, maxW: W - 2 * P });
    return c;
  };

  /* ---------- Product share card (Instagram 4:5) ---------- */
  R.shareCard = async function (p) {
    await fontsReady();
    const W = 1080, H = 1350, t = window.t, rtl = window.LANG === 'ar';
    const { c, ctx } = mk(W, H, 1);
    ctx.fillStyle = '#FBF7EF'; ctx.fillRect(0, 0, W, H);
    const photo = p.photos && p.photos[0] ? await loadImg(await DB.blob('photo:' + p.photos[0])) : null;
    // arched photo frame
    const fx = 120, fy = 110, fw = W - 240, fh = 820;
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx, fy + fw / 2); ctx.arc(fx + fw / 2, fy + fw / 2, fw / 2, Math.PI, 0); ctx.lineTo(fx + fw, fy + fh); ctx.lineTo(fx, fy + fh); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#EFE6D6'; ctx.fillRect(fx, fy, fw, fh); if (photo) coverImg(ctx, photo, fx, fy, fw, fh); ctx.restore();
    ctx.strokeStyle = goldGrad(ctx, 0, 0, W, H); ctx.lineWidth = 3;
    ctx.beginPath(); const g = 22; ctx.moveTo(fx - g, fy + fw / 2); ctx.arc(fx + fw / 2, fy + fw / 2, fw / 2 + g, Math.PI, 0); ctx.lineTo(fx + fw + g, fy + fh + g); ctx.lineTo(fx - g, fy + fh + g); ctx.closePath(); ctx.stroke();
    const tx = T(ctx, rtl);
    const cat = (ST.settings.categories.find(x => x.id === p.cat) || {})[window.LANG] || '';
    let y = fy + fh + 100;
    if (cat) { tx(cat, W / 2, y, { size: 30, align: 'center', color: GOLD[0], weight: 500 }); y += 70; }
    const lines = wrap(ctx, p.name, W - 200, '600 58px ' + FONT).slice(0, 2);
    lines.forEach(l => { tx(l, W / 2, y, { size: 58, weight: 600, align: 'center' }); y += 70; });
    ctx.font = '700 64px ' + FONT; const priceTxt = window.fmtMoney(p.price); const pw = ctx.measureText(priceTxt).width;
    tx(priceTxt, W / 2, y + 16, { size: 64, weight: 700, align: 'center', color: goldGrad(ctx, W / 2 - pw / 2, 0, W / 2 + pw / 2, 0) });
    const logo = await loadImg('img/logo-word.png');
    if (logo) { const lh = 56, lw = logo.width * lh / logo.height; ctx.drawImage(logo, (W - lw) / 2, H - 100, lw, lh); }
    if (ST.settings.instagram) tx(ST.settings.instagram, rtl ? 70 : W - 70, H - 58, { size: 26, color: MUTED, align: rtl ? 'left' : 'right' });
    return c;
  };

  /* ---------- Supplier restock list image ---------- */
  R.restock = async function (items) {
    await fontsReady();
    const W = 900, rtl = window.LANG === 'ar', t = window.t; const rowH = 110; const H = 260 + items.length * rowH + 80;
    const { c, ctx } = mk(W, H, 2); ctx.fillStyle = IVORY; ctx.fillRect(0, 0, W, H);
    const tx = T(ctx, rtl); const P = 50, S0 = rtl ? W - P : P, E0 = rtl ? P : W - P;
    const logo = await loadImg('img/logo-word.png'); if (logo) { const lh = 70; ctx.drawImage(logo, (W - logo.width * lh / logo.height) / 2, 40, logo.width * lh / logo.height, lh); }
    tx(t('supplier_msg'), W / 2, 160, { size: 28, weight: 600, align: 'center' });
    tx(window.fmtDate(new Date().toISOString()), W / 2, 200, { size: 18, color: MUTED, align: 'center' });
    let y = 250;
    for (const it of items) {
      const img = it.photo ? await loadImg(await DB.blob('thumb:' + it.photo)) : null; const s = 84, x0 = rtl ? W - P - s : P;
      ctx.save(); rr(ctx, x0, y, s, s, 14); ctx.clip(); ctx.fillStyle = '#F1EADD'; ctx.fillRect(x0, y, s, s); if (img) coverImg(ctx, img, x0, y, s, s); ctx.restore();
      const nx = rtl ? W - P - s - 20 : P + s + 20;
      tx(it.name, nx, y + 34, { size: 22, weight: 600, maxW: 440 }); tx([it.sku, it.vlabel].filter(Boolean).join(' · '), nx, y + 66, { size: 17, color: MUTED, maxW: 440 });
      tx(t('need') + ': ' + it.need, E0, y + 34, { size: 24, weight: 700, align: 'end', color: GOLD[0] }); tx(t('current') + ': ' + it.qty, E0, y + 66, { size: 17, color: MUTED, align: 'end' });
      y += rowH; ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P, y - 12); ctx.lineTo(W - P, y - 12); ctx.stroke();
    }
    return c;
  };

  /* ---------- Monthly report (A4 pages) ---------- */
  R.report = async function (monthKeyStr) {
    await fontsReady();
    const t = window.t, fmt = window.fmtMoney, rtl = window.LANG === 'ar';
    const r = ST.range('month', monthKeyStr); const st = ST.stats(r); const prev = ST.stats(ST.prevRange(r)); const stock = ST.stockStats();
    const W = 1240, H = 1754, P = 90; const pages = []; let ctx, tx, y;
    const S0 = rtl ? W - P : P, E0 = rtl ? P : W - P;
    const logo = await loadImg('img/logo-full.png'); const word = await loadImg('img/logo-word.png');
    const title = window.fmtMonth(monthKeyStr);
    function newPage() {
      const m = mk(W, H, 1); ctx = m.ctx; pages.push(m.c); tx = T(ctx, rtl);
      ctx.fillStyle = '#FFFDF8'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); ctx.fillRect(0, 0, W, 8);
      if (pages.length > 1) { if (word) ctx.drawImage(word, rtl ? P : W - P - 120, 40, 120, 120 * word.height / word.width); tx(t('report_title') + ' · ' + title, S0, 80, { size: 22, color: MUTED }); y = 170; }
      tx(t('made_by'), W / 2, H - 40, { size: 15, color: '#B5AA99', align: 'center' });
      tx(String(pages.length), E0, H - 40, { size: 15, color: '#B5AA99', align: 'end' });
    }
    function need(h) { if (y + h > H - 100) newPage(); }
    function heading(s) { need(80); tx(s, S0, y + 30, { size: 30, weight: 600 }); ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); const lw = 60; ctx.fillRect(rtl ? W - P - lw : P, y + 46, lw, 3); y += 80; }
    newPage();
    if (logo) { const lh = 220, lw = logo.width * lh / logo.height; ctx.drawImage(logo, (W - lw) / 2, 70, lw, lh); }
    tx(t('report_title'), W / 2, 360, { size: 26, color: MUTED, align: 'center' });
    tx(title, W / 2, 420, { size: 52, weight: 600, align: 'center' });
    y = 480;
    // KPI grid
    const kpis = [
      [t('revenue'), st.revenue, prev.revenue], [t('gross_profit'), st.gross, prev.gross], [t('expenses'), st.expenses, prev.expenses], [t('net_profit'), st.net, prev.net],
      [t('orders'), st.orders, prev.orders, 1], [t('pieces_sold'), st.pieces, prev.pieces, 1], [t('avg_order'), st.avg, prev.avg], [t('returns'), st.returns, prev.returns],
    ];
    const cw = (W - 2 * P - 3 * 20) / 4, ch = 150;
    kpis.forEach((k, i) => {
      const col = i % 4, row = Math.floor(i / 4); const xx = rtl ? W - P - (col + 1) * cw - col * 20 : P + col * (cw + 20); const yy = y + row * (ch + 20);
      ctx.fillStyle = i === 3 ? '#2A231C' : '#F7F1E6'; rr(ctx, xx, yy, cw, ch, 18); ctx.fill();
      const dark = i === 3; const cx = rtl ? xx + cw - 22 : xx + 22;
      tx(k[0], cx, yy + 40, { size: 19, color: dark ? '#CDBFA6' : MUTED });
      tx(k[3] ? String(Math.round(k[1])) : fmt(k[1]), cx, yy + 92, { size: 32, weight: 700, color: dark ? '#E6CB8B' : INK, maxW: cw - 40 });
      if (k[2]) { const d = (k[1] - k[2]) / Math.abs(k[2]) * 100; tx((d >= 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(0) + '%', cx, yy + 126, { size: 16, color: d >= 0 ? '#3F8F6B' : '#C0533F' }); }
    });
    y += 2 * ch + 20 + 70;
    // daily bars
    heading(t('revenue'));
    const days = new Date(+new Date(r.to) - 1).getDate(); const vals = []; const y0 = monthKeyStr;
    for (let d = 1; d <= days; d++) vals.push(st.byDay[y0 + '-' + String(d).padStart(2, '0')] || 0);
    const mx = Math.max(1, ...vals); const chH = 260, bw = (W - 2 * P) / days;
    vals.forEach((v, i) => { const bh = v / mx * chH; const xx = rtl ? W - P - (i + 1) * bw : P + i * bw; ctx.fillStyle = v ? goldGrad(ctx, 0, y + chH - bh, 0, y + chH) : '#EFE7D8'; rr(ctx, xx + 3, y + chH - Math.max(bh, 3), bw - 6, Math.max(bh, 3), 4); ctx.fill(); if ((i + 1) % 5 === 0 || i === 0) tx(String(i + 1), xx + bw / 2, y + chH + 28, { size: 15, color: MUTED, align: 'center' }); });
    y += chH + 70;
    // channel + expenses breakdown as bars
    function bars(map, labelFn, total) {
      const entries = Object.entries(map).sort((a, b) => b[1] - a[1]); if (!entries.length) { tx(t('none'), S0, y + 20, { size: 18, color: MUTED }); y += 50; return; }
      entries.forEach(([k, v]) => {
        need(64); tx(labelFn(k), S0, y + 22, { size: 19 }); tx(fmt(v) + '  ·  ' + (total ? Math.round(v / total * 100) : 0) + '%', E0, y + 22, { size: 19, weight: 600, align: 'end' });
        const bw2 = (W - 2 * P) * (total ? v / total : 0); ctx.fillStyle = '#EFE7D8'; rr(ctx, P, y + 36, W - 2 * P, 10, 5); ctx.fill(); ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); rr(ctx, rtl ? W - P - bw2 : P, y + 36, Math.max(bw2, 10), 10, 5); ctx.fill(); y += 70;
      });
    }
    heading(t('by_channel')); bars(st.byChannel, k => t('ch_' + k), st.revenue);
    heading(t('expense_breakdown')); bars(st.byExpType, k => t('ex_' + k), st.expenses);
    heading(t('by_payment')); bars(st.byPayment, k => t('pay_' + k), st.revenue);
    // best sellers table
    heading(t('best_sellers'));
    const best = st.best.slice(0, 15);
    if (!best.length) { tx(t('none'), S0, y + 20, { size: 18, color: MUTED }); y += 50; }
    for (const [i, b] of best.entries()) {
      need(80); const img = b.photo ? await loadImg(await DB.blob('thumb:' + b.photo)) : null; const s = 60, x0 = rtl ? W - P - s - 40 : P + 40;
      tx(String(i + 1), S0, y + 40, { size: 20, color: GOLD[0], weight: 700 });
      ctx.save(); rr(ctx, x0, y, s, s, 10); ctx.clip(); ctx.fillStyle = '#F1EADD'; ctx.fillRect(x0, y, s, s); if (img) coverImg(ctx, img, x0, y, s, s); ctx.restore();
      tx(b.name, rtl ? x0 - 18 : x0 + s + 18, y + 38, { size: 20, weight: 500, maxW: 520 });
      tx(b.qty + ' ' + t('pieces'), rtl ? E0 + 300 : E0 - 300, y + 38, { size: 18, color: MUTED, align: 'end' });
      tx(fmt(b.revenue), E0, y + 38, { size: 20, weight: 600, align: 'end' });
      y += 76;
    }
    y += 20;
    heading(t('stock_value'));
    [[t('pieces_in_stock'), String(stock.pieces)], [t('at_cost'), fmt(stock.cost)], [t('at_price'), fmt(stock.retail)], [t('expected_profit'), fmt(stock.potential)]].forEach(([a, b]) => { need(50); tx(a, S0, y + 24, { size: 20, color: MUTED }); tx(b, E0, y + 24, { size: 20, weight: 600, align: 'end' }); y += 48; });
    y += 30;
    const low = stock.low.concat(stock.out);
    if (low.length) { heading(t('low_stock_list')); low.forEach(p => { need(50); tx(p.name, S0, y + 24, { size: 19, maxW: 800 }); tx(ST.stockOf(p) + ' ' + t('pieces'), E0, y + 24, { size: 19, weight: 600, align: 'end', color: ST.stockOf(p) ? '#C98A2B' : '#C0533F' }); y += 48; }); }
    // expenses list
    const exps = ST.EXP.filter(e => ST.inRange(e.date, r)).sort((a, b) => a.date.localeCompare(b.date));
    if (exps.length) { y += 30; heading(t('expenses')); exps.forEach(e => { need(50); tx(window.fmtDate(e.date) + '  ·  ' + t('ex_' + e.type) + (e.note ? '  ·  ' + e.note : ''), S0, y + 24, { size: 18, maxW: 850 }); tx(fmt(e.amount), E0, y + 24, { size: 18, weight: 600, align: 'end' }); y += 46; }); }
    return pages;
  };

  /* ---------- Demo product photos (line art, clearly not real) ---------- */
  R.demoPhoto = async function (kind, bg, metal, size) {
    size = size || 900; const { c, ctx } = mk(size, size, 1);
    const g = ctx.createRadialGradient(size * .5, size * .4, size * .05, size * .5, size * .5, size * .75); g.addColorStop(0, '#fff'); g.addColorStop(1, bg); ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    const s = size / 900; const met = metal === 'silver' ? ['#8d9196', '#d9dde2', '#f4f6f8', '#9aa0a6'] : metal === 'rose' ? ['#9b6150', '#d8a08e', '#f3d2c4', '#b07362'] : GOLD;
    const mg = (x0, y0, x1, y1) => { const q = ctx.createLinearGradient(x0 * s, y0 * s, x1 * s, y1 * s); q.addColorStop(0, met[0]); q.addColorStop(.45, met[1]); q.addColorStop(.6, met[2]); q.addColorStop(1, met[3]); return q; };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(80,60,30,.18)'; ctx.shadowBlur = 30 * s; ctx.shadowOffsetY = 18 * s;
    const S2 = (f) => { ctx.save(); ctx.scale(s, s); f(); ctx.restore(); };
    S2(() => {
      if (kind === 'necklace') { ctx.strokeStyle = mg(150, 100, 750, 600); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(170, 140); ctx.bezierCurveTo(260, 520, 640, 520, 730, 140); ctx.stroke(); ctx.fillStyle = mg(420, 470, 480, 560); ctx.beginPath(); ctx.moveTo(450, 470); ctx.lineTo(490, 540); ctx.lineTo(450, 620); ctx.lineTo(410, 540); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(450, 455, 12, 0, 7); ctx.fill(); }
      else if (kind === 'pearl') { ctx.strokeStyle = mg(150, 100, 750, 600); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(170, 140); ctx.bezierCurveTo(260, 520, 640, 520, 730, 140); ctx.stroke(); const pg = ctx.createRadialGradient(440, 560, 6, 450, 575, 60); pg.addColorStop(0, '#fff'); pg.addColorStop(1, '#e9e1d4'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(450, 570, 52, 0, 7); ctx.fill(); ctx.fillStyle = mg(430, 490, 470, 520); ctx.fillRect(438, 488, 24, 30); }
      else if (kind === 'ring') { ctx.strokeStyle = mg(250, 300, 650, 700); ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(450, 520, 190, 150, 0, 0, 7); ctx.stroke(); const gg = ctx.createLinearGradient(400, 300, 500, 400); gg.addColorStop(0, '#fff'); gg.addColorStop(1, metal === 'silver' ? '#bcd3e6' : '#f6e6c2'); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(450, 290); ctx.lineTo(510, 340); ctx.lineTo(450, 400); ctx.lineTo(390, 340); ctx.closePath(); ctx.fill(); }
      else if (kind === 'hoops') { ctx.strokeStyle = mg(150, 250, 750, 700); ctx.lineWidth = 26; [300, 600].forEach(x => { ctx.beginPath(); ctx.arc(x, 470, 130, 0, 7); ctx.stroke(); }); }
      else if (kind === 'drops') { ctx.strokeStyle = mg(200, 150, 700, 700); ctx.lineWidth = 8; [330, 570].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 200); ctx.quadraticCurveTo(x + 60, 200, x + 40, 280); ctx.lineTo(x, 360); ctx.stroke(); ctx.fillStyle = mg(x - 50, 380, x + 50, 600); ctx.beginPath(); ctx.moveTo(x, 370); ctx.bezierCurveTo(x + 90, 480, x + 60, 600, x, 610); ctx.bezierCurveTo(x - 60, 600, x - 90, 480, x, 370); ctx.fill(); }); }
      else if (kind === 'bracelet') { ctx.strokeStyle = mg(200, 300, 700, 650); ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(450, 470, 260, 170, -.12, 0, 7); ctx.stroke(); ctx.fillStyle = mg(420, 280, 480, 320); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(450 + Math.cos(a) * 260, 470 + Math.sin(a) * 170, 14, 0, 7); ctx.fill(); } }
      else if (kind === 'chain') { ctx.strokeStyle = mg(150, 300, 750, 600); ctx.lineWidth = 10; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(150 + i * 75, 450 + Math.sin(i / 1.4) * 40, 46, 28, i % 2 ? .3 : -.3, 0, 7); ctx.stroke(); } }
      else if (kind === 'anklet') { ctx.strokeStyle = mg(150, 300, 750, 600); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(450, 450, 290, 150, 0, 0, 7); ctx.stroke(); ctx.fillStyle = mg(200, 300, 700, 600); for (let i = 0; i < 7; i++) { const a = Math.PI * (.15 + i * .12); const x = 450 + Math.cos(a) * 290, y = 450 + Math.sin(a) * 150; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.lineWidth = 3; ctx.strokeStyle = mg(200, 300, 700, 600); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y + 50, 11, 0, 7); ctx.fill(); } }
      else { ctx.strokeStyle = mg(150, 100, 750, 600); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(190, 130); ctx.bezierCurveTo(280, 440, 620, 440, 710, 130); ctx.stroke(); ctx.fillStyle = mg(420, 400, 480, 460); ctx.beginPath(); ctx.arc(450, 400, 26, 0, 7); ctx.fill(); ctx.lineWidth = 6; [330, 570].forEach(x => { ctx.beginPath(); ctx.arc(x, 650, 60, 0, 7); ctx.stroke(); }); }
    });
    ctx.shadowColor = 'transparent';
    ctx.font = 600 * 1 + ' ' + Math.round(26 * s) + 'px ' + FONT; ctx.fillStyle = 'rgba(90,70,40,.35)'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillText('DEMO', size / 2, size - 40 * s);
    return c.toDataURL('image/jpeg', .82);
  };

  R.toBlob = (canvas, type, q) => new Promise(res => canvas.toBlob(res, type || 'image/png', q));
  R.loadImg = loadImg; R.fontsReady = fontsReady;
  window.R = R;
})();

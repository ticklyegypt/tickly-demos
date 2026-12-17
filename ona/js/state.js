/* ONA — data model, business rules and analytics */
(function () {
  const uid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const monthKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
  const now = () => Date.now();

  const DEFAULT_SETTINGS = {
    shopName: 'ONA', tagline: 'Accessories Store', instagram: '', whatsapp: '', tiktok: '', phone: '', address: '', activeEvent: '', setupHidden: false, orderCounter: 0,
    receiptFooter: '', lowStock: 3, printerWidth: 80, lang: 'ar', theme: 'light',
    categories: [
      { id: 'necklaces', ar: 'سلاسل وقلادات', en: 'Necklaces' },
      { id: 'rings', ar: 'خواتم', en: 'Rings' },
      { id: 'earrings', ar: 'حلقان', en: 'Earrings' },
      { id: 'bracelets', ar: 'أساور', en: 'Bracelets' },
      { id: 'anklets', ar: 'خلاخيل', en: 'Anklets' },
      { id: 'sets', ar: 'أطقم', en: 'Sets' },
    ],
    skuCounter: 0, demo: false, onboarded: false,
  };

  const ST = {
    settings: Object.assign({}, DEFAULT_SETTINGS),
    products: [], sales: [], expenses: [], log: [], orders: [], events: [],
    role: 'owner',
    _months: { sales: new Set(), expenses: new Set(), log: new Set() },

    async load() {
      const rows = await DB.allRows();
      const s = rows.find(r => r.key === 'settings');
      ST.settings = Object.assign({}, DEFAULT_SETTINGS, s ? s.value : {});
      const p = rows.find(r => r.key === 'products');
      ST.products = (p ? p.value : []);
      const o = rows.find(r => r.key === 'orders'); ST.orders = (o ? o.value : []).sort((a, b) => b.date.localeCompare(a.date));
      const ev = rows.find(r => r.key === 'events'); ST.events = (ev ? ev.value : []).sort((a, b) => b.start.localeCompare(a.start));
      ['sales', 'expenses', 'log'].forEach(k => {
        ST[k] = []; ST._months[k] = new Set();
        const byId = new Map();
        rows.filter(r => r.key.startsWith(k + ':')).forEach(r => { ST._months[k].add(r.key.slice(k.length + 1)); r.value.forEach(x => { const c = byId.get(x.id); if (!c || (x.u || 0) > (c.u || 0)) byId.set(x.id, x); }); });
        ST[k] = Array.from(byId.values());
        ST[k].sort((a, b) => b.date.localeCompare(a.date));
      });
    },
    live(list) { return list.filter(x => !x._del); },
    get P() { return ST.live(ST.products); },
    get SALES() { return ST.live(ST.sales); },
    get EXP() { return ST.live(ST.expenses); },
    canSeeProfit() { return ST.role !== 'helper'; },

    async saveSettings(patch) { Object.assign(ST.settings, patch); await DB.set('settings', ST.settings); },
    async saveProducts() { await DB.set('products', ST.products); },
    async saveMonth(kind, mk) {
      ST._months[kind].add(mk);
      await DB.set(kind + ':' + mk, ST[kind].filter(x => monthKey(x.date) === mk));
    },

    product(id) { return ST.products.find(p => p.id === id); },
    isSet(p) { return !!(p && Array.isArray(p.bundle) && p.bundle.length); },
    variant(pid, vid) { const p = ST.product(pid); return p && p.variants.find(x => x.id === vid); },
    /* a set has no stock of its own: it is as many as its scarcest piece allows */
    setCount(p, usedFn) {
      let n = Infinity;
      p.bundle.forEach(c => { const v = ST.variant(c.pid, c.vid); const cp = ST.product(c.pid); const have = (v && cp && !cp._del ? +v.qty || 0 : 0) - (usedFn ? usedFn(c.vid) : 0); n = Math.min(n, Math.floor(have / (c.qty || 1))); });
      return n === Infinity ? 0 : Math.max(0, n);
    },
    setCost(p) { return p.bundle.reduce((a, c) => { const cp = ST.product(c.pid); return a + (cp ? +cp.cost || 0 : 0) * (c.qty || 1); }, 0); },
    costOf(p) { return ST.isSet(p) ? ST.setCost(p) : +p.cost || 0; },
    stockOf(p) { return ST.isSet(p) ? ST.setCount(p) : p.variants.reduce((a, v) => a + (+v.qty || 0), 0); },
    /* pieces held for open orders (deposits / orders from chats) */
    heldOf(vid) {
      let n = 0;
      ST.openOrders().forEach(o => (o.items || []).forEach(it => { const p = ST.product(it.pid); if (ST.isSet(p)) p.bundle.forEach(c => { if (c.vid === vid) n += c.qty * it.qty; }); else if (it.vid === vid) n += it.qty; }));
      return n;
    },
    ratio(s) { return s.subtotal ? (s.subtotal - (s.discount || 0)) / s.subtotal : 1; },
    lowAt(p) { return p.lowStock != null && p.lowStock !== '' ? +p.lowStock : +ST.settings.lowStock; },
    stockState(p) { const s = ST.stockOf(p); if (s <= 0) return 'out'; if (s <= ST.lowAt(p)) return 'low'; return 'ok'; },
    variantLabel(v) { if (!v) return ''; const t = window.t; const parts = []; if (v.metal) parts.push(t('metal_' + v.metal) !== 'metal_' + v.metal ? t('metal_' + v.metal) : v.metal); if (v.color) parts.push(v.color); if (v.size) parts.push(v.size); return parts.join(' · '); },
    nextSku() { ST.settings.skuCounter = (+ST.settings.skuCounter || 0) + 1; return 'ONA-' + String(ST.settings.skuCounter).padStart(3, '0'); },
    nextReceiptNo() { const max = ST.sales.reduce((m, s) => Math.max(m, +s.no || 0), 1000); return max + 1; },

    async addLog(entries) {
      const months = new Set();
      entries.forEach(e => { e.id = uid('l'); e.u = now(); e.date = e.date || new Date().toISOString(); ST.log.unshift(e); months.add(monthKey(e.date)); });
      for (const m of months) await ST.saveMonth('log', m);
    },

    async upsertProduct(p, isNew) {
      p.u = now();
      const logs = [];
      if (isNew) {
        p.id = p.id || uid('p'); p.createdAt = p.createdAt || new Date().toISOString();
        if (!p.sku) p.sku = ST.nextSku();
        ST.products.unshift(p);
        p.variants.forEach(v => { if (+v.qty) logs.push({ pid: p.id, vid: v.id, change: +v.qty, after: +v.qty, type: 'add' }); });
        await ST.saveSettings({});
      } else {
        const i = ST.products.findIndex(x => x.id === p.id);
        const old = ST.products[i];
        p.variants.forEach(v => { const ov = old.variants.find(x => x.id === v.id); const before = ov ? +ov.qty : 0; if (+v.qty !== before) logs.push({ pid: p.id, vid: v.id, change: +v.qty - before, after: +v.qty, type: 'edit' }); });
        ST.products[i] = p;
      }
      await ST.saveProducts();
      if (logs.length) await ST.addLog(logs);
      return p;
    },
    async deleteProduct(id) {
      const p = ST.product(id); if (!p) return;
      p._del = true; p.u = now();
      await ST.saveProducts();
      await ST.addLog([{ pid: id, change: -ST.stockOf(p), after: 0, type: 'delete', name: p.name }]);
      for (const ph of p.photos || []) { DB.remove('photo:' + ph); DB.remove('thumb:' + ph); }
    },
    async adjust(pid, vid, change, reason, note) {
      const p = ST.product(pid); const v = p.variants.find(x => x.id === vid);
      v.qty = Math.max(0, (+v.qty || 0) + change); p.u = now();
      await ST.saveProducts();
      await ST.addLog([{ pid, vid, change, after: v.qty, type: change > 0 ? 'restock' : 'adjust', reason, note }]);
    },

    /* sale: items [{pid,vid,qty,price}] */
    async createSale(o) {
      const sale = {
        id: uid('s'), u: now(), no: ST.nextReceiptNo(), date: new Date().toISOString(),
        items: o.items.map(it => {
          const p = ST.product(it.pid); const set = ST.isSet(p); const v = set ? p.variants[0] : p.variants.find(x => x.id === it.vid);
          const row = { pid: p.id, vid: v.id, name: p.name, vlabel: set ? '' : ST.variantLabel(v), sku: p.sku, qty: it.qty, price: +it.price, cost: ST.costOf(p), photo: (p.photos || [])[0] || null, cat: p.cat };
          if (set) row.bundle = p.bundle.map(c => ({ pid: c.pid, vid: c.vid, qty: c.qty }));
          return row;
        }),
        discountType: o.discountType || 'amount', discountValue: +o.discountValue || 0, fee: +o.fee || 0,
        channel: o.channel, payment: o.payment, customer: { name: o.name || '', phone: o.phone || '' }, note: o.note || '', returns: [],
      };
      if (o.event) sale.event = o.event;
      if (o.orderId) { sale.orderId = o.orderId; sale.orderNo = o.orderNo; }
      sale.subtotal = sale.items.reduce((a, i) => a + i.qty * i.price, 0);
      sale.discount = Math.min(sale.subtotal, Math.round((sale.discountType === 'percent' ? sale.subtotal * sale.discountValue / 100 : sale.discountValue) * 100) / 100);
      sale.total = sale.subtotal - sale.discount + sale.fee;
      const logs = [];
      const take = (pid, vid, q) => { const p = ST.product(pid); if (!p) return; const v = p.variants.find(x => x.id === vid); if (!v) return; v.qty = Math.max(0, (+v.qty || 0) - q); p.u = now(); logs.push({ pid: p.id, vid: v.id, change: -q, after: v.qty, type: 'sale', ref: sale.no }); };
      sale.items.forEach(it => { if (it.bundle) it.bundle.forEach(c => take(c.pid, c.vid, c.qty * it.qty)); else take(it.pid, it.vid, it.qty); });
      ST.sales.unshift(sale);
      await ST.saveProducts();
      await ST.saveMonth('sales', monthKey(sale.date));
      await ST.addLog(logs);
      return sale;
    },
    returnedQty(sale, idx) { return (sale.returns || []).reduce((a, r) => a + (r.items.find(x => x.idx === idx) || { qty: 0 }).qty, 0); },
    saleStatus(sale) {
      const sold = sale.items.reduce((a, i) => a + i.qty, 0);
      const ret = sale.items.reduce((a, i, idx) => a + ST.returnedQty(sale, idx), 0);
      return ret === 0 ? 'ok' : ret >= sold ? 'returned' : 'partial';
    },
    /* refund is proportional to the discount so profit stays honest */
    refundFor(sale, items) {
      const gross = items.reduce((a, r) => a + r.qty * sale.items[r.idx].price, 0);
      return Math.round(gross * ST.ratio(sale) * 100) / 100;
    },
    async returnSale(sale, items, note) {
      const ret = { id: uid('r'), date: new Date().toISOString(), items, amount: ST.refundFor(sale, items), note: note || '' };
      sale.returns = sale.returns || []; sale.returns.push(ret); sale.u = now();
      const logs = [];
      const put = (pid, vid, q) => { const p = ST.product(pid); if (!p || p._del) return; let v = p.variants.find(x => x.id === vid); if (!v) v = p.variants[0]; v.qty = (+v.qty || 0) + q; p.u = now(); logs.push({ pid: p.id, vid: v.id, change: q, after: v.qty, type: 'return', ref: sale.no }); };
      items.forEach(r => { const it = sale.items[r.idx]; if (it.bundle) it.bundle.forEach(c => put(c.pid, c.vid, c.qty * r.qty)); else put(it.pid, it.vid, r.qty); });
      await ST.saveProducts();
      await ST.saveMonth('sales', monthKey(sale.date));
      await ST.addLog(logs);
      return ret;
    },

    async saveExpense(e, isNew) {
      e.u = now();
      if (isNew) { e.id = uid('e'); ST.expenses.unshift(e); }
      else {
        const i = ST.expenses.findIndex(x => x.id === e.id); const oldMonth = monthKey(ST.expenses[i].date);
        const oldDate = ST.expenses[i].date;
        ST.expenses[i] = e;
        if (oldMonth !== monthKey(e.date)) { /* moved to another month: leave a tombstone so other phones drop it */
          await DB.set('expenses:' + oldMonth, ST.expenses.filter(x => monthKey(x.date) === oldMonth).concat([Object.assign({}, e, { _del: true, date: oldDate, u: e.u - 1 })]));
        }
      }
      ST.expenses.sort((a, b) => b.date.localeCompare(a.date));
      await ST.saveMonth('expenses', monthKey(e.date));
    },
    async deleteExpense(id) { const e = ST.expenses.find(x => x.id === id); e._del = true; e.u = now(); await ST.saveMonth('expenses', monthKey(e.date)); if (e.photo) DB.remove('photo:' + e.photo); },

    /* ---------------- orders from chats, deposits, money owed ---------------- */
    get ORD() { return ST.live(ST.orders); },
    openOrders() { return ST.live(ST.orders).filter(o => o.status !== 'delivered' && o.status !== 'cancelled'); },
    orderSub(o) { return (o.items || []).reduce((a, i) => a + i.qty * i.price, 0); },
    orderTotal(o) { return Math.max(0, ST.orderSub(o) - (+o.discount || 0)) + (+o.fee || 0); },
    orderPaid(o) { return (o.payments || []).reduce((a, p) => a + (+p.amount || 0), 0); },
    orderDue(o) { return o.status === 'cancelled' ? 0 : Math.max(0, Math.round((ST.orderTotal(o) - ST.orderPaid(o)) * 100) / 100); },
    owed() { return ST.ORD.filter(o => ST.orderDue(o) > 0).sort((a, b) => (a.dueDate || a.date).localeCompare(b.dueDate || b.date)); },
    async saveOrders() { await DB.set('orders', ST.orders); },
    async upsertOrder(o) {
      o.u = now();
      if (!o.id) { o.id = uid('o'); o.date = o.date || new Date().toISOString(); ST.settings.orderCounter = (+ST.settings.orderCounter || 0) + 1; o.no = ST.settings.orderCounter; ST.orders.unshift(o); await ST.saveSettings({}); }
      else { const i = ST.orders.findIndex(x => x.id === o.id); ST.orders[i] = o; }
      await ST.saveOrders(); return o;
    },
    async addPayment(o, amount, method) { o.payments = o.payments || []; o.payments.push({ id: uid('pay'), date: new Date().toISOString(), amount: +amount, method }); return ST.upsertOrder(o); },
    /* delivering turns the order into a sale: stock leaves the shelf and the money counts */
    async deliverOrder(o) {
      const lastPay = (o.payments || []).slice(-1)[0];
      const sale = await ST.createSale({ items: o.items, channel: o.channel || 'instagram', payment: lastPay ? lastPay.method : 'cod', discountType: 'amount', discountValue: +o.discount || 0, fee: +o.fee || 0, name: o.customer.name, phone: o.customer.phone, note: o.note, orderId: o.id, orderNo: o.no });
      o.status = 'delivered'; o.saleId = sale.id; o.doneAt = new Date().toISOString();
      await ST.upsertOrder(o); return sale;
    },
    async cancelOrder(o) { o.status = 'cancelled'; o.doneAt = new Date().toISOString(); await ST.upsertOrder(o); },
    async deleteOrder(o) { o._del = true; await ST.upsertOrder(o); },

    /* ---------------- bazaar / pop-up events ---------------- */
    get EV() { return ST.live(ST.events); },
    activeEvent() { const id = ST.settings.activeEvent; return id ? ST.events.find(e => e.id === id && !e._del && !e.end) : null; },
    async startEvent(name, booth) {
      const e = { id: uid('ev'), u: now(), name, start: new Date().toISOString(), end: '', booth: +booth || 0 };
      ST.events.unshift(e); await DB.set('events', ST.events);
      if (e.booth > 0) { e.expenseId = 'pending'; const ex = { amount: e.booth, type: 'bazaar', date: e.start, note: name, photo: null, event: e.id }; await ST.saveExpense(ex, true); e.expenseId = ex.id; await DB.set('events', ST.events); }
      await ST.saveSettings({ activeEvent: e.id }); return e;
    },
    async endEvent(e) { e.end = new Date().toISOString(); e.u = now(); await DB.set('events', ST.events); await ST.saveSettings({ activeEvent: '' }); },
    eventStats(e) {
      const sales = ST.SALES.filter(s => s.event === e.id);
      const o = { revenue: 0, cogs: 0, orders: sales.length, pieces: 0, byPayment: {}, byProduct: {} };
      sales.forEach(s => { const ratio = ST.ratio(s); s.items.forEach((it, idx) => { const q = it.qty - ST.returnedQty(s, idx); if (q <= 0) return; const rev = q * it.price * ratio; o.revenue += rev; o.cogs += q * it.cost; o.pieces += q; o.byPayment[s.payment] = (o.byPayment[s.payment] || 0) + rev; const b = o.byProduct[it.pid] = o.byProduct[it.pid] || { pid: it.pid, name: it.name, photo: it.photo, qty: 0, revenue: 0 }; b.qty += q; b.revenue += rev; }); });
      o.gross = o.revenue - o.cogs; o.net = o.gross - (+e.booth || 0); o.best = Object.values(o.byProduct).sort((a, b) => b.qty - a.qty);
      return o;
    },

    /* ---------------- real profit, slow pieces, what to restock ---------------- */
    realProfit(r) {
      const st = ST.stats(r); const rate = st.revenue ? st.expenses / st.revenue : 0;
      const rows = st.best.map(b => { const exp = b.revenue * rate; const real = b.profit - exp; return Object.assign({}, b, { exp, real, perPiece: b.qty ? real / b.qty : 0 }); }).sort((a, b) => b.real - a.real);
      return { st, rate, keep: st.revenue ? st.net / st.revenue : 0, rows };
    },
    lastSold(pid) { let last = 0; ST.SALES.forEach(s => { if (s.items.some(i => i.pid === pid || (i.bundle || []).some(c => c.pid === pid))) last = Math.max(last, Date.parse(s.date)); }); return last; },
    stuck(days) {
      const since = Date.now() - days * 864e5;
      return ST.P.filter(p => !ST.isSet(p) && ST.stockOf(p) > 0 && Date.parse(p.createdAt || 0) < since && ST.lastSold(p.id) < since)
        .map(p => { const ls = ST.lastSold(p.id); return { p, days: Math.floor((Date.now() - (ls || Date.parse(p.createdAt || Date.now()))) / 864e5), money: ST.stockOf(p) * (+p.cost || 0) }; })
        .sort((a, b) => b.money - a.money);
    },
    restockFirst() {
      const since = Date.now() - 30 * 864e5; const sold = {};
      ST.SALES.forEach(s => { if (Date.parse(s.date) < since) return; s.items.forEach((it, idx) => { const q = it.qty - ST.returnedQty(s, idx); if (q <= 0) return; if (it.bundle) it.bundle.forEach(c => sold[c.pid] = (sold[c.pid] || 0) + c.qty * q); else sold[it.pid] = (sold[it.pid] || 0) + q; }); });
      return ST.P.filter(p => !ST.isSet(p) && sold[p.id] > 0).map(p => { const v = sold[p.id]; const s = ST.stockOf(p); const daysLeft = Math.floor(s / (v / 30)); return { p, sold30: v, stock: s, daysLeft, need: Math.max(1, Math.ceil(v) - s) }; })
        .filter(x => x.daysLeft <= 21).sort((a, b) => a.daysLeft - b.daysLeft || b.sold30 - a.sold30);
    },

    /* ---------------- analytics ---------------- */
    inRange(d, r) { const t = Date.parse(d); return t >= r.from && t < r.to; },
    range(kind, custom) {
      const n = new Date(); const sod = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
      let from, to;
      if (kind === 'today') { from = sod(n); to = new Date(+from + 864e5); }
      else if (kind === 'd7') { to = new Date(+sod(n) + 864e5); from = new Date(+to - 7 * 864e5); }
      else if (kind === 'this_month') { from = new Date(n.getFullYear(), n.getMonth(), 1); to = new Date(n.getFullYear(), n.getMonth() + 1, 1); }
      else if (kind === 'last_month') { from = new Date(n.getFullYear(), n.getMonth() - 1, 1); to = new Date(n.getFullYear(), n.getMonth(), 1); }
      else if (kind === 'this_year') { from = new Date(n.getFullYear(), 0, 1); to = new Date(n.getFullYear() + 1, 0, 1); }
      else if (kind === 'month') { const [y, m] = custom.split('-').map(Number); from = new Date(y, m - 1, 1); to = new Date(y, m, 1); }
      else { from = new Date(custom.from + 'T00:00:00'); to = new Date(+new Date(custom.to + 'T00:00:00') + 864e5); }
      return { from: +from, to: +to };
    },
    prevRange(r) {
      const d = new Date(r.from), e = new Date(r.to);
      if (d.getDate() === 1 && e.getDate() === 1 && d.getHours() === 0) { // whole months: shift by the same number of months
        const months = (e.getFullYear() - d.getFullYear()) * 12 + e.getMonth() - d.getMonth();
        return { from: +new Date(d.getFullYear(), d.getMonth() - months, 1), to: r.from };
      }
      return { from: r.from - (r.to - r.from), to: r.from };
    },
    stats(r) {
      const sales = ST.SALES.filter(s => ST.inRange(s.date, r));
      const o = { revenue: 0, cogs: 0, discounts: 0, orders: sales.length, pieces: 0, returns: 0, returnsCount: 0, expenses: 0, byChannel: {}, byPayment: {}, byCat: {}, byProduct: {}, byExpType: {}, byDay: {} };
      sales.forEach(s => {
        const ratio = ST.ratio(s);
        o.discounts += s.discount;
        s.items.forEach((it, idx) => {
          const q = it.qty - ST.returnedQty(s, idx);
          if (q <= 0) return;
          const rev = q * it.price * ratio;
          o.revenue += rev; o.cogs += q * it.cost; o.pieces += q;
          o.byChannel[s.channel] = (o.byChannel[s.channel] || 0) + rev;
          o.byPayment[s.payment] = (o.byPayment[s.payment] || 0) + rev;
          o.byCat[it.cat || 'other'] = (o.byCat[it.cat || 'other'] || 0) + rev;
          const bp = o.byProduct[it.pid] = o.byProduct[it.pid] || { pid: it.pid, name: it.name, photo: it.photo, qty: 0, revenue: 0, profit: 0 };
          bp.qty += q; bp.revenue += rev; bp.profit += rev - q * it.cost;
          const day = s.date.slice(0, 10); o.byDay[day] = (o.byDay[day] || 0) + rev;
        });
        (s.returns || []).forEach(rt => { o.returns += rt.amount; o.returnsCount += rt.items.reduce((a, x) => a + x.qty, 0); });
      });
      ST.EXP.filter(e => ST.inRange(e.date, r)).forEach(e => { o.expenses += +e.amount; o.byExpType[e.type] = (o.byExpType[e.type] || 0) + +e.amount; });
      o.gross = o.revenue - o.cogs; o.net = o.gross - o.expenses;
      o.avg = o.orders ? o.revenue / o.orders : 0;
      o.margin = o.revenue ? o.gross / o.revenue : 0;
      o.best = Object.values(o.byProduct).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
      return o;
    },
    stockStats() {
      const o = { pieces: 0, cost: 0, retail: 0, low: [], out: [] };
      ST.P.forEach(p => { if (ST.isSet(p)) return; const s = ST.stockOf(p); o.pieces += s; o.cost += s * (+p.cost || 0); o.retail += s * (+p.price || 0); const st = ST.stockState(p); if (st === 'out') o.out.push(p); else if (st === 'low') o.low.push(p); });
      o.potential = o.retail - o.cost; return o;
    },
    slowMovers(days) {
      const since = Date.now() - days * 864e5; const sold = new Set();
      ST.SALES.forEach(s => { if (Date.parse(s.date) >= since) s.items.forEach(i => sold.add(i.pid)); });
      return ST.P.filter(p => ST.stockOf(p) > 0 && !sold.has(p.id) && Date.parse(p.createdAt || 0) < since);
    },
    soldOf(pid) { let q = 0, rev = 0, prof = 0; ST.SALES.forEach(s => { const ratio = ST.ratio(s); s.items.forEach((it, idx) => { if (it.pid !== pid) return; const n = it.qty - ST.returnedQty(s, idx); q += n; rev += n * it.price * ratio; prof += n * (it.price * ratio - it.cost); }); }); return { qty: q, revenue: rev, profit: prof }; },
    monthly(n) {
      const out = []; const d = new Date(); d.setDate(1);
      for (let i = n - 1; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); const k = monthKey(m); const st = ST.stats(ST.range('month', k)); out.push({ k, date: m, revenue: st.revenue, net: st.net, expenses: st.expenses }); }
      return out;
    },
    uid, monthKey,
  };
  window.ST = ST;
})();

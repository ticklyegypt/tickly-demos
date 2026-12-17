/* ONA — data model, business rules and analytics */
(function () {
  const uid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const monthKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
  const now = () => Date.now();

  const DEFAULT_SETTINGS = {
    shopName: 'ONA', tagline: 'Accessories Store', instagram: '', phone: '', address: '',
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
    products: [], sales: [], expenses: [], log: [],
    role: 'owner',
    _months: { sales: new Set(), expenses: new Set(), log: new Set() },

    async load() {
      const rows = await DB.allRows();
      const s = rows.find(r => r.key === 'settings');
      ST.settings = Object.assign({}, DEFAULT_SETTINGS, s ? s.value : {});
      const p = rows.find(r => r.key === 'products');
      ST.products = (p ? p.value : []);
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
    stockOf(p) { return p.variants.reduce((a, v) => a + (+v.qty || 0), 0); },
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
          const p = ST.product(it.pid); const v = p.variants.find(x => x.id === it.vid);
          return { pid: p.id, vid: v.id, name: p.name, vlabel: ST.variantLabel(v), sku: p.sku, qty: it.qty, price: +it.price, cost: +p.cost || 0, photo: (p.photos || [])[0] || null, cat: p.cat };
        }),
        discountType: o.discountType || 'amount', discountValue: +o.discountValue || 0,
        channel: o.channel, payment: o.payment, customer: { name: o.name || '', phone: o.phone || '' }, note: o.note || '', returns: [],
      };
      sale.subtotal = sale.items.reduce((a, i) => a + i.qty * i.price, 0);
      sale.discount = Math.min(sale.subtotal, Math.round((sale.discountType === 'percent' ? sale.subtotal * sale.discountValue / 100 : sale.discountValue) * 100) / 100);
      sale.total = sale.subtotal - sale.discount;
      const logs = [];
      sale.items.forEach(it => {
        const p = ST.product(it.pid); const v = p.variants.find(x => x.id === it.vid);
        v.qty = Math.max(0, (+v.qty || 0) - it.qty); p.u = now();
        logs.push({ pid: p.id, vid: v.id, change: -it.qty, after: v.qty, type: 'sale', ref: sale.no });
      });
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
      const ratio = sale.subtotal ? sale.total / sale.subtotal : 1;
      return Math.round(gross * ratio * 100) / 100;
    },
    async returnSale(sale, items, note) {
      const ret = { id: uid('r'), date: new Date().toISOString(), items, amount: ST.refundFor(sale, items), note: note || '' };
      sale.returns = sale.returns || []; sale.returns.push(ret); sale.u = now();
      const logs = [];
      items.forEach(r => {
        const it = sale.items[r.idx]; const p = ST.product(it.pid); if (!p || p._del) return;
        let v = p.variants.find(x => x.id === it.vid); if (!v) v = p.variants[0];
        v.qty = (+v.qty || 0) + r.qty; p.u = now();
        logs.push({ pid: p.id, vid: v.id, change: r.qty, after: v.qty, type: 'return', ref: sale.no });
      });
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
        const ratio = s.subtotal ? s.total / s.subtotal : 1;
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
      ST.P.forEach(p => { const s = ST.stockOf(p); o.pieces += s; o.cost += s * (+p.cost || 0); o.retail += s * (+p.price || 0); const st = ST.stockState(p); if (st === 'out') o.out.push(p); else if (st === 'low') o.low.push(p); });
      o.potential = o.retail - o.cost; return o;
    },
    slowMovers(days) {
      const since = Date.now() - days * 864e5; const sold = new Set();
      ST.SALES.forEach(s => { if (Date.parse(s.date) >= since) s.items.forEach(i => sold.add(i.pid)); });
      return ST.P.filter(p => ST.stockOf(p) > 0 && !sold.has(p.id) && Date.parse(p.createdAt || 0) < since);
    },
    soldOf(pid) { let q = 0, rev = 0, prof = 0; ST.SALES.forEach(s => { const ratio = s.subtotal ? s.total / s.subtotal : 1; s.items.forEach((it, idx) => { if (it.pid !== pid) return; const n = it.qty - ST.returnedQty(s, idx); q += n; rev += n * it.price * ratio; prof += n * (it.price * ratio - it.cost); }); }); return { qty: q, revenue: rev, profit: prof }; },
    monthly(n) {
      const out = []; const d = new Date(); d.setDate(1);
      for (let i = n - 1; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); const k = monthKey(m); const st = ST.stats(ST.range('month', k)); out.push({ k, date: m, revenue: st.revenue, net: st.net, expenses: st.expenses }); }
      return out;
    },
    uid, monthKey,
  };
  window.ST = ST;
})();

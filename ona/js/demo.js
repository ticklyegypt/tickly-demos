/* ONA — made-up demo data so the app can be shown. Every name and number here is invented. */
(function () {
  let seed = 20261217;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const ITEMS = [
    { ar: 'قلادة القمر الذهبية', en: 'Golden Moon Necklace', cat: 'necklaces', kind: 'necklace', bg: '#EFE6D6', cost: 180, price: 450, vars: [{ metal: 'gold' }, { metal: 'silver' }] },
    { ar: 'قلادة لؤلؤة واحدة', en: 'Single Pearl Necklace', cat: 'necklaces', kind: 'pearl', bg: '#F3E3DC', cost: 140, price: 380, vars: [{ metal: 'gold' }] },
    { ar: 'سلسلة كارتير رفيعة', en: 'Fine Cartier Chain', cat: 'necklaces', kind: 'chain', bg: '#E6E2DD', cost: 95, price: 260, vars: [{ metal: 'gold', size: '45 cm' }, { metal: 'gold', size: '50 cm' }, { metal: 'silver', size: '45 cm' }] },
    { ar: 'خاتم السوليتير', en: 'Solitaire Ring', cat: 'rings', kind: 'ring', bg: '#EDE5F0', cost: 120, price: 340, vars: [{ metal: 'gold', size: '6' }, { metal: 'gold', size: '7' }, { metal: 'silver', size: '7' }] },
    { ar: 'خاتم ناعم مفتوح', en: 'Open Stacking Ring', cat: 'rings', kind: 'ring', bg: '#E3E8DC', cost: 60, price: 180, vars: [{ metal: 'gold' }, { metal: 'rose' }] },
    { ar: 'حلق دوائر كبيرة', en: 'Bold Hoop Earrings', cat: 'earrings', kind: 'hoops', bg: '#F3E3DC', cost: 110, price: 290, vars: [{ metal: 'gold' }, { metal: 'silver' }] },
    { ar: 'حلق نقطة الندى', en: 'Dewdrop Earrings', cat: 'earrings', kind: 'drops', bg: '#EFE6D6', cost: 130, price: 360, vars: [{ metal: 'gold' }] },
    { ar: 'حلق صغير يومي', en: 'Everyday Mini Hoops', cat: 'earrings', kind: 'hoops', bg: '#E6E2DD', cost: 55, price: 160, vars: [{ metal: 'gold' }, { metal: 'silver' }, { metal: 'rose' }] },
    { ar: 'إسورة الحبات الذهبية', en: 'Golden Beads Bracelet', cat: 'bracelets', kind: 'bracelet', bg: '#E3E8DC', cost: 150, price: 420, vars: [{ metal: 'gold' }] },
    { ar: 'إسورة سلسلة مزدوجة', en: 'Double Chain Bracelet', cat: 'bracelets', kind: 'chain', bg: '#EDE5F0', cost: 90, price: 250, vars: [{ metal: 'gold' }, { metal: 'silver' }] },
    { ar: 'خلخال الصيف', en: 'Summer Anklet', cat: 'anklets', kind: 'anklet', bg: '#F3E3DC', cost: 70, price: 210, vars: [{ metal: 'gold' }, { metal: 'silver' }] },
    { ar: 'طقم العروسة', en: 'Bridal Set', cat: 'sets', kind: 'set', bg: '#EFE6D6', cost: 520, price: 1450, vars: [{ metal: 'gold' }] },
    { ar: 'طقم يومي ناعم', en: 'Soft Everyday Set', cat: 'sets', kind: 'set', bg: '#E6E2DD', cost: 260, price: 690, vars: [{ metal: 'gold' }, { metal: 'silver' }] },
    { ar: 'قلادة الحرف الأول', en: 'Initial Letter Necklace', cat: 'necklaces', kind: 'necklace', bg: '#E3E8DC', cost: 100, price: 320, vars: [{ metal: 'gold' }] },
  ];
  const NAMES = ['سارة', 'نور', 'مريم', 'هنا', 'ملك', 'جنى', 'فرح', 'ياسمين', 'ليلى', 'رنا', 'دينا', 'سلمى'];

  async function makePhoto(item, metal) {
    const full = await R.demoPhoto(item.kind, item.bg, metal, 900);
    const thumb = await R.demoPhoto(item.kind, item.bg, metal, 320);
    const id = ST.uid('ph');
    await DB.setBlob('photo:' + id, full); await DB.setBlob('thumb:' + id, thumb);
    return id;
  }

  window.seedDemo = async function (onProgress) {
    seed = 20261217;
    const lang = window.LANG;
    const products = [];
    const created = new Date(); created.setMonth(created.getMonth() - 4); created.setDate(1);
    for (let i = 0; i < ITEMS.length; i++) {
      const it = ITEMS[i];
      onProgress && onProgress(i / ITEMS.length);
      const photos = [await makePhoto(it, it.vars[0].metal)];
      if (it.vars.length > 1 && it.vars[1].metal !== it.vars[0].metal) photos.push(await makePhoto(it, it.vars[1].metal));
      const p = {
        id: ST.uid('p'), sku: 'ONA-' + String(i + 1).padStart(3, '0'), name: lang === 'ar' ? it.ar : it.en, cat: it.cat,
        cost: it.cost, price: it.price, photos, note: '', lowStock: '', createdAt: created.toISOString(), u: Date.now(),
        hasVariants: it.vars.length > 1,
        variants: it.vars.map(v => ({ id: ST.uid('v'), metal: v.metal || '', color: v.color || '', size: v.size || '', qty: 0 })),
      };
      products.push(p);
    }
    ST.products = products;
    // the everyday set is a real set: a fine chain and mini hoops, so selling it takes one of each
    const soft = products[12]; soft.bundle = [{ pid: products[2].id, vid: products[2].variants[0].id, qty: 1 }, { pid: products[7].id, vid: products[7].variants[0].id, qty: 1 }];
    soft.cost = 0; soft.hasVariants = false; soft.variants = [Object.assign(soft.variants[0], { qty: 0, metal: '', color: '', size: '' })];
    ST.settings.skuCounter = ITEMS.length;
    // sales over the last ~4 months
    const sales = []; let no = 1000; const start = new Date(created); const end = new Date();
    const channels = ['instagram', 'instagram', 'instagram', 'whatsapp', 'whatsapp', 'store', 'tiktok'];
    const pays = ['instapay', 'instapay', 'cash', 'cod', 'wallet', 'card'];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const growth = 0.6 + (d - start) / (end - start) * 1.4; const n = Math.floor(rnd() * 3.2 * growth);
      for (let k = 0; k < n; k++) {
        const dt = new Date(d); dt.setHours(11 + Math.floor(rnd() * 11), Math.floor(rnd() * 60));
        if (dt > end) continue;
        const items = []; const cnt = rnd() < .7 ? 1 : rnd() < .7 ? 2 : 3;
        for (let j = 0; j < cnt; j++) {
          const p = products[Math.floor(Math.pow(rnd(), 1.6) * products.length)]; const v = pick(p.variants);
          if (items.find(x => x.vid === v.id)) continue;
          const row = { pid: p.id, vid: v.id, name: p.name, vlabel: ST.isSet(p) ? '' : ST.variantLabel(v), sku: p.sku, qty: rnd() < .85 ? 1 : 2, price: p.price, cost: ST.costOf(p), photo: p.photos[0], cat: p.cat };
          if (ST.isSet(p)) row.bundle = p.bundle.map(c => ({ pid: c.pid, vid: c.vid, qty: c.qty }));
          items.push(row);
        }
        const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);
        const disc = rnd() < .2 ? (rnd() < .5 ? { t: 'percent', v: 10 } : { t: 'amount', v: 50 }) : { t: 'amount', v: 0 };
        const discount = disc.t === 'percent' ? Math.round(subtotal * disc.v / 100) : Math.min(disc.v, subtotal);
        const s = { id: ST.uid('s'), u: Date.now(), no: ++no, date: dt.toISOString(), items, discountType: disc.t, discountValue: disc.v, subtotal, discount, total: subtotal - discount, channel: pick(channels), payment: pick(pays), customer: rnd() < .6 ? { name: pick(NAMES), phone: '' } : { name: '', phone: '' }, note: '', returns: [] };
        if (rnd() < .03) s.returns.push({ id: ST.uid('r'), date: new Date(+dt + 2 * 864e5 > +end ? +end : +dt + 2 * 864e5).toISOString(), items: [{ idx: 0, qty: 1 }], amount: ST.refundFor(s, [{ idx: 0, qty: 1 }]), note: '' });
        sales.push(s);
      }
    }
    // current stock: some healthy, some low, a couple sold out
    products.forEach((p, i) => p.variants.forEach((v, j) => { v.qty = ST.isSet(p) ? 0 : i === 6 && j === 0 ? 0 : i === 11 ? 1 : (i + j) % 5 === 0 ? 2 : 4 + Math.floor(rnd() * 14); }));
    products[9].createdAt = new Date(Date.now() - 50 * 864e5).toISOString();
    // expenses
    const expenses = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getDate() === 3) expenses.push({ id: ST.uid('e'), u: Date.now(), date: new Date(d).toISOString(), amount: 600 + Math.round(rnd() * 6) * 100, type: 'ads', note: lang === 'ar' ? 'إعلان ممول إنستجرام' : 'Instagram boost', photo: null });
      if (d.getDay() === 1) expenses.push({ id: ST.uid('e'), u: Date.now(), date: new Date(d).toISOString(), amount: 150 + Math.round(rnd() * 10) * 25, type: 'delivery', note: lang === 'ar' ? 'شحن الأسبوع' : 'Weekly shipping', photo: null });
      if (d.getDate() === 12) expenses.push({ id: ST.uid('e'), u: Date.now(), date: new Date(d).toISOString(), amount: 300 + Math.round(rnd() * 8) * 50, type: 'packaging', note: lang === 'ar' ? 'علب وأكياس بالشعار' : 'Branded boxes and bags', photo: null });
      if (d.getDate() === 20 && rnd() < .7) expenses.push({ id: ST.uid('e'), u: Date.now(), date: new Date(d).toISOString(), amount: 200 + Math.round(rnd() * 6) * 50, type: 'materials', note: lang === 'ar' ? 'خرز وسلاسل' : 'Beads and chains', photo: null });
    }
    // a few orders from chats (one with a deposit) and one past bazaar, so every screen has something to show
    const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
    const oi = (p, q) => ({ pid: p.id, vid: p.variants[0].id, qty: q, price: p.price });
    const AR = lang === 'ar';
    ST.orders = [
      { id: ST.uid('o'), u: Date.now(), no: 3, date: ago(0.2), status: 'new', customer: { name: AR ? 'منة' : 'Menna', phone: '', handle: '@menna.demo' }, channel: 'whatsapp', items: [oi(products[5], 1)], delivery: 'pickup', address: '', fee: 0, discount: 0, payments: [], note: '', dueDate: '' },
      { id: ST.uid('o'), u: Date.now(), no: 2, date: ago(1), status: 'confirmed', customer: { name: AR ? 'سلمى' : 'Salma', phone: '', handle: '@salma.demo' }, channel: 'instagram', items: [oi(products[0], 1), oi(products[3], 1)], delivery: 'delivery', address: AR ? 'التجمع الخامس' : 'New Cairo', fee: 60, discount: 0, payments: [{ id: ST.uid('pay'), date: ago(1), amount: 300, method: 'instapay' }], note: AR ? 'تغليف هدية' : 'Gift wrap', dueDate: '' },
      { id: ST.uid('o'), u: Date.now(), no: 1, date: ago(4), status: 'shipped', customer: { name: AR ? 'ياسمين' : 'Yasmine', phone: '', handle: '@yasmine.demo' }, channel: 'instagram', items: [oi(products[8], 1)], delivery: 'delivery', address: AR ? 'الشروق' : 'El Shorouk', fee: 50, discount: 0, payments: [{ id: ST.uid('pay'), date: ago(4), amount: 150, method: 'instapay' }], note: '', dueDate: '' },
    ];
    const evDay = new Date(Date.now() - 19 * 864e5); evDay.setHours(12, 0, 0, 0);
    const ev = { id: ST.uid('ev'), u: Date.now(), name: AR ? 'بازار الشتاء' : 'Winter bazaar', start: evDay.toISOString(), end: new Date(+evDay + 8 * 36e5).toISOString(), booth: 800 };
    const dayKey = evDay.toISOString().slice(0, 10);
    sales.filter(s => s.date.slice(0, 10) === dayKey).forEach(s => { s.event = ev.id; s.channel = 'bazaar'; });
    const bx = { id: ST.uid('e'), u: Date.now(), date: ev.start, amount: 800, type: 'bazaar', note: ev.name, photo: null, event: ev.id }; expenses.push(bx); ev.expenseId = bx.id;
    ST.events = [ev];
    await DB.set('orders', ST.orders); await DB.set('events', ST.events);
    await ST.saveSettings({ orderCounter: 3, activeEvent: '' });
    const log = [];
    sales.forEach(s => s.items.forEach(it => log.push({ id: ST.uid('l'), u: Date.now(), date: s.date, pid: it.pid, vid: it.vid, change: -it.qty, after: null, type: 'sale', ref: s.no })));
    products.forEach(p => !ST.isSet(p) && p.variants.forEach(v => log.push({ id: ST.uid('l'), u: Date.now(), date: p.createdAt, pid: p.id, vid: v.id, change: v.qty, after: v.qty, type: 'add' })));
    ST.sales = sales.sort((a, b) => b.date.localeCompare(a.date));
    ST.expenses = expenses.sort((a, b) => b.date.localeCompare(a.date));
    ST.log = log.sort((a, b) => b.date.localeCompare(a.date));
    await ST.saveProducts();
    for (const k of ['sales', 'expenses', 'log']) { const months = new Set(ST[k].map(x => ST.monthKey(x.date))); for (const m of months) await ST.saveMonth(k, m); }
    await ST.saveSettings({ demo: true, onboarded: true, demoV: 13 });
    onProgress && onProgress(1);
  };
})();

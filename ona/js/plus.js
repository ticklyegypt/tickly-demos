/* ONA — orders from chats, money owed, real profit, bazaar mode, post kit, catalog, gift receipts, daily summary */
(function () {
  const H = A._h; const { esc, money, header, img, productThumb, openSheet, closeSheet, confirmSheet, toast, periodChips, shareFile, fmtTime, catName, vib, PAYS, waPhone, demoBanner, tk, loadScript, showReceipt, bars, $ } = H;
  const t = window.t, IC = window.IC;
  const s = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  Object.assign(IC, {
    inbox: s('<path d="M4 13l2.5-7.5A2 2 0 0 1 8.4 4h7.2a2 2 0 0 1 1.9 1.5L20 13"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5h-5l-1 2h-4l-1-2z"/>'),
    tent: s('<path d="M12 3 2 20h20z"/><path d="M12 3v17M8.5 20 12 13l3.5 7"/>'),
    gift: s('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8C10 4 6.5 4.5 7 7c.3 1.2 2.5 1 5 1zM12 8c2-4 5.5-3.5 5-1-.3 1.2-2.5 1-5 1z"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    link: s('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  });

  Object.assign(I18N.ar, {
    nav_orders: 'الطلبات', nav_profit: 'الربح الحقيقي', nav_bazaar: 'البازار', set_of: 'طقم · {n} قطع', held_for_orders: '{n} محجوزة لطلبات', held: 'محجوزة',
    ch_bazaar: 'بازار', ex_bazaar: 'إيجار بازار', is_set: 'ده طقم', is_set_sub: 'قطع بتتباع مع بعض، والمخزون بيتخصم من كل قطعة', set_pieces: 'قطع الطقم', set_empty: 'اختاري القطع اللي في الطقم',
    add_piece: 'إضافة قطعة', set_price: 'سعر الطقم', set_stock_hint: 'تقدري تعملي {n} طقم من القطع اللي في المخزون', set_need_two: 'الطقم محتاج قطعتين على الأقل', sets_ready: '{n} جاهز', missing_piece: 'قطعة اتحذفت',
    contact_details: 'بيانات التواصل', contact_hint: 'بتظهر على الفواتير وصور البوستات والكتالوج بس لما تكتبيها.', whatsapp_number: 'رقم الواتساب', delivery_fee: 'مصاريف التوصيل',
    gift_receipt: 'فاتورة هدية', gift_for_you: 'هدية مختارة بحب', gift_to: 'إلى', gift_from: 'من', gift_msg: 'رسالة الإهداء', gift_exchange: 'للاستبدال يرجى الاحتفاظ بالفاتورة دي', gift_sub: 'من غير أسعار، ومعاها كارت إهداء ذهبي',
    badge_new: 'جديد', badge_restocked: 'رجع تاني', badge_last: 'آخر قطع', badge_sale: 'عرض', dm_to_order: 'للطلب راسلونا', post_kit: 'بوست وستوري', format_post: 'بوست', format_story: 'ستوري',
    show_price: 'إظهار السعر', badge: 'شارة', no_badge: 'بدون', add_contacts_hint: 'ضيفي الإنستجرام أو الواتساب من الإعدادات عشان يظهروا على الصور.', open_settings: 'الإعدادات',
    catalog: 'الكتالوج', catalog_sub: 'PDF وصور بالقطع المتاحة', include_out: 'إضافة القطع اللي خلصت', make_pdf: 'عمل PDF', share_pages: 'مشاركة كصور', catalog_link_note: 'رابط كتالوج أونلاين هيشتغل لما نفعّل المزامنة السحابية. لحد كده ابعتي الـ PDF أو الصور.', pages_n: '{n} صفحة', pieces_n: '{n} قطعة',
    new_order: 'طلب جديد', order: 'طلب', edit_order: 'تعديل الطلب', st_new: 'جديد', st_confirmed: 'متأكد', st_ready: 'جاهز', st_shipped: 'اتشحن', st_delivered: 'اتسلّم', st_cancelled: 'اتلغى',
    open_orders: 'مفتوحة', done_orders: 'خلصت', customer_handle: 'اسم الحساب', delivery: 'توصيل', pickup: 'استلام', deposit: 'عربون', paid: 'مدفوع', due: 'باقي',
    add_payment: 'تسجيل دفعة', pay_all: 'المبلغ كله', confirm_order: 'تأكيد الطلب', mark_ready: 'جاهز للتسليم', mark_shipped: 'اتشحن', mark_delivered: 'اتسلّم', cancel_order: 'إلغاء الطلب', delete_order: 'حذف الطلب',
    remind: 'رسالة تذكير', reminder_text: 'أهلاً {name}، بنفكرك بلطف إن باقي {due} على طلبك رقم {no} من {shop}. شكراً لذوقك', order_items: 'القطع', choose_items: 'إضافة قطع', order_saved: 'تم حفظ الطلب',
    no_orders: 'مفيش طلبات هنا', no_orders_sub: 'سجّلي طلبات الإنستجرام والواتساب هنا وتابعيها لحد ما تتسلّم.', due_date: 'ميعاد الدفع', money_owed: 'فلوس ليكي برّه', owed_n: '{n} طلبات', owed_1: 'طلب واحد',
    nobody_owes: 'مفيش حد عليه فلوس', preorder_note: 'مفيش كفاية في المخزون، هيتسجل كطلب مسبق', held_note: 'القطع بتتحجز ومش بتظهر للبيع لحد ما الطلب يتسلّم أو يتلغي.', view_receipt: 'عرض الفاتورة',
    delivered_paid: 'اتسلّم واتدفع الباقي', delivered_owes: 'اتسلّم، وباقي عليه {m}', deliver_q: 'تسليم الطلب', deliver_sub: 'هيتعمل فاتورة والقطع هتتخصم من المخزون.', items_required: 'ضيفي قطعة واحدة على الأقل', customer_required: 'اكتبي اسم العميل أو الحساب',
    order_no: 'طلب #{n}', last_paid: 'آخر دفعة', payments: 'الدفعات', no_payments: 'لسه مفيش دفعات', days_ago: 'من {n} يوم', today_word: 'النهارده', record: 'تسجيل',
    real_profit_title: 'ربحك الحقيقي', keep_per_100: 'من كل ١٠٠ جنيه بتبيعي بيهم بيفضل معاكي', after_all: 'بعد تمن البضاعة وكل المصروفات', real_per_piece: 'الربح الحقيقي لكل منتج', per_piece_short: 'للقطعة',
    stuck_60: 'قطع واقفة من ٦٠ يوم', stuck_sub: 'فيها {m} من فلوسك', idea_offer: 'فكرة: اعملي عليهم عرض أو حطيهم في طقم', restock_first: 'اطلبي دول الأول', days_left: 'هتخلص خلال {n} يوم', sold_30: 'اتباع {n} في ٣٠ يوم',
    suggest_order: 'اطلبي {n}', no_stuck: 'مفيش قطع واقفة', no_restock_need: 'مفيش حاجة قربت تخلص', expenses_share: 'المصروفات = {n}% من المبيعات', owner_only: 'الشاشة دي لصاحبة المحل بس',
    bazaar_mode: 'وضع البازار', bazaar_hero: 'اضغطي على صورة القطعة تتباع. كل بازار ليه تقرير لوحده.', bazaar_go: 'جاهزة لما تكوني جاهزة', bazaar_sub: 'بيع سريع في المعارض، وشغال من غير نت', start_bazaar: 'ابدأي بازار', bazaar_name: 'اسم البازار', booth_cost: 'إيجار المكان', end_bazaar: 'إنهاء البازار',
    bazaar_live: 'البازار شغال', past_bazaars: 'بازارات قبل كده', bazaar_report: 'تقرير البازار', net_after_booth: 'الصافي بعد الإيجار', tap_to_sell: 'دوسي على القطعة، وبعدين نوع الدفع', sold_toast: 'اتباع · {m}',
    no_bazaars: 'لسه مفيش بازارات', share_report: 'مشاركة التقرير', bazaar_on: '{name} شغال دلوقتي', end_q: 'إنهاء البازار؟', end_sub: 'هيتقفل البازار ويطلعلك تقريره.', name_required: 'اكتبي الاسم', other_pay: 'طريقة تانية', clear_cart: 'مسح',
    daily_summary: 'ملخص اليوم', daily_sub: 'المبيعات والربح والنواقص في رسالة واحدة', send_to_me: 'ابعتيه على واتساب', summary_hint: 'واتساب هيفتح، اختاري الشات بتاعك أو أي شات تحبيه.', summary_title: 'ملخص {shop} · {d}',
    no_sales_today: 'مفيش مبيعات النهارده', copy: 'نسخ', copied: 'اتنسخ', top_today: 'الأكتر مبيعاً النهارده', low_now: 'محتاجة تتطلب', open_orders_n: 'طلبات مفتوحة: {n}', owed_total: 'فلوس برّه: {m}',
    setup_title: 'كمّلي بيانات المحل', setup_sub: 'ضيفي الإنستجرام أو الواتساب عشان يظهروا على الفواتير والبوستات.', later: 'بعدين', quick_order: 'طلب', quick_bazaar: 'بازار', quick_summary: 'ملخص اليوم', quick_catalog: 'كتالوج',
  });
  Object.assign(I18N.en, {
    nav_orders: 'Orders', nav_profit: 'Real profit', nav_bazaar: 'Bazaar', set_of: 'Set · {n} pieces', held_for_orders: '{n} held for orders', held: 'held',
    ch_bazaar: 'Bazaar', ex_bazaar: 'Bazaar booth', is_set: 'This is a set', is_set_sub: 'Pieces sold together; stock comes off each piece', set_pieces: 'Pieces in the set', set_empty: 'Choose the pieces in this set',
    add_piece: 'Add a piece', set_price: 'Set price', set_stock_hint: 'You can make {n} sets from the pieces in stock', set_need_two: 'A set needs at least two pieces', sets_ready: '{n} ready', missing_piece: 'A deleted piece',
    contact_details: 'Contact details', contact_hint: 'These show on receipts, post images and the catalog only once you fill them in.', whatsapp_number: 'WhatsApp number', delivery_fee: 'Delivery fee',
    gift_receipt: 'Gift receipt', gift_for_you: 'A gift chosen with love', gift_to: 'To', gift_from: 'From', gift_msg: 'Gift message', gift_exchange: 'Keep this receipt to exchange', gift_sub: 'No prices, with a gold gift note',
    badge_new: 'New', badge_restocked: 'Back in stock', badge_last: 'Last pieces', badge_sale: 'Offer', dm_to_order: 'DM to order', post_kit: 'Post & story', format_post: 'Post', format_story: 'Story',
    show_price: 'Show price', badge: 'Label', no_badge: 'None', add_contacts_hint: 'Add your Instagram or WhatsApp in Settings to show them on images.', open_settings: 'Settings',
    catalog: 'Catalog', catalog_sub: 'A PDF and images of the pieces in stock', include_out: 'Include sold-out pieces', make_pdf: 'Make PDF', share_pages: 'Share as images', catalog_link_note: 'An online catalog link will work once cloud sync is set up. Until then, send the PDF or the images.', pages_n: '{n} pages', pieces_n: '{n} pieces',
    new_order: 'New order', order: 'Order', edit_order: 'Edit order', st_new: 'New', st_confirmed: 'Confirmed', st_ready: 'Packed', st_shipped: 'Shipped', st_delivered: 'Delivered', st_cancelled: 'Cancelled',
    open_orders: 'Open', done_orders: 'Done', customer_handle: 'Account handle', delivery: 'Delivery', pickup: 'Pickup', deposit: 'Deposit', paid: 'Paid', due: 'Due',
    add_payment: 'Record a payment', pay_all: 'Full amount', confirm_order: 'Confirm order', mark_ready: 'Mark packed', mark_shipped: 'Mark shipped', mark_delivered: 'Mark delivered', cancel_order: 'Cancel order', delete_order: 'Delete order',
    remind: 'Reminder message', reminder_text: 'Hi {name}, a gentle reminder that {due} is still due on your order #{no} from {shop}. Thank you!', order_items: 'Pieces', choose_items: 'Add pieces', order_saved: 'Order saved',
    no_orders: 'No orders here', no_orders_sub: 'Log orders from Instagram and WhatsApp here and follow them until they are delivered.', due_date: 'Pay by', money_owed: 'Money owed to you', owed_n: '{n} orders', owed_1: '1 order',
    nobody_owes: 'Nobody owes you anything', preorder_note: 'Not enough in stock; saved as a pre-order', held_note: 'Pieces are held from sale until the order is delivered or cancelled.', view_receipt: 'View receipt',
    delivered_paid: 'Delivered and paid in full', delivered_owes: 'Delivered, still owes {m}', deliver_q: 'Deliver the order', deliver_sub: 'A receipt is made and the pieces come out of stock.', items_required: 'Add at least one piece', customer_required: 'Enter the customer name or handle',
    order_no: 'Order #{n}', last_paid: 'Last payment', payments: 'Payments', no_payments: 'No payments yet', days_ago: '{n} days ago', today_word: 'Today', record: 'Record',
    real_profit_title: 'Your real profit', keep_per_100: 'From every 100 EGP you sell, you keep', after_all: 'after the cost of goods and every expense', real_per_piece: 'Real profit per product', per_piece_short: 'each',
    stuck_60: 'Unsold for 60 days', stuck_sub: '{m} of your money is sitting in these', idea_offer: 'Idea: put them in an offer or a set', restock_first: 'Restock these first', days_left: 'Runs out in {n} days', sold_30: '{n} sold in 30 days',
    suggest_order: 'Order {n}', no_stuck: 'Nothing is sitting unsold', no_restock_need: 'Nothing is close to running out', expenses_share: 'Expenses = {n}% of sales', owner_only: 'This screen is for the shop owner only',
    bazaar_mode: 'Bazaar mode', bazaar_hero: 'Tap a photo to sell it. Every bazaar gets its own report.', bazaar_go: 'Ready when you are', bazaar_sub: 'Fast selling at pop-ups, works without internet', start_bazaar: 'Start a bazaar', bazaar_name: 'Bazaar name', booth_cost: 'Booth cost', end_bazaar: 'End bazaar',
    bazaar_live: 'Bazaar is on', past_bazaars: 'Past bazaars', bazaar_report: 'Bazaar report', net_after_booth: 'Net after booth', tap_to_sell: 'Tap a piece, then how they paid', sold_toast: 'Sold · {m}',
    no_bazaars: 'No bazaars yet', share_report: 'Share report', bazaar_on: '{name} is on now', end_q: 'End the bazaar?', end_sub: 'The bazaar closes and its report opens.', name_required: 'Enter a name', other_pay: 'Other', clear_cart: 'Clear',
    daily_summary: "Today's summary", daily_sub: 'Sales, profit and low stock in one message', send_to_me: 'Send on WhatsApp', summary_hint: 'WhatsApp opens; pick your own chat or any chat you like.', summary_title: '{shop} summary · {d}',
    no_sales_today: 'No sales today', copy: 'Copy', copied: 'Copied', top_today: 'Top today', low_now: 'Needs restocking', open_orders_n: 'Open orders: {n}', owed_total: 'Money owed: {m}',
    setup_title: 'Finish your shop details', setup_sub: 'Add your Instagram or WhatsApp so they show on receipts and posts.', later: 'Later', quick_order: 'Order', quick_bazaar: 'Bazaar', quick_summary: 'Summary', quick_catalog: 'Catalog',
  });

  const fm = (v) => window.fmtMoney(v);
  const ROUTES = window.ROUTES = {};
  const back = (title, opts) => header(title, Object.assign({ back: true }, opts || {}));
  const STEPS = ['new', 'confirmed', 'ready', 'shipped', 'delivered'];
  const daysSince = (iso) => Math.floor((Date.now() - Date.parse(iso)) / 864e5);
  const ago = (iso) => { const d = daysSince(iso); return d <= 0 ? t('today_word') : t('days_ago', { n: d }); };
  const custName = (o) => o.customer.name || o.customer.handle || o.customer.phone || '—';
  const openWa = (phone, text) => window.open('https://wa.me/' + (phone ? waPhone(phone) : '') + '?text=' + encodeURIComponent(text), '_blank');
  async function shareFiles(blobs, names) {
    const files = blobs.map((b, i) => new File([b], names[i], { type: b.type }));
    if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    for (const [i, b] of blobs.entries()) await shareFile(b, names[i]);
  }

  /* ================= home + more ================= */
  A.homeExtras = () => {
    const S = ST.settings; let h = '';
    const ev = ST.activeEvent();
    if (ev) h += '<button class="livebar" onclick="A.go(\'bazaar\')"><span class="pulse"></span><b>' + t('bazaar_on', { name: esc(ev.name) }) + '</b>' + IC.chev.replace('<svg', '<svg class="chev"') + '</button>';
    const q = (ic, l, act) => '<button class="qa" onclick="' + act + '"><i>' + IC[ic] + '</i><span>' + l + '</span></button>';
    h += '<div class="quick">' + q('inbox', t('quick_order'), 'A.editOrder()') + q('tent', t('quick_bazaar'), "A.go('bazaar')") + q('sun', t('quick_summary'), 'A.dailySheet()') + q('pdf', t('quick_catalog'), "A.go('catalog')") + '</div>';
    if (!S.instagram && !S.whatsapp && !S.setupHidden && !S.demo) h += '<div class="card setup"><span class="ico">' + IC.ig + '</span><div style="flex:1"><b>' + t('setup_title') + '</b><div class="muted">' + t('setup_sub') + '</div><div class="btnrow" style="margin-top:10px"><button class="btn sm primary" onclick="A.goContacts()">' + t('add') + '</button><button class="btn sm" onclick="A.setS(\'setupHidden\',true,1)">' + t('later') + '</button></div></div></div>';
    const ow = ST.owed(); const owT = ow.reduce((a, o) => a + ST.orderDue(o), 0); const open = ST.openOrders().length;
    if (owT > 0 || open) h += '<div class="minis">' + (open ? '<button class="mini" onclick="A.go(\'orders\')"><span class="ico">' + IC.inbox + '</span><div><b class="num">' + open + '</b><span>' + t('nav_orders') + ' · ' + t('open_orders') + '</span></div></button>' : '') + (owT > 0 ? '<button class="mini" onclick="A.go(\'owed\')"><span class="ico">' + IC.coins + '</span><div><b>' + money(owT) + '</b><span>' + t('money_owed') + '</span></div></button>' : '') + '</div>';
    return h;
  };
  A.goContacts = () => { location.hash = '#/settings'; setTimeout(() => { const el = document.getElementById('contacts'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); };
  A.moreExtras = (row) => {
    const ow = ST.owed(); const owT = ow.reduce((a, o) => a + ST.orderDue(o), 0); const open = ST.openOrders().length; const ev = ST.activeEvent();
    return '<div class="list">' + row('inbox', t('nav_orders'), open ? '<span class="num">' + open + '</span> ' + t('open_orders') : t('no_orders_sub'), "A.go('orders')") + row('coins', t('money_owed'), owT ? money(owT) + ' · ' + (ow.length === 1 ? t('owed_1') : t('owed_n', { n: ow.length })) : t('nobody_owes'), "A.go('owed')") +
      (ST.canSeeProfit() ? row('trend', t('real_profit_title'), t('after_all'), "A.go('profit')") : '') + row('tent', t('bazaar_mode'), ev ? t('bazaar_on', { name: esc(ev.name) }) : t('bazaar_sub'), "A.go('bazaar')") + '</div>' +
      '<div class="list">' + row('pdf', t('catalog'), t('catalog_sub'), "A.go('catalog')") + row('sun', t('daily_summary'), t('daily_sub'), 'A.dailySheet()') + '</div>';
  };

  /* ================= orders from chats ================= */
  A.ofilter = 'open';
  const stBadge = (o) => '<span class="ost ' + o.status + '">' + t('st_' + o.status) + '</span>';
  function orderRow(o) {
    const due = ST.orderDue(o); const n = o.items.reduce((a, i) => a + i.qty, 0); const p0 = ST.product((o.items[0] || {}).pid);
    return '<button class="li" onclick="A.go(\'order/' + o.id + '\')"><div class="thumb">' + (p0 ? productThumb(p0) : '') + '</div><div class="t"><b>' + esc(custName(o)) + ' <span class="muted num" style="font-weight:400">#' + o.no + '</span></b><span>' + stBadge(o) + ' · <span class="num">' + n + '</span> ' + t('pieces') + ' · ' + ago(o.date) + '</span></div><div class="e">' + money(ST.orderTotal(o)) + (due > 0 && o.status !== 'cancelled' ? '<span class="due">' + t('due') + ' <span class="num">' + fmtNum(due) + '</span></span>' : '') + '</div></button>';
  }
  ROUTES.orders = () => {
    const list = A.ofilter === 'open' ? ST.openOrders() : ST.ORD.filter(o => o.status === 'delivered' || o.status === 'cancelled');
    const ow = ST.owed(); const owT = ow.reduce((a, o) => a + ST.orderDue(o), 0);
    let h = '<div class="screen narrow">' + header(t('nav_orders'), { right: '<button class="iconbtn gold" onclick="A.editOrder()">' + IC.plus + '</button>' }) + demoBanner();
    if (owT > 0) h += '<button class="card owedcard" onclick="A.go(\'owed\')"><div><div class="muted">' + t('money_owed') + '</div><b>' + money(owT) + '</b></div><span>' + (ow.length === 1 ? t('owed_1') : t('owed_n', { n: ow.length })) + IC.chev.replace('<svg', '<svg class="chev"') + '</span></button>';
    h += '<div class="seg" style="margin-bottom:14px"><button class="' + (A.ofilter === 'open' ? 'on' : '') + '" onclick="A.ofilter=\'open\';A.render()">' + t('open_orders') + ' · <span class="num">' + ST.openOrders().length + '</span></button><button class="' + (A.ofilter === 'done' ? 'on' : '') + '" onclick="A.ofilter=\'done\';A.render()">' + t('done_orders') + '</button></div>';
    if (!list.length) return h + '<div class="empty">' + IC.inbox + '<b>' + t('no_orders') + '</b><div class="muted" style="max-width:300px;margin:6px auto 0">' + t('no_orders_sub') + '</div><div class="sp"></div><button class="btn primary" onclick="A.editOrder()">' + IC.plus + t('new_order') + '</button></div></div>';
    return h + '<div class="list">' + list.map(orderRow).join('') + '</div></div>';
  };
  ROUTES.order = (parts) => {
    const o = ST.orders.find(x => x.id === parts[1] && !x._del); if (!o) return ROUTES.orders();
    const due = ST.orderDue(o), paid = ST.orderPaid(o), sub = ST.orderSub(o);
    const steps = STEPS.filter(k => k !== 'shipped' || o.delivery === 'delivery'); const cur = steps.indexOf(o.status);
    let h = '<div class="screen narrow">' + back(t('order_no', { n: o.no }), { sub: fmtDate(o.date, true) + ' · ' + t('ch_' + o.channel), right: o.status !== 'delivered' && o.status !== 'cancelled' ? '<button class="iconbtn" onclick="A.editOrder(\'' + o.id + '\')">' + IC.edit + '</button>' : '' });
    if (o.status === 'cancelled') h += '<div class="card center"><span class="ost cancelled">' + t('st_cancelled') + '</span></div>';
    else h += '<div class="card"><div class="steps">' + steps.map((k, i) => '<div class="' + (i < cur ? 'done' : i === cur ? 'cur' : '') + '"><i>' + (i < cur ? IC.check : '') + '</i><span>' + t('st_' + k) + '</span></div>').join('') + '</div></div>';
    h += '<div class="card"><div class="ocust"><span class="ico">' + IC[o.channel === 'whatsapp' ? 'wa' : o.channel === 'instagram' ? 'ig' : o.channel === 'tiktok' ? 'tiktok' : o.channel === 'facebook' ? 'fb' : 'user'] + '</span><div style="flex:1;min-width:0"><b>' + esc(custName(o)) + '</b><div class="muted">' + [o.customer.handle && o.customer.name ? esc(o.customer.handle) : '', esc(o.customer.phone)].filter(Boolean).join(' · ') + '</div></div>' + (o.customer.phone ? '<button class="iconbtn" onclick="A.waCust(\'' + o.id + '\')">' + IC.wa + '</button>' : '') + '</div>' +
      '<div class="sp"></div><div class="muted" style="font-size:13.5px">' + IC.truck.replace('<svg', '<svg width="16" style="vertical-align:-3px"') + ' ' + t(o.delivery || 'pickup') + (o.address ? ' · ' + esc(o.address) : '') + '</div>' + (o.note ? '<div class="muted" style="font-size:13.5px;margin-top:4px">' + esc(o.note) + '</div>' : '') + '</div>';
    h += '<div class="section-title"><span>' + t('order_items') + '</span></div><div class="list">' + o.items.map(it => { const p = ST.product(it.pid); const v = ST.variant(it.pid, it.vid); return '<div class="li"><div class="thumb">' + (p ? productThumb(p) : '') + '</div><div class="t"><b>' + esc(p ? p.name : '—') + '</b><span>' + esc(ST.isSet(p) ? t('set_of', { n: p.bundle.reduce((a, c) => a + c.qty, 0) }) : ST.variantLabel(v)) + '</span></div><div class="e"><span class="num">' + it.qty + '</span> × ' + money(it.price) + '</div></div>'; }).join('') + '</div>';
    h += '<div class="card">' + '<div class="sumrow"><span>' + t('subtotal') + '</span><span>' + money(sub) + '</span></div>' + (o.discount ? '<div class="sumrow"><span>' + t('discount') + '</span><span>− ' + money(o.discount) + '</span></div>' : '') + (o.fee ? '<div class="sumrow"><span>' + t('delivery_fee') + '</span><span>' + money(o.fee) + '</span></div>' : '') +
      '<div class="sumrow big"><span>' + t('total') + '</span><span>' + money(ST.orderTotal(o)) + '</span></div><div class="sumrow"><span>' + t('paid') + '</span><span>' + money(paid) + '</span></div>' + (o.status !== 'cancelled' ? '<div class="sumrow ' + (due > 0 ? 'duerow' : '') + '"><span>' + t('due') + (o.dueDate && due > 0 ? ' · ' + fmtDate(o.dueDate) : '') + '</span><span>' + money(due) + '</span></div>' : '') + '</div>';
    if ((o.payments || []).length) h += '<div class="section-title"><span>' + t('payments') + '</span></div><div class="list">' + o.payments.map(p => '<div class="li"><span class="ico">' + IC[(PAYS.find(x => x[0] === p.method) || PAYS[5])[1]] + '</span><div class="t"><b>' + t('pay_' + p.method) + '</b><span>' + fmtDate(p.date, true) + '</span></div><div class="e">' + money(p.amount) + '</div></div>').join('') + '</div>';
    const nextMap = { new: ['confirmed', 'confirm_order'], confirmed: ['ready', 'mark_ready'], ready: o.delivery === 'delivery' ? ['shipped', 'mark_shipped'] : ['delivered', 'mark_delivered'], shipped: ['delivered', 'mark_delivered'] };
    const nx = nextMap[o.status];
    h += '<div class="oactions">';
    if (nx) h += '<button class="btn primary block" onclick="A.orderNext(\'' + o.id + '\')">' + IC.check + t(nx[1]) + '</button>';
    if (o.status === 'delivered' && o.saleId) h += '<button class="btn block" onclick="A.showReceipt(\'' + o.saleId + '\')">' + IC.receipt + t('view_receipt') + '</button>';
    if (due > 0 && o.status !== 'cancelled') h += '<div class="btnrow"><button class="btn" onclick="A.paySheet(\'' + o.id + '\')">' + IC.cash + t('add_payment') + '</button><button class="btn" onclick="A.remind(\'' + o.id + '\')">' + IC.wa + t('remind') + '</button></div>';
    if (nx) h += '<div class="btnrow"><button class="btn" onclick="A.cancelOrder(\'' + o.id + '\')">' + IC.x + t('cancel_order') + '</button></div>';
    if (o.status === 'cancelled' || o.status === 'new') h += '<button class="btn block ghost-bad" onclick="A.delOrder(\'' + o.id + '\')">' + IC.trash + t('delete_order') + '</button>';
    h += '</div>';
    if (nx) h += '<div class="hint center" style="margin-top:14px">' + t('held_note') + '</div>';
    return h + '</div>';
  };
  const ORDER = (id) => ST.orders.find(x => x.id === id);
  A.waCust = (id) => { const o = ORDER(id); openWa(o.customer.phone, ''); };
  A.remind = (id) => { const o = ORDER(id); openWa(o.customer.phone, t('reminder_text', { name: o.customer.name || o.customer.handle || '', due: fm(ST.orderDue(o)), no: o.no, shop: ST.settings.shopName || 'ONA' }).replace(/\s+،/g, '،').replace('  ', ' ')); };
  A.orderNext = async (id) => {
    const o = ORDER(id); const map = { new: 'confirmed', confirmed: 'ready', ready: o.delivery === 'delivery' ? 'shipped' : 'delivered', shipped: 'delivered' };
    const nx = map[o.status]; if (!nx) return;
    if (nx !== 'delivered') { o.status = nx; await ST.upsertOrder(o); vib(12); toast(t('st_' + nx)); A.render(); return; }
    const due = ST.orderDue(o);
    const sh = openSheet({ title: t('deliver_q'), body: '<p class="muted" style="margin:0 0 16px">' + t('deliver_sub') + '</p>' + (due > 0 ? '<div class="list"><button class="li" onclick="A.deliver(\'' + id + '\',1)"><span class="ico">' + IC.check + '</span><div class="t"><b>' + t('delivered_paid') + '</b><span>' + money(due) + ' · ' + t('pay_cod') + '</span></div></button><button class="li" onclick="A.deliver(\'' + id + '\',0)"><span class="ico">' + IC.clock + '</span><div class="t"><b>' + t('delivered_owes', { m: fm(due) }) + '</b></div></button></div>' : '<button class="btn primary block" onclick="A.deliver(\'' + id + '\',0)">' + IC.check + t('mark_delivered') + '</button>') });
    void sh;
  };
  A.deliver = async (id, payRest) => {
    const o = ORDER(id); const due = ST.orderDue(o);
    if (payRest && due > 0) { o.payments = o.payments || []; o.payments.push({ id: ST.uid('pay'), date: new Date().toISOString(), amount: due, method: 'cod' }); }
    const sale = await ST.deliverOrder(o); closeSheet(); vib([20, 40, 30]); A.render(); setTimeout(() => showReceipt(sale, true), 260);
  };
  A.cancelOrder = async (id) => { if (!(await confirmSheet(t('cancel_order'), t('are_you_sure'), t('cancel_order'), true))) return; await ST.cancelOrder(ORDER(id)); toast(t('st_cancelled')); A.render(); };
  A.delOrder = async (id) => { if (!(await confirmSheet(t('delete_order'), t('are_you_sure') + ' ' + t('cant_undo'), t('delete'), true))) return; await ST.deleteOrder(ORDER(id)); toast(t('deleted')); history.back(); };
  A.paySheet = (id) => {
    const o = ORDER(id); A.pay = { id, amount: ST.orderDue(o), method: 'instapay' };
    openSheet({ title: t('add_payment'), body: '<div id="payb"></div>', foot: '<button class="btn primary block" onclick="A.savePay()">' + IC.check + t('record') + '</button>' }); drawPay();
  };
  function drawPay() {
    const p = A.pay, o = ORDER(p.id); const el = $('#payb'); if (!el) return;
    el.innerHTML = '<div class="field"><label>' + t('amount') + ' · ' + t('due') + ' ' + fm(ST.orderDue(o)) + '</label><input inputmode="decimal" value="' + esc(p.amount) + '" oninput="A.pay.amount=A.n(this.value)"></div>' +
      '<div class="field"><label>' + t('payment') + '</label><div class="pick">' + PAYS.filter(x => x[0] !== 'cod').map(([k, ic]) => '<button class="' + (p.method === k ? 'on' : '') + '" onclick="A.pay.method=\'' + k + '\';A.drawPay()">' + IC[ic] + t('pay_' + k) + '</button>').join('') + '</div></div>';
  }
  A.drawPay = drawPay;
  A.savePay = async () => { const p = A.pay; if (!(+p.amount > 0)) return toast(t('amount_required'), 'alert'); await ST.addPayment(ORDER(p.id), +p.amount, p.method); closeSheet(); vib(15); toast(t('saved')); A.render(); };

  /* order editor */
  A.editOrder = (id) => {
    const src = id ? ORDER(id) : null;
    const o = src ? JSON.parse(JSON.stringify(src)) : { status: 'new', customer: { name: '', phone: '', handle: '' }, channel: 'instagram', items: [], delivery: 'delivery', address: '', fee: '', discount: '', payments: [], note: '', dueDate: '' };
    A.of = { o, isNew: !id, dep: '', depMethod: 'instapay' };
    openSheet({ title: id ? t('edit_order') : t('new_order'), full: true, body: '<div id="ofb"></div>', foot: '<div id="off"></div>' }); drawOrderForm();
  };
  function ownHeld(vid) { const f = A.of; if (f.isNew) return 0; const saved = ORDER(f.o.id); if (!saved || saved.status === 'delivered' || saved.status === 'cancelled') return 0; return A.cartUse(vid, saved.items); }
  function ordAvail(pid, vid) {
    const p = ST.product(pid); const items = A.of.o.items;
    const used = (v2) => ST.heldOf(v2) - ownHeld(v2) + A.cartUse(v2, items);
    if (ST.isSet(p)) return ST.setCount(p, used);
    const v = p.variants.find(x => x.id === vid); return (+v.qty || 0) - used(vid);
  }
  function drawOrderForm() {
    const f = A.of, o = f.o; const el = $('#ofb'); if (!el) return;
    const ch = [['instagram', 'ig'], ['whatsapp', 'wa'], ['facebook', 'fb'], ['tiktok', 'tiktok'], ['other', 'dots']];
    let h = '<div class="two"><div class="field"><label>' + t('customer_name') + '</label><input value="' + esc(o.customer.name) + '" oninput="A.of.o.customer.name=this.value"></div><div class="field"><label>' + t('customer_handle') + '</label><input value="' + esc(o.customer.handle) + '" oninput="A.of.o.customer.handle=this.value" placeholder="@"></div></div>';
    h += '<div class="field"><label>' + t('customer_phone') + '</label><input inputmode="tel" value="' + esc(o.customer.phone) + '" oninput="A.of.o.customer.phone=this.value" placeholder="' + t('optional') + '"></div>';
    h += '<div class="field"><label>' + t('channel') + '</label><div class="pick">' + ch.map(([k, ic]) => '<button class="' + (o.channel === k ? 'on' : '') + '" onclick="A.of.o.channel=\'' + k + '\';A.drawOrderForm()">' + IC[ic] + t('ch_' + k) + '</button>').join('') + '</div></div>';
    h += '<div class="field"><label>' + t('order_items') + '</label>' + (o.items.length ? '<div class="list" style="margin:0 0 10px">' + o.items.map((it, i) => { const p = ST.product(it.pid); const v = ST.variant(it.pid, it.vid); const short = ordAvail(it.pid, it.vid) < 0; return '<div class="citem"><div class="thumb">' + productThumb(p) + '</div><div class="t"><b>' + esc(p.name) + '</b><span>' + esc(ST.isSet(p) ? '' : ST.variantLabel(v)) + (short ? ' <span class="badge low">' + t('preorder_note').split('،')[0].split(';')[0] + '</span>' : '') + '<br><input inputmode="decimal" value="' + it.price + '" style="width:78px;border:1px solid var(--line);border-radius:8px;padding:2px 6px;background:var(--bg);font-size:13px" onchange="A.of.o.items[' + i + '].price=+A.n(this.value)||0;A.drawOrderForm()"> ' + t('cur') + '</span></div><div class="stepper"><button onclick="A.oq(' + i + ',-1)">' + (it.qty === 1 ? IC.trash : IC.minus) + '</button><b class="num">' + it.qty + '</b><button onclick="A.oq(' + i + ',1)">' + IC.plus + '</button></div></div>'; }).join('') + '</div>' : '') + '<button class="btn sm" onclick="A.orderPick()">' + IC.plus + t('choose_items') + '</button></div>';
    h += '<div class="field"><div class="seg"><button class="' + (o.delivery === 'delivery' ? 'on' : '') + '" onclick="A.of.o.delivery=\'delivery\';A.drawOrderForm()">' + t('delivery') + '</button><button class="' + (o.delivery === 'pickup' ? 'on' : '') + '" onclick="A.of.o.delivery=\'pickup\';A.drawOrderForm()">' + t('pickup') + '</button></div></div>';
    if (o.delivery === 'delivery') h += '<div class="field"><label>' + t('address') + '</label><input value="' + esc(o.address) + '" oninput="A.of.o.address=this.value"></div>';
    h += '<div class="two">' + (o.delivery === 'delivery' ? '<div class="field"><label>' + t('delivery_fee') + '</label><input inputmode="decimal" value="' + esc(o.fee) + '" placeholder="0" onchange="A.of.o.fee=A.n(this.value);A.drawOrderForm()"></div>' : '') + '<div class="field"><label>' + t('discount') + ' (' + t('cur') + ')</label><input inputmode="decimal" value="' + esc(o.discount) + '" placeholder="0" onchange="A.of.o.discount=A.n(this.value);A.drawOrderForm()"></div></div>';
    if (f.isNew) h += '<div class="field"><label>' + t('deposit') + ' <span class="muted">(' + t('optional') + ')</span></label><input inputmode="decimal" value="' + esc(f.dep) + '" placeholder="0" onchange="A.of.dep=A.n(this.value);A.drawOrderForm()"></div>' + (+f.dep > 0 ? '<div class="field"><div class="pick">' + PAYS.filter(x => x[0] !== 'cod').map(([k, ic]) => '<button class="' + (f.depMethod === k ? 'on' : '') + '" onclick="A.of.depMethod=\'' + k + '\';A.drawOrderForm()">' + IC[ic] + t('pay_' + k) + '</button>').join('') + '</div></div>' : '');
    h += '<div class="two"><div class="field"><label>' + t('due_date') + ' <span class="muted">(' + t('optional') + ')</span></label><input type="date" value="' + esc((o.dueDate || '').slice(0, 10)) + '" onchange="A.of.o.dueDate=this.value"></div><div class="field"><label>' + t('note') + '</label><input value="' + esc(o.note) + '" oninput="A.of.o.note=this.value" placeholder="' + t('optional') + '"></div></div>';
    el.innerHTML = h; H.hydrate(el);
    const tot = Math.max(0, ST.orderSub(o) - (+o.discount || 0)) + (o.delivery === 'delivery' ? +o.fee || 0 : 0); const paid = ST.orderPaid(o) + (f.isNew ? +f.dep || 0 : 0);
    $('#off').innerHTML = '<div class="sumrow big"><span>' + t('total') + '</span><span>' + money(tot) + '</span></div>' + (paid ? '<div class="sumrow" style="margin-bottom:10px"><span>' + t('due') + '</span><span>' + money(Math.max(0, tot - paid)) + '</span></div>' : '<div style="height:10px"></div>') + '<button class="btn primary block" onclick="A.saveOrder()">' + IC.check + t('save') + '</button>';
  }
  A.drawOrderForm = drawOrderForm;
  A.oq = (i, d) => { const it = A.of.o.items[i]; it.qty += d; if (it.qty <= 0) A.of.o.items.splice(i, 1); else if (d > 0 && ordAvail(it.pid, it.vid) < 0) toast(t('preorder_note'), 'alert'); drawOrderForm(); };
  A.orderPick = () => {
    const list = ST.P.slice().sort((a, b) => (ST.stockOf(b) > 0) - (ST.stockOf(a) > 0));
    const body = '<div class="search">' + IC.search + '<input placeholder="' + t('search') + '" oninput="A.opq(this.value)"></div><div class="list" id="opl">' + list.map(p => '<div class="li" data-n="' + esc((p.name + ' ' + (p.sku || '')).toLowerCase()) + '" style="flex-wrap:wrap"><div class="thumb">' + productThumb(p) + '</div><div class="t"><b>' + esc(p.name) + '</b><span>' + money(p.price) + ' · <span class="num">' + ST.stockOf(p) + '</span> ' + t('in_stock') + '</span></div><div class="pick" style="flex-basis:100%;margin-top:8px">' + (ST.isSet(p) ? '<button onclick="A.addOrderItem(\'' + p.id + '\',\'' + p.variants[0].id + '\')">' + IC.plus + t('add') + '</button>' : p.variants.map(v => '<button onclick="A.addOrderItem(\'' + p.id + '\',\'' + v.id + '\')">' + esc(ST.variantLabel(v) || t('add')) + ' · <span class="num">' + (+v.qty || 0) + '</span></button>').join('')) + '</div></div>').join('') + '</div>';
    openSheet({ title: t('choose_items'), full: true, body });
  };
  A.opq = (q) => { q = q.trim().toLowerCase(); document.querySelectorAll('#opl > .li').forEach(li => li.style.display = !q || li.dataset.n.includes(q) ? '' : 'none'); };
  A.addOrderItem = (pid, vid) => {
    const items = A.of.o.items; const ex = items.find(i => i.vid === vid && i.pid === pid);
    if (ex) ex.qty++; else items.push({ pid, vid, qty: 1, price: ST.product(pid).price });
    if (ordAvail(pid, vid) < 0) toast(t('preorder_note'), 'alert'); else vib(10);
    closeSheet(); drawOrderForm();
  };
  A.saveOrder = async () => {
    const f = A.of, o = f.o;
    if (!o.items.length) return toast(t('items_required'), 'alert');
    if (!(o.customer.name.trim() || o.customer.handle.trim() || o.customer.phone.trim())) return toast(t('customer_required'), 'alert');
    o.customer.name = o.customer.name.trim(); o.customer.handle = o.customer.handle.trim(); o.customer.phone = o.customer.phone.trim();
    o.fee = o.delivery === 'delivery' ? +o.fee || 0 : 0; o.discount = +o.discount || 0; if (o.delivery !== 'delivery') o.address = '';
    if (f.isNew && +f.dep > 0) o.payments = [{ id: ST.uid('pay'), date: new Date().toISOString(), amount: +f.dep, method: f.depMethod }];
    const saved = await ST.upsertOrder(o); closeSheet(); vib(20); toast(t('order_saved'));
    if (f.isNew) location.hash = '#/order/' + saved.id; else A.render();
  };

  /* ================= money owed ================= */
  ROUTES.owed = () => {
    const ow = ST.owed(); const tot = ow.reduce((a, o) => a + ST.orderDue(o), 0);
    let h = '<div class="screen narrow">' + back(t('money_owed')) + demoBanner();
    h += '<div class="hero" style="margin-bottom:16px"><div class="lbl">' + t('money_owed') + ' · ' + (ow.length === 1 ? t('owed_1') : t('owed_n', { n: ow.length })) + '</div><div class="big"><span class="num">' + fmtNum(tot) + '</span> <small>' + t('cur') + '</small></div></div>';
    if (!ow.length) return h + '<div class="empty">' + IC.check + '<b>' + t('nobody_owes') + '</b></div></div>';
    h += ow.map(o => '<div class="card owe"><button class="owe-top" onclick="A.go(\'order/' + o.id + '\')"><div style="flex:1;min-width:0"><b>' + esc(custName(o)) + ' <span class="muted num" style="font-weight:400">#' + o.no + '</span></b><div class="muted">' + stBadge(o) + ' · ' + t('paid') + ' ' + fm(ST.orderPaid(o)) + ' · ' + (o.dueDate ? fmtDate(o.dueDate) : ago(o.date)) + '</div></div><div class="owe-amt">' + money(ST.orderDue(o)) + '</div></button><div class="btnrow"><button class="btn sm" onclick="A.paySheet(\'' + o.id + '\')">' + IC.cash + t('add_payment') + '</button><button class="btn sm" onclick="A.remind(\'' + o.id + '\')">' + IC.wa + t('remind') + '</button></div></div>').join('');
    return h + '</div>';
  };

  /* ================= real profit ================= */
  A.pper = 'this_month';
  ROUTES.profit = () => {
    let h = '<div class="screen narrow">' + back(t('real_profit_title')) + demoBanner();
    if (!ST.canSeeProfit()) return h + '<div class="empty">' + t('owner_only') + '</div></div>';
    h += periodChips(A.pper, 'A.setPper', ['this_month', 'last_month', 'd7', 'this_year']);
    const rp = ST.realProfit(ST.range(A.pper)); const st = rp.st; const keep = Math.round(rp.keep * 100);
    h += '<div class="hero keep"><div class="lbl">' + t('keep_per_100') + '</div><div class="big"><span class="num">' + Math.max(keep, 0) + '</span> <small>' + t('cur') + '</small></div><div class="kbar"><i style="width:' + Math.max(0, Math.min(100, keep)) + '%"></i></div><div class="lbl" style="margin-top:8px">' + t('after_all') + '</div>' +
      '<div class="row"><div>' + t('revenue') + '<b class="num">' + fmtNum(st.revenue) + '</b></div><div>' + t('expenses') + '<b class="num">' + fmtNum(st.expenses) + '</b></div><div>' + t('net_profit') + '<b class="num">' + fmtNum(st.net) + '</b></div></div></div>';
    if (st.revenue) h += '<div class="hint center" style="margin:10px 0 0">' + t('expenses_share', { n: Math.round(rp.rate * 100) }) + '</div>';
    h += '<div class="section-title"><span>' + t('real_per_piece') + '</span></div>';
    h += rp.rows.length ? '<div class="list">' + rp.rows.slice(0, 12).map(r => '<button class="li" onclick="A.go(\'product/' + r.pid + '\')"><div class="thumb">' + (r.photo ? img('thumb:' + r.photo) : '') + '</div><div class="t"><b>' + esc(r.name) + '</b><span><span class="num">' + r.qty + '</span> ' + t('pieces') + ' · ' + fm(r.perPiece) + ' ' + t('per_piece_short') + '</span></div><div class="e" style="' + (r.real < 0 ? 'color:var(--bad)' : '') + '">' + money(r.real) + '</div></button>').join('') + '</div>' : '<div class="card muted center">' + t('no_sales') + '</div>';
    const stuck = ST.stuck(60); const sm = stuck.reduce((a, x) => a + x.money, 0);
    h += '<div class="section-title"><span>' + t('stuck_60') + (stuck.length ? ' · <span style="font-weight:400">' + t('stuck_sub', { m: fm(sm) }) + '</span>' : '') + '</span></div>';
    h += stuck.length ? '<div class="list">' + stuck.slice(0, 8).map(x => '<button class="li" onclick="A.go(\'product/' + x.p.id + '\')"><div class="thumb">' + productThumb(x.p) + '</div><div class="t"><b>' + esc(x.p.name) + '</b><span>' + t('days_ago', { n: x.days }) + ' · <span class="num">' + ST.stockOf(x.p) + '</span> ' + t('pieces') + '</span></div><div class="e">' + money(x.money) + '</div></button>').join('') + '</div><div class="hint" style="margin-top:8px">' + IC.sparkle.replace('<svg', '<svg width="15" style="vertical-align:-3px;color:var(--gold)"') + ' ' + t('idea_offer') + '</div>' : '<div class="card muted center" style="font-size:14px">' + t('no_stuck') + '</div>';
    const rf = ST.restockFirst();
    h += '<div class="section-title"><span>' + t('restock_first') + '</span>' + (rf.length ? '<a onclick="A.go(\'restock\')">' + t('restock_list') + '</a>' : '') + '</div>';
    h += rf.length ? '<div class="list">' + rf.slice(0, 8).map(x => '<button class="li" onclick="A.go(\'product/' + x.p.id + '\')"><div class="thumb">' + productThumb(x.p) + '</div><div class="t"><b>' + esc(x.p.name) + '</b><span>' + t('sold_30', { n: x.sold30 }) + ' · ' + (x.stock > 0 ? t('days_left', { n: x.daysLeft }) : t('out_of_stock')) + '</span></div><span class="badge ' + (x.stock > 0 ? 'low' : 'out') + '">' + t('suggest_order', { n: x.need }) + '</span></button>').join('') + '</div>' : '<div class="card muted center" style="font-size:14px">' + t('no_restock_need') + '</div>';
    return h + '</div>';
  };
  A.setPper = (k) => { A.pper = k; A.render(); };

  /* ================= bazaar mode ================= */
  A.bzq = '';
  ROUTES.bazaar = () => {
    const ev = ST.activeEvent();
    let h = '<div class="screen' + (ev ? '' : ' narrow') + '" style="' + (ev ? 'padding-bottom:calc(var(--navh) + 150px)' : '') + '">' + header(t('bazaar_mode'), { sub: ev ? '' : t('bazaar_sub') }) + demoBanner();
    if (!ev) {
      h += '<div class="bz-intro"><div class="hero"><svg class="spark" viewBox="0 0 24 24" fill="none" stroke="#E6CB8B" stroke-width=".6"><path d="M12 3 2 20h20z"/><path d="M12 3v17M8.5 20 12 13l3.5 7"/></svg><div class="lbl">' + t('bazaar_hero') + '</div><div class="big" style="font-size:26px">' + t('bazaar_go') + '</div><div class="sp"></div><button class="btn gold-btn" onclick="A.startBazaarSheet()">' + IC.tent + t('start_bazaar') + '</button></div></div>';
      const past = ST.EV.filter(e => e.end);
      h += '<div class="section-title"><span>' + t('past_bazaars') + '</span></div>';
      h += past.length ? '<div class="list">' + past.map(e => { const st = ST.eventStats(e); return '<button class="li" onclick="A.go(\'event/' + e.id + '\')"><span class="ico">' + IC.tent + '</span><div class="t"><b>' + esc(e.name) + '</b><span>' + fmtDate(e.start) + ' · <span class="num">' + st.pieces + '</span> ' + t('pieces') + '</span></div><div class="e">' + money(ST.canSeeProfit() ? st.net : st.revenue) + '<span>' + (ST.canSeeProfit() ? t('net_after_booth') : t('revenue')) + '</span></div></button>'; }).join('') + '</div>' : '<div class="card muted center">' + t('no_bazaars') + '</div>';
      return h + '</div>';
    }
    const st = ST.eventStats(ev);
    h += '<div class="bz-live"><div><span class="pulse"></span><b>' + esc(ev.name) + '</b><div class="muted">' + t('bazaar_live') + ' · ' + fmtTime(ev.start) + '</div></div><div class="bz-stats"><div><b>' + money(st.revenue) + '</b><span>' + t('revenue') + '</span></div><div><b class="num">' + st.pieces + '</b><span>' + t('pieces') + '</span></div><div><b class="num">' + st.orders + '</b><span>' + t('orders') + '</span></div></div><button class="btn sm" onclick="A.endBazaar()">' + t('end_bazaar') + '</button></div>';
    let list = ST.P.filter(p => ST.stockOf(p) > 0); const q = A.bzq.trim().toLowerCase(); if (q) list = list.filter(p => (p.name + ' ' + p.sku).toLowerCase().includes(q));
    h += '<div class="search">' + IC.search + '<input placeholder="' + t('search') + '" value="' + esc(A.bzq) + '" oninput="A.bzq=this.value;A.refreshGrid()"></div><div class="hint" style="margin:-4px 2px 10px">' + t('tap_to_sell') + '</div>';
    h += '<div class="grid bz-grid">' + list.map(p => { const inCart = A.cart.filter(c => c.pid === p.id).reduce((a, c) => a + c.qty, 0); return '<button class="pcard" onclick="A.tapSell(\'' + p.id + '\')"><div class="ph">' + productThumb(p) + (inCart ? '<span class="cnt num">' + inCart + '</span>' : '') + '</div><div class="in"><div class="nm">' + esc(p.name) + '</div><div class="pr"><b>' + money(p.price) + '</b><span><span class="num">' + ST.stockOf(p) + '</span></span></div></div></button>'; }).join('') + '</div>';
    return h + '</div>';
  };
  A.bzCartBar = () => {
    if (!A.cart.length || !ST.activeEvent()) return '';
    const n = A.cart.reduce((a, c) => a + c.qty, 0), tot = A.cart.reduce((a, c) => a + c.qty * c.price, 0);
    return '<div class="cartbar bzbar"><div class="t"><span><span class="num">' + n + '</span> ' + t('pieces') + ' · <a onclick="A.cart=[];A.render()">' + t('clear_cart') + '</a></span><b>' + money(tot) + '</b></div><div class="bzpay"><button class="btn primary" onclick="A.bzPay(\'cash\')">' + IC.cash + t('pay_cash') + '</button><button class="btn primary" onclick="A.bzPay(\'instapay\')">' + IC.zap + t('pay_instapay') + '</button><button class="btn" onclick="A.bzOther()">' + IC.dots + '</button></div></div>';
  };
  A.bzOther = () => openSheet({ title: t('other_pay'), body: '<div class="list">' + PAYS.filter(x => !['cash', 'instapay', 'cod'].includes(x[0])).map(([k, ic]) => '<button class="li" onclick="A.closeSheet();A.bzPay(\'' + k + '\')"><span class="ico">' + IC[ic] + '</span><div class="t"><b>' + t('pay_' + k) + '</b></div></button>').join('') + '</div>' });
  A.bzPay = async (method) => {
    const ev = ST.activeEvent(); if (!ev || !A.cart.length) return;
    const sale = await ST.createSale({ items: A.cart, channel: 'bazaar', payment: method, discountType: 'amount', discountValue: 0, name: '', phone: '', note: '', event: ev.id });
    A.cart = []; vib([20, 40, 30]); A.render();
    toast(t('sold_toast', { m: fm(sale.total) }), 'check');
    const fl = document.createElement('div'); fl.className = 'soldflash'; fl.innerHTML = '<div>' + IC.check + '<b>' + fm(sale.total) + '</b><span>#' + sale.no + '</span></div>'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 1300);
  };
  A.startBazaarSheet = () => {
    openSheet({ title: t('start_bazaar'), body: '<div class="field"><label>' + t('bazaar_name') + '</label><input id="bzn" placeholder="' + (LANG === 'ar' ? 'مثال: بازار الشتاء' : 'e.g. Winter bazaar') + '"></div><div class="field"><label>' + t('booth_cost') + ' <span class="muted">(' + t('optional') + ')</span></label><input id="bzb" inputmode="decimal" placeholder="0"></div><div class="hint">' + t('bazaar_sub') + '</div>', foot: '<button class="btn primary block" onclick="A.startBazaar()">' + IC.tent + t('start_bazaar') + '</button>' });
  };
  A.startBazaar = async () => { const n = $('#bzn').value.trim(); if (!n) return toast(t('name_required'), 'alert'); await ST.startEvent(n, A.n($('#bzb').value) || 0); A.cart = []; closeSheet(); vib(20); A.render(); };
  A.endBazaar = async () => { const ev = ST.activeEvent(); if (!(await confirmSheet(t('end_q'), t('end_sub'), t('end_bazaar')))) return; await ST.endEvent(ev); A.cart = []; location.hash = '#/event/' + ev.id; };
  ROUTES.event = (parts) => {
    const e = ST.events.find(x => x.id === parts[1]); if (!e) return ROUTES.bazaar();
    const st = ST.eventStats(e); const prof = ST.canSeeProfit();
    let h = '<div class="screen narrow">' + back(esc(e.name), { sub: fmtDate(e.start) + (e.end ? ' · ' + fmtTime(e.start) + ' – ' + fmtTime(e.end) : '') });
    h += '<div class="hero"><div class="lbl">' + (prof ? t('net_after_booth') : t('revenue')) + '</div><div class="big"><span class="num">' + fmtNum(prof ? st.net : st.revenue) + '</span> <small>' + t('cur') + '</small></div><div class="row"><div>' + t('revenue') + '<b class="num">' + fmtNum(st.revenue) + '</b></div>' + (prof ? '<div>' + t('booth_cost') + '<b class="num">' + fmtNum(+e.booth || 0) + '</b></div>' : '') + '<div>' + t('pieces_sold') + '<b class="num">' + st.pieces + '</b></div></div></div>';
    h += '<div class="card"><h3>' + t('by_payment') + '</h3>' + bars(st.byPayment, k => t('pay_' + k), st.revenue) + '</div>';
    if (st.best.length) h += '<div class="section-title"><span>' + t('best_sellers') + '</span></div><div class="list">' + st.best.slice(0, 8).map((b, i) => '<div class="li"><span class="rank">' + (i + 1) + '</span><div class="thumb">' + (b.photo ? img('thumb:' + b.photo) : '') + '</div><div class="t"><b>' + esc(b.name) + '</b><span><span class="num">' + b.qty + '</span> ' + t('pieces') + '</span></div><div class="e">' + money(b.revenue) + '</div></div>').join('') + '</div>';
    h += '<div class="sp"></div><button class="btn primary block" onclick="A.shareEvent(\'' + e.id + '\')">' + IC.share + t('share_report') + '</button>';
    return h + '</div>';
  };
  A.shareEvent = async (id) => { const e = ST.events.find(x => x.id === id); toast(t('generating'), 'image'); const c = await R.eventReport(e); shareFile(await R.toBlob(c), 'ONA-bazaar.png'); };

  /* ================= post kit (Instagram post / story) ================= */
  A.shareCard = (pid) => {
    A.pk = A.pk && A.pk.pid === pid ? A.pk : { pid, format: 'post', price: true, badge: '' };
    const sh = openSheet({ title: t('post_kit'), full: true, body: '<div id="pkb"></div>', foot: '<button class="btn primary block" id="pks">' + IC.share + t('share') + '</button>' });
    $('#pks', sh).onclick = A.pkShare; drawKit();
  };
  async function drawKit() {
    const k = A.pk; const el = $('#pkb'); if (!el) return; const S = ST.settings;
    let h = '<div class="seg" style="margin-bottom:12px"><button class="' + (k.format === 'post' ? 'on' : '') + '" onclick="A.pk.format=\'post\';A.drawKit()">' + t('format_post') + ' 4:5</button><button class="' + (k.format === 'story' ? 'on' : '') + '" onclick="A.pk.format=\'story\';A.drawKit()">' + t('format_story') + ' 9:16</button></div>';
    h += '<div class="field"><label>' + t('badge') + '</label><div class="pick">' + ['', 'new', 'restocked', 'last', 'sale'].map(b => '<button class="' + (k.badge === b ? 'on' : '') + '" onclick="A.pk.badge=\'' + b + '\';A.drawKit()">' + (b ? t('badge_' + b) : t('no_badge')) + '</button>').join('') + '</div></div>';
    h += '<div class="toggle" onclick="A.pk.price=!A.pk.price;A.drawKit()"><span>' + t('show_price') + '</span><div class="sw ' + (k.price ? 'on' : '') + '"></div></div>';
    if (!S.instagram && !S.whatsapp) h += '<div class="hint" style="margin:0 0 12px">' + t('add_contacts_hint') + ' <a onclick="A.closeSheet();A.goContacts()" style="color:var(--gold-d);font-weight:600">' + t('open_settings') + '</a></div>';
    h += '<div class="rprev" style="max-width:' + (k.format === 'story' ? 240 : 300) + 'px" id="pkw"><div class="center muted" style="padding:60px">' + t('generating') + '</div></div>';
    el.innerHTML = h;
    const c = await R.shareCard(ST.product(k.pid), k); A.pk.canvas = c; const w = $('#pkw'); if (!w) return; w.innerHTML = ''; c.style.width = '100%'; w.appendChild(c);
  }
  A.drawKit = drawKit;
  A.pkShare = async () => { const k = A.pk; if (!k.canvas) return; const p = ST.product(k.pid); const b = await R.toBlob(k.canvas, 'image/jpeg', .92); shareFile(b, 'ONA-' + (p.sku || 'product') + '-' + k.format + '.jpg', p.name + (k.price ? ' — ' + fm(p.price) : '')); };

  /* ================= catalog ================= */
  A.cat = { price: true, out: false, c: 'all' };
  function catList() { let l = ST.P.slice(); if (!A.cat.out) l = l.filter(p => ST.stockOf(p) > 0); if (A.cat.c !== 'all') l = l.filter(p => p.cat === A.cat.c); return l; }
  ROUTES.catalog = () => {
    const S = ST.settings; const l = catList();
    let h = '<div class="screen narrow">' + back(t('catalog'), { sub: t('catalog_sub') });
    h += '<div class="chips">' + [['all', t('all')]].concat(S.categories.map(c => [c.id, c[LANG] || c.ar])).map(([k, lb]) => '<button class="chip ' + (A.cat.c === k ? 'on' : '') + '" onclick="A.cat.c=\'' + k + '\';A.render()">' + esc(lb) + '</button>').join('') + '</div>';
    h += '<div class="card"><div class="toggle" onclick="A.cat.price=!A.cat.price;A.render()"><span>' + t('show_price') + '</span><div class="sw ' + (A.cat.price ? 'on' : '') + '"></div></div><div class="toggle" style="margin:0" onclick="A.cat.out=!A.cat.out;A.render()"><span>' + t('include_out') + '</span><div class="sw ' + (A.cat.out ? 'on' : '') + '"></div></div></div>';
    if (!S.instagram && !S.whatsapp) h += '<div class="hint" style="margin:0 2px 12px">' + t('add_contacts_hint') + ' <a onclick="A.goContacts()" style="color:var(--gold-d);font-weight:600">' + t('open_settings') + '</a></div>';
    h += '<div class="muted" style="font-size:13px;margin:0 2px 8px">' + t('pieces_n', { n: l.length }) + ' · ' + t('pages_n', { n: Math.max(1, Math.ceil(l.length / 6)) }) + '</div><div class="rprev catprev" id="catw"><div class="center muted" style="padding:80px 0">' + t('generating') + '</div></div>';
    h += '<div class="btnrow" style="margin-top:14px"><button class="btn primary" onclick="A.catPdf()">' + IC.pdf + t('make_pdf') + '</button><button class="btn" onclick="A.catImages()">' + IC.image + t('share_pages') + '</button></div>';
    h += '<div class="hint center" style="margin-top:16px">' + IC.link.replace('<svg', '<svg width="15" style="vertical-align:-3px"') + ' ' + t('catalog_link_note') + '</div>';
    setTimeout(A.catPreview, 30);
    return h + '</div>';
  };
  A.catPreview = async () => { const w = $('#catw'); if (!w) return; const pages = await R.catalog(catList().slice(0, 6), { price: A.cat.price }); const w2 = $('#catw'); if (!w2) return; w2.innerHTML = ''; pages[0].style.width = '100%'; w2.appendChild(pages[0]); };
  A.catPdf = async () => {
    toast(t('generating'), 'pdf'); await loadScript('vendor/jspdf.umd.min.js');
    const pages = await R.catalog(catList(), { price: A.cat.price }); const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    pages.forEach((c, i) => { if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .88), 'JPEG', 0, 0, 210, 297); });
    shareFile(pdf.output('blob'), (ST.settings.shopName || 'ONA') + '-catalog.pdf');
  };
  A.catImages = async () => { toast(t('generating'), 'image'); const pages = await R.catalog(catList(), { price: A.cat.price }); const blobs = []; for (const c of pages) blobs.push(await R.toBlob(c, 'image/jpeg', .9)); shareFiles(blobs, blobs.map((b, i) => 'ONA-catalog-' + (i + 1) + '.jpg')); };

  /* ================= gift receipt ================= */
  A.giftSheet = (id) => {
    A.gift = { id, to: '', from: '', msg: '' };
    const sh = openSheet({ title: t('gift_receipt'), full: true, body: '<div class="hint" style="margin:-4px 0 12px">' + t('gift_sub') + '</div><div class="two"><div class="field"><label>' + t('gift_to') + '</label><input oninput="A.gift.to=this.value" onchange="A.giftDraw()" placeholder="' + t('optional') + '"></div><div class="field"><label>' + t('gift_from') + '</label><input oninput="A.gift.from=this.value" onchange="A.giftDraw()" placeholder="' + t('optional') + '"></div></div><div class="field"><label>' + t('gift_msg') + '</label><textarea oninput="A.gift.msg=this.value" onchange="A.giftDraw()" placeholder="' + t('optional') + '"></textarea></div><div class="rprev" id="gfw"></div>', foot: '<div class="btnrow"><button class="btn primary" onclick="A.giftShare()">' + IC.share + t('share') + '</button><button class="btn" onclick="A.giftPrint()">' + IC.print + t('print_receipt') + '</button></div>' });
    void sh; A.giftDraw();
  };
  const giftSale = () => ST.sales.find(x => x.id === A.gift.id);
  const giftOpts = (extra) => Object.assign({ gift: true, note: { to: A.gift.to.trim(), from: A.gift.from.trim(), msg: A.gift.msg.trim() } }, extra || {});
  A.giftDraw = async () => { const c = await R.receipt(giftSale(), giftOpts()); const w = $('#gfw'); if (!w) return; w.innerHTML = ''; w.appendChild(c); };
  A.giftShare = async () => { const s0 = giftSale(); const c = await R.receipt(s0, giftOpts()); shareFile(await R.toBlob(c), 'ONA-gift-' + s0.no + '.png'); };
  A.giftPrint = async () => {
    const c = await R.receipt(giftSale(), giftOpts({ print: true, scale: 2 }));
    let pa = $('#printarea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printarea'; document.body.appendChild(pa); }
    pa.style.setProperty('--pw', (ST.settings.printerWidth == 58 ? 48 : 72) + 'mm');
    const im = new Image(); im.onload = () => setTimeout(() => window.print(), 100); im.src = c.toDataURL('image/png'); pa.innerHTML = ''; pa.appendChild(im);
  };

  /* ================= daily summary ================= */
  function dailyText() {
    const r = ST.range('today'); const st = ST.stats(r); const prof = ST.canSeeProfit(); const S = ST.settings; const L = [];
    L.push(t('summary_title', { shop: S.shopName || 'ONA', d: fmtDate(new Date().toISOString()) }), '');
    if (!st.orders) L.push(t('no_sales_today'));
    else {
      L.push(t('revenue') + ': ' + fm(st.revenue), t('orders') + ': ' + st.orders + '  ·  ' + t('pieces_sold') + ': ' + st.pieces);
      if (prof) L.push(t('gross_profit') + ': ' + fm(st.gross));
      if (st.expenses) L.push(t('expenses') + ': ' + fm(st.expenses));
      if (prof) L.push(t('net_profit') + ': ' + fm(st.net));
      const pays = Object.entries(st.byPayment).sort((a, b) => b[1] - a[1]); if (pays.length) L.push(pays.map(([k, v]) => t('pay_' + k) + ' ' + fm(v)).join('  ·  '));
      if (st.best.length) { L.push('', t('top_today') + ':'); st.best.slice(0, 3).forEach(b => L.push('• ' + b.name + ' × ' + b.qty)); }
    }
    const stock = ST.stockStats(); const low = stock.out.concat(stock.low);
    if (low.length) { L.push('', t('low_now') + ':'); low.slice(0, 6).forEach(p => L.push('• ' + p.name + ' (' + ST.stockOf(p) + ')')); }
    const open = ST.openOrders().length; const ow = ST.owed().reduce((a, o) => a + ST.orderDue(o), 0);
    if (open || ow) { L.push(''); if (open) L.push(t('open_orders_n', { n: open })); if (ow) L.push(t('owed_total', { m: fm(ow) })); }
    return L.join('\n');
  }
  A.dailySheet = () => {
    const txt = dailyText(); A._daily = txt;
    openSheet({ title: t('daily_summary'), body: '<div class="dailytxt">' + esc(txt) + '</div><div class="hint" style="margin-top:10px">' + t('summary_hint') + '</div>', foot: '<div class="btnrow"><button class="btn primary wa-btn" onclick="A.dailyWa()">' + IC.wa + t('send_to_me') + '</button><button class="btn" onclick="A.dailyCopy()">' + t('copy') + '</button></div>' });
  };
  A.dailyWa = () => openWa('', A._daily);
  A.dailyCopy = async () => { try { await navigator.clipboard.writeText(A._daily); toast(t('copied'), 'check'); } catch (e) { toast(t('copy'), 'alert'); } };
})();

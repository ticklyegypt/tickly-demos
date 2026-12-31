/* Tickly build-your-system page: the owner ticks items, sees the average Cairo price and the Tickly price live,
   then sends the offer to the private inbox (setup_forms), the same way the site's other forms do. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const KEY = 'tickly_build_draft';
let lang; try { lang = localStorage.getItem('tickly_site_lang'); } catch (e) {}
if (lang !== 'ar' && lang !== 'en') lang = 'ar';
const ar = () => lang === 'ar';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f = n => Math.round(n).toLocaleString('en-US');

const TYPES = [['padel','بادل وملاعب','Padel and courts'],['gym','جيم','Gym'],['study','مذاكرة أو كوورك','Study or coworking'],['clinic','عيادة','Clinic'],['salon','صالون أو باربر','Salon or barber'],['academy','أكاديمية','Academy']];
const G = [['page','صفحة الحجز','Booking page'],['cust','لعملائك','For your customers'],['dash','ليك: لوحة التحكم','For you: the dashboard'],['money','الحسابات والدفع','Money'],['extra','إضافات','Extras'],['setup','التجهيز والدعم','Setup and support']];

// id, group, Arabic name, English name, Arabic line, English line, average Cairo price, Tickly price, work days, place types (empty = all), monthly
const I = [
['page','page','صفحة حجز باسمك وشعارك وألوانك','Booking page with your name, logo and colours','صفحة واحدة عملاءك بيحجزوا منها، بشكل مكانك','One page where customers book, in your brand',6150,2450,3],
['lang','page','عربي وإنجليزي بزرار للتبديل','Arabic and English with a switch','العميل يختار لغته بلمسة واحدة','Customers pick their language with one tap',2350,950,1],
['list','page','ملاعبك أو غرفك أو خدماتك بالصور والأسعار','Your courts, rooms or services with photos and prices','كل حاجة تتحجز بتظهر بوضوح بسعرها','Each thing people can book, shown clearly with its price',1050,400,1],
['slots','page','مواعيد مباشرة تخفي المحجوز','Live times that hide booked slots','بيظهر الفاضي بس، فمفيش حجزين على نفس الميعاد','Only free times show, so no one is double-booked',3350,1350,2],
['peak','page','أسعار مختلفة حسب الوقت','Different prices by time','سعر للذروة وسعر للأوقات الهادية والويك إند، لوحده','Peak, off-peak and weekend prices set automatically',1650,650,1],
['qr','page','لينك لإنستجرام وبوستر QR','Instagram link and QR poster','لينك واحد للبايو وكود QR مطبوع يفتح الحجز','One link for your bio and a printed QR that opens booking',500,200,.5],
['map','page','خريطة وزراير اتصال وواتساب','Map, call and WhatsApp buttons','العميل يوصلك أو يكلمك بلمسة','Customers find you or message you in one tap',450,200,.5],
['seo','page','الظهور على جوجل','Show up on Google','عنوان ووصف للصفحة عشان الناس تلاقيك في البحث','Page titles and descriptions set so search can find you',2000,800,1],
['confirm','cust','تأكيد فوري للحجز','Instant booking confirmation','العميل بيوصله تأكيد على الشاشة وعلى واتساب','Customer gets a confirmation on screen and on WhatsApp',1250,500,1],
['remind','cust','تذكير على واتساب قبل الميعاد','WhatsApp reminder before the booking','رسالة أوتوماتيك، مثلاً قبل الميعاد بساعتين','An automatic message, for example 2 hours before',3100,1250,2],
['move','cust','العميل يلغي أو يغيّر حجزه بنفسه','Cancel or move a booking themselves','حسب القواعد اللي إنت بتحطها','Customer changes their own booking within your rules',1850,750,1],
['acct','cust','حساب للعميل وسجل حجوزاته','Customer account with booking history','العميل يدخل ويشوف حجوزاته اللي فاتت واللي جاية','Customer logs in and sees past and coming bookings',3650,1450,2],
['wait','cust','قائمة انتظار','Waiting list','لو الميعاد كامل، اللي بعده ياخده لو حد لغى','When a slot is full, the next person gets it if someone cancels',2600,1050,2],
['review','cust','تقييم بعد الزيارة','Reviews after a visit','العميل يقيّم زيارته وإنت تشوف النتايج','Customer rates their visit, you see the results',1850,750,1],
['dash','dash','لوحة تحكم بحجوزات النهارده وتقويم','Dashboard with today\'s bookings and a calendar','كل الحجوزات باليوم أو الأسبوع أو الملعب، تقبل وتلغي وتنقل','Every booking by day, week or court; accept, cancel and move them',6150,2450,3],
['hand','dash','إضافة حجز بإيدك','Add a booking by hand','سجّل حجوزات التليفون واللي جاي على الباب','Enter phone or walk-in bookings yourself',1050,400,.5],
['block','dash','قفل مواعيد','Block times','اقفل ملعب أو غرفة للصيانة أو الإجازات','Close a court or room for maintenance or holidays',1050,400,.5],
['staff','dash','دخول للموظفين بصلاحيات','Staff logins with roles','الاستقبال يشوف الحجوزات، وإنت بس اللي تشوف الفلوس','Reception sees bookings, only you see the money',3650,1450,2],
['clients','dash','قائمة العملاء','Customer list','الأسامي والأرقام وكل عميل جه كام مرة','Names, phone numbers and how often each one comes',2600,1050,1],
['alert','dash','تفاصيل كل حجز بتوصلك','Every booking\'s details sent to you','بتوصلك رسالة أول ما حد يحجز','You get a message the moment someone books',750,300,.5],
['reports','dash','تقارير','Reports','الحجوزات كل شهر، أكتر الساعات زحمة، ونسبة الإلغاء','Bookings per month, busiest hours, cancellation rate',4350,1750,2],
['excel','dash','تصدير لـ Excel','Export to Excel','نزّل الحجوزات والعملاء في شيت','Download bookings and customers as a sheet',750,300,.5],
['branch','dash','أكتر من فرع','More than one branch','كل فرع بمواعيده وموظفينه، وإنت شايف الكل','Each branch has its own times and staff, one owner view',10350,4150,4],
['pay','money','عربون أو دفع كامل أونلاين','Online deposit or full payment','العميل يدفع بالكارت أو المحفظة وقت الحجز. رسوم شركة الدفع منفصلة','Customer pays by card or wallet when booking. The payment company\'s fee is separate',6350,2550,3],
['cash','money','متابعة الكاش','Cash tracking','علّم كل حجز اتدفع ولا لأ، كاش ولا تحويل','Mark each booking paid or unpaid, cash or transfer',1850,750,1],
['close','money','تقرير الدخل اليومي والشهري','Daily and monthly income report','دخل النهارده والشهر في شاشة واحدة','What came in today and this month, in one screen',2600,1050,1],
['exp','money','المصروفات','Expenses','سجّل المصاريف واعرف الباقي','Record costs and see what is left',2600,1050,1],
['receipt','money','إيصالات','Receipts','إيصال بلوجو مكانك PDF أو صورة على واتساب','A branded receipt as PDF or WhatsApp image',2000,800,1],
['pack','extra','باقات واشتراكات','Packages and memberships','بيع 10 حصص أو اشتراك شهري وتابع اتستخدم منه قد إيه','Sell 10 sessions or a monthly plan and track what is used',6350,2550,3],
['codes','extra','أكواد خصم','Discount codes','أكواد زي RAMADAN20 بتقلل السعر وقت الحجز','Codes like RAMADAN20 that lower the price at booking',1850,750,1],
['points','extra','نقاط ولاء','Loyalty points','العميل يجمع نقاط ويستخدمها في حجز بعدين','Customers earn points and use them on later bookings',4850,1950,2],
['checkin','extra','تسجيل حضور بـ QR على الباب','QR check-in at the door','الموظف يعمل سكان للكود فيتسجل وصول العميل','Staff scan a code to mark the customer as arrived',2600,1050,1,'padel gym study academy'],
['coach','extra','مواعيد المدربين','Coach and trainer schedules','احجز حصة مع مدرب بالاسم','Book a session with a named coach or trainer',4850,1950,2,'padel gym academy'],
['classes','extra','كلاسات بعدد أماكن محدد','Classes with a seat limit','حصص جماعية بتقفل لما تكمل','Group sessions that close when full',4350,1750,2,'gym academy study'],
['tour','extra','بطولات ودوريات','Tournaments and leagues','تسجيل وقرعة ونتايج للبادل أو الكورة','Sign-ups, draws and results for padel or football',10350,4150,4,'padel academy'],
['pwa','extra','تثبيت على الموبايل زي التطبيق','Install on the phone like an app','يفتح من الشاشة الرئيسية من غير متجر تطبيقات','Opens from the home screen without an app store',2000,800,1],
['domain','setup','ربط عنوانك الخاص على النت','Connect your own web address','صفحتك على اسمك، زي yourname.com. سعر الدومين نفسه منفصل','Your page on your own name, like yourname.com. The domain itself is paid separately',850,350,.5],
['host','setup','استضافة لمدة سنة','Hosting for one year','الصفحة شغالة ومتاخد منها نسخة احتياطية','Keeping the page online and backed up',2500,1000,0],
['data','setup','إدخال بياناتك','Entering your data','بنضيف خدماتك وأسعارك وموظفينك ومواعيدك','We add your services, prices, staff and hours for you',750,300,1],
['train','setup','تدريب ودليل قصير','Training and a short guide','مكالمة ودليل بالصور لاستخدام لوحة التحكم','A call plus a guide with pictures on using the dashboard',1250,500,.5],
['fix','setup','30 يوم إصلاحات بعد التسليم','30 days of fixes after launch','أي مشكلة في أول شهر بتتصلح','Any problem found in the first month is fixed',1950,750,0],
['care','setup','رعاية شهرية','Monthly care','تحديثات ونسخ احتياطي وتعديلات صغيرة كل شهر','Updates, backups and small changes every month',2000,800,0,'',1]
].map(a => ({id:a[0], g:a[1], ar:a[2], en:a[3], ard:a[4], end:a[5], m:a[6], t:a[7], d:a[8], types:a[9] || '', mo:!!a[10]}));
const byId = Object.fromEntries(I.map(x => [x.id, x]));

// The site's two packages: the items each one covers, and its price.
const PAGE = ['page', 'lang', 'list', 'slots', 'alert'];
const DASH = [...PAGE, 'dash', 'hand', 'close'];
const PKG = {
  page: {ids: PAGE, price: 3900, ar: 'صفحة الحجز', en: 'Booking Page', eAr: '5 تعديلات ببلاش في أول 60 يوم', eEn: '5 free edits in the first 60 days'},
  dash: {ids: DASH, price: 7900, ar: 'صفحة الحجز + لوحة التحكم', en: 'Booking + Dashboard', eAr: '10 تعديلات ببلاش في أول 90 يوم', eEn: '10 free edits in the first 90 days'}
};

const S = {type: 'padel', sel: [...DASH], name: '', place: '', phone: ''};
const fits = x => !x.types || x.types.split(' ').includes(S.type);
const has = ids => ids.every(i => S.sel.includes(i));

function calc() {
  const sel = S.sel.map(i => byId[i]).filter(x => x && fits(x));
  const once = sel.filter(x => !x.mo), mo = sel.filter(x => x.mo);
  const pk = has(DASH) ? 'dash' : has(PAGE) ? 'page' : null;
  const cover = pk ? PKG[pk].ids : [];
  let t = 0, m = 0, raw = 0, d = 0;
  for (const x of once) { m += x.m; raw += x.t; d += x.d; if (!cover.includes(x.id)) t += x.t; }
  if (pk) t += PKG[pk].price;
  return {sel, once, mo, pk, t, m, save: raw - t, days: once.length ? Math.max(3, Math.ceil(d * .5)) : 0,
    care: mo.reduce((s, x) => s + x.t, 0), careM: mo.reduce((s, x) => s + x.m, 0)};
}

// ----- drawing -----
function draw() {
  const en = !ar(), egp = en ? 'EGP' : 'جنيه';
  $('types').innerHTML = TYPES.map(t => `<button type="button" class="chip" data-t="${t[0]}" aria-pressed="${S.type === t[0]}">${en ? t[2] : t[1]}</button>`).join('');
  const key = [...S.sel].sort().join();
  const pres = [['page', PKG.page], ['dash', PKG.dash], ['own', null]];
  $('pres').innerHTML = pres.map(([k, p]) => {
    const on = p ? [...p.ids].sort().join() === key : !S.sel.length;
    const name = p ? (en ? p.en : p.ar) : (en ? 'Build your own' : 'ابني نظامك من الصفر');
    const sub = p ? f(p.price) + ' ' + egp : (en ? 'Tick each point yourself' : 'علّم كل نقطة بنفسك');
    return `<button type="button" class="pre" data-p="${k}" aria-pressed="${on}"><b>${name}</b><span>${sub}</span></button>`;
  }).join('');
  const c = calc(), cover = c.pk ? PKG[c.pk].ids : [];
  $('groups').innerHTML = G.map(g => {
    const xs = I.filter(x => x.g === g[0] && fits(x));
    const n = xs.filter(x => S.sel.includes(x.id)).length;
    return `<div class="grp"><h3>${en ? g[2] : g[1]} <small>${n ? (en ? n + ' ticked' : n + ' مختارة') : ''}</small></h3>` + xs.map(x => {
      const on = S.sel.includes(x.id), inc = cover.includes(x.id);
      return `<label class="it${on ? ' on' : ''}"><input type="checkbox" id="c-${x.id}" data-i="${x.id}"${on ? ' checked' : ''}><div><div class="n">${en ? x.en : x.ar}</div><div class="d">${en ? x.end : x.ard}</div>${inc ? `<span class="inc">${en ? 'In your package' : 'ضمن الباقة'}</span>` : ''}</div><div class="p"><s>${f(x.m)}</s><b>${f(x.t)}</b>${x.mo ? `<em>${en ? 'a month' : 'في الشهر'}</em>` : ''}</div></label>`;
    }).join('') + '</div>';
  }).join('');
  $('tv').textContent = f(c.t) + ' ' + egp;
  $('bv').innerHTML = esc(f(c.t) + ' ' + egp) + (c.m ? `<s>${esc(f(c.m))}</s>` : '');
  $('mv').textContent = f(c.m) + ' ' + egp;
  const pct = c.m ? Math.round((1 - c.t / c.m) * 100) : 0;
  $('off').textContent = c.m ? (en ? `${pct}% less than the average` : `أقل من المتوسط بـ ${pct}%`) : '';
  $('off').hidden = !c.m;
  $('dv').textContent = c.days ? (en ? `About ${c.days} working days` : `حوالي ${c.days} أيام شغل`) : '—';
  $('cv').textContent = c.care ? f(c.care) + ' ' + egp + (en ? ' a month' : ' في الشهر') : (en ? 'Not picked' : 'مش مختارة');
  if ($('list')) {
  $('save').textContent = c.pk && c.save > 0 ? (en ? `Includes the ${PKG[c.pk].en} package, which saves you ${f(c.save)} EGP` : `فيه باقة ${PKG[c.pk].ar}، ووفّرت ${f(c.save)} جنيه`) : '';
  $('edits').textContent = c.pk ? (en ? PKG[c.pk].eEn : PKG[c.pk].eAr) : (c.sel.length ? (en ? 'Your free edits are agreed with your offer.' : 'عدد التعديلات المجانية بنتفق عليه مع العرض.') : '');
  $('list').innerHTML = c.sel.length ? G.map(g => {
    const xs = c.sel.filter(x => x.g === g[0]);
    return xs.length ? `<div class="g">${en ? g[2] : g[1]}</div><ul>` + xs.map(x => `<li><span>${en ? x.en : x.ar}</span><span class="v">${cover.includes(x.id) ? (en ? 'package' : 'الباقة') : f(x.t)}${x.mo ? (en ? ' / month' : ' / شهر') : ''}</span></li>`).join('') + '</ul>' : '';
  }).join('') : `<p class="empty">${en ? 'Nothing ticked yet.' : 'لسه ما اخترتش حاجة.'}</p>`;
  }
  const b = $('b-send'); if (b) b.disabled = !c.sel.length;
}

function applyLang() {
  root.lang = lang; root.dir = ar() ? 'rtl' : 'ltr'; document.title = root.dataset['t' + lang];
  draw(); if ($('e-place') && ($('e-place').textContent || $('e-name').textContent || $('e-phone').textContent)) validate();
}
const lb = $('lng');
if (lb) lb.onclick = () => { const go = () => { lang = ar() ? 'en' : 'ar'; try { localStorage.setItem('tickly_site_lang', lang); } catch (e) {} applyLang(); }; window.TKSite ? TKSite.lang(go) : go(); };

// ----- draft on this device -----
function save() { try { localStorage.setItem(KEY, JSON.stringify({type: S.type, sel: S.sel, place: $('b-place').value, name: $('b-name').value, phone: $('b-phone').value})); } catch (e) {} }
function load() {
  let d; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  if (d && typeof d === 'object') {
    if (TYPES.some(t => t[0] === d.type)) S.type = d.type;
    if (Array.isArray(d.sel)) S.sel = d.sel.filter(i => byId[i]);
    ['place', 'name', 'phone'].forEach(k => { if (typeof d[k] === 'string') $('b-' + k).value = d[k].slice(0, 120); });
  }
  const q = new URLSearchParams(location.search);
  const t = q.get('t'); if (TYPES.some(x => x[0] === t)) S.type = t;
  const p = q.get('p');
  if (p === 'page' || p === 'dash') S.sel = [...PKG[p].ids]; else if (p === 'own') S.sel = [];
  if (p || t) history.replaceState(null, '', location.pathname + location.hash);
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-t]'), p = e.target.closest('[data-p]');
  if (t) { S.type = t.dataset.t; draw(); save(); }
  if (p) { const k = p.dataset.p; S.sel = k === 'own' ? [] : [...PKG[k].ids]; draw(); save(); }
});
document.addEventListener('change', e => {
  const i = e.target.dataset && e.target.dataset.i; if (!i) return;
  S.sel = e.target.checked ? [...new Set([...S.sel, i])] : S.sel.filter(x => x !== i);
  const y = scrollY; draw(); scrollTo(0, y); save();
  const el = $('c-' + i); if (el) el.focus({preventScroll: true});
});

// ----- sending -----
const form = $('bf');
const val = id => String($(id).value || '').trim();
function normPhone(v) {
  let d = String(v || '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[^\d+]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3); else if (d.startsWith('0020')) d = '0' + d.slice(4); else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return d;
}
const phoneOk = v => /^01[0125]\d{8}$/.test(normPhone(v));
function setErr(k, msg) { $('e-' + k).textContent = msg; $('b-' + k).classList.toggle('bad', !!msg); }
function validate() {
  const pl = !!val('b-place'), nm = !!val('b-name'), ph = phoneOk(val('b-phone'));
  setErr('place', pl ? '' : (ar() ? 'اكتب اسم المكان' : "Please type your place's name"));
  setErr('name', nm ? '' : (ar() ? 'اكتب اسمك' : 'Please type your name'));
  setErr('phone', ph ? '' : (ar() ? 'اكتب رقم موبايل مصري، 11 رقم يبدأ بـ 01' : 'Please type an Egyptian mobile number, 11 digits starting with 01'));
  return [pl ? '' : 'b-place', nm ? '' : 'b-name', ph ? '' : 'b-phone'].filter(Boolean);
}
form.addEventListener('input', save);
function makeRef() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(6);
  (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 1e9);
  return 'BS-' + Array.from(r, n => a[n % a.length]).join('');
}
let sending = false;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending) return;
  $('e-send').textContent = '';
  const bad = validate();
  if (bad.length) { $(bad[0]).focus(); $(bad[0]).scrollIntoView({block: 'center', behavior: 'smooth'}); return; }
  const c = calc(); if (!c.sel.length) return;
  const ref = makeRef();
  if ($('hpw').value) { showDone(ref); return; } // quietly drop bots
  const typeName = (TYPES.find(t => t[0] === S.type) || [])[2] || S.type;
  const a = {
    v: 4, form: 'build', type: S.type, ref, lang, sentFrom: 'site-build',
    package: c.pk, items: c.sel.map(x => x.id), tickly_total: c.t, market_total: c.m,
    monthly_care: c.care, days: c.days, contact: val('b-name'), place: val('b-place'), phone: normPhone(val('b-phone'))
  };
  const lines = [
    `${ref} · Build-your-system offer`,
    `Place: ${a.place} (${typeName})`,
    `Tickly price: ${f(c.t)} EGP once (average Cairo price ${f(c.m)} EGP)` + (c.care ? `\nMonthly care: ${f(c.care)} EGP a month` : ''),
    c.pk ? `Package: ${PKG[c.pk].en}` : 'Package: none, built from scratch',
    `Time to build: about ${c.days} working days`,
    'Ticked:\n' + G.map(g => { const xs = c.sel.filter(x => x.g === g[0]); return xs.length ? g[2] + ':\n' + xs.map(x => `- ${x.en} (${(c.pk && PKG[c.pk].ids.includes(x.id)) ? 'in package' : f(x.t) + ' EGP'}${x.mo ? ' a month' : ''})`).join('\n') : ''; }).filter(Boolean).join('\n'),
    `Contact: ${a.contact}, WhatsApp ${a.phone}`
  ];
  const row = {club_name: a.place.slice(0, 200), contact_name: a.contact.slice(0, 200), contact_role: null, whatsapp: a.phone.slice(0, 40), lang, answers: a, summary: lines.join('\n\n').slice(0, 20000)};
  const cfg = window.TICKLY_DB;
  sending = true; const b = $('b-send'); b.disabled = true; b.dataset.t = b.innerHTML;
  b.textContent = ar() ? 'بيتبعت...' : 'Sending...';
  try {
    if (!cfg || !cfg.url || !cfg.key) throw new Error('config');
    const r = await fetch(cfg.url + '/rest/v1/setup_forms', {method: 'POST', headers: {apikey: cfg.key, 'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(row)});
    if (!r.ok) throw new Error('http ' + r.status);
    try { localStorage.removeItem(KEY); } catch (e) {}
    showDone(ref);
  } catch (err) {
    $('e-send').textContent = ar() ? 'العرض ما اتبعتش. اتأكد من النت وجرّب تاني، وكل اللي اخترته لسه محفوظ.' : "Your offer didn't send. Check your connection and try again. Everything you picked is still saved.";
    b.disabled = false; b.innerHTML = b.dataset.t;
  } finally { sending = false; }
});

function showDone(ref) {
  $('wrapf').innerHTML = `<div class="done" role="status"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  <h2><span class="ar">وصلنا عرضك</span><span class="en">We got your offer</span></h2>
  <p><span class="ar">هنكلمك على واتساب ونراجع معاك كل نقطة قبل ما نبدأ.</span><span class="en">We'll contact you on WhatsApp and go over every point before we start.</span></p>
  <span class="ref">${esc(ref)}</span>
  <p style="font-size:15px"><span class="ar">ده رقم عرضك لو حبيت تسأل عليه.</span><span class="en">This is your offer number, in case you ask about it.</span></p>
  <a class="btn g" href="../" style="margin-top:14px"><span class="ar">ارجع للرئيسية</span><span class="en">Back to the home page</span></a></div>`;
  $('wrapf').scrollIntoView({behavior: 'smooth', block: 'start'});
  if (window.TKMicro) setTimeout(() => TKMicro.burst(document.querySelector('#wrapf .ok')), 350);
}

// ----- small motions: ticked points gather into a stacked count, swipe a point on a phone, hold to clear -----
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastN = null, undoSel = null;
function counts() {
  const n = calc().sel.length;
  ['stk1', 'stk2'].forEach(id => { const b = $(id); if (!b) return; b.textContent = n ? String(n) : '';
    if (lastN !== null && n > lastN && !RM()) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } });
  lastN = n;
  const w = $('clrw'); if (w) { w.hidden = !n && !undoSel; $('clr').hidden = !n; $('undo').hidden = !undoSel; }
}
const _draw = draw; draw = function () { _draw(); counts(); };
function gather(id) {
  if (RM()) return;
  const row = document.querySelector('#c-' + CSS.escape(id)); const lab = row && row.closest('.it'); if (!lab) return;
  const bar = document.querySelector('.bar'), b2 = $('stk2'), b1 = $('stk1');
  const useBar = bar && getComputedStyle(bar).display !== 'none' && !bar.classList.contains('away');
  const to = (useBar ? b2 : b1); if (!to) return;
  const r = lab.querySelector('.n').getBoundingClientRect(), t = to.getBoundingClientRect();
  if (!t.width || t.bottom < 0 || t.top > innerHeight) return;
  const fly = document.createElement('div'); fly.className = 'tk-fly'; fly.textContent = lab.querySelector('.n').textContent;
  fly.style.left = r.left + 'px'; fly.style.top = r.top + 'px'; document.body.appendChild(fly);
  const dx = t.left + t.width / 2 - (r.left + fly.offsetWidth / 2), dy = t.top + t.height / 2 - (r.top + fly.offsetHeight / 2);
  fly.animate([{transform: 'translate(0,0) scale(1)', opacity: 1}, {transform: `translate(${dx * .6}px,${dy * .6 - 30}px) scale(.7)`, opacity: .9}, {transform: `translate(${dx}px,${dy}px) scale(.15)`, opacity: 0}], {duration: 620, easing: 'cubic-bezier(.4,0,.2,1)'}).onfinish = () => fly.remove();
}
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.i; if (i && e.target.checked) gather(i); });
// hold to clear every tick, with a way to bring them back
if (window.TKMicro && $('clr')) {
  TKMicro.hold($('clr'), () => { if (!S.sel.length) return; undoSel = [...S.sel]; S.sel = []; draw(); save(); setTimeout(() => { undoSel = null; counts(); }, 15000); });
  $('undo').addEventListener('click', () => { if (undoSel) { S.sel = undoSel; undoSel = null; draw(); save(); } });
}
// swipe a point sideways on a phone: towards the end ticks it, back towards the start unticks it
(function () {
  const box = $('groups'); if (!box) return;
  let lab = null, rev = null, sx = 0, sy = 0, dx = 0, lock = null;
  const dir = () => root.dir === 'rtl' ? -1 : 1, LINE = 90;
  const clean = () => { if (rev) rev.remove(); rev = null; if (lab) { lab.classList.remove('sw'); lab.style.transform = ''; } };
  box.addEventListener('touchstart', e => {
    if (e.touches.length > 1) return; const l = e.target.closest('.it'); if (!l) return;
    lab = l; lock = null; dx = 0; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, {passive: true});
  box.addEventListener('touchmove', e => {
    if (!lab) return;
    const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
    if (lock === null && Math.hypot(mx, my) > 8) lock = Math.abs(mx) > Math.abs(my) * 1.4 ? 'x' : 'y';
    if (lock !== 'x') return;
    e.preventDefault();
    const inp = lab.querySelector('input'), add = mx * dir() > 0, can = add ? !inp.checked : inp.checked;
    if (!rev) {
      rev = document.createElement('div');
      const g = lab.parentElement; rev.style.cssText = `left:${lab.offsetLeft}px;top:${lab.offsetTop}px;width:${lab.offsetWidth}px;height:${lab.offsetHeight}px`;
      g.insertBefore(rev, lab); lab.classList.add('sw');
    }
    rev.className = 'sw-r ' + (add ? 'add' : 'rem');
    rev.textContent = can ? (add ? (ar() ? '+ ضيفها' : '+ Add') : (ar() ? 'شيلها −' : 'Remove −')) : '';
    dx = can ? mx : mx * .15;
    const p = Math.min(1, Math.abs(dx) / LINE);
    lab.style.transform = `translateX(${dx.toFixed(1)}px)`; rev.style.opacity = can ? p : 0;
    rev.classList.toggle('armed', can && Math.abs(dx) >= LINE);
  }, {passive: false});
  const end = e => {
    if (!lab) return;
    if (lock === 'x') {
      e.preventDefault();
      const inp = lab.querySelector('input'), add = dx * dir() > 0, go = Math.abs(dx) >= LINE && (add ? !inp.checked : inp.checked);
      const l = lab, r = rev; rev = null;
      l.style.transition = 'transform .32s cubic-bezier(.2,1.3,.4,1)'; l.style.transform = '';
      if (r) { r.style.transition = 'opacity .25s'; r.style.opacity = 0; setTimeout(() => r.remove(), 260); }
      setTimeout(() => { l.classList.remove('sw'); l.style.transition = ''; if (go) { inp.checked = add; if (navigator.vibrate) navigator.vibrate(10); inp.dispatchEvent(new Event('change', {bubbles: true})); } }, go ? 180 : 330);
    } else clean();
    lab = null;
  };
  box.addEventListener('touchend', end, {passive: false}); box.addEventListener('touchcancel', () => { clean(); lab = null; });
})();

load(); applyLang();
})();

// phone bar slides away while the offer form is on screen or being typed in, so it never covers a field
(function () {
  const bar = document.querySelector('.bar'), form = document.getElementById('wrapf') || document.getElementById('offer');
  if (!bar || !form) return;
  let seen = false, typing = false;
  const sync = () => bar.classList.toggle('away', seen || typing);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); sync(); }, {rootMargin: '0px 0px -30% 0px'}).observe(form);
  document.addEventListener('focusin', e => { typing = !!(e.target.closest && e.target.closest('input:not([type=checkbox]):not([type=radio]),textarea,select')); sync(); });
  document.addEventListener('focusout', () => { typing = false; setTimeout(sync, 60); });
})();

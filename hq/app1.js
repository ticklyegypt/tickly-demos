// Tickly HQ app. Everything shown comes from the owner's private database (or made-up data in demo mode).
(() => {
'use strict';
const L = window.TK_I18N;
const DEMO = !!window.HQ_DEMO;
let DB = window.HQDB;

// ---------- extra words ----------
const XS = {
  en: {
    bForms: n => n === 1 ? '1 new form' : n + ' new forms',
    bFu: n => n === 1 ? '1 follow-up due' : n + ' follow-ups due',
    bDm: n => n + ' places to message today',
    bJoin: (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1],
    bHave: s => 'You have ' + s + '.',
    bPost: (f, t) => "Today's post: " + f + (t ? ' at ' + t : '') + '.',
    bPostDone: "Today's post is out.",
    toGoal: (x, d) => x + ' to the goal, ' + d + ' days left',
    reached: 'Goal reached',
    clients: 'clients', signedThisMonth: 'Signed this month', mrr: 'Monthly income',
    weekDms: 'Messages this week', replyRate: 'Reply rate',
    nextStep: 'Next', noFollow: 'No follow-ups due. Nice.',
    stageMoved: s => 'Moved to ' + s, dmSent: 'Sent the first message', fuSent: 'Sent a follow-up',
    formLinked: 'Their setup form arrived', addedFromForm: 'Added from their setup form',
    newName: 'Place name', create: 'Add place', cancel: 'Cancel', confirm: 'Yes, delete',
    notesPh: 'Anything worth remembering about them', none: 'None', custom: 'Custom',
    upTitle: 'Upload new version', moreN: n => 'Show ' + n + ' more', allSent: 'Sent today',
    sound: 'Sound for new forms', testSound: 'Test', unseen: 'new', nTotal: 'total',
    emptyBoard: 'No places here yet.', keysTitle: 'Keyboard shortcuts', g: 'then',
    leadSt: {new: 'New', contacted: 'Contacted', won: 'Won', lost: 'Lost'},
    weekOf: 'Week of', postCount: (p, s) => p + ' posts, ' + s + ' stories',
    dlNote: 'Each file downloads on its own.', fileCount: n => n === 1 ? '1 file' : n + ' files',
    stuck: 'Could not save. Check the internet and try again.',
    signedOut: 'Signed out', welcome: 'Welcome in',
    tipDrag: 'Tip: drag cards between columns', openSite: 'Website',
    install2: 'Install', themeDark: 'Dark mode'
  },
  ar: {
    bForms: n => n === 1 ? 'فورم جديد' : n + ' فورمات جديدة',
    bFu: n => n === 1 ? 'متابعة واحدة مستنياك' : n + ' متابعات مستنياك',
    bDm: n => n + ' أماكن تبعتلهم النهارده',
    bJoin: (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1],
    bHave: s => 'عندك ' + s + '.',
    bPost: (f, t) => 'بوست النهارده: ' + f + (t ? ' الساعة ' + t : '') + '.',
    bPostDone: 'بوست النهارده نزل.',
    toGoal: (x, d) => 'فاضل ' + x + ' على الهدف، و' + d + ' يوم',
    reached: 'وصلت للهدف',
    clients: 'عملاء', signedThisMonth: 'اتعاقدوا الشهر ده', mrr: 'الدخل الشهري',
    weekDms: 'رسايل الأسبوع ده', replyRate: 'نسبة الرد',
    nextStep: 'الجاي', noFollow: 'مفيش متابعات النهارده. حلو.',
    stageMoved: s => 'اتنقل لـ ' + s, dmSent: 'اتبعتت أول رسالة', fuSent: 'اتبعتت متابعة',
    formLinked: 'الفورم بتاعهم وصل', addedFromForm: 'اتضاف من الفورم بتاعهم',
    newName: 'اسم المكان', create: 'ضيف المكان', cancel: 'إلغاء', confirm: 'أيوه، امسح',
    notesPh: 'أي حاجة مهم تفتكرها عنهم', none: 'ولا حاجة', custom: 'مخصوص',
    upTitle: 'ارفع نسخة جديدة', moreN: n => 'اعرض ' + n + ' كمان', allSent: 'اتبعت النهارده',
    sound: 'صوت للفورمات الجديدة', testSound: 'جرب', unseen: 'جديد', nTotal: 'الكل',
    emptyBoard: 'مفيش أماكن هنا لسه.', keysTitle: 'اختصارات الكيبورد', g: 'وبعدها',
    leadSt: {new: 'جديد', contacted: 'اتكلمنا', won: 'اتعاقد', lost: 'مش دلوقتي'},
    weekOf: 'أسبوع', postCount: (p, s) => p + ' بوست، ' + s + ' ستوري',
    dlNote: 'كل ملف بينزل لوحده.', fileCount: n => n === 1 ? 'ملف واحد' : n + ' ملفات',
    stuck: 'متحفظش. اتأكد من النت وجرب تاني.',
    signedOut: 'خرجت', welcome: 'أهلاً بيك',
    tipDrag: 'اسحب الكروت بين العواميد', openSite: 'الموقع',
    install2: 'تثبيت', themeDark: 'الوضع الغامق'
  }
};
Object.keys(XS).forEach(k => Object.assign(L[k], XS[k]));

// ---------- small helpers ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('tkhq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('tkhq_' + k, JSON.stringify(v)); } catch (e) {} }
};
let lang = store.get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
let T = L[lang];
const prefs = Object.assign({sound: true, notif: false, samples: false, light: false}, store.get('prefs', {}));
const S = {
  view: 'home', data: null, live: false, ready: false,
  f: {kind: 'all', q: '', lost: false},
  ib: {tab: 'forms', sel: null},
  cal: {mode: 'month', y: 0, m: 0},
  vf: {folder: '', mode: 'all'},
  extraFolders: [], seen: new Set(store.get('seen', [])), more: {}
};

function h(sel, attrs, ...kids) {
  const parts = sel.split(/(?=[.#])/);
  const el = document.createElement(parts[0] || 'div');
  parts.slice(1).forEach(p => { if (p[0] === '.') el.classList.add(p.slice(1)); else el.id = p.slice(1); });
  if (attrs != null && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  let value;
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'value') value = v;
    else if (k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  add(el, kids);
  if (value !== undefined) el.value = value;
  return el;
}
function add(el, kids) { kids.flat(Infinity).forEach(k => { if (k == null || k === false || k === '') return; el.append(k instanceof Node ? k : document.createTextNode(String(k))); }); return el; }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function clear(el) { while (el && el.firstChild) el.firstChild.remove(); return el; }

const P = {
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 7v7M12 7v4M16 7v10"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  chl: '<path d="m15 18-6-6 6-6"/>', chr: '<path d="m9 18 6-6-6-6"/>',
  ig: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  ul: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  play: '<path d="m7 4 13 8-13 8z" fill="currentColor"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  video: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  note: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  form: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  keyb: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10"/>',
  padel: '<circle cx="10" cy="9" r="6"/><path d="m14.5 13.5 6 6M18.5 21.5l3-3"/><path d="M8 7h.01M12 7h.01M10 11h.01"/>',
  gym: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
  study: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  clinic: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/><path d="M12 9v5M9.5 11.5h5"/>',
  salon: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
  academy: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  other: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12h8"/>'
};
const tpl = document.createElement('template');
function ic(name, cls) { tpl.innerHTML = '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || P.other) + '</svg>'; return tpl.content.firstChild; }

const KC = {padel: '#ff5b24', gym: '#7aa2ff', study: '#b28cff', clinic: '#4fd18b', salon: '#f5b94a', academy: '#ff8a5c', other: '#9c968f'};
const STAGES = ['todo', 'dmed', 'replied', 'demo', 'meeting', 'signed', 'live', 'lost'];
const SC = {todo: '#8a847d', dmed: '#7aa2ff', replied: '#b28cff', demo: '#f5b94a', meeting: '#ff8a5c', signed: '#4fd18b', live: '#ff5b24', lost: '#ff6b6b'};
const OPEN = ['dmed', 'replied', 'demo', 'meeting'];
const WON = ['signed', 'live'];
const PREVIEW = {padel: '../demo/padel/', gym: '../demo/gym/', study: '../demo/study/', clinic: '../for/clinics/', salon: '../for/salons/', academy: '../for/academies/', other: '../'};
const FOR = {padel: 'padel', gym: 'gyms', study: 'study-spaces', clinic: 'clinics', salon: 'salons', academy: 'academies'};
const SITE = 'https://ticklyegypt.github.io/tickly-demos/';

const numFmt = () => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {maximumFractionDigits: 0});
const money = n => numFmt().format(Math.round(n || 0));
const egp = n => lang === 'ar' ? money(n) + ' ج' : 'EGP ' + money(n);
function iso(d = new Date()) { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
function addDays(s, n) { const d = new Date((s || iso()) + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
const today = () => iso();
function dayName(s, long) { const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', long ? {weekday: 'long', day: 'numeric', month: 'long'} : {weekday: 'short', day: 'numeric', month: 'short'}); }
function rel(ts) {
  const d = (Date.now() - new Date(ts).getTime()) / 1000;
  const f = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en', {numeric: 'auto'});
  if (d < 60) return f.format(0, 'second');
  if (d < 3600) return f.format(-Math.round(d / 60), 'minute');
  if (d < 86400) return f.format(-Math.round(d / 3600), 'hour');
  if (d < 86400 * 7) return f.format(-Math.round(d / 86400), 'day');
  return dayName(iso(new Date(ts)));
}
function relDay(s) {
  const n = Math.round((new Date(s + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 86400000);
  return new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en', {numeric: 'auto'}).format(n, 'day');
}
function safeUrl(u) {
  if (!u) return null;
  let s = String(u).trim();
  if (/^@?[\w.]{2,40}$/.test(s) && !s.includes('.com')) s = 'https://www.instagram.com/' + s.replace('@', '') + '/';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  try { const x = new URL(s); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; }
}
function waLink(p) { let d = String(p || '').replace(/\D/g, ''); if (!d) return null; if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '20' + d.slice(1); return 'https://wa.me/' + d; }
function telLink(p) { const d = String(p || '').replace(/[^\d+]/g, ''); return d ? 'tel:' + d : null; }
function initials(n) { const w = String(n || '?').trim().split(/\s+/); return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
function avatar(name, kind, size) { const a = h('div.av', {style: {background: KC[kind] || KC.other}}, initials(name)); if (size) Object.assign(a.style, {width: size + 'px', height: size + 'px', fontSize: Math.round(size * .38) + 'px', borderRadius: Math.round(size * .3) + 'px'}); return a; }
function kindIcon(kind) { return h('span.ki', {style: {background: (KC[kind] || KC.other) + '26', color: KC[kind] || KC.other}}, ic(kind in P ? kind : 'other')); }
function link(href, label, cls, icon) { const u = href && (href.startsWith('tel:') || /^\.\.?\//.test(href) ? href : safeUrl(href)); if (!u) return null; return h('a.btn.' + (cls || 'sm'), {href: u, target: '_blank', rel: 'noopener noreferrer'}, icon && ic(icon), label); }

function toast(msg) { let w = $('.toasts'); if (!w) { w = h('div.toasts', {role: 'status', 'aria-live': 'polite'}); document.body.append(w); } const t = h('div.toast', msg); w.append(t); setTimeout(() => t.remove(), 2800); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const ta = h('textarea', {style: {position: 'fixed', opacity: '0'}}); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} ta.remove(); }
  toast(T.copied);
}
function fail(e) { console.error(e); if (e && e.auth) return signedOut(); toast(T.stuck); }

// ---------- sound, confetti ----------
let actx = null;
function unlockAudio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); }
function chime() {
  if (!prefs.sound) return; unlockAudio(); if (!actx) return;
  const t0 = actx.currentTime;
  [[880, 0], [1318.5, .12], [1760, .24]].forEach(([f, d]) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.18, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .6);
    o.start(t0 + d); o.stop(t0 + d + .65);
  });
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = h('canvas.confetti'); document.body.append(c);
  const x = c.getContext('2d'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const cols = ['#ff5b24', '#ffb08f', '#4fd18b', '#7aa2ff', '#f5b94a', '#ffffff'];
  const ps = Array.from({length: 160}, () => ({x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 6) * devicePixelRatio, r: (4 + Math.random() * 6) * devicePixelRatio, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6, s: Math.random() * .3 - .15}));
  let f = 0;
  (function frame() {
    x.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .6 * devicePixelRatio; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.s; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (++f < 150) requestAnimationFrame(frame); else c.remove();
  })();
}

// ---------- data helpers ----------
const D = () => S.data;
const showSamples = () => DEMO || prefs.samples;
const deals = () => D().deals.filter(d => showSamples() || !d.is_sample);
const forms = () => D().forms.filter(f => showSamples() || !f.is_sample);
const set = k => D().settings[k];
const plans = () => (set('plans') || []).filter(p => p && p.name);
const goal = () => Object.assign({monthly: 50000, stretch: 100000, by: addDays(today(), 180)}, set('goal') || {});
const dealById = id => D().deals.find(d => d.id === id);
const actsFor = id => D().acts.filter(a => a.deal_id === id);
function mrr(list = deals()) { return list.filter(d => WON.includes(d.stage)).reduce((s, d) => s + (+d.monthly_fee || 0), 0); }
function defaultMonthly() { const p = plans(); return p.length ? +p[0].monthly || 0 : 0; }
function potential() { return deals().filter(d => OPEN.includes(d.stage)).reduce((s, d) => s + (+d.monthly_fee || defaultMonthly()), 0); }
const due = () => deals().filter(d => d.next_at && d.next_at <= today() && OPEN.includes(d.stage)).sort((a, b) => a.next_at.localeCompare(b.next_at));
function dmsOn(day) { return D().acts.filter(a => a.kind === 'dm' && iso(new Date(a.at)) === day).length; }
function queue() { return deals().filter(d => d.stage === 'todo').sort((a, b) => (a.dm_day || '9999').localeCompare(b.dm_day || '9999') || a.position - b.position); }
const newForms = () => forms().filter(f => f.status === 'new' && !S.seen.has(f.id));
const newLeads = () => D().leads.filter(l => l.status === 'new' && !S.seen.has(l.id));
function markSeen(id) { if (S.seen.has(id)) return; S.seen.add(id); store.set('seen', Array.from(S.seen).slice(-800)); chrome(); }

async function save(table, row, patch) {
  Object.assign(row, patch);
  try { await DB.update(table, row.id, patch); return true; } catch (e) { fail(e); return false; }
}
async function logAct(dealId, kind, body) {
  const a = {deal_id: dealId, kind, body: body || null, at: new Date().toISOString()};
  try { const r = await DB.insert('activities', a); D().acts.unshift(r || Object.assign({id: 'tmp' + Date.now()}, a)); } catch (e) { fail(e); }
}
async function setStage(d, stage, opts = {}) {
  if (d.stage === stage) return;
  const patch = {stage};
  if (WON.includes(stage) && !d.signed_at) patch.signed_at = today();
  if (stage === 'dmed' && !d.next_at) patch.next_at = addDays(today(), 3);
  if (stage === 'lost' || WON.includes(stage)) patch.next_at = null;
  if (opts.position != null) patch.position = opts.position;
  if (WON.includes(stage) && !d.monthly_fee && plans()[0]) { patch.plan = plans()[0].name; patch.monthly_fee = +plans()[0].monthly || null; patch.setup_fee = +plans()[0].setup || null; }
  const was = d.stage;
  if (await save('deals', d, patch)) {
    await logAct(d.id, stage === 'dmed' && was === 'todo' ? 'dm' : 'stage', stage === 'dmed' && was === 'todo' ? T.dmSent : T.stageMoved(T.stages[stage]));
    if (stage === 'signed') { confetti(); chime(); toast(T.signedCongrats); }
    else if (!opts.quiet) toast(T.moved + ' ' + T.stages[stage]);
  }
  render(); refreshDrawer();
}


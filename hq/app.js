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
  f: {kind: 'all', q: '', lost: false}, pick: new Set(), pickMode: false, colN: {},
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
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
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
const SITE = 'https://ticklyegypt.com/';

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
function waLink(p, text) { let d = String(p || '').replace(/\D/g, ''); if (d.length < 8) return null; if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '20' + d.slice(1); return 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : ''); }
function reachable(d) { return !!(safeUrl(d.instagram) || waLink(d.whatsapp)); }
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
function queue() { return deals().filter(d => d.stage === 'todo' && reachable(d)).sort((a, b) => (a.dm_day || '9999').localeCompare(b.dm_day || '9999') || a.position - b.position); }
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


// ---------- login ----------
function renderLogin(msg) {
  const app = clear($('#app'));
  const err = h('p.err', {role: 'alert'}, msg || '');
  const email = h('input.field#em', {type: 'email', autocomplete: 'username', required: true});
  const pw = h('input.field#pw', {type: 'password', autocomplete: 'current-password', required: true});
  const btn = h('button.btn.pri.block', {type: 'submit', style: {marginTop: '22px'}}, T.signIn);
  const form = h('form', {novalidate: true, onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    if (!DB || !DB.hasConfig()) { err.textContent = T.noDb; return; }
    btn.disabled = true; btn.textContent = T.signingIn;
    try {
      await DB.signIn(email.value.trim(), pw.value);
      if (!(await DB.isOwner())) { DB.signOut(); err.textContent = T.notOwner; }
      else { pw.value = ''; return boot(); }
    } catch (x) { err.textContent = x.status === 400 || x.status === 401 ? T.wrongPw : (x.message || T.wrongPw); }
    btn.disabled = false; btn.textContent = T.signIn;
  }},
    h('div.logo', 'tickly', h('b', 'HQ')),
    h('h2', T.signInTitle), h('p.mute', {style: {margin: 0}}, T.signInSub),
    h('label', {for: 'em'}, T.email), email,
    h('label', {for: 'pw'}, T.password), pw,
    btn, err,
    h('div', {style: {display: 'flex', gap: '8px', marginTop: '18px'}}, langBtn(), themeBtn()));
  app.append(h('div.login',
    h('div.art', h('div.orb'), h('div.orb.b'), h('div.grid'),
      h('div.logo', {style: {color: '#fff'}}, 'tickly', h('b', 'HQ')),
      h('div', h('h1', T.loginHead1, ' ', h('span', T.loginHead2)), h('p', T.loginSub)),
      h('div.feats', [T.f1, T.f2, T.f3, T.f4, T.f5].map(f => h('span', f)))),
    h('div.side', form)));
  setTimeout(() => email.focus(), 50);
}
function langBtn(cls) { return h('button.btn.' + (cls || 'sm'), {type: 'button', title: T.lang, onclick: () => setLang(lang === 'ar' ? 'en' : 'ar')}, ic('globe'), lang === 'ar' ? 'EN' : 'ع'); }
function themeBtn(cls) { return h('button.btn.icon.' + (cls || 'sm'), {type: 'button', title: prefs.light ? T.themeDark : T.theme, 'aria-label': prefs.light ? T.themeDark : T.theme, onclick: e => setTheme(!prefs.light, e)}, ic(prefs.light ? 'moon' : 'sun')); }
function applyPrefs() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.classList.toggle('light', !!prefs.light);
  const mc = $('meta[name=theme-color]'); if (mc) mc.content = prefs.light ? '#f4f1ec' : '#121318';
}
function setLang(l) { lang = l; T = L[l]; store.set('lang', l); applyPrefs(); if (S.ready) { shell(); render(); refreshDrawer(); } else renderLogin(); }
function setTheme(light, e) {
  const go = () => { prefs.light = light; store.set('prefs', prefs); applyPrefs(); if (S.ready) { shell(); render(); } else renderLogin(); };
  const b = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null;
  if (!b || !document.startViewTransition || RM()) return go();
  const x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(go);
  t.ready.then(() => document.documentElement.animate({clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)']}, {duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)'})).catch(() => {});
}
function RM() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }

// ---------- shell ----------
const NAV = [['home', 'home'], ['inbox', 'inbox'], ['sales', 'board'], ['reach', 'users'], ['content', 'cal'], ['files', 'folder']];
function go(v) { if (location.hash !== '#' + v) location.hash = v; else { S.view = v; render(); } }
function shell() {
  const app = clear($('#app'));
  const nav = h('nav.nav', {'aria-label': 'Main'}, NAV.map(([v, i]) => h('button', {type: 'button', 'data-v': v, onclick: () => go(v)}, ic(i), h('span', T[v]), h('span.cnt', {hidden: true}))));
  const side = h('aside.side',
    h('div.logo', 'tickly', h('b', 'HQ')), nav, h('div.sp'),
    h('div.goalmini', {style: {cursor: 'pointer'}, onclick: () => go('home')}, h('small.mute', T.goal), h('div.bar', h('i', {style: {width: '0%'}})), h('small.gm-t.mute')),
    h('div.foot', h('span.live', h('i'), h('span.live-t', T.offline)), h('span', {style: {flex: 1}}), langBtn('xs'), themeBtn('xs'),
      h('button.btn.icon.xs', {type: 'button', title: T.settings, 'aria-label': T.settings, onclick: openSettings}, ic('sliders')),
      h('button.btn.icon.xs', {type: 'button', title: T.signOut, 'aria-label': T.signOut, onclick: doSignOut}, ic('out'))));
  const top = h('header.top',
    h('h1.view-title'), h('div.sp'),
    h('button.search', {type: 'button', onclick: openPalette, 'aria-label': T.search}, ic('search'), h('span', T.search), h('kbd', /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K')),
    h('span.live.hide-s', h('i'), h('span.live-t', T.offline)),
    h('button.btn.pri.sm.hide-s', {type: 'button', onclick: () => newDeal()}, ic('plus'), T.newDeal),
    h('button.btn.icon.sm.only-s', {type: 'button', 'aria-label': T.settings, onclick: openSettings}, ic('sliders')));
  const main = h('div.main', DEMO && h('div.demo-bar', T.demoBar), top, h('main.view#view', {tabindex: '-1'}));
  const tabs = h('nav.tabs', {'aria-label': 'Main'}, NAV.map(([v, i]) => h('button', {type: 'button', 'data-v': v, onclick: () => go(v)}, ic(i), h('span', T[v]), h('span.cnt', {hidden: true}))));
  app.append(h('div.shell', side, main), tabs);
  chrome();
}
function chrome() {
  if (!S.ready) return;
  const counts = {inbox: newForms().length + newLeads().length, sales: due().length};
  $$('.nav button, .tabs button').forEach(b => {
    const v = b.dataset.v; b.setAttribute('aria-current', v === S.view ? 'page' : 'false');
    const c = b.querySelector('.cnt'), n = counts[v] || 0;
    c.hidden = !n; c.textContent = n; c.classList.toggle('hot', v === 'inbox' && n > 0);
  });
  $$('.live').forEach(l => { l.classList.toggle('on', S.live); const t = l.querySelector('.live-t'); if (t) t.textContent = S.live ? T.live : T.offline; });
  const g = goal(), m = mrr(), gm = $('.goalmini');
  if (gm) { gm.querySelector('.bar i').style.width = Math.min(100, m / g.monthly * 100) + '%'; gm.querySelector('.gm-t').textContent = egp(m) + ' / ' + egp(g.monthly); }
  const vt = $('.view-title'); if (vt) vt.textContent = S.view === 'home' ? T.appName : (S.view === 'notfound' ? T.nfShort : T[S.view]);
  const n = counts.inbox; document.title = (n ? '(' + n + ') ' : '') + T.appName;
}
const VIEWS = {};
function render() {
  if (!S.ready) return;
  const v = $('#view'); if (!v) return;
  const y = v === document.activeElement ? 0 : null;
  clear(v); v.style.animation = 'none'; void v.offsetWidth; v.style.animation = '';
  (VIEWS[S.view] || VIEWS.home)(v);
  chrome();
  if (y === 0) v.focus();
}

// ---------- home ----------
function greet() { const hr = new Date().getHours(); return hr < 5 ? T.night : hr < 12 ? T.morning : hr < 18 ? T.afternoon : hr < 23 ? T.evening : T.night; }
function postToday() { const ps = D().posts.filter(p => p.day === today()); return ps.find(p => p.kind === 'post') || ps[0] || null; }
function briefText() {
  const parts = [], nf = newForms().length, fu = due().length, q = Math.min(queue().length, Math.max(0, (+set('daily_dms') || 10) - dmsOn(today())));
  if (nf) parts.push(T.bForms(nf)); if (fu) parts.push(T.bFu(fu)); if (q) parts.push(T.bDm(q));
  let s = parts.length ? T.bHave(T.bJoin(parts)) : T.briefNone;
  const p = postToday();
  if (p) s += ' ' + (p.status === 'posted' ? T.bPostDone : T.bPost(p.format || T[p.kind], p.time_label));
  return s;
}
function ringSvg() {
  tpl.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5b24"/><stop offset="1" stop-color="#ffc2a8"/></linearGradient></defs><circle class="tr" cx="100" cy="100" r="86" fill="none" stroke-width="15"/><circle class="fg" cx="100" cy="100" r="86" fill="none" stroke-width="15" stroke-linecap="round" stroke-dasharray="540.35" stroke-dashoffset="540.35"/></svg>';
  return tpl.content.firstChild;
}
function monthsBetween(a, b) { const out = []; const d = new Date(a.getFullYear(), a.getMonth(), 1); while (d <= b && out.length < 36) { out.push(new Date(d)); d.setMonth(d.getMonth() + 1); } return out; }
function pathChart() {
  const g = goal(), won = deals().filter(d => WON.includes(d.stage) && d.monthly_fee);
  const now = new Date(), end = new Date(g.by + 'T12:00:00');
  const first = won.reduce((m, d) => d.signed_at && d.signed_at < m ? d.signed_at : m, iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)));
  const months = monthsBetween(new Date(first + 'T12:00:00'), end > now ? end : now);
  if (months.length < 2) return null;
  const val = m => { const last = iso(new Date(m.getFullYear(), m.getMonth() + 1, 0)); return won.filter(d => (d.signed_at || '0') <= last).reduce((s, d) => s + (+d.monthly_fee || 0), 0); };
  const W = 600, Hh = 84, n = months.length - 1, max = Math.max(g.monthly * 1.05, mrr() * 1.1, 1);
  const X = i => 8 + i / n * (W - 16), Y = v => Hh - 6 - v / max * (Hh - 14);
  const curI = months.findIndex(m => m.getFullYear() === now.getFullYear() && m.getMonth() === now.getMonth());
  const ci = curI < 0 ? 0 : curI;
  const pts = months.slice(0, ci + 1).map((m, i) => [X(i), Y(i === ci ? mrr() : val(m))]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const area = line + 'L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (Hh - 2) + 'L' + pts[0][0].toFixed(1) + ' ' + (Hh - 2) + 'Z';
  const last = pts[pts.length - 1];
  const gy = Y(g.monthly).toFixed(1);
  tpl.innerHTML = '<svg class="spark" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5b24" stop-opacity=".35"/><stop offset="1" stop-color="#ff5b24" stop-opacity="0"/></linearGradient></defs>' +
    '<line x1="8" x2="' + (W - 8) + '" y1="' + gy + '" y2="' + gy + '" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>' +
    '<path d="' + area + '" fill="url(#ag)"/><path d="' + line + '" fill="none" stroke="#ff5b24" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' +
    '<path d="M' + last[0].toFixed(1) + ' ' + last[1].toFixed(1) + 'L' + X(n).toFixed(1) + ' ' + gy + '" fill="none" stroke="#ffb08f" stroke-width="2" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/>' +
    '<circle cx="' + X(n).toFixed(1) + '" cy="' + gy + '" r="5" fill="#4fd18b"/><circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="5" fill="#ff5b24" stroke="#fff" stroke-width="2"/></svg>';
  const svg = tpl.content.firstChild;
  const f = d => d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {month: 'short', year: '2-digit'});
  return h('div', svg, h('div', {style: {display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--mute)', marginTop: '4px'}}, h('span', f(months[0])), h('span', T.month6 + ': ' + f(end))));
}
function kpi(icon, tone, label, value, small, onclick) { return h('div.card.kpi', {role: 'button', tabindex: '0', onclick, onkeydown: e => { if (e.key === 'Enter') onclick(); }}, h('div.l', h('span.ic' + (tone ? '.' + tone : ''), ic(icon)), label), h('b.num', value), h('small', small)); }
VIEWS.notfound = v => {
  v.append(h('div.card', {style: {maxWidth: '520px', margin: '40px auto', textAlign: 'center', padding: '28px'}},
    h('div', {style: {fontFamily: 'Sora,Cairo,sans-serif', fontSize: '44px', fontWeight: 800, color: 'var(--or)'}}, '404'),
    h('h2', {style: {margin: '8px 0'}}, T.nfTitle), h('p.mute', T.nfText),
    h('div', {style: {display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '16px'}},
      h('button.btn.pri', {type: 'button', onclick: () => go('home')}, ic('home'), T.backHome), fixBtn())));
};
VIEWS.home = v => {
  const g = goal(), m = mrr(), name = (set('profile') || {}).name || '';
  const left = Math.max(0, g.monthly - m), daysLeft = Math.max(0, Math.round((new Date(g.by + 'T12:00:00') - new Date()) / 86400000));
  v.append(h('div.hello', h('div', h('h2', greet() + (name ? (lang === 'ar' ? '، ' : ', ') + name : '') + ' 👋'), h('p', briefText())),
    h('div', {style: {display: 'flex', gap: '8px', flexWrap: 'wrap'}}, h('button.btn.pri', {type: 'button', onclick: openFocus}, ic('zap'), T.outreach), h('button.btn', {type: 'button', onclick: () => newDeal()}, ic('plus'), T.newDeal))));
  const ring = h('div.ring', ringSvg(), h('div.in', h('b.num.ring-pct', '0%'), h('span', T.ofGoal)));
  const grid = h('div.grid.g-home');
  grid.append(h('div.card.hero.s8', ring, h('div',
    h('h3', T.mrr), h('div.big.num', egp(m), h('small', ' ' + T.perMonth)),
    h('div.mute', left ? T.toGoal(egp(left), daysLeft) : '🎉 ' + T.reached),
    pathChart())));
  const sent = dmsOn(today()), daily = +set('daily_dms') || 10;
  const streak = h('div.streak', {title: T.streak});
  for (let i = 13; i >= 0; i--) { const n = dmsOn(addDays(today(), -i)); streak.append(h('i', {class: n >= daily ? 'l3' : n >= daily / 2 ? 'l2' : n > 0 ? 'l1' : '', title: dayName(addDays(today(), -i)) + ': ' + n})); }
  grid.append(h('div.card.s4', h('div.hd', h('h3', ic('send'), T.outreach), h('span.chip.or', sent + ' / ' + daily)),
    h('div.prog', h('i', {style: {width: Math.min(100, sent / daily * 100) + '%'}})),
    h('p.mute', {style: {fontSize: '13px', margin: '10px 0 0'}}, Math.max(0, Math.min(queue().length, daily - sent)) + ' ' + T.outreachSub),
    h('small.mute', T.streak), streak,
    h('button.btn.pri.block', {type: 'button', style: {marginTop: '14px'}, onclick: openFocus}, ic('zap'), sent ? T.start : T.startNow)));
  const weekAgo = Date.now() - 7 * 86400000;
  const wkStart = addDays(today(), -new Date().getDay()), wkEnd = addDays(wkStart, 6);
  const wkPosts = D().posts.filter(p => p.day >= wkStart && p.day <= wkEnd);
  grid.append(h('div.kpis.s12',
    kpi('form', '', T.newForms, forms().filter(f => new Date(f.submitted_at).getTime() > weekAgo).length, T.thisWeek, () => go('inbox')),
    kpi('clock', 'y', T.followUps, due().length, T.today, () => go('sales')),
    kpi('trend', 'g', T.pipeline, deals().filter(d => OPEN.includes(d.stage)).length, egp(potential()) + ' ' + T.potential, () => go('sales')),
    kpi('cal', 'b', T.postsWeek, wkPosts.filter(p => p.status === 'posted').length + '/' + wkPosts.length, T.done, () => go('content'))));
  // today's post
  const p = postToday();
  const tp = h('div.card.s4', h('div.hd', h('h3', ic('cal'), T.todayPost), p && h('span.chip.' + (p.status === 'posted' ? 'ok' : 'or'), p.status === 'posted' ? T.posted : (p.time_label || ''))));
  if (p) {
    const th = h('div.thumb' + (p.kind === 'story' ? '.st' : ''), p.status === 'posted' && h('span.tick', ic('check')), /reel|video/i.test(p.format || '') && h('div.play', ic('play')));
    tp.append(h('div.today-post', {onclick: () => openPost(p)}, th, h('div', h('b', p.format || T[p.kind]), h('p.mute', {style: {margin: '4px 0 10px', fontSize: '13px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}, (p.caption || p.howto || '').slice(0, 160)), h('span.btn.sm', T.openPost))));
    thumbInto(th, (p.thumbs || [])[0]);
  } else tp.append(h('div.empty', ic('cal'), T.noPostToday));
  grid.append(tp);
  // follow-ups
  const fu = due();
  const fl = h('div.list');
  fu.slice(0, 5).forEach(d => fl.append(h('div.row', avatar(d.name, d.kind),
    h('div.t', {style: {cursor: 'pointer'}, onclick: () => openDeal(d)}, h('b', d.name), h('small', (d.next_at < today() ? T.overdue + ' · ' : '') + relDay(d.next_at))),
    h('button.btn.xs', {type: 'button', title: T.copyFu, onclick: () => copy(dmText(d, 'fu'))}, ic('copy')),
    h('button.btn.xs', {type: 'button', onclick: () => followedUp(d)}, ic('check'), T.fuDone))));
  grid.append(h('div.card.s4', h('div.hd', h('h3', ic('clock'), T.fuTitle), h('span.chip' + (fu.length ? '.warn' : ''), fu.length)), fu.length ? fl : h('div.empty', ic('check'), T.noFollow)));
  // funnel
  const counts = STAGES.filter(s => s !== 'lost').map(s => [s, deals().filter(d => d.stage === s).length]);
  const mx = Math.max(1, ...counts.map(c => c[1]));
  const fn = h('div.funnel');
  counts.forEach(([s, n]) => { const bar = h('i', {style: {background: SC[s]}}); fn.append(h('div.fn', {onclick: () => go('sales')}, h('span', T.stages[s]), h('div.b', bar), h('b', n))); requestAnimationFrame(() => setTimeout(() => { bar.style.width = Math.max(n ? 4 : 0, n / mx * 100) + '%'; }, 60)); });
  grid.append(h('div.card.s4', h('div.hd', h('h3', ic('target'), T.funnel)), fn));
  // feed
  const feed = h('div.list.feed');
  D().acts.slice(0, 7).forEach(a => { const d = dealById(a.deal_id); feed.append(h('div.row', h('span.dot', ic(actIcon(a.kind))), h('div.t', {style: {cursor: d ? 'pointer' : ''}, onclick: () => d && openDeal(d)}, h('b', (d ? d.name + ' · ' : '') + (T.akinds[a.kind] || a.kind)), h('small', (a.body ? a.body.slice(0, 90) + ' · ' : '') + rel(a.at))))); });
  grid.append(h('div.card.s8', h('div.hd', h('h3', ic('zap'), T.recent)), D().acts.length ? feed : h('div.empty', T.nothingYet)));
  v.append(grid);
  requestAnimationFrame(() => setTimeout(() => {
    const pct = Math.min(1, m / g.monthly);
    const fg = ring.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = 540.35 * (1 - pct);
    countUp(ring.querySelector('.ring-pct'), Math.round(pct * 100), '%');
  }, 80));
};
function countUp(el, to, suf) { if (!el) return; const t0 = performance.now(), d = 1300; (function f(t) { const k = Math.max(0, Math.min(1, (t - t0) / d)), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + (suf || ''); if (k < 1) requestAnimationFrame(f); })(t0); }
function actIcon(k) { return {note: 'note', dm: 'send', reply: 'msg', call: 'phone', meeting: 'users', stage: 'trend', form: 'form', followup: 'clock', payment: 'money', demo: 'eye'}[k] || 'note'; }
async function followedUp(d) { await save('deals', d, {next_at: addDays(today(), 3)}); await logAct(d.id, 'followup', T.fuSent); toast(T.fuDone); render(); refreshDrawer(); }

// ---------- messages to send ----------
const TPL = {
  en: {
    hi: n => 'Hi ' + n + ' team 👋\nI\'m ' + ((set('profile') || {}).name || 'Youssef') + ' from Tickly. [[I liked your page and how active your place looks.]]\n',
    k: {
      padel: 'We build a booking page for courts: players pick a time, pay the deposit and get a confirmation, and you see every booking and every pound on one screen.',
      gym: 'We build a booking and membership page for gyms and studios: members book classes and renew online, and you see everything on one screen.',
      study: 'We build a booking page for study and coworking spaces: people book a seat or a room in seconds, and you see every booking and payment on one screen.',
      clinic: 'We build a booking page for clinics: patients pick a time with the doctor they want, and you see the whole day on one screen.',
      salon: 'We build a booking page for salons and barbers: clients pick a service and a time, and you see the whole day on one screen.',
      academy: 'We build a booking page for academies: parents book sessions and pay online, and you see every group and payment on one screen.',
      other: 'We build a booking page and a simple owner dashboard for any place that takes bookings.'
    },
    ask: '\nWould you like me to send you a short demo to see how it works?',
    fu: n => 'Hi again 👋 Just checking if you saw my message about online booking for ' + n + '. I can send a 1-minute demo, no commitment at all.',
    det: (n, u) => 'Here\'s how it could look for ' + n + '. You can try a booking from both sides: ' + u + '\nIf you like it, I can set it up with your own name and details.'
  },
  ar: {
    hi: n => 'أهلاً فريق ' + n + ' 👋\nأنا ' + ((set('profile') || {}).name || 'يوسف').replace('Youssef', 'يوسف') + ' من تيكلي. [[عجبتني صفحتكم وواضح إن المكان عليه ضغط.]]\n',
    k: {
      padel: 'إحنا بنعمل صفحة حجز للملاعب: اللاعب يختار المعاد ويدفع العربون وياخد تأكيد، وانت تشوف كل الحجوزات وكل جنيه في شاشة واحدة.',
      gym: 'إحنا بنعمل صفحة حجز واشتراكات للجيمات والاستوديوهات: الأعضاء يحجزوا الكلاسات ويجددوا أونلاين، وانت تشوف كل حاجة في شاشة واحدة.',
      study: 'إحنا بنعمل صفحة حجز لأماكن المذاكرة والكوورك: الناس تحجز كرسي أو أوضة في ثواني، وانت تشوف كل الحجوزات والفلوس في شاشة واحدة.',
      clinic: 'إحنا بنعمل صفحة حجز للعيادات: المريض يختار المعاد مع الدكتور اللي عايزه، وانت تشوف اليوم كله في شاشة واحدة.',
      salon: 'إحنا بنعمل صفحة حجز للصالونات والباربر: العميل يختار الخدمة والمعاد، وانت تشوف اليوم كله في شاشة واحدة.',
      academy: 'إحنا بنعمل صفحة حجز للأكاديميات: الأهالي يحجزوا السيشنز ويدفعوا أونلاين، وانت تشوف كل مجموعة وكل دفعة في شاشة واحدة.',
      other: 'إحنا بنعمل صفحة حجز ولوحة تحكم بسيطة لأي مكان بياخد حجوزات.'
    },
    ask: '\nتحبوا أبعتلكم ديمو قصير تشوفوا بيشتغل إزاي؟',
    fu: n => 'أهلاً تاني 👋 حبيت أتأكد إن رسالتي عن الحجز الأونلاين لـ' + n + ' وصلتكم. أقدر أبعت ديمو دقيقة واحدة، من غير أي التزام.',
    det: (n, u) => 'ده شكلها ممكن يبقى إزاي عند ' + n + '، تقدر تجرب حجز من الناحيتين: ' + u + '\nلو عجبك، أظبطهالك باسمكم وتفاصيلكم.'
  }
};
function dmText(d, kind, l, raw) {
  const t = TPL[l || lang], nm = d.name;
  let s;
  if (kind === 'fu') s = t.fu(nm);
  else if (kind === 'det') s = t.det(nm, SITE + (FOR[d.kind] ? 'for/' + FOR[d.kind] + '/' : ''));
  else s = t.hi(nm) + (t.k[d.kind] || t.k.other) + t.ask;
  return raw ? s : s.replace(/\[\[|\]\]/g, '');
}
function markText(s) { return s.split(/(\[\[.*?\]\])/).map(p => p.startsWith('[[') ? h('mark', p.slice(2, -2)) : p); }

// ---------- sales board ----------
VIEWS.sales = v => {
  const kinds = Array.from(new Set(deals().map(d => d.kind)));
  const q = h('input.field', {type: 'search', placeholder: T.filter, value: S.f.q, 'aria-label': T.filter, oninput: e => { S.f.q = e.target.value; drawBoard(); }});
  v.append(h('div.bar', q,
    h('div.seg.kinds', {role: 'group'}, ['all'].concat(kinds).map(k => h('button', {type: 'button', 'aria-pressed': String(S.f.kind === k), onclick: () => { S.f.kind = k; render(); }}, k === 'all' ? T.allKinds : T.kinds[k]))),
    h('button.btn.sm', {type: 'button', 'aria-pressed': String(S.f.lost), onclick: () => { S.f.lost = !S.f.lost; render(); }}, S.f.lost ? ic('check') : null, T.showLost),
    h('div.sp'), h('small.mute.hide-s', T.dragHint),
    h('button.btn.sm#pickbtn', {type: 'button', 'aria-pressed': String(S.pickMode), title: T.pickTip, onclick: () => { S.pickMode = !S.pickMode; if (!S.pickMode) S.pick.clear(); pickUi(); }}, ic('check'), h('span', S.pick.size ? T.pickN(S.pick.size) : T.pick)),
    h('button.btn.pri.sm', {type: 'button', onclick: () => newDeal()}, ic('plus'), T.newDeal)));
  const bd = h('div.board#board'); v.append(bd); elastic(bd);
  drawBoard();
};
function pickUi() {
  $$('.kc').forEach(k => k.classList.toggle('picked', S.pick.has(k.dataset.id)));
  const b = $('#pickbtn'); if (b) { b.setAttribute('aria-pressed', String(S.pickMode || S.pick.size > 0)); b.lastChild.textContent = S.pick.size ? T.pickN(S.pick.size) : T.pick; }
}
function togglePick(d) { const id = String(d.id); S.pick.has(id) ? S.pick.delete(id) : S.pick.add(id); pickUi(); }
// rubber-band pull at the ends of the board on touch, springs back on release
function elastic(el) {
  let sx = 0, sy = 0, lock = null, edge = null, on = false;
  const dir = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  el.addEventListener('touchstart', e => { if (RM() || e.touches.length > 1 || $('.kc.ghost')) return; on = true; lock = null; edge = null; sx = e.touches[0].clientX; sy = e.touches[0].clientY; el.style.transition = 'none'; }, {passive: true});
  el.addEventListener('touchmove', e => {
    if (!on) return; if ($('.kc.ghost')) { el.style.transform = ''; on = false; return; }
    const x = e.touches[0].clientX, dx = x - sx, dy = e.touches[0].clientY - sy;
    if (lock === null && Math.hypot(dx, dy) > 8) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (lock !== 'x') return;
    const max = el.scrollWidth - el.clientWidth, sl = Math.abs(el.scrollLeft);
    const pastStart = sl <= 1 && dx * dir() > 0, pastEnd = sl >= max - 1 && dx * dir() < 0;
    if (!pastStart && !pastEnd) { edge = null; el.style.transform = ''; return; }
    if (edge === null) edge = x;
    const o = x - edge, m = Math.min(Math.abs(o), 260);
    el.style.transform = 'translateX(' + (Math.sign(o) * m * 0.3).toFixed(1) + 'px)';
  }, {passive: true});
  const end = () => { if (!on) return; on = false; el.style.transition = 'transform .5s cubic-bezier(.2,1.5,.4,1)'; el.style.transform = ''; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
function boardDeals() {
  const q = S.f.q.trim().toLowerCase();
  return deals().filter(d => (S.f.kind === 'all' || d.kind === S.f.kind) && (!q || (d.name + ' ' + (d.area || '') + ' ' + (d.notes || '')).toLowerCase().includes(q)));
}
function drawBoard() {
  const b = $('#board'); if (!b) return; clear(b);
  const list = boardDeals();
  STAGES.filter(s => s !== 'lost' || S.f.lost).forEach(s => {
    const ds = list.filter(d => d.stage === s).sort((a, b) => a.position - b.position || (a.dm_day || '').localeCompare(b.dm_day || ''));
    const tot = ds.reduce((x, d) => x + (+d.monthly_fee || 0), 0);
    const cards = h('div.cards');
    const lim = S.more[s] || 30;
    ds.slice(0, lim).forEach(d => cards.append(dealCard(d)));
    if (ds.length > lim) cards.append(h('button.btn.sm.ghost.more', {type: 'button', onclick: () => { S.more[s] = lim + 60; drawBoard(); }}, T.moreN(ds.length - lim)));
    if (!ds.length) cards.append(h('div.empty' + (S.colN[s] > 0 ? '.rise' : ''), {style: {padding: '14px 6px'}}, T.emptyBoard));
    S.colN[s] = ds.length;
    b.append(h('section.col', {'data-stage': s}, h('h2', h('i', {style: {background: SC[s]}}), T.stages[s], h('small', ds.length), tot ? h('em', egp(tot) + T.perMonth) : null), cards));
  });
}
function reachIcons(d) {
  const ig = safeUrl(d.instagram), wa = waLink(d.whatsapp);
  if (!ig && !wa) return null;
  const a = (u, cls, icon, label) => h('a.ri.' + cls, {href: u, target: '_blank', rel: 'noopener noreferrer', title: label, 'aria-label': label + ': ' + d.name, onclick: e => e.stopPropagation(), onpointerdown: e => e.stopPropagation(), draggable: 'false'}, ic(icon));
  return h('span.ris', ig && a(ig, 'ig', 'ig', T.openIgFull), wa && a(wa, 'wa', 'msg', T.openWaFull));
}
function dealCard(d) {
  const isDue = d.next_at && d.next_at <= today() && OPEN.includes(d.stage);
  const c = h('article.kc' + (S.pick.has(String(d.id)) ? '.picked' : ''), {tabindex: '0', 'data-id': d.id, onkeydown: e => { if (e.key === 'Enter') openDeal(d); else if (e.key === ' ' && (S.pickMode || S.pick.size)) { e.preventDefault(); togglePick(d); } }},
    h('div.n', kindIcon(d.kind), h('span', d.name)),
    h('div.m', d.area && h('span.chip', d.area.split(',')[0].slice(0, 24)),
      isDue ? h('span.chip.warn', ic('clock'), d.next_at < today() ? T.overdue : T.due) : d.next_at && OPEN.includes(d.stage) ? h('span.chip', relDay(d.next_at)) : null,
      d.stage === 'todo' && d.dm_day && h('span.chip', dayName(d.dm_day)),
      d.form_id && h('span.chip.blue', ic('form')),
      d.monthly_fee ? h('span.v', egp(d.monthly_fee)) : null,
      OPEN.includes(d.stage) && reachIcons(d)));
  dragify(c, d);
  return c;
}
let dragJust = false;
function dragify(card, d) {
  card.addEventListener('click', e => { if (dragJust) return; if (e.shiftKey || e.ctrlKey || e.metaKey || S.pickMode) { e.preventDefault(); togglePick(d); return; } if (S.pick.size) { S.pick.clear(); pickUi(); } openDeal(d); });
  card.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, pid = e.pointerId, touch = e.pointerType === 'touch';
    let ghost = null, timer = null, over = null, ox = 0, oy = 0, group = null;
    const begin = (x, y) => {
      const r = card.getBoundingClientRect(); ox = x - r.left; oy = y - r.top;
      group = S.pick.has(String(d.id)) && S.pick.size > 1 ? deals().filter(x => S.pick.has(String(x.id))) : null;
      ghost = card.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
      if (group) { ghost.classList.add('stack'); ghost.append(h('b.cnt', String(group.length))); group.forEach(x => { const k = $('.kc[data-id="' + CSS.escape(String(x.id)) + '"]'); if (k && k !== card) k.classList.add('gather'); }); }
      document.body.append(ghost);
      card.classList.add('drag'); place(x, y); if (navigator.vibrate && touch) navigator.vibrate(12);
    };
    const place = (x, y) => {
      ghost.style.left = (x - ox) + 'px'; ghost.style.top = (y - oy) + 'px';
      const el = document.elementFromPoint(x, y), col = el && el.closest('.col');
      if (over !== col) { over && over.classList.remove('over'); over = col; over && over.classList.add('over'); }
      const bd = $('#board'); if (bd) { const r = bd.getBoundingClientRect(); if (x > r.right - 40) bd.scrollLeft += 14; else if (x < r.left + 40) bd.scrollLeft -= 14; }
    };
    const block = ev => { if (ghost) ev.preventDefault(); };
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy);
      if (!ghost) { if (!touch && dist > 6) begin(ev.clientX, ev.clientY); else if (touch && dist > 10) end(); return; }
      ev.preventDefault(); place(ev.clientX, ev.clientY);
    };
    const end = async ev => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); document.removeEventListener('touchmove', block);
      if (!ghost) return;
      const col = over; ghost.remove(); card.classList.remove('drag'); over && over.classList.remove('over'); $$('.kc.gather').forEach(k => k.classList.remove('gather'));
      dragJust = true; setTimeout(() => { dragJust = false; }, 80);
      if (!col || !ev || ev.type === 'pointercancel') return;
      const stage = col.dataset.stage;
      const others = $$('.kc', col).filter(k => k !== card && !k.classList.contains('ghost'));
      const after = others.find(k => { const r = k.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
      const nd = after && dealById(after.dataset.id), idx = after ? others.indexOf(after) : -1;
      const prev = idx > 0 ? dealById(others[idx - 1].dataset.id) : null;
      let pos;
      if (nd) pos = prev ? (prev.position + nd.position) / 2 : nd.position - 1;
      else { const last = others.length ? dealById(others[others.length - 1].dataset.id) : null; pos = last ? last.position + 1 : 0; }
      if (group) {
        const move = group.filter(x => x.stage !== stage);
        for (let i = 0; i < move.length; i++) await setStage(move[i], stage, {position: pos + i * 0.001, quiet: true});
        S.pick.clear(); S.pickMode = false;
        if (move.length) toast(T.movedN(move.length, T.stages[stage])); render();
        return;
      }
      if (stage !== d.stage) await setStage(d, stage, {position: pos});
      else if (await save('deals', d, {position: pos})) drawBoard();
    };
    if (touch) timer = setTimeout(() => begin(sx, sy), 300);
    window.addEventListener('pointermove', mv, {passive: false}); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    document.addEventListener('touchmove', block, {passive: false});
  });
  card.addEventListener('contextmenu', e => { if (e.pointerType !== 'mouse') e.preventDefault(); });
}

// ---------- new place ----------
function newDeal(prefill) {
  const name = h('input.field', {required: true, maxlength: 200, value: (prefill && prefill.name) || ''});
  const kind = h('select.field', Object.keys(T.kinds).map(k => h('option', {value: k}, T.kinds[k])));
  kind.value = (prefill && prefill.kind) || 'padel';
  const area = h('input.field', {maxlength: 200, value: (prefill && prefill.area) || ''});
  const ig = h('input.field', {maxlength: 300, placeholder: 'instagram.com/...', value: (prefill && prefill.instagram) || ''});
  const phone = h('input.field', {maxlength: 40, inputmode: 'tel', value: (prefill && prefill.phone) || ''});
  const stage = h('select.field', STAGES.map(s => h('option', {value: s}, T.stages[s])));
  stage.value = (prefill && prefill.stage) || 'todo';
  const box = sheet(T.newDeal, h('form', {onsubmit: async e => {
    e.preventDefault(); if (!name.value.trim()) { name.focus(); return; }
    const top = deals().filter(d => d.stage === stage.value).reduce((m, d) => Math.min(m, d.position), 0);
    const row = Object.assign({name: name.value.trim(), kind: kind.value, area: area.value.trim() || null, instagram: ig.value.trim() || null, phone: phone.value.trim() || null, stage: stage.value, position: top - 1, dm_day: stage.value === 'todo' ? today() : null, next_at: stage.value === 'dmed' ? addDays(today(), 3) : null}, prefill && prefill.extra || {});
    try {
      const r = await DB.insert('deals', row); const d = r || Object.assign({id: 'tmp' + Date.now(), created_at: new Date().toISOString()}, row);
      D().deals.push(d); close(); toast(T.saved); render(); openDeal(d);
      if (prefill && prefill.after) prefill.after(d);
    } catch (x) { fail(x); }
  }},
    h('div.fields', h('div.full', h('label', T.newName), name), h('div', h('label', T.kind), kind), h('div', h('label', T.area), area),
      h('div', h('label', T.instagram), ig), h('div', h('label', T.phone), phone), h('div', h('label', T.status), stage)),
    h('div', {style: {display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '18px'}}, h('button.btn', {type: 'button', onclick: () => close()}, T.cancel), h('button.btn.pri', {type: 'submit'}, ic('plus'), T.create))));
  const close = box.close;
  setTimeout(() => name.focus(), 60);
}

// ---------- sheets ----------
const layers = [];
function sheet(title, body, opts = {}) {
  const prevFocus = document.activeElement;
  const scrim = h('div.scrim');
  const box = h('div.box' + (opts.wide ? '.wide' : ''), {role: 'dialog', 'aria-modal': 'true', 'aria-label': title},
    h('div.bh', h('h2', title), opts.head || null, h('button.btn.icon.sm', {type: 'button', 'aria-label': T.exit, onclick: () => close()}, ic('x'))), h('div.bb', body));
  const wrap = h('div.sheet', {onclick: e => { if (e.target === wrap) close(); }}, box);
  document.body.append(scrim, wrap);
  const layer = {close, el: wrap};
  layers.push(layer);
  function close() { scrim.remove(); wrap.remove(); const i = layers.indexOf(layer); if (i >= 0) layers.splice(i, 1); opts.onclose && opts.onclose(); if (prevFocus && prevFocus.focus) prevFocus.focus(); }
  return {close, box, body};
}
function confirmSheet(msg, yes, onYes) {
  // press and hold the red button ~1.2s; letting go early cancels. Keyboard and screen reader presses confirm at once.
  const hold = !RM();
  let tm = null, done = false;
  const fire = () => { if (done) return; done = true; s.close(); onYes(); };
  const fill = h('i.hfill');
  const stop = () => { clearTimeout(tm); tm = null; btn.classList.remove('holding'); };
  const btn = h('button.btn.pri.hold', {type: 'button', style: {background: 'var(--bad)', borderColor: 'var(--bad)'}, 'aria-describedby': hold ? 'hhint' : null,
    onpointerdown: e => { if (!hold || e.button > 0) return; e.preventDefault(); btn.classList.add('holding'); if (navigator.vibrate && e.pointerType === 'touch') navigator.vibrate(8); tm = setTimeout(() => { if (navigator.vibrate && e.pointerType === 'touch') navigator.vibrate(20); fire(); }, 1200); },
    onpointerup: stop, onpointerleave: stop, onpointercancel: stop, oncontextmenu: e => e.preventDefault(),
    onclick: e => { if (!hold || e.detail === 0) fire(); }}, fill, ic('trash'), h('span', yes));
  const s = sheet(T.del, h('div', h('p', {style: {marginTop: 0}}, msg), h('div', {style: {display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap'}}, hold ? h('small.mute#hhint', {style: {marginInlineEnd: 'auto'}}, T.holdHint) : null, h('button.btn', {type: 'button', onclick: () => s.close()}, T.cancel), btn)));
}

// ---------- client drawer ----------
let drawer = null;
function openDeal(d) {
  closeDrawer(true);
  const scrim = h('div.scrim', {onclick: () => closeDrawer()});
  const el = h('aside.drawer', {role: 'dialog', 'aria-modal': 'true', 'aria-label': d.name, tabindex: '-1'});
  document.body.append(scrim, el);
  drawer = {d, el, scrim, prev: document.activeElement};
  layers.push({close: () => closeDrawer(), el, drawer: true});
  drawDeal(); el.focus();
}
function closeDrawer(silent) {
  if (!drawer) return; drawer.el.remove(); drawer.scrim.remove();
  const i = layers.findIndex(l => l.drawer); if (i >= 0) layers.splice(i, 1);
  const p = drawer.prev; drawer = null; if (!silent && p && p.focus) p.focus();
}
function refreshDrawer() { if (drawer) { const d = dealById(drawer.d.id); if (!d) return closeDrawer(); drawer.d = d; const y = drawer.el.scrollTop; drawDeal(); drawer.el.scrollTop = y; } }
function drawDeal() {
  const d = drawer.d, el = clear(drawer.el);
  const field = (key, label, type, opts = {}) => {
    const inp = type === 'textarea' ? h('textarea.field', {maxlength: 5000, placeholder: opts.ph || ''}) : h('input.field', {type: type || 'text', maxlength: opts.max || 300, inputmode: opts.im});
    inp.value = d[key] == null ? '' : d[key];
    inp.addEventListener('change', async () => {
      let val = inp.value.trim(); if (type === 'number') val = val === '' ? null : Math.max(0, +val); else if (val === '') val = null;
      if (await save('deals', d, {[key]: val})) { toast(T.saved); if (['monthly_fee', 'name', 'instagram', 'whatsapp'].includes(key)) render(); }
    });
    return h('div' + (opts.full ? '.full' : ''), h('label', label), inp);
  };
  const kindSel = h('select.field', {onchange: async e => { if (await save('deals', d, {kind: e.target.value})) { render(); refreshDrawer(); } }}, Object.keys(T.kinds).map(k => h('option', {value: k}, T.kinds[k])));
  kindSel.value = d.kind;
  const planSel = h('select.field', {onchange: async e => {
    const p = plans().find(x => x.name === e.target.value);
    const patch = {plan: e.target.value || null}; if (p) { patch.setup_fee = +p.setup || null; patch.monthly_fee = +p.monthly || null; }
    if (await save('deals', d, patch)) { toast(T.saved); render(); refreshDrawer(); }
  }}, h('option', {value: ''}, T.none), plans().map(p => h('option', {value: p.name}, p.name)), d.plan && !plans().some(p => p.name === d.plan) ? h('option', {value: d.plan}, d.plan) : null);
  planSel.value = d.plan || '';
  const idx = STAGES.indexOf(d.stage);
  const stepper = h('div.stepper', {role: 'group', 'aria-label': T.status}, STAGES.filter(s => s !== 'lost').map((s, i) =>
    h('button', {type: 'button', class: d.stage === 'lost' ? '' : i < idx ? 'done' : i === idx ? 'cur' : '', 'aria-pressed': String(d.stage === s), onclick: () => setStage(d, s)}, T.stages[s])),
    h('button', {type: 'button', class: d.stage === 'lost' ? 'lost cur' : '', onclick: () => setStage(d, 'lost')}, T.stages.lost));
  const igU = safeUrl(d.instagram), webU = safeUrl(d.website);
  const qa = h('div.qa',
    igU && link(igU, T.openIg, 'sm', 'ig'), waLink(d.whatsapp) && link(waLink(d.whatsapp), T.openWa, 'sm.wa', 'msg'), webU && link(webU, T.openSite, 'sm', 'globe'),
    telLink(d.phone) && link(telLink(d.phone), T.call, 'sm', 'phone'),
    h('button.btn.sm', {type: 'button', onclick: () => copy(dmText(d, 'dm'))}, ic('copy'), T.copyDm),
    h('button.btn.sm', {type: 'button', onclick: () => copy(dmText(d, 'fu'))}, ic('copy'), T.copyFu),
    h('button.btn.sm', {type: 'button', onclick: () => copy(dmText(d, 'det'))}, ic('link'), T.copyDetails));
  // timeline
  const note = h('input.field', {placeholder: T.addNote, maxlength: 3000});
  const kindPick = h('select.field', {style: {width: 'auto'}, 'aria-label': T.logAs}, ['note', 'reply', 'call', 'meeting', 'dm', 'followup', 'demo', 'payment'].map(k => h('option', {value: k}, T.akinds[k])));
  const addNote = async e => { e.preventDefault(); const t = note.value.trim(); if (!t) return; note.value = ''; await logAct(d.id, kindPick.value, t); if (kindPick.value === 'reply' && d.stage === 'dmed') await setStage(d, 'replied', {quiet: true}); drawDeal(); render(); };
  const tl = h('div.tl');
  const acts = actsFor(d.id);
  acts.forEach(a => tl.append(h('div.tli', h('span.dot', {style: a.kind === 'stage' ? {color: 'var(--or)', borderColor: 'var(--or)'} : null}, ic(actIcon(a.kind))), h('div.b', h('small', (T.akinds[a.kind] || a.kind) + ' · ' + rel(a.at)), a.body && h('p', a.body)))));
  tl.append(h('div.tli', h('span.dot', ic('plus')), h('div.b', h('small', rel(d.created_at || new Date().toISOString())), h('p', T.newDeal))));
  const form = d.form_id && D().forms.find(f => f.id === d.form_id);
  const left = h('div',
    stepper, qa,
    d.stage === 'dmed' && d.notes && /auto|reply|wrote|رد/i.test(d.notes) ? h('div.fact-note', {style: {marginBottom: '14px'}}, ic('bell'), ' ', T.wroteBack) : null,
    form && h('div.card', {style: {marginBottom: '14px', padding: '12px 14px'}}, h('div.hd', {style: {marginBottom: '6px'}}, h('h3', ic('form'), T.fromForm), h('button.btn.xs', {type: 'button', onclick: () => { closeDrawer(); S.ib.tab = 'forms'; S.ib.sel = form.id; go('inbox'); }}, T.openForm)), h('div.pre', {style: {maxHeight: '160px'}}, form.summary || '')),
    h('div.card', h('div.fields',
      field('name', T.name, 'text', {max: 200}), h('div', h('label', T.kind), kindSel),
      field('area', T.area), field('contact_name', T.contact, 'text', {max: 200}),
      field('phone', T.phone, 'tel', {max: 40, im: 'tel'}), field('whatsapp', T.whatsapp, 'tel', {max: 40, im: 'tel'}),
      field('instagram', T.instagram), field('website', T.website),
      h('div', h('label', T.plan), planSel), field('next_at', T.nextAt, 'date'),
      field('setup_fee', T.setupFee + ' (' + T.egp + ')', 'number', {im: 'numeric'}), field('monthly_fee', T.monthlyFee + ' (' + T.egp + ')', 'number', {im: 'numeric'}),
      field('notes', T.notes, 'textarea', {full: true, ph: T.notesPh}))),
    h('h3', {style: {margin: '22px 0 8px', fontSize: '15px'}}, T.timeline),
    h('form.addnote', {onsubmit: addNote}, note, kindPick, h('button.btn.pri', {type: 'submit'}, T.add)),
    tl,
    h('div', {style: {marginTop: '26px'}}, h('button.btn.sm', {type: 'button', style: {color: 'var(--bad)'}, onclick: () => confirmSheet(T.delAsk, T.confirm, async () => {
      try { await DB.remove('deals', d.id); D().deals = D().deals.filter(x => x.id !== d.id); D().acts = D().acts.filter(a => a.deal_id !== d.id); closeDrawer(); toast(T.deleted); render(); } catch (x) { fail(x); }
    })}, ic('trash'), T.del)));
  const right = h('div.pv-wrap', h('div.phone', h('iframe', {src: PREVIEW[d.kind] || PREVIEW.other, title: T.preview, loading: 'lazy', sandbox: 'allow-scripts allow-same-origin allow-forms', referrerpolicy: 'no-referrer'})), h('p.cap', h('b', T.preview), h('br'), T.previewCap));
  el.append(
    h('div.dhead', avatar(d.name, d.kind, 44), h('div', {style: {minWidth: 0}}, h('h2', d.name), h('div', {style: {display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px'}}, h('span.chip', {style: {background: SC[d.stage] + '26', color: SC[d.stage]}}, T.stages[d.stage]), h('span.chip', T.kinds[d.kind] || d.kind), d.monthly_fee ? h('span.chip.ok', egp(d.monthly_fee) + T.perMonth) : null)),
      h('div.sp'), h('button.btn.icon.sm', {type: 'button', 'aria-label': T.exit, onclick: () => closeDrawer()}, ic('x'))),
    h('div.dbody', h('div.client', left, right)));
}

// ---------- focus outreach ----------
function openFocus() {
  const daily = +set('daily_dms') || 10;
  let q = queue(), i = 0, l = lang, sentNow = 0;
  const skipped = new Set();
  const prog = h('div.prog', h('i'));
  const cnt = h('b.num');
  const body = h('div.fb');
  const wrap = h('div.focus', {role: 'dialog', 'aria-modal': 'true', 'aria-label': T.focusTitle},
    h('div.fh', h('div.logo', 'tickly', h('b', 'HQ')), h('b.hide-s', T.focusTitle), prog, cnt, h('button.btn.sm', {type: 'button', onclick: () => close()}, ic('x'), T.exit)), body);
  document.body.append(wrap);
  const layer = {close: () => close(), el: wrap}; layers.push(layer);
  function close() { wrap.remove(); const k = layers.indexOf(layer); if (k >= 0) layers.splice(k, 1); render(); }
  function head() { const s = dmsOn(today()); prog.firstChild.style.width = Math.min(100, s / daily * 100) + '%'; cnt.textContent = s + ' / ' + daily; }
  function next() { q = queue().filter(d => !skipped.has(d.id)); draw(); }
  function draw() {
    head(); clear(body);
    const d = q[0];
    if (!d || dmsOn(today()) >= daily && sentNow > 0 && !q.length) return done();
    if (!d) return done();
    const igU = safeUrl(d.instagram);
    const txt = dmText(d, 'dm', l, true), plain = txt.replace(/\[\[|\]\]/g, '');
    const waU = waLink(d.whatsapp, plain);
    const segL = h('div.seg', ['ar', 'en'].map(x => h('button', {type: 'button', 'aria-pressed': String(l === x), onclick: () => { l = x; draw(); }}, x === 'ar' ? T.langAr : T.langEn)));
    body.append(h('div.fcard',
      h('div.place', avatar(d.name, d.kind, 56), h('div', {style: {minWidth: 0}}, h('h2', d.name), h('div.facts', {style: {marginTop: '6px'}}, h('span.chip', T.kinds[d.kind]), d.area && h('span.chip', d.area), d.dm_day && h('span.chip', dayName(d.dm_day)), h('span.chip.or', (dmsOn(today()) + 1) + ' ' + T.of + ' ' + daily)))),
      d.notes && h('div.fact-note', d.notes),
      h('div', {style: {display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '16px'}}, h('small.mute', T.personalise), segL),
      h('div.dmtext', {dir: l === 'ar' ? 'rtl' : 'ltr', lang: l}, markText(txt)),
      h('div.freach',
        igU && h('a.btn.ig', {href: igU, target: '_blank', rel: 'noopener noreferrer', onclick: () => { copy(plain); }}, ic('ig'), T.openIgFull, h('small', T.copiesMsg)),
        waU && h('a.btn.wa', {href: waU, target: '_blank', rel: 'noopener noreferrer'}, ic('msg'), T.openWaFull, h('small', T.msgFilled))),
      h('div.factions',
        h('button.btn.pri', {type: 'button', onclick: () => copy(plain)}, ic('copy'), T.copyDm),
        h('button.btn.ok', {type: 'button', onclick: async () => { sentNow++; await setStage(d, 'dmed', {quiet: true}); toast('✓ ' + d.name); next(); }}, ic('check'), T.markSent),
        h('button.btn', {type: 'button', onclick: () => { skipped.add(d.id); next(); }}, ic('clock'), T.skipFor),
        h('button.btn', {type: 'button', onclick: async () => { await setStage(d, 'lost', {quiet: true}); next(); }}, ic('x'), T.notFit))));
  }
  function done() {
    head(); clear(body);
    if (sentNow) confetti();
    body.append(h('div.fcard', h('div.done-big', h('b', sentNow ? '🔥 ' + dmsOn(today()) : '✓'), h('h2', {style: {margin: '10px 0'}}, q.length ? T.allDone : T.allDone), h('p.mute', q.length || sentNow ? T.allDoneSub : T.queueEmpty), h('button.btn.pri', {type: 'button', onclick: () => close()}, T.exit))));
  }
  draw();
}

// ---------- signed file links ----------
const urlCache = new Map(); let pend = [];
function signed(path) {
  if (!path) return Promise.resolve(null);
  if (!urlCache.has(path)) urlCache.set(path, new Promise(res => { pend.push([path, res]); if (pend.length === 1) setTimeout(flushSign, 0); }));
  return urlCache.get(path);
}
async function flushSign() {
  const batch = pend.splice(0, 200);
  try { const m = await DB.sign(batch.map(b => b[0])); batch.forEach(([p, r]) => { if (!m[p]) urlCache.delete(p); r(m[p] || null); }); }
  catch (e) { batch.forEach(([p, r]) => { urlCache.delete(p); r(null); }); if (e && e.auth) signedOut(); }
  if (pend.length) setTimeout(flushSign, 0);
}
setInterval(() => urlCache.clear(), 45 * 60000);
function cssUrl(u) { return 'url("' + String(u).replace(/["\\\n\r]/g, '') + '")'; }
function thumbInto(el, path) { if (!path || !el) return; signed(path).then(u => { if (u) el.style.backgroundImage = cssUrl(u); }); }
function dlHref(u, name) { return /^https:/.test(u) ? u + (u.includes('?') ? '&' : '?') + 'download=' + encodeURIComponent(name) : u; }
const extOf = n => (String(n).split('.').pop() || '').toLowerCase();
const baseName = p => String(p).split('/').pop().replace(/^[0-9a-z]{6,12}-/, '');
function ftype(name, mime) {
  const e = extOf(name); mime = mime || '';
  if (/^image\//.test(mime) || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif'].includes(e)) return 'image';
  if (/^video\//.test(mime) || ['mp4', 'mov', 'webm', 'm4v'].includes(e)) return 'video';
  if (e === 'pdf') return 'pdf';
  if (['html', 'htm'].includes(e)) return 'html';
  if (['txt', 'md', 'csv', 'json', 'js', 'css', 'xml', 'sql'].includes(e)) return 'text';
  return 'other';
}
const FT_COLOR = {pdf: '#e5484d', image: '#3e9b6e', video: '#7a5af8', html: '#ff5b24', text: '#5b7083', other: '#5b6170', zip: '#a07a2c', doc: '#2f6fe4', xls: '#1f8a4c', ppt: '#d4622a'};
function ftLabel(name, mime) {
  const e = extOf(name), t = ftype(name, mime);
  const c = e === 'zip' ? 'zip' : /^docx?$/.test(e) ? 'doc' : /^(xlsx?|csv)$/.test(e) ? 'xls' : /^pptx?$/.test(e) ? 'ppt' : t;
  return h('span.ft', {style: {background: FT_COLOR[c] || FT_COLOR.other}}, (e || '?').toUpperCase().slice(0, 4));
}
function bytes(n) { if (n == null) return ''; const u = ['B', 'KB', 'MB', 'GB']; let i = 0; n = +n; while (n >= 1024 && i < 3) { n /= 1024; i++; } return (i ? n.toFixed(n < 10 ? 1 : 0) : n) + ' ' + u[i]; }

// ---------- leads list (Instagram + WhatsApp only) ----------
VIEWS.reach = v => {
  S.rf = S.rf || {q: '', kind: 'all'};
  const all = deals().filter(d => d.stage !== 'lost');
  const ok = all.filter(reachable);
  const kinds = Array.from(new Set(ok.map(d => d.kind)));
  if (S.rf.kind !== 'all' && !kinds.includes(S.rf.kind)) S.rf.kind = 'all';
  const list = h('div.leads');
  const q = h('input.field', {type: 'search', placeholder: T.filter, value: S.rf.q, 'aria-label': T.filter, oninput: e => { S.rf.q = e.target.value; draw(); }});
  v.append(h('div.bar', q, h('div.seg.kinds', {role: 'group'}, ['all'].concat(kinds).map(k => h('button', {type: 'button', 'aria-pressed': String(S.rf.kind === k), onclick: () => { S.rf.kind = k; render(); }}, k === 'all' ? T.allKinds : T.kinds[k] || k)))),
    h('p.mute.reach-sub', T.reachSub(ok.length)), list);
  if (all.length > ok.length) v.append(h('p.mute.reach-foot', ic('info'), ' ', T.reachHidden(all.length - ok.length)));
  function draw() {
    clear(list);
    const qq = S.rf.q.trim().toLowerCase();
    const ds = ok.filter(d => (S.rf.kind === 'all' || d.kind === S.rf.kind) && (!qq || (d.name + ' ' + (d.area || '')).toLowerCase().includes(qq)))
      .sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) || String(a.name).localeCompare(String(b.name)));
    if (!ds.length) { list.append(h('div.empty', ic('users'), h('p', ok.length ? T.noResults : T.reachEmpty))); return; }
    ds.forEach(d => list.append(h('article.lr',
      h('button.lr-main', {type: 'button', onclick: () => openDeal(d), 'aria-label': d.name}, avatar(d.name, d.kind, 40),
        h('span.lr-t', h('b', d.name), h('small.mute', [T.kinds[d.kind] || d.kind, d.area && d.area.split(',')[0]].filter(Boolean).join(' · '))),
        h('span.chip', {style: {background: SC[d.stage] + '26', color: SC[d.stage]}}, T.stages[d.stage])),
      h('div.lr-b', link(d.instagram, T.openIg, 'sm.ig', 'ig'), link(waLink(d.whatsapp), T.openWa, 'sm.wa', 'msg')))));
  }
  draw();
};

// ---------- inbox ----------
function formKind(f) { const t = f.answers && f.answers.type; return T.kinds[t] ? t : 'other'; }
VIEWS.inbox = v => {
  const fs = forms(), ls = D().leads;
  const tabs = h('div.seg', {role: 'tablist'},
    h('button', {type: 'button', role: 'tab', 'aria-pressed': String(S.ib.tab === 'forms'), onclick: () => { S.ib.tab = 'forms'; S.ib.sel = null; render(); }}, T.formsTab, ' ', h('small.mute', fs.length)),
    h('button', {type: 'button', role: 'tab', 'aria-pressed': String(S.ib.tab === 'leads'), onclick: () => { S.ib.tab = 'leads'; S.ib.sel = null; render(); }}, T.leadsTab, ' ', h('small.mute', ls.length)));
  const list = S.ib.tab === 'forms' ? fs : ls;
  if (!S.ib.sel && list[0] && innerWidth > 1100) S.ib.sel = list[0].id;
  const sel = list.find(x => x.id === S.ib.sel);
  const ul = h('div.ilist');
  list.forEach(x => {
    const isNew = x.status === 'new' && !S.seen.has(x.id), when = x.submitted_at || x.created_at;
    const kind = S.ib.tab === 'forms' ? formKind(x) : 'other';
    const row = h('button.ii', {type: 'button', 'aria-current': String(x.id === S.ib.sel), onclick: () => { if (row.dataset.swiped) return; S.ib.sel = x.id; markSeen(x.id); render(); }},
      avatar(x.club_name || '?', kind, 38),
      h('div.t', h('b', h('span', x.club_name || '—'), x.is_sample ? h('span.chip', T.sample) : null), h('small', (x.contact_name || '') + (x.contact_name ? ' · ' : '') + rel(when)), h('small', S.ib.tab === 'forms' ? T.fstatus[x.status] || x.status : T.leadSt[x.status] || x.status)),
      isNew ? h('span.unread', {'aria-label': T.unseen}) : null);
    const tbl = S.ib.tab === 'forms' ? 'setup_forms' : 'leads';
    const [okS, noS] = S.ib.tab === 'forms' ? ['in_progress', 'archived'] : ['contacted', 'lost'];
    const lab = st => S.ib.tab === 'forms' ? T.fstatus[st] : T.leadSt[st];
    ul.append(swipeRow(row, {label: lab(okS), off: x.status === okS, run: () => save(tbl, x, {status: okS})}, {label: lab(noS), off: x.status === noS, run: () => save(tbl, x, {status: noS})}));
  });
  const wrap = h('div.inbox' + (sel ? '.open' : ''),
    h('div.ilist-wrap', h('div.card', {style: {padding: '12px'}}, h('div', {style: {marginBottom: '10px'}}, tabs), list.length ? ul : h('div.empty', ic('inbox'), T.inboxEmpty))),
    h('div.idetail', sel ? inboxDetail(sel) : h('div.card.empty', ic('inbox'), T.inboxEmpty)));
  if (sel) markSeen(sel.id);
  v.append(h('div.bar', h('h2', {style: {margin: 0, fontSize: '18px'}}, T.inboxTitle), h('div.sp'), link('../admin/', T.openAdmin, 'sm', 'ext')), wrap);
};
// touch only: drag a row sideways to reveal a quick status change; past the line it runs on release
function swipeRow(row, ok, no) {
  const sOk = h('span.sw-a.ok', ic('check'), h('span', ok.label)), sNo = h('span.sw-a.no', ic('x'), h('span', no.label));
  const wrap = h('div.swr', sOk, sNo, row);
  let sx = 0, sy = 0, dx = 0, lock = null, on = false;
  const dir = () => document.documentElement.dir === 'rtl' ? -1 : 1, LINE = 96;
  row.addEventListener('touchstart', e => { if (e.touches.length > 1) return; on = true; lock = null; dx = 0; sx = e.touches[0].clientX; sy = e.touches[0].clientY; row.style.transition = 'none'; }, {passive: true});
  row.addEventListener('touchmove', e => {
    if (!on) return;
    const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
    if (lock === null && Math.hypot(mx, my) > 8) lock = Math.abs(mx) > Math.abs(my) * 1.3 ? 'x' : 'y';
    if (lock !== 'x') return;
    e.preventDefault();
    const pos = mx * dir() > 0, act = pos ? ok : no;
    dx = act.off ? mx * 0.15 : mx;
    const a = Math.abs(dx), p = Math.min(1, a / LINE);
    row.style.transform = 'translateX(' + dx.toFixed(1) + 'px)';
    wrap.classList.toggle('show-ok', pos && !ok.off); wrap.classList.toggle('show-no', !pos && !no.off);
    [sOk, sNo].forEach(el => { el.style.opacity = p; el.style.transform = 'scale(' + (0.7 + 0.3 * p) + ')'; });
    wrap.classList.toggle('armed', a >= LINE && !act.off);
  }, {passive: false});
  const end = async () => {
    if (!on) return; on = false;
    const pos = dx * dir() > 0, act = pos ? ok : no, go = lock === 'x' && Math.abs(dx) >= LINE && !act.off;
    if (lock === 'x') { row.dataset.swiped = '1'; setTimeout(() => { delete row.dataset.swiped; }, 120); }
    row.style.transition = 'transform .35s cubic-bezier(.2,1.3,.4,1)'; row.style.transform = '';
    wrap.classList.remove('armed', 'show-ok', 'show-no'); [sOk, sNo].forEach(el => { el.style.opacity = 0; });
    if (go) { if (navigator.vibrate) navigator.vibrate(12); if (await act.run()) { toast(T.saved + ' · ' + act.label); render(); } }
  };
  row.addEventListener('touchend', end); row.addEventListener('touchcancel', end);
  return wrap;
}
function inboxDetail(x) {
  const isForm = S.ib.tab === 'forms';
  const phone = x.whatsapp || x.phone;
  const onBoard = D().deals.find(d => d.form_id === x.id || (d.name || '').trim().toLowerCase() === (x.club_name || '').trim().toLowerCase());
  const st = h('select.field', {style: {width: 'auto'}, 'aria-label': T.status, onchange: async e => { if (await save(isForm ? 'setup_forms' : 'leads', x, {status: e.target.value})) { toast(T.saved); render(); } }},
    (isForm ? ['new', 'in_progress', 'live', 'archived'] : ['new', 'contacted', 'won', 'lost']).map(s => h('option', {value: s}, isForm ? T.fstatus[s] : T.leadSt[s])));
  st.value = x.status;
  const kind = isForm ? formKind(x) : 'other';
  const details = isForm ? (x.summary || '') : Object.entries(x.details || {}).map(([k, v]) => k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v)).join('\n');
  const addBtn = onBoard
    ? h('button.btn.sm', {type: 'button', onclick: () => openDeal(onBoard)}, ic('board'), T.onBoard)
    : h('button.btn.pri.sm', {type: 'button', onclick: () => newDeal({name: x.club_name || '', kind, phone: phone || '', stage: 'meeting', extra: isForm ? {form_id: x.id, contact_name: x.contact_name || null, notes: (x.summary || '').slice(0, 4000) || null} : {contact_name: x.contact_name || null}, after: d => logAct(d.id, 'form', T.addedFromForm)})}, ic('plus'), T.addToBoard);
  return h('div.card',
    h('div', {style: {display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '14px'}},
      h('button.btn.icon.sm.only-m', {type: 'button', 'aria-label': T.prev, onclick: () => { S.ib.sel = null; render(); }}, ic(lang === 'ar' ? 'chr' : 'chl')),
      avatar(x.club_name || '?', kind, 46),
      h('div', {style: {minWidth: 0, flex: 1}}, h('h2', {style: {margin: 0, fontSize: '20px'}}, x.club_name || '—'), h('small.mute', (x.contact_name || '') + (x.contact_role ? ' · ' + x.contact_role : '') + ' · ' + rel(x.submitted_at || x.created_at))), st),
    h('div.qa',
      waLink(phone) && link(waLink(phone), T.openWa, 'sm.wa', 'msg'), telLink(phone) && link(telLink(phone), T.call, 'sm', 'phone'),
      phone && h('button.btn.sm', {type: 'button', onclick: () => copy(phone)}, ic('copy'), phone),
      addBtn),
    x.is_sample ? h('p.mute', {style: {fontSize: '13px'}}, T.sample) : null,
    h('h3', {style: {fontSize: '14px', margin: '18px 0 8px'}}, T.fullForm),
    h('div.pre', details || '—'));
}

// ---------- content calendar ----------
function postsOn(day) { return D().posts.filter(p => p.day === day).sort((a, b) => a.kind === 'post' ? -1 : 1); }
VIEWS.content = v => {
  const now = new Date();
  if (!S.cal.y) { S.cal.y = now.getFullYear(); S.cal.m = now.getMonth(); }
  const first = new Date(S.cal.y, S.cal.m, 1);
  const title = first.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {month: 'long', year: 'numeric'});
  const mv = n => { const d = new Date(S.cal.y, S.cal.m + n, 1); S.cal.y = d.getFullYear(); S.cal.m = d.getMonth(); render(); };
  const ms = iso(first), me = iso(new Date(S.cal.y, S.cal.m + 1, 0));
  const inMonth = D().posts.filter(p => p.day >= ms && p.day <= me);
  const done = inMonth.filter(p => p.status === 'posted').length;
  v.append(h('div.bar',
    h('div.seg', h('button', {type: 'button', 'aria-pressed': String(S.cal.mode === 'month'), onclick: () => { S.cal.mode = 'month'; render(); }}, ic('cal'), T.month), h('button', {type: 'button', 'aria-pressed': String(S.cal.mode === 'list'), onclick: () => { S.cal.mode = 'list'; render(); }}, ic('note'), T.list)),
    S.cal.mode === 'month' && h('div', {style: {display: 'flex', alignItems: 'center', gap: '6px'}},
      h('button.btn.icon.sm', {type: 'button', 'aria-label': T.prev, onclick: () => mv(-1)}, ic(lang === 'ar' ? 'chr' : 'chl')),
      h('b', {style: {minWidth: '130px', textAlign: 'center', fontSize: '15px'}}, title),
      h('button.btn.icon.sm', {type: 'button', 'aria-label': T.next, onclick: () => mv(1)}, ic(lang === 'ar' ? 'chl' : 'chr')),
      h('button.btn.sm', {type: 'button', onclick: () => { S.cal.y = now.getFullYear(); S.cal.m = now.getMonth(); render(); }}, T.today)),
    h('div.sp'),
    S.cal.mode === 'month' && inMonth.length ? h('span.chip.ok', ic('check'), done + ' / ' + inMonth.length + ' ' + T.posted) : null));
  if (!D().posts.length) { v.append(h('div.card.empty', ic('cal'), T.nothingYet)); return; }
  if (S.cal.mode === 'list') return agenda(v);
  const cal = h('div.cal');
  const start = addDays(ms, -first.getDay());
  for (let i = 0; i < 7; i++) cal.append(h('div.dh', T.days[i]));
  const weeks = Math.ceil((first.getDay() + new Date(S.cal.y, S.cal.m + 1, 0).getDate()) / 7);
  for (let i = 0; i < weeks * 7; i++) {
    const day = addDays(start, i), ps = postsOn(day), out = day < ms || day > me;
    const allDone = ps.length && ps.every(p => p.status !== 'planned');
    const ts = h('div.ts');
    ps.forEach(p => {
      const th = h('div.thumb' + (p.kind === 'story' ? '.st' : '') + (p.status === 'posted' ? '.posted' : p.status === 'skipped' ? '.skipped' : ''), {title: (p.format || T[p.kind]) + ' · ' + (p.time_label || '')}, p.status === 'posted' && h('span.tick', ic('check')));
      thumbInto(th, (p.thumbs || [])[0]); ts.append(th);
    });
    cal.append(h('div.day' + (out ? '.out' : '') + (day === today() ? '.today' : ''), {role: 'button', tabindex: ps.length ? '0' : '-1', 'aria-label': day,
      onclick: () => { if (ps.length === 1) openPost(ps[0]); else if (ps.length) openDay(day); },
      onkeydown: e => { if (e.key === 'Enter' && ps.length) (ps.length === 1 ? openPost(ps[0]) : openDay(day)); }},
      h('div.d', h('span', +day.slice(8)), allDone && day < today() && ps.some(p => p.status === 'posted') ? h('span', {style: {color: 'var(--ok)'}}, ic('check')) : ps.length && day < today() && ps.some(p => p.status === 'planned') ? h('span', {style: {color: 'var(--warn)'}, title: T.missed}, '•') : null),
      ts));
  }
  v.append(cal);
};
function agenda(v) {
  const t = today();
  const missed = D().posts.filter(p => p.day < t && p.status === 'planned' && p.day >= addDays(t, -14));
  const next = D().posts.filter(p => p.day >= t && p.day <= addDays(t, 13));
  const row = p => {
    const th = h('div.thumb' + (p.kind === 'story' ? '.st' : '.sq') + (p.status === 'posted' ? '.posted' : p.status === 'skipped' ? '.skipped' : ''), p.status === 'posted' && h('span.tick', ic('check')));
    thumbInto(th, (p.thumbs || [])[0]);
    return h('div.card.ag', {role: 'button', tabindex: '0', onclick: () => openPost(p), onkeydown: e => { if (e.key === 'Enter') openPost(p); }}, th,
      h('div', {style: {minWidth: 0}}, h('b', relDay(p.day) + ' · ' + (p.time_label || '')), h('div', {style: {fontWeight: 600}}, p.format || T[p.kind]), h('small.mute', {style: {display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}, (p.caption || p.howto || '').split('\n')[0])),
      h('span.chip' + (p.status === 'posted' ? '.ok' : p.status === 'skipped' ? '' : p.day < t ? '.warn' : '.or'), p.status === 'posted' ? T.posted : p.status === 'skipped' ? T.skipped : p.day < t ? T.missed : T.planned));
  };
  if (missed.length) v.append(h('h3', {style: {fontSize: '14px', margin: '6px 0 10px', color: 'var(--warn)'}}, T.missed), h('div.agenda', missed.map(row)));
  v.append(h('h3', {style: {fontSize: '14px', margin: '18px 0 10px'}}, T.upcoming), h('div.agenda', next.length ? next.map(row) : h('div.empty', T.nothingYet)));
}
function openDay(day) {
  const s = sheet(relDay(day), h('div.agenda', postsOn(day).map(p => {
    const th = h('div.thumb' + (p.kind === 'story' ? '.st' : '.sq')); thumbInto(th, (p.thumbs || [])[0]);
    return h('div.card.ag', {role: 'button', tabindex: '0', onclick: () => { s.close(); openPost(p); }}, th, h('div', h('b', p.format || T[p.kind]), h('br'), h('small.mute', p.time_label || '')), h('span.chip' + (p.status === 'posted' ? '.ok' : ''), p.status === 'posted' ? T.posted : T.planned));
  })));
}
function openPost(p) {
  const gal = h('div.gallery');
  const files = (p.files || []).filter(Boolean);
  files.forEach(path => {
    const name = baseName(path), t = ftype(name);
    const gi = h('div.gi', t === 'video' ? h('div', {style: {aspectRatio: p.kind === 'story' ? '9/16' : '4/5', display: 'grid', placeItems: 'center'}}, ic('video')) : h('div', {style: {aspectRatio: p.kind === 'story' ? '9/16' : '4/5'}}));
    gal.append(gi);
    signed(path).then(u => {
      if (!u) return;
      const media = t === 'video' ? h('video', {src: u, controls: true, playsinline: true, preload: 'metadata'}) : t === 'image' ? h('img', {src: u, alt: name, loading: 'lazy'}) : h('div', {style: {padding: '24px', textAlign: 'center'}}, ftLabel(name), h('p', name));
      clear(gi).append(media, h('a.btn.sm.icon', {href: dlHref(u, name), download: name, target: '_blank', rel: 'noopener', 'aria-label': T.download + ' ' + name, title: T.download}, ic('dl')));
    });
  });
  const statusChip = h('span.chip');
  const paint = () => { statusChip.className = 'chip ' + (p.status === 'posted' ? 'ok' : p.status === 'skipped' ? '' : 'or'); statusChip.textContent = p.status === 'posted' ? T.posted : p.status === 'skipped' ? T.skipped : T.planned; };
  paint();
  const setSt = async st => {
    if (await save('posts', p, {status: st, posted_at: st === 'posted' ? new Date().toISOString() : null})) {
      paint(); acts.replaceWith(acts = actions()); toast(st === 'posted' ? '✓ ' + T.posted : T.saved);
      if (st === 'posted' && p.kind === 'post') confetti();
      render();
    }
  };
  const actions = () => h('div', {style: {display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '18px'}},
    p.status !== 'posted' ? h('button.btn.ok', {type: 'button', onclick: () => setSt('posted')}, ic('check'), T.markPosted) : h('button.btn', {type: 'button', onclick: () => setSt('planned')}, ic('clock'), T.markPlanned),
    p.status !== 'skipped' && h('button.btn', {type: 'button', onclick: () => setSt('skipped')}, ic('x'), T.skip),
    files.length > 1 && h('button.btn', {type: 'button', onclick: async () => {
      for (const path of files) { const u = await signed(path); if (!u) continue; const a = h('a', {href: dlHref(u, baseName(path)), download: baseName(path), target: '_blank', rel: 'noopener'}); document.body.append(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 450)); }
      toast(T.dlNote);
    }}, ic('dl'), T.downloadAll + ' (' + files.length + ')'));
  let acts = actions();
  const body = h('div',
    h('div', {style: {display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px'}}, statusChip, h('span.chip', T[p.kind]), p.format && h('span.chip', p.format), h('span.chip', ic('clock'), relDay(p.day) + (p.time_label ? ' · ' + p.time_label : '')), p.where_to && h('span.chip.blue', p.where_to)),
    files.length ? gal : null,
    h('h3', {style: {fontSize: '14px', margin: '18px 0 8px', display: 'flex', alignItems: 'center', gap: '8px'}}, T.caption, h('div.sp', {style: {flex: 1}}), p.caption && h('button.btn.sm.pri', {type: 'button', onclick: () => copy(p.caption)}, ic('copy'), T.copyCaption)),
    h('div.cap-box', h('div.pre', {dir: 'auto'}, p.caption || T.noCaption)),
    p.howto && h('h3', {style: {fontSize: '14px', margin: '18px 0 8px'}}, T.howTo),
    p.howto && h('div.fact-note', p.howto),
    acts);
  sheet((p.format || T[p.kind]) + ' · ' + dayName(p.day), body, {wide: true});
}

// ---------- files vault ----------
function latestFiles() {
  const g = new Map();
  D().files.forEach(f => { const c = g.get(f.group_key); if (!c || f.version > c.version) g.set(f.group_key, f); });
  return Array.from(g.values());
}
const versionsOf = f => D().files.filter(x => x.group_key === f.group_key).sort((a, b) => b.version - a.version);
function allFolders() {
  const s = new Set();
  D().files.forEach(f => { const parts = (f.folder || '').split('/').filter(Boolean); parts.forEach((_, i) => s.add(parts.slice(0, i + 1).join('/'))); });
  S.extraFolders.forEach(f => { const parts = f.split('/'); parts.forEach((_, i) => s.add(parts.slice(0, i + 1).join('/'))); });
  return Array.from(s).sort((a, b) => a.localeCompare(b));
}
const childFolders = cur => allFolders().filter(f => cur ? f.startsWith(cur + '/') && !f.slice(cur.length + 1).includes('/') : !f.includes('/'));
const inFolder = (f, cur) => (f.folder || '') === cur || (f.folder || '').startsWith(cur + '/');
const fname = f => f.split('/').pop();
function slugify(s) { return (s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\w.\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'file').slice(0, 90); }
VIEWS.files = v => {
  const latest = latestFiles(), mode = S.vf.mode, cur = S.vf.folder;
  const nav = (m, folder) => { S.vf.mode = m; S.vf.folder = folder || ''; render(); };
  const tree = h('nav.tree', {'aria-label': T.vaultTitle},
    h('button', {type: 'button', 'aria-current': String(mode === 'all' && !cur), onclick: () => nav('all', '')}, ic('folder'), h('span', T.allFiles), h('small', latest.length)),
    h('button', {type: 'button', 'aria-current': String(mode === 'pinned'), onclick: () => nav('pinned')}, ic('pin'), h('span', T.pinned), h('small', latest.filter(f => f.pinned).length)),
    h('button', {type: 'button', 'aria-current': String(mode === 'recent'), onclick: () => nav('recent')}, ic('clock'), h('span', T.recentF)),
    h('div', {style: {height: '10px'}}),
    allFolders().map(f => { const depth = f.split('/').length - 1; return h('button', {type: 'button', style: {paddingInlineStart: (10 + depth * 14) + 'px'}, 'aria-current': String(mode === 'all' && cur === f), onclick: () => nav('all', f)}, ic('folder'), h('span', fname(f)), h('small', latest.filter(x => inFolder(x, f)).length)); }));
  const main = h('div');
  const crumbs = h('div.crumbs');
  if (mode === 'all') {
    crumbs.append(h('button', {type: 'button', onclick: () => nav('all', '')}, T.allFiles));
    const parts = cur ? cur.split('/') : [];
    parts.forEach((p, i) => { crumbs.append(h('span', '/')); crumbs.append(i === parts.length - 1 ? h('b', p) : h('button', {type: 'button', onclick: () => nav('all', parts.slice(0, i + 1).join('/'))}, p)); });
  } else crumbs.append(h('b', mode === 'pinned' ? T.pinned : T.recentF));
  const input = h('input', {type: 'file', multiple: true, hidden: true, onchange: e => { uploadFiles(Array.from(e.target.files || []), mode === 'all' ? cur : ''); e.target.value = ''; }});
  main.append(h('div.bar', crumbs, h('div.sp'),
    mode === 'all' && h('button.btn.sm', {type: 'button', onclick: newFolder}, ic('plus'), T.newFolder),
    h('button.btn.pri.sm', {type: 'button', onclick: () => input.click()}, ic('ul'), T.upload), input));
  const grid = h('div.fgrid');
  let list;
  if (mode === 'pinned') list = latest.filter(f => f.pinned);
  else if (mode === 'recent') list = latest.slice().sort((a, b) => (b.uploaded_at || '').localeCompare(a.uploaded_at || '')).slice(0, 40);
  else {
    childFolders(cur).forEach(f => grid.append(h('button.fc.folder', {type: 'button', onclick: () => nav('all', f)}, h('div.pv', ic('folder')), h('div.nm', h('b', fname(f)), h('small', T.fileCount(latest.filter(x => inFolder(x, f)).length))))));
    list = latest.filter(f => (f.folder || '') === cur);
  }
  list.sort((a, b) => (b.pinned - a.pinned) || a.name.localeCompare(b.name)).forEach(f => grid.append(fileCard(f)));
  if (!grid.children.length) main.append(h('div.card.empty', ic('folder'), T.filesEmpty, h('br'), h('small.mute', T.dropHere)));
  else main.append(grid);
  main.append(h('p.mute.hide-s', {style: {fontSize: '12.5px', marginTop: '16px'}}, ic('ul'), ' ', T.dropHere));
  v.append(h('div.vault', tree, main));
};
function fileCard(f) {
  const t = ftype(f.name, f.mime), vs = versionsOf(f).length;
  const pv = h('div.pv', t === 'image' ? null : ftLabel(f.name, f.mime), f.pinned && h('span.pin', ic('pin')), vs > 1 && h('span.vv.chip.or', 'v' + f.version), t === 'video' && h('div.play', {style: {position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff'}}, ic('play')));
  if (t === 'image') thumbInto(pv, f.path);
  return h('button.fc', {type: 'button', onclick: () => openFile(f), title: f.name}, pv, h('div.nm', h('b', f.name), h('small', bytes(f.size) + ' · ' + rel(f.uploaded_at))));
}
function openFile(f) {
  const t = ftype(f.name, f.mime);
  const box = h('div.prevbox', h('div.skel', {style: {width: '100%', height: '240px'}}));
  const fill = async () => {
    try {
      if (t === 'html' || t === 'text') {
        const txt = await DB.fetchText(f.path);
        clear(box).append(t === 'html' ? h('iframe', {sandbox: '', srcdoc: txt, title: f.name, referrerpolicy: 'no-referrer'}) : h('div.pre', {style: {width: '100%', maxHeight: '70vh', margin: 0}}, txt.slice(0, 200000)));
        return;
      }
      const u = await signed(f.path);
      if (!u) throw new Error('no link');
      if (t === 'image') clear(box).append(h('img', {src: u, alt: f.name}));
      else if (t === 'video') clear(box).append(h('video', {src: u, controls: true, playsinline: true, preload: 'metadata'}));
      else if (t === 'pdf') clear(box).append(h('iframe', {src: u, title: f.name}));
      else clear(box).append(h('div.empty', ftLabel(f.name, f.mime), h('p', T.noPreview), h('a.btn.pri', {href: dlHref(u, f.name), download: f.name, target: '_blank', rel: 'noopener'}, ic('dl'), T.download)));
    } catch (e) { clear(box).append(h('div.empty', T.loadFail)); }
  };
  fill();
  const vs = versionsOf(f);
  const s = sheet(f.name, h('div', box,
    h('div', {style: {display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px'}},
      h('button.btn.pri.sm', {type: 'button', onclick: async () => { const u = await signed(f.path); if (u) { const a = h('a', {href: dlHref(u, f.name), download: f.name, target: '_blank', rel: 'noopener'}); document.body.append(a); a.click(); a.remove(); } }}, ic('dl'), T.download),
      h('button.btn.sm', {type: 'button', onclick: async () => { try { const m = await DB.sign([f.path], {expires: 7 * 86400, fresh: true}); if (m[f.path]) { await copy(m[f.path]); toast(T.linkCopied); } } catch (e) { fail(e); } }}, ic('link'), T.copyLink),
      h('button.btn.sm', {type: 'button', onclick: async () => { if (await save('vault_files', f, {pinned: !f.pinned})) { toast(f.pinned ? T.pinned : T.saved); s.close(); render(); } }}, ic('pin'), f.pinned ? T.unpin : T.pin),
      h('button.btn.sm', {type: 'button', style: {color: 'var(--bad)'}, onclick: () => confirmSheet(T.delAsk + ' ' + f.name + (vs.length > 1 ? ' (v' + f.version + ')' : ''), T.delFile, async () => {
        try { await DB.removeFiles([f.path]); await DB.remove('vault_files', f.id); D().files = D().files.filter(x => x.id !== f.id); urlCache.delete(f.path); s.close(); toast(T.deleted); render(); } catch (e) { fail(e); }
      })}, ic('trash'), T.del)),
    h('dl.kv', {style: {marginTop: '16px', fontSize: '13.5px'}},
      h('dt', T.where), h('dd', f.folder || T.allFiles), h('dt', 'Size'), h('dd', bytes(f.size)), h('dt', T.version), h('dd', 'v' + f.version + ' · ' + rel(f.uploaded_at))),
    vs.length > 1 && h('div', h('h3', {style: {fontSize: '14px', margin: '18px 0 8px'}}, T.versions),
      h('div.list', vs.map(x => h('div.row', h('span.chip' + (x.id === f.id ? '.or' : ''), 'v' + x.version), h('div.t', h('b', x.id === f.id ? T.current : x.name), h('small', rel(x.uploaded_at) + ' · ' + bytes(x.size))),
        x.id !== f.id && h('button.btn.xs', {type: 'button', onclick: () => { s.close(); openFile(x); }}, ic('eye'), T.view)))))), {wide: true});
}
function newFolder() {
  const inp = h('input.field', {maxlength: 80, required: true});
  const s = sheet(T.newFolder, h('form', {onsubmit: e => {
    e.preventDefault(); const n = inp.value.trim().replace(/[\/\\]/g, '-'); if (!n) return;
    const f = (S.vf.folder ? S.vf.folder + '/' : '') + n;
    S.extraFolders.push(f); store.set('folders', S.extraFolders); s.close(); S.vf = {folder: f, mode: 'all'}; render();
  }}, h('label', T.folderName), inp, h('div', {style: {display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px'}}, h('button.btn', {type: 'button', onclick: () => s.close()}, T.cancel), h('button.btn.pri', {type: 'submit'}, T.create))));
  setTimeout(() => inp.focus(), 60);
}
let upBox = null;
async function uploadFiles(files, folder) {
  if (!files.length) return;
  if (!upBox) { upBox = h('div.uploads', {role: 'status'}, h('b', T.uploading), h('div.list')); document.body.append(upBox); }
  const list = upBox.querySelector('.list');
  for (const file of files) {
    const row = h('div.row', ftLabel(file.name, file.type), h('div.t', h('b', file.name), h('small', bytes(file.size))), h('span.chip', '…'));
    list.append(row);
    const chip = row.querySelector('.chip');
    if (file.size > 50 * 1024 * 1024) { chip.textContent = '> 50 MB'; chip.className = 'chip bad'; continue; }
    const group = (folder ? folder + '/' : '') + file.name;
    const prev = D().files.filter(x => x.group_key === group);
    const version = prev.reduce((m, x) => Math.max(m, x.version), 0) + 1;
    const path = 'files/' + (folder ? folder.split('/').map(slugify).join('/') + '/' : '') + Date.now().toString(36) + '-' + slugify(file.name);
    try {
      await DB.upload(path, file, file.type);
      const row2 = {path, folder: folder || '', name: file.name.slice(0, 300), size: file.size, mime: (file.type || '').slice(0, 120) || null, version, group_key: group.slice(0, 600)};
      const r = await DB.insert('vault_files', row2);
      D().files.push(r || Object.assign({id: 'tmp' + Date.now(), uploaded_at: new Date().toISOString(), pinned: false}, row2));
      chip.textContent = version > 1 ? 'v' + version : '✓'; chip.className = 'chip ok';
    } catch (e) { chip.textContent = '✕'; chip.className = 'chip bad'; console.error(e); if (e && e.auth) return signedOut(); }
  }
  toast(T.uploaded); render();
  clearTimeout(uploadFiles.t); uploadFiles.t = setTimeout(() => { if (upBox) { upBox.remove(); upBox = null; } }, 5000);
}
// drag & drop anywhere on the files page
let dropEl = null, dragDepth = 0;
window.addEventListener('dragenter', e => { if (!S.ready || S.view !== 'files' || !Array.from(e.dataTransfer.types || []).includes('Files')) return; e.preventDefault(); dragDepth++; if (!dropEl) { dropEl = h('div.drop', T.dropHere); document.body.append(dropEl); } });
window.addEventListener('dragover', e => { if (dropEl) e.preventDefault(); });
window.addEventListener('dragleave', () => { if (dropEl && --dragDepth <= 0) { dropEl.remove(); dropEl = null; dragDepth = 0; } });
window.addEventListener('drop', e => { if (!dropEl) return; e.preventDefault(); dropEl.remove(); dropEl = null; dragDepth = 0; uploadFiles(Array.from(e.dataTransfer.files || []), S.vf.mode === 'all' ? S.vf.folder : ''); });

// ---------- command palette ----------
function openPalette() {
  if ($('.pal')) return;
  const inp = h('input', {type: 'text', placeholder: T.search, 'aria-label': T.search, autocomplete: 'off', spellcheck: false});
  const ul = h('ul', {role: 'listbox'});
  const pal = h('div.pal', {onclick: e => { if (e.target === pal) close(); }}, h('div.box', {role: 'dialog', 'aria-modal': 'true', 'aria-label': T.search},
    h('div.in', ic('search'), inp, h('kbd', 'Esc')), ul,
    h('div.ft.hide-s', h('span', '↑↓ ' + T.navHint), h('span', '↵ ' + T.enterHint), h('span', 'Esc ' + T.exit))));
  const prev = document.activeElement;
  document.body.append(pal);
  const layer = {close: () => close(), el: pal}; layers.push(layer);
  function close() { pal.remove(); const i = layers.indexOf(layer); if (i >= 0) layers.splice(i, 1); if (prev && prev.focus) prev.focus(); }
  const actions = [
    [T.cmdGo + ' ' + T.home, 'home', () => go('home')], [T.cmdGo + ' ' + T.inbox, 'inbox', () => go('inbox')], [T.cmdGo + ' ' + T.sales, 'board', () => go('sales')], [T.cmdGo + ' ' + T.reach, 'users', () => go('reach')],
    [T.cmdGo + ' ' + T.content, 'cal', () => go('content')], [T.cmdGo + ' ' + T.files, 'folder', () => go('files')],
    [T.cmdNew, 'plus', () => newDeal()], [T.cmdFocus, 'zap', openFocus], [T.cmdUpload, 'ul', () => { go('files'); setTimeout(() => { const i = $('#view input[type=file]'); i && i.click(); }, 80); }],
    [T.cmdTheme, prefs.light ? 'moon' : 'sun', () => setTheme(!prefs.light)], [T.cmdLang, 'globe', () => setLang(lang === 'ar' ? 'en' : 'ar')],
    [T.cmdSettings, 'sliders', openSettings], [T.keysTitle, 'keyb', openKeys], [T.cmdOut, 'out', doSignOut]
  ].map(([label, icon, run]) => ({g: T.gActions, label, icon, run, hay: label}));
  const places = () => deals().map(d => ({g: T.gPlaces, label: d.name, sub: T.stages[d.stage] + (d.area ? ' · ' + d.area : ''), icon: d.kind, run: () => openDeal(d), hay: d.name + ' ' + (d.area || '') + ' ' + (d.instagram || '')}));
  const fms = () => forms().map(f => ({g: T.gForms, label: f.club_name || '—', sub: rel(f.submitted_at), icon: 'form', run: () => { S.ib.tab = 'forms'; S.ib.sel = f.id; go('inbox'); }, hay: (f.club_name || '') + ' ' + (f.contact_name || '') + ' ' + (f.whatsapp || '')}))
    .concat(D().leads.map(l => ({g: T.gForms, label: l.club_name || '—', sub: rel(l.created_at), icon: 'inbox', run: () => { S.ib.tab = 'leads'; S.ib.sel = l.id; go('inbox'); }, hay: (l.club_name || '') + ' ' + (l.contact_name || '')})));
  const fls = () => latestFiles().map(f => ({g: T.gFiles, label: f.name, sub: f.folder, icon: 'file', run: () => openFile(f), hay: f.name + ' ' + f.folder}));
  const pts = () => D().posts.map(p => ({g: T.gPosts, label: (p.format || T[p.kind]) + ' · ' + p.day, sub: (p.caption || '').split('\n')[0].slice(0, 60), icon: 'cal', run: () => openPost(p), hay: p.day + ' ' + (p.format || '') + ' ' + (p.caption || '')}));
  let items = [], sel = 0;
  const hl = (s, q) => { if (!q) return [s]; const i = s.toLowerCase().indexOf(q); return i < 0 ? [s] : [s.slice(0, i), h('mark', s.slice(i, i + q.length)), s.slice(i + q.length)]; };
  function draw() {
    const q = inp.value.trim().toLowerCase();
    if (!q) items = actions.slice(0, 8).concat(due().slice(0, 3).map(d => ({g: T.fuTitle, label: d.name, sub: relDay(d.next_at), icon: d.kind, run: () => openDeal(d)})));
    else {
      const m = x => x.hay.toLowerCase().includes(q);
      items = [].concat(places().filter(m).slice(0, 7), fms().filter(m).slice(0, 5), fls().filter(m).slice(0, 7), pts().filter(m).slice(0, 4), actions.filter(m).slice(0, 5));
    }
    sel = Math.min(sel, Math.max(0, items.length - 1));
    clear(ul); let g = null;
    if (!items.length) ul.append(h('li', {style: {cursor: 'default'}}, h('span.mute', T.noResults)));
    items.forEach((it, i) => {
      if (it.g !== g) { g = it.g; ul.append(h('div.gh', g)); }
      ul.append(h('li', {role: 'option', 'aria-selected': String(i === sel), onmousemove: () => { if (sel !== i) { sel = i; mark(); } }, onclick: () => runIt(i)},
        ic(P[it.icon] ? it.icon : 'other'), h('span', {style: {minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}, hl(it.label, q)), it.sub ? h('small.mute', {style: {overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '40%'}}, it.sub) : null, h('span.k', it.g === T.gActions ? '' : '')));
    });
  }
  function mark() { $$('li[role=option]', ul).forEach((li, i) => li.setAttribute('aria-selected', String(i === sel))); const c = $$('li[role=option]', ul)[sel]; c && c.scrollIntoView({block: 'nearest'}); }
  function runIt(i) { const it = items[i]; if (!it) return; close(); it.run(); }
  inp.addEventListener('input', () => { sel = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); runIt(sel); }
  });
  draw(); setTimeout(() => inp.focus(), 10);
}

// ---------- shortcuts ----------
function openKeys() {
  const k = (keys, label) => [h('span', keys.map((x, i) => [i ? ' ' : '', h('kbd', x)])), h('span', label)];
  sheet(T.keysTitle, h('div.keys', k(['Ctrl', 'K'], T.kOpen), k(['/'], T.kOpen), k(['g', 'h'], T.cmdGo + ' ' + T.home), k(['g', 'i'], T.cmdGo + ' ' + T.inbox), k(['g', 's'], T.cmdGo + ' ' + T.sales), k(['g', 'l'], T.cmdGo + ' ' + T.reach), k(['g', 'c'], T.cmdGo + ' ' + T.content), k(['g', 'f'], T.cmdGo + ' ' + T.files), k(['n'], T.kNew), k(['o'], T.cmdFocus), k(['?'], T.kHelp), k(['Esc'], T.kEsc)));
}
let gKey = 0;
document.addEventListener('keydown', e => {
  if (!S.ready) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); const p = $('.pal'); if (p) layers[layers.length - 1].close(); else openPalette(); return; }
  if (e.key === 'Escape') { const l = layers[layers.length - 1]; if (l) { e.preventDefault(); l.close(); } else if (S.pick.size || S.pickMode) { S.pick.clear(); S.pickMode = false; pickUi(); } return; }
  const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
  if (typing || e.ctrlKey || e.metaKey || e.altKey || layers.length) return;
  const k = e.key;
  if (Date.now() - gKey < 1200) { const m = {h: 'home', i: 'inbox', s: 'sales', l: 'reach', c: 'content', f: 'files'}[k]; gKey = 0; if (m) { e.preventDefault(); go(m); } return; }
  if (k === 'g') gKey = Date.now();
  else if (k === '/') { e.preventDefault(); openPalette(); }
  else if (k === 'n') { e.preventDefault(); newDeal(); }
  else if (k === 'o') { e.preventDefault(); openFocus(); }
  else if (k === '?') { e.preventDefault(); openKeys(); }
});

// ---------- settings ----------
function openSettings() {
  const prof = Object.assign({}, set('profile') || {}), g = goal();
  const name = h('input.field', {value: prof.name || '', maxlength: 60});
  const gm = h('input.field', {type: 'number', min: 0, value: g.monthly, inputmode: 'numeric'});
  const gs = h('input.field', {type: 'number', min: 0, value: g.stretch, inputmode: 'numeric'});
  const gb = h('input.field', {type: 'date', value: g.by});
  const dd = h('input.field', {type: 'number', min: 1, max: 60, value: +set('daily_dms') || 10, inputmode: 'numeric'});
  let pl = plans().map(p => Object.assign({}, p));
  const plBox = h('div');
  const drawPlans = () => { clear(plBox); pl.forEach((p, i) => plBox.append(h('div.two', {style: {marginBottom: '8px', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr) auto'}},
    h('input.field', {value: p.name || '', placeholder: T.planName, 'aria-label': T.planName, maxlength: 40, oninput: e => { p.name = e.target.value; }}),
    h('input.field', {type: 'number', min: 0, value: p.setup || '', placeholder: T.setupFee, 'aria-label': T.setupFee, oninput: e => { p.setup = +e.target.value || 0; }}),
    h('input.field', {type: 'number', min: 0, value: p.monthly || '', placeholder: T.monthlyFee, 'aria-label': T.monthlyFee, oninput: e => { p.monthly = +e.target.value || 0; }}),
    h('button.btn.icon.sm', {type: 'button', 'aria-label': T.del, onclick: () => { pl.splice(i, 1); drawPlans(); }}, ic('x'))))); plBox.append(h('button.btn.sm', {type: 'button', onclick: () => { pl.push({id: 'p' + Date.now(), name: '', setup: 0, monthly: 0}); drawPlans(); }}, ic('plus'), T.add)); };
  drawPlans();
  const toggle = (label, on, flip, extra) => { const b = h('button.tg', {type: 'button', role: 'switch', 'aria-checked': String(!!on), 'aria-label': label}); b.addEventListener('click', async () => { const v = await flip(b.getAttribute('aria-checked') !== 'true'); b.setAttribute('aria-checked', String(!!v)); }); return h('div.sw', h('span', label), extra || null, b); };
  const pf = (k, v) => { prefs[k] = v; store.set('prefs', prefs); return v; };
  const s = sheet(T.setTitle, h('div.set',
    h('h4', T.you), h('label', T.name), name,
    h('h4', T.goal), h('div.two', h('div', h('label', T.goalM), gm), h('div', h('label', T.goalS), gs), h('div', h('label', T.goalBy), gb)),
    h('div', {style: {marginTop: '10px', maxWidth: '200px'}}, h('label', T.dailyDms), dd),
    h('h4', T.plans), h('p.mute', {style: {fontSize: '12.5px', marginTop: 0}}, T.planName + ' · ' + T.setupFee + ' · ' + T.monthlyFee + ' (' + T.egp + ')'), plBox,
    h('div', {style: {display: 'flex', justifyContent: 'flex-end', marginTop: '16px'}}, h('button.btn.pri', {type: 'button', onclick: async () => {
      const goalV = {monthly: Math.max(1, +gm.value || 50000), stretch: Math.max(0, +gs.value || 0), by: gb.value || g.by};
      const plansV = pl.filter(p => (p.name || '').trim()).map(p => ({id: p.id || p.name, name: p.name.trim().slice(0, 40), setup: +p.setup || 0, monthly: +p.monthly || 0}));
      try {
        const st = D().settings;
        await DB.setSetting('profile', Object.assign(prof, {name: name.value.trim().slice(0, 60)})); st.profile = prof;
        await DB.setSetting('goal', goalV); st.goal = goalV;
        await DB.setSetting('daily_dms', Math.min(60, Math.max(1, +dd.value || 10))); st.daily_dms = Math.min(60, Math.max(1, +dd.value || 10));
        await DB.setSetting('plans', plansV); st.plans = plansV;
        toast(T.saved); s.close(); render();
      } catch (e) { fail(e); }
    }}, ic('check'), T.save)),
    h('h4', T.settings),
    toggle(T.sound, prefs.sound, v => pf('sound', v), h('button.btn.xs', {type: 'button', style: {marginInlineStart: 'auto'}, onclick: () => { const was = prefs.sound; prefs.sound = true; chime(); prefs.sound = was; }}, T.testSound)),
    toggle(T.notif, prefs.notif && 'Notification' in window && Notification.permission === 'granted', async v => { if (!v) return pf('notif', false); if (!('Notification' in window)) return false; const p = await Notification.requestPermission(); return pf('notif', p === 'granted'); }),
    !DEMO && toggle(T.samples, prefs.samples, v => { pf('samples', v); render(); return v; }),
    toggle(T.themeDark, !prefs.light, v => { setTheme(!v, {currentTarget: document.activeElement && document.activeElement.classList.contains('tg') ? document.activeElement : null}); return v; }),
    h('div.sw', h('span', T.lang), h('div.seg', ['ar', 'en'].map(x => h('button', {type: 'button', 'aria-pressed': String(lang === x), onclick: () => { s.close(); setLang(x); }}, x === 'ar' ? T.langAr : T.langEn)))),
    h('h4', T.install), h('p.mute', {style: {fontSize: '13px', margin: 0}}, T.installHow),
    installBtn && h('button.btn.sm', {type: 'button', style: {marginTop: '8px'}, onclick: async () => { installBtn.prompt(); installBtn = null; s.close(); }}, ic('dl'), T.install2),
    h('h4', T.keysTitle), h('button.btn.sm.hide-s', {type: 'button', onclick: () => { s.close(); openKeys(); }}, ic('keyb'), T.keysTitle),
    h('h4', T.fixTitle), h('p.mute', {style: {fontSize: '13px', margin: '0 0 8px'}}, T.fixHow), h('div', {style: {display: 'flex', gap: '8px', flexWrap: 'wrap'}}, fixBtn('sm'), h('button.btn.sm', {type: 'button', onclick: copyProblem}, ic('copy'), T.copyErr)),
    h('div', {style: {marginTop: '22px'}}, h('button.btn.sm', {type: 'button', onclick: doSignOut}, ic('out'), T.signOut))));
}
let installBtn = null;
function fixPage() { if (window.TKRescue) return window.TKRescue.fix(); location.reload(); }
function fixBtn(sz) { return h('button.btn' + (sz ? '.' + sz : ''), {type: 'button', onclick: fixPage}, ic('zap'), T.fixReload); }
function copyProblem() { const t = window.TKRescue ? window.TKRescue.details() : 'Tickly HQ ' + location.href; copy(t); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBtn = e; });

// ---------- live alerts ----------
let rt = null, notifCount = 0;
function onLive(ev) {
  const tbl = ev.table, rec = ev.record || {}, type = ev.type || ev.eventType;
  if (tbl === 'setup_forms' && type === 'INSERT') {
    if (D().forms.some(f => f.id === rec.id)) return;
    D().forms.unshift(rec); newAlert(rec, 'forms');
  } else if (tbl === 'leads' && type === 'INSERT') {
    if (D().leads.some(f => f.id === rec.id)) return;
    D().leads.unshift(rec); newAlert(rec, 'leads');
  } else if (tbl === 'deals') {
    if (type === 'DELETE') { const id = (ev.old_record || {}).id; D().deals = D().deals.filter(d => d.id !== id); }
    else if (rec.id) { const d = dealById(rec.id); if (d) Object.assign(d, rec); else D().deals.push(rec); }
    if (S.view === 'sales') drawBoard(); else if (S.view === 'home') render();
    refreshDrawer(); chrome();
    return;
  }
  if (['home', 'inbox'].includes(S.view) && !layers.length) render(); else chrome();
}
function newAlert(rec, tab) {
  chime(); notifCount++;
  const name = rec.club_name || '—';
  if (prefs.notif && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { const n = new Notification(T.newLead, {body: name, icon: 'icon-192.png', tag: 'tk-' + rec.id}); n.onclick = () => { window.focus(); S.ib.tab = tab; S.ib.sel = rec.id; go('inbox'); n.close(); }; } catch (e) {}
  }
  $$('.alert').forEach(a => a.remove());
  const al = h('div.alert', {role: 'alert'},
    h('div.ah', h('span.ic', {style: {color: 'var(--or)'}}, ic('bell')), h('b', T.newLead), h('div.sp', {style: {flex: 1}}), h('button.btn.icon.xs', {type: 'button', 'aria-label': T.later, onclick: () => al.remove()}, ic('x'))),
    h('p', h('b', name), (rec.contact_name ? ' · ' + rec.contact_name : ''), h('br'), h('small.mute', T.newLeadSub)),
    h('div.aa', h('button.btn.pri.sm', {type: 'button', onclick: () => { al.remove(); S.ib.tab = tab; S.ib.sel = rec.id; go('inbox'); }}, ic('eye'), T.view), h('button.btn.sm', {type: 'button', onclick: () => al.remove()}, T.later)));
  document.body.append(al);
  setTimeout(() => al.remove(), 20000);
}

// ---------- session, idle, boot ----------
let idleT = Date.now(), idleTimer = null;
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { idleT = Date.now(); unlockAudioOnce(); }, {passive: true}));
let audioOnce = false;
function unlockAudioOnce() { if (audioOnce) return; audioOnce = true; if (prefs.sound) unlockAudio(); }
function stopSession() { S.ready = false; if (rt) { rt.stop(); rt = null; } clearInterval(idleTimer); layers.slice().forEach(l => l.close()); closeDrawer(true); urlCache.clear(); }
function signedOut() { if (!S.ready && !$('.shell')) return; stopSession(); if (DB) DB.signOut(); renderLogin(T.ended); }
function doSignOut() { stopSession(); if (DB) DB.signOut(); if (DEMO) return; toast(T.signedOut); renderLogin(); }
function hashView() { const v = decodeURIComponent(location.hash.slice(1)); return !v ? 'home' : (VIEWS[v] && v !== 'notfound') ? v : 'notfound'; }
window.addEventListener('hashchange', () => { const v = hashView(); if (S.ready && v !== S.view) { layers.slice().forEach(l => l.close()); closeDrawer(true); S.view = v; render(); window.scrollTo(0, 0); const m = $('.main'); if (m) m.scrollTop = 0; } });
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
// one-time cleanup: the TikTok account was deleted on 31 Dec 2026, so planned posts no longer mention it
async function cleanTikTok() {
  const fix = t => t.replace(/Instagram \+ Facebook \+ TikTok/g, 'Instagram + Facebook').replace(/Facebook and TikTok: the video with music/g, 'Facebook: the video with music')
    .replace(/\((TikTok, Facebook|Facebook, TikTok)\)/g, '(Facebook)').replace(/ \+ TikTok\b/g, '').replace(/,? (and|or) TikTok\b/g, '').replace(/TikTok, /g, '');
  let ok = true, n = 0;
  for (const p of (D().posts || [])) {
    const patch = {};
    ['where_to', 'howto'].forEach(k => { if (p[k] && /tiktok/i.test(p[k])) { const v = fix(p[k]); if (v !== p[k]) patch[k] = v; } });
    if (!Object.keys(patch).length) continue;
    try { await DB.update('posts', p.id, patch); Object.assign(p, patch); n++; } catch (e) { ok = false; console.error(e); }
  }
  if (ok) store.set('noTikTok1', true);
  if (n && S.view === 'content') render();
}
async function boot() {
  applyPrefs();
  S.extraFolders = store.get('folders', []);
  if (DEMO && !DB) { await loadScript('demo.js?v=2'); DB = window.HQDB; }
  if (!DB || !DB.hasConfig()) return renderLogin(T.noDb);
  if (!DB.session()) return renderLogin();
  const app = clear($('#app'));
  app.append(h('div.boot.bsk', {'aria-busy': 'true'}, h('div.bsk-top', h('div.logo', 'tickly', h('b', 'HQ')), h('p.mute', {role: 'status'}, T.loading)),
    h('div.bsk-row', [0, 1, 2, 3].map(() => h('i.skel.bsk-k'))),
    h('div.bsk-board', [3, 2, 3, 1].map(n => h('div.bsk-col', h('i.skel.bsk-h'), Array.from({length: n}, () => h('i.skel.bsk-c')))))));
  try {
    if (!DEMO && !(await DB.isOwner())) { DB.signOut(); return renderLogin(T.notOwner); }
    S.data = await DB.loadAll();
  } catch (e) {
    console.error(e);
    if (e && e.auth) return renderLogin(T.ended);
    clear(app).append(h('div', {style: {minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '20px'}}, h('div', h('p', T.loadFail), h('button.btn.pri', {type: 'button', onclick: boot}, T.retry), ' ', fixBtn(), ' ', h('button.btn', {type: 'button', onclick: doSignOut}, T.signOut))));
    return;
  }
  S.ready = true;
  if (!DEMO && !store.get('noTikTok1', false)) cleanTikTok();
  S.view = hashView();
  shell(); render();
  if (!RM()) { app.classList.add('fadein'); setTimeout(() => app.classList.remove('fadein'), 500); }
  rt = DB.realtime(onLive, on => { S.live = !!on; chrome(); });
  idleT = Date.now();
  if (!DEMO) idleTimer = setInterval(() => { if (Date.now() - idleT > 30 * 60000) signedOut(); }, 30000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
})();

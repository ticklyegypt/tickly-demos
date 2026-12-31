/* Tickly home page: type switcher, "See yours now", before/after story, live demo and the setup studio. */
(function () {
'use strict';
const TK = window.TK, T = TK.TYPES, esc = TK.esc;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const root = document.documentElement;
const WA = '201555277994';
const KEY = 'tickly_start_v2';
const L = (a, e) => `<span class="ar">${a}</span><span class="en">${e}</span>`;
const store = {get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} }};
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- state ---------- */
const SWATCH = ['#1763a8', '#ff5b24', '#2f6b55', '#0e7490', '#9d3c6b', '#6d28d9', '#16181d', '#c8102e', '#d4a017'];
const DAYS = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];
const DAYN = {ar: ['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'], en: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']};
function blankHours(from, to, friOff) { const h = {}; DAYS.forEach(d => h[d] = {open: !(friOff && d === 'fri'), from, to}); return h; }
const fresh = () => ({type: 'padel', name: '', nameAr: '', nameEn: '', phone: '', color: '', colorSet: false, logo: '', resources: [], len: 0, lenOther: '',
  hp: '', hours: blankHours('08:00', '00:00'), area: '', maps: '', branches: 1, pay: [], deposit: '', cancel: '', contact: '', role: '', insta: '', staff: '', notes: '', pre: '', step: 0});
let S = fresh();
try { const o = JSON.parse(store.get(KEY) || 'null'); if (o && typeof o === 'object') S = Object.assign(fresh(), o); } catch (e) {}
if (!T[S.type]) S.type = 'padel';
const qp = new URLSearchParams(location.search);
const qt = qp.get('t'); if (qt && T[qt]) { S.type = qt; }
const save = () => { const c = Object.assign({}, S); store.set(KEY, JSON.stringify(c)); };

let lang = store.get('tickly_site_lang');
const ql = qp.get('lang'); if (ql === 'ar' || ql === 'en') lang = ql;
if (lang !== 'ar' && lang !== 'en') lang = 'ar';

const W = () => T[S.type][lang];
const col = () => TK.okColor(S.color) ? S.color : T[S.type].color;
const preview = () => ({type: S.type, name: (lang === 'ar' ? (S.nameAr || S.name) : (S.nameEn || S.name)) || S.name, color: col(), logo: S.logo, resources: S.resources, area: S.area, len: lenVal()});
const lenVal = () => S.len === -1 ? (+S.lenOther || 0) : S.len;

/* ---------- language ---------- */
function applyLang() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = root.dataset['t' + lang];
  $$('[data-wa-ar]').forEach(a => a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(a.dataset['wa' + (lang === 'ar' ? 'Ar' : 'En')]));
  placeholders();
  renderType(); renderStory(true); renderDemo(); renderEve(); renderSaver(true);
  if (studioOpen) renderStep();
}
function placeholders() { $$('[data-ph-ar]').forEach(i => i.placeholder = i.dataset['ph' + (lang === 'ar' ? 'Ar' : 'En')]); }
function toggleLang() { const go = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('tickly_site_lang', lang); applyLang(); }; if (window.TKSite) TKSite.lang(go); else go(); }
$('#lng').addEventListener('click', toggleLang);
document.addEventListener('click', e => { if (e.target.closest('[data-lng]')) toggleLang(); });

/* ---------- type switcher + hero ---------- */
const heroPhone = $('#hero-phone'), nm = $('#nm');
function renderType() {
  const w = W();
  $('#types').innerHTML = TK.ORDER.map(k => `<button type="button" class="tpill" data-t="${k}" aria-pressed="${k === S.type}">${TK.icon(k, 18)}${esc(T[k][lang].label)}</button>`).join('');
  $('#h1').innerHTML = `${esc(w.h1[0])}<em>${esc(w.h1[1])}</em>`;
  $('#lead').textContent = w.lead;
  root.style.setProperty('--tc', col());
  nm.value = S.name;
  $('#hcols').innerHTML = `<span>${lang === 'ar' ? 'اللون:' : 'Colour:'}</span>` + SWATCH.slice(0, 6).map(c => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-label="${c}" aria-pressed="${col() === c}"></button>`).join('');
  drawPhones();
}
function drawPhones() {
  const p = preview();
  TK.phone(heroPhone, p, lang);
  if (typeof evKey === 'string') renderEve();
  const sp = $('#st-phone'); if (studioOpen) TK.phone(sp, p, lang);
  if ($('#pk').classList.contains('open')) TK.phone($('#pk-phone'), p, lang);
}
function setType(k, keepColor) {
  if (!T[k]) return;
  S.type = k;
  if (!S.colorSet) S.color = '';
  S.resources = S.resources.filter(Boolean).length ? S.resources : [];
  save(); renderType(); renderStory(true);
  if (T[k].demo) demoKey = T[k].demo;
  renderDemo();
}
$('#types').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) setType(b.dataset.t); });
$('#hcols').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; S.color = b.dataset.c; S.colorSet = true; save(); renderType(); });
nm.addEventListener('input', () => { S.name = nm.value.slice(0, 60); save(); drawPhones(); });
nm.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); openStudio(0, true); } });
$('#make').addEventListener('click', e => { e.preventDefault(); openStudio(0, true); });
document.addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); openStudio(S.step || 0); } });

/* ---------- before / after story ---------- */
const story = $('#story'), chat = $('#chat');
let storyState = '';
function storyTxt() {
  return lang === 'ar' ? {
    b: {ph: 'من غير تيكلي', h: 'الخميس بليل. موبايلك مبيبطلش.', p: 'كله بيسأل نفس السؤال، وانت بترد واحد واحد والمكان فاضي.', m1: 'رسالة مستنية رد', m2: 'حجز اتأكّد'},
    a: {ph: 'مع تيكلي', h: 'نفس الليلة. الحجوزات بتيجي لوحدها.', p: 'الناس بتحجز وتدفع العربون من اللينك، والتأكيد بيوصلهم على واتساب. وانت قاعد.', m1: 'حجز جديد', m2: 'مكالمة'},
    chat: 'واتساب المكان', online: 'آخر ظهور من ساعتين', dash: 'حجوزات النهارده', k1: 'حجوزات', k2: 'مدفوع'
  } : {
    b: {ph: 'Without Tickly', h: "Thursday night. Your phone won't stop.", p: 'Everyone asks the same question, and you answer one by one while a slot sits empty.', m1: 'messages waiting', m2: 'bookings confirmed'},
    a: {ph: 'With Tickly', h: 'Same night. Bookings come in by themselves.', p: 'People book and pay the deposit from your link, and the WhatsApp confirmation goes out. You just watch.', m1: 'new bookings', m2: 'calls'},
    chat: 'Business WhatsApp', online: 'last seen 2 hours ago', dash: "Today's bookings", k1: 'Bookings', k2: 'Paid'
  };
}
function clockAt(f) { const mins = 18 * 60 + Math.round(f * 300 / 5) * 5, h = Math.floor(mins / 60), m = mins % 60; return TK.fmtTime(`${h}:${String(m).padStart(2, '0')}`, lang); }
function renderStory(force) {
  let p = 1;
  if (!story.classList.contains('static')) {
    const r = story.getBoundingClientRect(), span = story.offsetHeight - innerHeight;
    p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
  }
  const after = p >= .5, f = after ? (p - .5) * 2 : p * 2, t = storyTxt(), w = W(), s = after ? t.a : t.b;
  const n = after ? Math.min(w.done.length, Math.floor(f * (w.done.length + .5))) : Math.min(w.ask.length, 1 + Math.floor(f * w.ask.length));
  const key = [lang, S.type, after, n, Math.round(f * 60)].join('|');
  if (!force && key === storyState) return;
  const phaseChanged = !storyState || storyState.split('|')[2] !== String(after) || storyState.split('|')[1] !== S.type || storyState.split('|')[0] !== lang;
  storyState = key;
  story.classList.toggle('after', after);
  $('#ph').textContent = s.ph; $('#sh').textContent = s.h; $('#sp').textContent = s.p;
  $('#clk').textContent = clockAt(f);
  $('#m1l').textContent = s.m1; $('#m2l').textContent = s.m2;
  if (after) { $('#m1').textContent = n; $('#m2').textContent = '0'; }
  else { $('#m1').textContent = n * 3; $('#m2').textContent = n > 5 ? '1' : '0'; }
  if (after) {
    if (phaseChanged || !chat.querySelector('.dash')) chat.innerHTML = `<div class="dash" dir="${root.dir}"><div class="dash-h"><small>${esc(t.dash)}</small><b>${esc(preview().name)}</b></div><div class="dash-k"><div><b class="k1">0</b><small>${esc(t.k1)}</small></div><div><b class="k2">0</b><small>${esc(t.k2)}</small></div></div><div class="dash-l"></div></div>`;
    const list = chat.querySelector('.dash-l'), have = list.children.length;
    for (let i = have; i < n; i++) list.insertAdjacentHTML('beforeend', `<div class="bk"><i></i><span>${esc(w.done[i])}</span><em>${lang === 'ar' ? 'مدفوع' : 'Paid'}</em></div>`);
    while (list.children.length > n) list.lastChild.remove();
    chat.querySelector('.k1').textContent = n; chat.querySelector('.k2').textContent = n;
  } else {
    if (phaseChanged || !chat.querySelector('.chat')) chat.innerHTML = `<div class="chat" dir="${root.dir}"><div class="chat-h"><span class="av">${esc(Array.from(preview().name)[0] || 'T')}</span><span><b>${esc(t.chat)}</b><small>${esc(t.online)}</small></span><span class="un">0</span></div><div class="chat-b"></div></div>`;
    const body = chat.querySelector('.chat-b'), have = body.children.length;
    for (let i = have; i < n; i++) {
      const call = i === 4;
      const txt = call ? (lang === 'ar' ? '📞 مكالمة فايتة' : '📞 Missed call') : w.ask[i % w.ask.length];
      body.insertAdjacentHTML('beforeend', `<div class="msg${call ? ' call' : ''}">${esc(txt)}<small>${clockAt(Math.min(1, i / w.ask.length))}</small></div>`);
    }
    while (body.children.length > n) body.lastChild.remove();
    chat.querySelector('.un').textContent = n * 3;
  }
}
if (reduce) story.classList.add('static');
let raf = 0;
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderStory(); }); }, {passive: true});
addEventListener('resize', () => renderStory(true));

/* ---------- live demo ---------- */
const DEMOS = ['padel', 'gym', 'study'];
let demoKey = T[S.type].demo || 'padel', demoOn = false;
function demoUrl(k, embed) { return `demo/${k}/?lang=${lang}${embed ? '&embed=1' : ''}`; }
function renderDemo() {
  $('#dtabs').innerHTML = DEMOS.map(k => `<button type="button" class="tpill" role="tab" data-dk="${k}" aria-pressed="${k === demoKey}" aria-selected="${k === demoKey}">${TK.icon(k, 18)}${esc(T[k][lang].label)}</button>`).join('');
  $('#full').href = demoUrl(demoKey, false);
  const dn = $('#dname'); if (dn) dn.textContent = T[demoKey][lang].label;
  const soon = $('#soon');
  if (!T[S.type].demo) { soon.hidden = false; soon.textContent = lang === 'ar' ? `ديمو ${T[S.type].ar.short} جاي قريب. نفس الفكرة بالظبط، والصفحة اللي فوق هي شكلها.` : `A ${T[S.type].en.short.toLowerCase()} demo is coming soon. It works the same way, and the page at the top shows how it looks.`; }
  else soon.hidden = true;
  if (demoOn) { const f = $('#dscr iframe'); const u = demoUrl(demoKey, true); if (f && f.dataset.u !== u) { f.src = u; f.dataset.u = u; } }
}
function startDemo() {
  demoOn = true; const u = demoUrl(demoKey, true);
  $('#dscr').innerHTML = `<iframe title="Tickly demo" src="${u}" data-u="${u}" loading="lazy"></iframe>`;
}
$('#dtabs').addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (!b) return; demoKey = b.dataset.dk; if (!demoOn) startDemo(); renderDemo(); });
$('#dscr').addEventListener('click', e => { if (e.target.closest('#dstart')) startDemo(); });

/* ---------- busy evening, both sides ---------- */
const NAMES = {ar: ['عمر', 'مريم', 'كريم', 'نور', 'يوسف', 'سلمى', 'أحمد', 'ليلى', 'مازن', 'هنا', 'زياد', 'فريدة', 'آدم', 'رنا', 'سيف', 'دينا', 'علي', 'جنى'],
  en: ['Omar', 'Mariam', 'Karim', 'Nour', 'Youssef', 'Salma', 'Ahmed', 'Laila', 'Mazen', 'Hana', 'Ziad', 'Farida', 'Adam', 'Rana', 'Seif', 'Dina', 'Ali', 'Jana']};
const EV_START = 16 * 60, EV_END = 23 * 60, EV_MS = 15000, EV_HOLD = 3500;
const evC = $('#ev-cust'), evO = $('#ev-own'), evBtn = $('#ev-play');
let ev = null, evT0 = 0, evP = 0, evRun = false, evVis = false, evRaf = 0, evShown = -1, evKey = '';
function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function evBuild() {
  const w = W(), p = preview(), res = (p.resources || []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 3);
  const list = res.length >= 3 ? res : res.concat(w.res).slice(0, 3);
  const times = T[S.type].times.slice(0, 6), cells = [];
  times.forEach((t, ti) => list.forEach((r, ri) => cells.push({ti, ri})));
  const seed = S.type + '|' + lang;
  cells.sort((a, b) => hsh(seed + a.ti + ':' + a.ri) - hsh(seed + b.ti + ':' + b.ri));
  const n = Math.max(1, cells.length - 2), names = NAMES[lang];
  const evs = cells.slice(0, n).map((c, i) => ({ti: c.ti, ri: c.ri, who: names[(i + hsh(S.type)) % names.length],
    at: EV_START + Math.round((i + .6 + (hsh(seed + i) % 40) / 100) * (EV_END - EV_START - 20) / n), late: i % 4 === 2}));
  return {list, times, evs, total: cells.length};
}
function evClock(m) { m = Math.min(EV_END, Math.max(EV_START, Math.round(m / 5) * 5)); return TK.fmtTime(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, lang); }
function evDraw(force) {
  const key = [lang, S.type, preview().name, col(), (S.resources || []).join('|')].join('#');
  if (!ev || key !== evKey) { ev = evBuild(); evKey = key; force = true; }
  const now = EV_START + evP * (EV_END - EV_START);
  let n = 0; while (n < ev.evs.length && ev.evs[n].at <= now) n++;
  $('#ev-clk').textContent = evClock(now);
  $('#ev-bar').style.width = (evP * 100).toFixed(1) + '%';
  if (!force && n === evShown) return;
  const fresh1 = n > evShown && evShown >= 0 ? n - 1 : -1; evShown = n;
  const p = preview(), c = col(), fg = TK.okColor(c) && lumOf(c) > .55 ? '#15171c' : '#ffffff', w = W(), dir = lang === 'ar' ? 'rtl' : 'ltr';
  const booked = {}; ev.evs.slice(0, n).forEach((e, i) => booked[e.ti + ':' + e.ri] = i);
  const head = `<div class="r"><span></span>${ev.list.map(r => `<span>${esc(r)}</span>`).join('')}</div>`;
  const rows = ev.times.map((t, ti) => `<div class="r"><span>${TK.fmtTime(t, lang)}</span>${ev.list.map((r, ri) => { const b = booked[ti + ':' + ri]; return b != null ? `<span class="ev-c b${b === fresh1 ? ' new' : ''}">${esc(Array.from(ev.evs[b].who)[0])}</span>` : `<span class="ev-c">+</span>`; }).join('')}</div>`).join('');
  const last = n ? ev.evs[n - 1] : null;
  const line = e => `${esc(e.who)} · ${esc(ev.list[e.ri])} · ${TK.fmtTime(ev.times[e.ti], lang)}`;
  const tonight = lang === 'ar' ? 'النهارده بليل' : 'Tonight';
  evC.innerHTML = `<div class="ev" lang="${lang}" dir="${dir}" style="--c:${c};--cf:${fg}"><div class="ev-hd"><b>${esc(p.name)}</b><small>${esc(tonight)} · ${esc(w.unit)}</small></div><div class="ev-g">${head}${rows}</div>
<div class="ev-toast${fresh1 >= 0 ? ' show' : ''}"><i>✓</i><span>${last ? (lang === 'ar' ? 'اتحجز: ' : 'Booked: ') + line(last) : ''}</span></div></div>`;
  const paid = ev.evs.slice(0, n).filter((e, i) => !e.late || n - i > 2).length;
  const rowsO = ev.evs.slice(0, n).map((e, i) => ({e, i})).reverse().slice(0, 6).map(({e, i}) => {
    const ok = !e.late || n - i > 2;
    return `<div class="ow-r${i === fresh1 ? ' new' : ''}"><i>${esc(Array.from(e.who)[0])}</i><span><b>${esc(e.who)}</b><small>${esc(ev.list[e.ri])} · ${TK.fmtTime(ev.times[e.ti], lang)}</small></span><em class="${ok ? 'ok' : 'wait'}">${ok ? (lang === 'ar' ? 'العربون ✓' : 'Deposit ✓') : (lang === 'ar' ? 'مستني العربون' : 'Deposit due')}</em></div>`;
  }).join('') || `<div class="ow-r"><span><small>${lang === 'ar' ? 'لسه مفيش حجوزات النهارده' : 'No bookings yet today'}</small></span></div>`;
  evO.innerHTML = `<div class="ev" lang="${lang}" dir="${dir}" style="--c:${c};--cf:${fg}"><div class="ow-hd"><small>${lang === 'ar' ? 'لوحة التحكم · النهارده' : 'Dashboard · Today'}</small><b>${esc(p.name)}</b></div>
<div class="ow-k"><div><b>${n}</b><small>${lang === 'ar' ? 'حجوزات' : 'Bookings'}</small></div><div class="pay"><b>${paid}</b><small>${lang === 'ar' ? 'عربون وصل' : 'Deposits in'}</small></div><div><b>${ev.total - n}</b><small>${lang === 'ar' ? 'مواعيد فاضية' : 'Free slots'}</small></div></div>
<div class="ow-l">${rowsO}</div></div>`;
}
function lumOf(hex) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const AGAIN = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
function evBtnDraw() {
  const end = evP >= 1, l = end ? (lang === 'ar' ? 'شغّل الليلة تاني' : 'Play the evening again') : evRun ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (lang === 'ar' ? 'تشغيل' : 'Play');
  evBtn.innerHTML = end ? AGAIN : evRun ? PAUSE : PLAY; evBtn.setAttribute('aria-label', l); evBtn.title = l;
}
function evTick(ts) {
  evRaf = 0; if (!evRun) return;
  if (!evT0) evT0 = ts - evP * EV_MS;
  const el = ts - evT0;
  if (el >= EV_MS + EV_HOLD) { evP = 0; evT0 = ts; evShown = -1; }
  else evP = Math.min(1, el / EV_MS);
  evDraw(false);
  evRaf = requestAnimationFrame(evTick);
}
function evPlay(on) {
  evRun = on && !reduce; evT0 = 0;
  if (evRun && !evRaf) evRaf = requestAnimationFrame(evTick);
  if (!evRun && evRaf) { cancelAnimationFrame(evRaf); evRaf = 0; }
  evBtnDraw();
}
let evUser = null; // null = follow the screen, false = the person paused
evBtn.addEventListener('click', () => {
  if (evP >= 1 || reduce) { evP = 0; evShown = -1; evDraw(true); if (reduce) { evP = 1; evDraw(true); evBtnDraw(); return; } evUser = null; evPlay(true); return; }
  evUser = evRun ? false : null; evPlay(!evRun);
});
if (reduce) { evP = 1; }
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(x => { evVis = x.isIntersecting; if (evUser !== false) evPlay(evVis); }), {threshold: .35}).observe($('#evening'));
else evPlay(true);
function renderEve(force) { evDraw(force !== false); evBtnDraw(); }

/* ---------- time you get back ---------- */
const svR = $('#sv-r'), SV_MIN = 4, SV_MSG = 3;
let svShown = null, svAnim = 0;
function svVals(b) { const h = b * SV_MIN * 7 / 60; return {b, h, d: h * 52 / 12 / 8, m: b * SV_MSG * 7}; }
function svFmt(v, dec) { return dec ? (Math.round(v * 10) / 10).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}) : Math.round(v).toLocaleString('en-US'); }
function svPaint(v) { $('#sv-n').textContent = Math.round(v.b); $('#sv-h').textContent = svFmt(v.h, true); $('#sv-d').textContent = svFmt(v.d, false); $('#sv-m').textContent = svFmt(v.m, false); }
function renderSaver(jump) {
  const b = +svR.value, to = svVals(b);
  svR.style.setProperty('--p', ((b - +svR.min) / (+svR.max - +svR.min) * 100) + '%');
  svR.setAttribute('aria-valuetext', lang === 'ar' ? `${b} حجز في اليوم، ${svFmt(to.h, true)} ساعة في الأسبوع` : `${b} bookings a day, ${svFmt(to.h, true)} hours a week`);
  if (jump || reduce || !svShown) { svShown = to; svPaint(to); return; }
  const from = svShown, t0 = performance.now();
  cancelAnimationFrame(svAnim);
  const step = t => { const k = Math.min(1, (t - t0) / 350), e = 1 - Math.pow(1 - k, 3), cur = {}; Object.keys(to).forEach(x => cur[x] = from[x] + (to[x] - from[x]) * e); cur.b = to.b; svShown = cur; svPaint(cur); if (k < 1) svAnim = requestAnimationFrame(step); else svShown = to; };
  svAnim = requestAnimationFrame(step);
}
svR.addEventListener('input', () => renderSaver());

/* ---------- reveal on scroll ---------- */
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), {rootMargin: '0px 0px -8% 0px'});
  $$('.rv').forEach(el => io.observe(el));
} else $$('.rv').forEach(el => el.classList.add('in'));

/* ======================= STUDIO (setup form) ======================= */
const studio = $('#studio'), body = $('#st-body'), main = $('#st-main');
let studioOpen = false, pushed = false, sending = false, done = null;
const STEPS = 7; // 0..5 questions, 6 review
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }
function openStudio(step, fromHero) {
  if (fromHero) { S.name = nm.value.trim().slice(0, 60); }
  done = null;
  S.step = Math.max(0, Math.min(STEPS - 1, step || 0)); save();
  studioOpen = true; studio.classList.add('open'); document.body.classList.add('studio-open');
  if (location.hash !== '#start') { history.pushState({tk: 1}, '', '#start'); pushed = true; }
  renderStep(fromHero ? 'phone' : null);
}
function closeStudio(fromPop) {
  if (!studioOpen) return;
  studioOpen = false; studio.classList.remove('open'); document.body.classList.remove('studio-open'); $('#pk').classList.remove('open');
  if (!fromPop) { if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
  renderType();
}
$('#st-x').addEventListener('click', () => closeStudio());
addEventListener('popstate', () => { if (location.hash !== '#start') { pushed = false; closeStudio(true); } else if (!studioOpen) openStudio(S.step || 0); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#pk').classList.contains('open')) $('#pk').classList.remove('open'); else if (studioOpen) closeStudio(); } });
$('#st-peek').addEventListener('click', () => { $('#pk').classList.add('open'); TK.phone($('#pk-phone'), preview(), lang); });
$('#pk-x').addEventListener('click', () => $('#pk').classList.remove('open'));
$('#pk').addEventListener('click', e => { if (e.target.id === 'pk') $('#pk').classList.remove('open'); });

const ar = () => lang === 'ar';
const chip = (attr, val, on, label, extra) => `<button type="button" class="chip" ${attr}="${esc(val)}" aria-pressed="${!!on}"${extra || ''}>${label}</button>`;
const fld = (label, inner, hint) => `<div class="fld"><span class="lb">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</span>${inner}</div>`;
const inp = (id, val, ph, type, extra) => `<input class="in" id="${id}" type="${type || 'text'}" value="${esc(val)}" placeholder="${esc(ph || '')}"${extra || ''}>`;

const PRESETS = [
  {k: 'all', ar: 'كل يوم من 8 الصبح لـ 12 بليل', en: 'Every day, 8 AM to midnight', h: () => blankHours('08:00', '00:00')},
  {k: 'week', ar: 'السبت للخميس 9 ص لـ 10 م، الجمعة أجازة', en: 'Sat to Thu 9 AM to 10 PM, Friday off', h: () => blankHours('09:00', '22:00', true)},
  {k: '24', ar: 'مفتوح 24 ساعة', en: 'Open 24 hours', h: () => blankHours('00:00', '00:00')},
  {k: 'custom', ar: 'مواعيد مختلفة لكل يوم', en: 'Different hours each day', h: null}
];
const PAYS = [['cash', 'كاش في المكان', 'Cash at the place'], ['instapay', 'إنستاباي', 'InstaPay'], ['wallet', 'فودافون كاش أو محفظة', 'Vodafone Cash or a wallet'], ['card', 'كارت', 'Card']];
const DEPS = [['none', 'من غير عربون', 'No deposit'], ['part', 'عربون جزء من السعر', 'Part of the price'], ['full', 'الدفع كله مقدّم', 'Pay it all upfront']];
const CANS = [['24', 'لحد 24 ساعة قبلها', 'Up to 24 hours before'], ['6', 'لحد 6 ساعات قبلها', 'Up to 6 hours before'], ['3', 'لحد 3 ساعات قبلها', 'Up to 3 hours before'], ['no', 'مفيش إلغاء مجاني', 'No free cancellation']];
const ROLES = [['owner', 'صاحب المكان', 'Owner'], ['manager', 'مدير', 'Manager'], ['staff', 'من الفريق', 'Staff']];
const LENS = [30, 45, 60, 90, 120];
const lbl = arr => (k) => { const x = arr.find(a => a[0] === k); return x ? x[ar() ? 1 : 2] : ''; };

function normPhone(v) {
  let d = String(v || '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[^\d+]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3); else if (d.startsWith('0020')) d = '0' + d.slice(4); else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return d;
}
const phoneOk = v => /^01[0125]\d{8}$/.test(normPhone(v));
const mapsOk = v => !v || /^https:\/\/(maps\.app\.goo\.gl|goo\.gl|(www\.)?google\.[a-z.]+|maps\.google\.[a-z.]+)\//i.test(v.trim());

const TITLES = [
  ['يلا نبدأ', "Let's start"], ['شكل صفحتك', 'How your page looks'], ['الناس بتحجز إيه؟', 'What do people book?'],
  ['المواعيد والمكان', 'Hours and place'], ['الدفع والإلغاء', 'Payments and cancelling'], ['عنك', 'About you'], ['راجع وابعت', 'Check and send']
];
const SUBS = [
  ['3 حاجات بس. لو مستعجل، ابعت وإحنا هنكلمك.', "Just 3 things. In a hurry? Send it and we'll call you."],
  ['اسم مكانك بالعربي والإنجليزي، واللوجو، واللون.', 'Your name in Arabic and English, your logo and a colour.'],
  ['اكتب اللي عندك: ملاعب، كلاسات، غرف، خدمات. وكام دقيقة الحجز الواحد.', 'Write what you have: courts, classes, rooms, services. And how long one booking is.'],
  ['اختار مواعيد جاهزة أو اكتب مواعيدك. وفين المكان.', 'Pick ready-made hours or set your own. And where you are.'],
  ['ممكن تغيّر كل ده بعدين.', 'You can change all of this later.'],
  ['عشان نعرف نكلّم مين.', 'So we know who to talk to.'],
  ['بص على كل حاجة. تقدر ترجع تعدّل أي جزء.', 'Look everything over. You can go back and change any part.']
];

function renderStep(focus) {
  const st = S.step, w = W();
  $('#st-bar').style.width = done ? '100%' : ((st + 1) / STEPS * 100) + '%';
  const nodes = $('#st-nodes'); if (nodes) nodes.innerHTML = Array.from({length: STEPS}, (_, i) => `<b class="${done || i <= st ? 'on' : ''}${!done && i === st ? ' now' : ''}" style="inset-inline-start:${((i + 1) / STEPS * 100).toFixed(2)}%"></b>`).join('');
  $('#st-nav').hidden = !!done;
  if (done) { body.innerHTML = thanksHtml(); main.scrollTop = 0; drawPhones(); return; }
  let h = `<div class="st-step"><span class="st-count">${ar() ? `خطوة ${st + 1} من ${STEPS}` : `Step ${st + 1} of ${STEPS}`}</span><h2>${TITLES[st][ar() ? 0 : 1]}</h2><p class="sub">${SUBS[st][ar() ? 0 : 1]}</p>`;
  if (st === 0) {
    h += fld(ar() ? 'نوع المكان' : 'Kind of place', `<div class="tgrid">${TK.ORDER.map(k => `<button type="button" class="tcard" data-t="${k}" aria-pressed="${k === S.type}">${TK.icon(k, 24)}${esc(T[k][lang].label)}</button>`).join('')}</div>`);
    h += fld(ar() ? 'اسم المكان' : "Your place's name", inp('f-name', S.name, w.sample, 'text', ' maxlength="60" autocomplete="organization" required') + '<div class="err" id="e-name"></div>');
    h += fld(ar() ? 'رقم الواتساب' : 'WhatsApp number', inp('f-phone', S.phone, '01xxxxxxxxx', 'tel', ' inputmode="tel" maxlength="20" autocomplete="tel" dir="ltr" required') + '<div class="err" id="e-phone"></div>', ar() ? 'هنكلّمك عليه' : "we'll message you here");
  } else if (st === 1) {
    h += `<div class="g2">${fld(ar() ? 'الاسم بالعربي' : 'Name in Arabic', inp('f-nameAr', S.nameAr, ar() ? 'مثلاً: ' + T[S.type].ar.sample : 'e.g. ' + T[S.type].ar.sample, 'text', ' maxlength="60" dir="rtl"'))}${fld(ar() ? 'الاسم بالإنجليزي' : 'Name in English', inp('f-nameEn', S.nameEn, 'e.g. ' + T[S.type].en.sample, 'text', ' maxlength="60" dir="ltr"'))}</div>`;
    h += fld(ar() ? 'اللوجو' : 'Logo', `<div class="logo-up"><span class="lp" id="lp">${S.logo && TK.LOGO_RX.test(S.logo) ? `<img src="${S.logo}" alt="">` : (ar() ? 'مفيش لوجو' : 'No logo')}</span><span style="display:flex;gap:8px;flex-wrap:wrap"><label class="filebtn">${ar() ? 'ارفع صورة' : 'Upload a picture'}<input type="file" id="f-logo" accept="image/png,image/jpeg,image/webp"></label>${S.logo ? `<button type="button" class="chip" id="logo-rm">${ar() ? 'شيل' : 'Remove'}</button>` : ''}</span></div>`, ar() ? '(اختياري، تقدر تبعته بعدين)' : '(optional, you can send it later)');
    h += fld(ar() ? 'لون صفحتك' : 'Page colour', `<div class="colrow">${SWATCH.map(c => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-label="${c}" aria-pressed="${col() === c}"></button>`).join('')}<label class="cc" title="${ar() ? 'لون تاني' : 'Another colour'}"><input type="color" id="f-color" value="${col()}"></label></div>`);
  } else if (st === 2) {
    const list = S.resources.length ? S.resources : [''];
    h += fld(esc(w.unit), `<div id="res">${list.map((r, i) => `<div class="lrow"><input class="in" data-ri="${i}" value="${esc(r)}" placeholder="${esc(w.resPh)}" maxlength="50"><button type="button" class="rm" data-rr="${i}" aria-label="Remove">×</button></div>`).join('')}</div><button type="button" class="add" id="res-add">+ ${ar() ? 'زوّد ' + w.unit1 : 'Add a ' + w.unit1}</button>`, ar() ? '(لو سبتها فاضية بنكمّلها معاك)' : '(leave empty and we fill it in with you)');
    h += fld(ar() ? 'مدة الحجز الواحد' : 'One booking lasts', `<div class="chips">${LENS.map(n => chip('data-len', n, S.len === n, ar() ? `${n} دقيقة` : `${n} min`)).join('')}${chip('data-len', -1, S.len === -1, ar() ? 'حاجة تانية' : 'Other')}</div>${S.len === -1 ? `<div style="margin-top:10px;max-width:220px">${inp('f-lenOther', S.lenOther, ar() ? 'كام دقيقة؟' : 'How many minutes?', 'number', ' min="5" max="600" inputmode="numeric"')}</div>` : ''}`);
  } else if (st === 3) {
    h += fld(ar() ? 'مواعيد الشغل' : 'Opening hours', `<div class="chips">${PRESETS.map(p => chip('data-pre', p.k, S.pre === p.k, ar() ? p.ar : p.en)).join('')}</div>${S.pre === 'custom' ? daysHtml() : ''}`);
    h += `<div class="g2">${fld(ar() ? 'المنطقة' : 'Area', inp('f-area', S.area, ar() ? 'مثلاً: التجمع الخامس' : 'e.g. New Cairo', 'text', ' maxlength="80"'))}${fld(ar() ? 'عدد الفروع' : 'Branches', inp('f-branches', S.branches, '1', 'number', ' min="1" max="20" inputmode="numeric"'))}</div>`;
    h += fld(ar() ? 'لينك جوجل ماب' : 'Google Maps link', inp('f-maps', S.maps, 'https://maps.app.goo.gl/…', 'url', ' maxlength="300" dir="ltr"') + '<div class="err" id="e-maps"></div>', ar() ? '(اختياري)' : '(optional)');
  } else if (st === 4) {
    h += fld(ar() ? 'الناس بتدفع إزاي؟' : 'How do people pay?', `<div class="chips">${PAYS.map(p => chip('data-pay', p[0], S.pay.includes(p[0]), ar() ? p[1] : p[2])).join('')}</div>`, ar() ? '(اختار أكتر من واحدة)' : '(pick any)');
    h += fld(ar() ? 'العربون' : 'Deposit', `<div class="chips">${DEPS.map(p => chip('data-dep', p[0], S.deposit === p[0], ar() ? p[1] : p[2])).join('')}</div>`);
    h += fld(ar() ? 'الإلغاء المجاني' : 'Free cancelling', `<div class="chips">${CANS.map(p => chip('data-can', p[0], S.cancel === p[0], ar() ? p[1] : p[2])).join('')}</div>`);
  } else if (st === 5) {
    h += `<div class="g2">${fld(ar() ? 'اسمك' : 'Your name', inp('f-contact', S.contact, ar() ? 'مثلاً: أحمد' : 'e.g. Ahmed', 'text', ' maxlength="80" autocomplete="name"'))}${fld(ar() ? 'إنستجرام المكان' : "Place's Instagram", inp('f-insta', S.insta, '@', 'text', ' maxlength="60" dir="ltr"'))}</div>`;
    h += fld(ar() ? 'انت مين في المكان؟' : 'Your role', `<div class="chips">${ROLES.map(p => chip('data-role', p[0], S.role === p[0], ar() ? p[1] : p[2])).join('')}</div>`);
    h += fld(ar() ? 'كام واحد في الفريق هيستخدم اللوحة؟' : 'How many on your team will use the dashboard?', inp('f-staff', S.staff, ar() ? 'مثلاً: 3' : 'e.g. 3', 'number', ' min="0" max="200" inputmode="numeric" style="max-width:220px"'));
    h += fld(ar() ? 'حاجة عايز تقولها لنا؟' : 'Anything else we should know?', `<textarea id="f-notes" maxlength="1500" placeholder="${ar() ? 'مثلاً: عندنا أسعار مختلفة بالليل' : 'e.g. We have different prices at night'}">${esc(S.notes)}</textarea>`, ar() ? '(اختياري)' : '(optional)');
  } else if (st === 6) {
    h += `<div class="review">${reviewItems().map(([s, t, v]) => `<div class="rv-i"><div><b>${t}</b><span>${esc(v) || '—'}</span></div><button type="button" data-go="${s}">${ar() ? 'عدّل' : 'Edit'}</button></div>`).join('')}</div>`;
    h += `<p class="mute" style="margin-top:18px;font-size:15px">${ar() ? `هنكلّمك على واتساب على ${esc(normPhone(S.phone))}.` : `We'll message you on WhatsApp at ${esc(normPhone(S.phone))}.`}</p><div class="err" id="e-send"></div>`;
  }
  h += '</div>';
  body.innerHTML = h;
  $('#st-back').style.visibility = st === 0 ? 'hidden' : 'visible';
  const nx = $('#st-next');
  nx.innerHTML = st === STEPS - 1 ? (sending ? L('بيتبعت…', 'Sending…') : L('ابعت', 'Send')) : L('التالي', 'Next');
  nx.disabled = sending;
  // quick send under step 0
  if (st === 0) body.insertAdjacentHTML('beforeend', `<p style="margin-top:22px"><button type="button" class="quick" id="st-quick" style="background:none;border:0;color:var(--mute);text-decoration:underline;cursor:pointer;font-size:15px;padding:6px 0">${ar() ? 'مستعجل؟ ابعت دول بس واحنا هنكمّل معاك في مكالمة' : "In a hurry? Send just these and we'll do the rest on a call"}</button></p>`);
  drawPhones();
  if (focus === 'phone') { const f = $(S.name ? '#f-phone' : '#f-name'); if (f) setTimeout(() => f.focus({preventScroll: true}), 60); }
  main.scrollTop = 0;
}
function daysHtml() {
  return `<div class="days">${DAYS.map((d, i) => { const x = S.hours[d] || {open: true, from: '09:00', to: '22:00'}; return `<div class="day${x.open ? '' : ' off'}"><b>${DAYN[lang][i]}</b><label class="tg"><input type="checkbox" data-dopen="${d}"${x.open ? ' checked' : ''}>${ar() ? 'مفتوح' : 'Open'}</label><input class="in t" type="time" data-dfrom="${d}" value="${esc(x.from)}" aria-label="from"><input class="in t" type="time" data-dto="${d}" value="${esc(x.to)}" aria-label="to"></div>`; }).join('')}</div>`;
}
function hoursText() {
  const p = PRESETS.find(x => x.k === S.pre);
  if (p && p.k !== 'custom') return ar() ? p.ar : p.en;
  if (S.pre !== 'custom') return '';
  return DAYS.map((d, i) => { const x = S.hours[d]; return `${DAYN[lang][i]}: ${x.open ? TK.fmtTime(x.from, lang) + ' – ' + TK.fmtTime(x.to, lang) : (ar() ? 'مقفول' : 'closed')}`; }).join('\n');
}
function reviewItems() {
  const res = S.resources.map(s => s.trim()).filter(Boolean);
  const len = lenVal();
  return [
    [0, ar() ? 'المكان' : 'Place', `${S.name} · ${T[S.type][lang].label}\n${normPhone(S.phone)}`],
    [1, ar() ? 'الشكل' : 'Look', [S.nameAr, S.nameEn].filter(Boolean).join(' / ') + (S.logo ? (ar() ? '\nفيه لوجو' : '\nLogo added') : '')],
    [2, W().unit, res.join('، ').replace(/، /g, ar() ? '، ' : ', ') + (len ? `\n${ar() ? 'الحجز' : 'Booking'}: ${len} ${ar() ? 'دقيقة' : 'min'}` : '')],
    [3, ar() ? 'المواعيد والمكان' : 'Hours and place', [hoursText(), S.area, S.branches > 1 ? (ar() ? `${S.branches} فروع` : `${S.branches} branches`) : '', S.maps].filter(Boolean).join('\n')],
    [4, ar() ? 'الدفع' : 'Payments', [S.pay.map(lbl(PAYS)).join(ar() ? '، ' : ', '), lbl(DEPS)(S.deposit), S.cancel ? (ar() ? 'إلغاء مجاني: ' : 'Free cancelling: ') + lbl(CANS)(S.cancel) : ''].filter(Boolean).join('\n')],
    [5, ar() ? 'عنك' : 'About you', [S.contact, lbl(ROLES)(S.role), S.insta, S.staff ? (ar() ? `${S.staff} في الفريق` : `${S.staff} on the team`) : '', S.notes].filter(Boolean).join('\n')]
  ];
}

/* input handling */
body.addEventListener('input', e => {
  const t = e.target, id = t.id;
  if (id === 'f-name') { S.name = t.value.slice(0, 60); nm.value = S.name; }
  else if (id === 'f-phone') S.phone = t.value.slice(0, 20);
  else if (id === 'f-nameAr') S.nameAr = t.value.slice(0, 60);
  else if (id === 'f-nameEn') S.nameEn = t.value.slice(0, 60);
  else if (id === 'f-color') { if (TK.okColor(t.value)) { S.color = t.value; S.colorSet = true; $$('.colrow .sw').forEach(b => b.setAttribute('aria-pressed', 'false')); } }
  else if (t.dataset.ri != null) { S.resources = $$('#res [data-ri]').map(i => i.value.slice(0, 50)); }
  else if (id === 'f-lenOther') S.lenOther = t.value.replace(/\D/g, '').slice(0, 3);
  else if (id === 'f-area') S.area = t.value.slice(0, 80);
  else if (id === 'f-branches') S.branches = Math.max(1, Math.min(20, parseInt(t.value, 10) || 1));
  else if (id === 'f-maps') S.maps = t.value.slice(0, 300);
  else if (id === 'f-contact') S.contact = t.value.slice(0, 80);
  else if (id === 'f-insta') S.insta = t.value.slice(0, 60);
  else if (id === 'f-staff') S.staff = t.value.replace(/\D/g, '').slice(0, 3);
  else if (id === 'f-notes') S.notes = t.value.slice(0, 1500);
  else if (t.dataset.dfrom) { S.hours[t.dataset.dfrom].from = t.value; }
  else if (t.dataset.dto) { S.hours[t.dataset.dto].to = t.value; }
  else return;
  if (t.classList.contains('bad')) t.classList.remove('bad');
  save(); drawPhones();
});
body.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.dopen) { S.hours[t.dataset.dopen].open = t.checked; t.closest('.day').classList.toggle('off', !t.checked); save(); }
  else if (t.id === 'f-logo' && t.files && t.files[0]) readLogo(t.files[0]);
});
body.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.t) { setType(d.t); renderStep(); return; }
  if (d.c) { S.color = d.c; S.colorSet = true; }
  else if (b.id === 'logo-rm') S.logo = '';
  else if (b.id === 'res-add') { if (S.resources.length < 12) { S.resources = (S.resources.length ? S.resources : ['']).concat(''); save(); renderStep(); const ins = $$('#res [data-ri]'); ins[ins.length - 1].focus(); } return; }
  else if (d.rr != null) { const l = S.resources.length ? S.resources.slice() : ['']; l.splice(+d.rr, 1); S.resources = l; }
  else if (d.len) S.len = +d.len;
  else if (d.pre) { S.pre = d.pre; const p = PRESETS.find(x => x.k === d.pre); if (p && p.h) S.hours = p.h(); }
  else if (d.pay) { S.pay = S.pay.includes(d.pay) ? S.pay.filter(x => x !== d.pay) : S.pay.concat(d.pay); }
  else if (d.dep) S.deposit = S.deposit === d.dep ? '' : d.dep;
  else if (d.can) S.cancel = S.cancel === d.can ? '' : d.can;
  else if (d.role) S.role = S.role === d.role ? '' : d.role;
  else if (d.go) { S.step = +d.go; save(); renderStep(); return; }
  else if (b.id === 'st-quick') { if (validate(0)) send(true); return; }
  else return;
  save(); const y = main.scrollTop; renderStep(); main.scrollTop = y;
});

function readLogo(file) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8e6) { toast(ar() ? 'ارفع صورة PNG أو JPG' : 'Please upload a PNG or JPG picture'); return; }
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    let size = 180, out = '';
    for (let tries = 0; tries < 4; tries++) {
      const sc = Math.min(1, size / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      out = c.toDataURL('image/webp', .85);
      if (!/^data:image\/webp/.test(out)) out = c.toDataURL('image/png');
      if (out.length <= 32000) break;
      size = Math.round(size * .75);
    }
    URL.revokeObjectURL(url);
    if (out.length > 32000 || !TK.LOGO_RX.test(out)) { toast(ar() ? 'الصورة كبيرة. ابعتها لنا على واتساب بعدين' : 'That picture is too big. You can send it to us later'); return; }
    S.logo = out; save(); renderStep();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast(ar() ? 'مقدرناش نقرا الصورة دي' : "We couldn't read that picture"); };
  img.src = url;
}

function setErr(id, msg, input) { const e = $('#' + id); if (e) e.textContent = msg || ''; if (input) { const i = $(input); if (i) { i.classList.toggle('bad', !!msg); if (msg) i.focus(); } } }
function validate(st) {
  if (st === 0) {
    const nOk = !!S.name.trim(), pOk = phoneOk(S.phone);
    setErr('e-phone', pOk ? '' : (ar() ? 'اكتب رقم موبايل مصري، 11 رقم يبدأ بـ 01' : 'Please type an Egyptian mobile number, 11 digits starting with 01'), '#f-phone');
    setErr('e-name', nOk ? '' : (ar() ? 'اكتب اسم المكان' : "Please type your place's name"), '#f-name');
    return nOk && pOk;
  }
  if (st === 3 && !mapsOk(S.maps)) { setErr('e-maps', ar() ? 'ده مش لينك جوجل ماب. سيبه فاضي لو مش معاك' : "That isn't a Google Maps link. Leave it empty if you don't have one", '#f-maps'); return false; }
  return true;
}
$('#st-next').addEventListener('click', () => {
  if (sending) return;
  if (!validate(S.step)) return;
  if (S.step < STEPS - 1) { S.step++; save(); renderStep(); }
  else { const bad = !(S.name.trim() && phoneOk(S.phone)) ? 0 : (!mapsOk(S.maps) ? 3 : -1); if (bad >= 0) { S.step = bad; renderStep(); validate(bad); return; } send(false); }
});
$('#st-back').addEventListener('click', () => { if (S.step > 0) { S.step--; save(); renderStep(); } });
$('#st-form').addEventListener('submit', e => { e.preventDefault(); $('#st-next').click(); });

function makeRef() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(6);
  (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 1e9);
  return 'TK-' + Array.from(r, n => a[n % a.length]).join('');
}
function summary(quick, ref) {
  const lines = [`${ref}${quick ? ' · ' + (ar() ? 'طلب مكالمة' : 'Call me request') : ''}`];
  reviewItems().forEach(([s, t, v]) => { if (quick && s > 0) return; if (v) lines.push(`${t}:\n${v}`); });
  return lines.join('\n\n').slice(0, 20000);
}
async function send(quick) {
  if (sending) return;
  const hp = $('#hpw'); if (hp && hp.value) { done = {ref: makeRef(), quick}; renderStep(); return; } // quietly drop bots
  const cfg = window.TICKLY_DB;
  sending = true; renderStep();
  const ref = makeRef();
  const res = S.resources.map(s => s.trim()).filter(Boolean);
  const answers = {
    v: 2, ref, quick: !!quick, type: S.type, lang,
    name: S.name.trim(), nameAr: S.nameAr.trim(), nameEn: S.nameEn.trim(), phone: normPhone(S.phone),
    color: col(), logo: S.logo && TK.LOGO_RX.test(S.logo) ? S.logo : '',
    resources: res, len: lenVal() || null,
    hoursPreset: S.pre || '', hours: S.pre ? S.hours : null, area: S.area.trim(), maps: S.maps.trim(), branches: S.branches || 1,
    pay: S.pay, deposit: S.deposit, cancel: S.cancel,
    contact: S.contact.trim(), role: S.role, insta: S.insta.trim(), staff: S.staff ? +S.staff : null, notes: S.notes.trim(),
    sentFrom: 'site-v2'
  };
  if (quick) ['resources', 'hours', 'pay'].forEach(k => answers[k] = Array.isArray(answers[k]) ? [] : null);
  const row = {
    club_name: answers.name.slice(0, 200), contact_name: answers.contact.slice(0, 200) || null,
    contact_role: lbl(ROLES)(S.role).slice(0, 200) || null, whatsapp: answers.phone.slice(0, 40), lang, answers, summary: summary(quick, ref)
  };
  try {
    if (!cfg || !cfg.url || !cfg.key) throw new Error('config');
    const r = await fetch(cfg.url + '/rest/v1/setup_forms', {method: 'POST', headers: {apikey: cfg.key, 'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(row)});
    if (!r.ok) throw new Error('http ' + r.status);
    sending = false; done = {ref, quick};
    const keep = {type: S.type}; S = Object.assign(fresh(), keep); store.del(KEY);
    nm.value = '';
    renderStep();
    if (window.TKMicro) setTimeout(() => TKMicro.burst(document.querySelector('.thanks .ref')), 60);
  } catch (err) {
    sending = false; renderStep();
    const m = ar() ? 'مقدرناش نبعت دلوقتي. اتأكد من النت وجرّب تاني. اللي كتبته متسجّل.' : "We couldn't send it just now. Check your connection and try again. What you typed is saved.";
    const e = $('#e-send'); if (e) e.textContent = m; else toast(m);
  }
}
function thanksHtml() {
  const q = done.quick;
  return `<div class="thanks st-step">
<div class="ok"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
<h2>${ar() ? 'وصلنا! شكراً' : 'Got it, thank you!'}</h2>
<p class="mute" style="margin-top:10px">${ar() ? 'ده رقم طلبك. احتفظ بيه لو حبيت تسأل عليه.' : 'This is your reference number. Keep it if you want to ask about it.'}</p>
<span class="ref">${esc(done.ref)}</span>
<ol>
<li><span><b>${ar() ? 'هنكلّمك على واتساب' : "We'll message you on WhatsApp"}</b><span>${ar() ? (q ? 'ونسألك الباقي في مكالمة قصيرة.' : 'خلال يوم شغل.') : (q ? 'and ask the rest on a short call.' : 'within one working day.')}</span></span></li>
<li><span><b>${ar() ? 'ابعتلنا اللي ناقص' : 'Send us what is missing'}</b><span>${ar() ? 'اللوجو، صور المكان، وأي حجوزات عندك دلوقتي.' : 'Your logo, photos of the place, and any bookings you already have.'}</span></span></li>
<li><span><b>${ar() ? 'صفحتك بتشتغل' : 'Your page goes live'}</b><span>${ar() ? 'في حوالي أسبوع، وبنوريك كل حاجة قبلها.' : 'In about a week, and we show you everything first.'}</span></span></li>
</ol>
<p style="margin-top:28px"><button type="button" class="btn p" id="th-close">${ar() ? 'ارجع للموقع' : 'Back to the site'}</button></p>
</div>`;
}
body.addEventListener('click', e => { if (e.target.closest('#th-close')) closeStudio(); });

/* ---------- start ---------- */
applyLang();
if (location.hash === '#start') { history.replaceState(null, '', location.pathname + location.search); openStudio(S.step || 0); }
})();

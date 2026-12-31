/* Tickly custom system request: saves a draft on this device, then sends the request to the private inbox. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const KEY = 'tickly_custom_draft';
let lang; try { lang = localStorage.getItem('tickly_site_lang'); } catch (e) {}
if (lang !== 'ar' && lang !== 'en') lang = 'ar';
const ar = () => lang === 'ar';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function applyLang() {
  root.lang = lang; root.dir = ar() ? 'rtl' : 'ltr'; document.title = root.dataset['t' + lang];
  document.querySelectorAll('[data-ph-ar]').forEach(el => el.placeholder = el.dataset[ar() ? 'phAr' : 'phEn']);
  document.querySelectorAll('option[data-ar]').forEach(o => o.textContent = o.dataset[lang]);
  const d = $('c-daily'); if (d && d.options[0]) d.options[0].textContent = ar() ? 'اختار' : 'Choose';
  ['name', 'story', 'contact', 'phone'].forEach(k => { const e = $('e-' + k); if (e && e.textContent) validate(); });
}
const lb = $('lng');
if (lb) lb.onclick = () => { const go = () => { lang = ar() ? 'en' : 'ar'; try { localStorage.setItem('tickly_site_lang', lang); } catch (e) {} applyLang(); }; window.TKSite ? TKSite.lang(go) : go(); };

const form = $('cf');
const TEXT = ['c-name', 'c-area', 'c-br', 'c-story', 'c-nowapp', 'c-staff', 'c-daily', 'c-ex', 'c-contact', 'c-role', 'c-phone', 'c-insta'];
const one = n => { const x = form.querySelector(`input[name="${n}"]:checked`); return x ? x.value : ''; };
const many = n => Array.from(form.querySelectorAll(`input[name="${n}"]:checked`), x => x.value);
const val = id => String($(id).value || '').trim();

function normPhone(v) {
  let d = String(v || '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[^\d+]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3); else if (d.startsWith('0020')) d = '0' + d.slice(4); else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return d;
}
const phoneOk = v => /^01[0125]\d{8}$/.test(normPhone(v));

// ----- draft on this device -----
function save() {
  const d = {}; TEXT.forEach(id => d[id] = $(id).value);
  ['place', 'when', 'budget', 'langs'].forEach(n => d['r-' + n] = one(n));
  ['needs', 'now'].forEach(n => d['m-' + n] = many(n));
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
}
function load() {
  let d; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') return;
  TEXT.forEach(id => { if (typeof d[id] === 'string') $(id).value = d[id].slice(0, 4000); });
  ['place', 'when', 'budget', 'langs'].forEach(n => { const v = d['r-' + n]; if (v) form.querySelectorAll(`input[name="${n}"]`).forEach(x => x.checked = x.value === v); });
  ['needs', 'now'].forEach(n => { const v = Array.isArray(d['m-' + n]) ? d['m-' + n] : []; form.querySelectorAll(`input[name="${n}"]`).forEach(x => x.checked = v.includes(x.value)); });
}
const cnt = () => { $('c-cnt').textContent = $('c-story').value.length; };
form.addEventListener('input', () => { cnt(); save(); });
form.addEventListener('change', save);

// ----- checks -----
function setErr(k, msg, id) { $('e-' + k).textContent = msg; if (id) $(id).classList.toggle('bad', !!msg); }
function validate() {
  const n = !!val('c-name'), s = val('c-story').length >= 20, c = !!val('c-contact'), p = phoneOk(val('c-phone'));
  setErr('name', n ? '' : (ar() ? 'اكتب اسم المكان' : "Please type your place's name"), 'c-name');
  setErr('story', s ? '' : (ar() ? 'اشرحلنا في سطرين على الأقل إنت محتاج إيه' : 'Please explain what you need in at least a couple of lines'), 'c-story');
  setErr('contact', c ? '' : (ar() ? 'اكتب اسمك' : 'Please type your name'), 'c-contact');
  setErr('phone', p ? '' : (ar() ? 'اكتب رقم موبايل مصري، 11 رقم يبدأ بـ 01' : 'Please type an Egyptian mobile number, 11 digits starting with 01'), 'c-phone');
  return [n && 'c-name', s && 'c-story', c && 'c-contact', p && 'c-phone'];
}

// ----- labels for the text summary -----
const L = {
  place: {padel:'Courts', gym:'Gym', study:'Study or coworking', clinic:'Clinic', salon:'Salon or barber', academy:'Academy', other:'Something else'},
  needs: {bookings:'Online booking for customers', dashboard:'Dashboard for owner and team', staff:'Different access for each staff member', members:'Memberships, packages and renewals', classes:'Classes or groups, with coaches', payments:'Deposits and payments', checkin:'Customer check-in', clients:'A record for each customer', invoices:'Invoices and receipts as PDF', reports:'Income and usage reports', branches:'Several branches in one system', sales:'Selling products or a café', reminders:'Reminding customers of bookings', other:'Something else'},
  now: {notebook:'Notebook', whatsapp:'WhatsApp and calls', sheets:'Excel or a sheet', app:'An app or program'},
  daily: {lt20:'0–20', '20-50':'20–50', '50-150':'50–150', '150+':'150+'},
  when: {asap:'As soon as possible', month:'Within a month', '3months':'In 1 to 3 months', asking:'Just asking for now'},
  budget: {'15-20':'14,900–20,000 EGP', '20-35':'20,000–35,000 EGP', '35+':'Over 35,000 EGP', unsure:'Not sure yet'},
  langs: {both:'Arabic and English', ar:'Arabic only', en:'English only'},
  role: {owner:'Owner', manager:'Manager', staff:'Staff', other:'Other'}
};
function makeRef() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(6);
  (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 1e9);
  return 'CU-' + Array.from(r, n => a[n % a.length]).join('');
}

let sending = false;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending) return;
  $('e-send').textContent = '';
  const ok = validate();
  const firstBad = ['c-name', 'c-story', 'c-contact', 'c-phone'].find((id, i) => !ok[i]);
  if (firstBad) { $(firstBad).focus(); $(firstBad).scrollIntoView({block:'center', behavior:'smooth'}); return; }
  const ref = makeRef();
  if ($('hpw').value) { showDone(ref); return; } // quietly drop bots
  const cfg = window.TICKLY_DB;
  const staff = parseInt(val('c-staff'), 10);
  const a = {
    v: 3, type: 'custom', ref, lang, sentFrom: 'site-custom',
    name: val('c-name'), place: one('place'), area: val('c-area'), branches: val('c-br'),
    needs: many('needs'), story: val('c-story'),
    now: many('now'), nowApp: val('c-nowapp'), staff: staff > 0 && staff < 1000 ? staff : null, daily: val('c-daily'), example: val('c-ex'),
    when: one('when'), budget: one('budget'), langs: one('langs'),
    contact: val('c-contact'), role: val('c-role'), phone: normPhone(val('c-phone')), insta: val('c-insta')
  };
  const lst = (map, arr) => arr.map(k => map[k] || k).join(', ');
  const lines = [
    `${ref} · Custom system request`,
    `Place: ${a.name}${a.place ? ' (' + L.place[a.place] + ')' : ''}`,
    a.area ? `Area: ${a.area}` : '', `Branches: ${a.branches}`,
    a.needs.length ? `Needs: ${lst(L.needs, a.needs)}` : '',
    `In their words:\n${a.story}`,
    a.now.length ? `Works with today: ${lst(L.now, a.now)}` : '', a.nowApp ? `About their current program:\n${a.nowApp}` : '',
    a.staff ? `People on the dashboard: ${a.staff}` : '', a.daily ? `Bookings a day: ${L.daily[a.daily]}` : '', a.example ? `An app or site they like: ${a.example}` : '',
    a.when ? `When: ${L.when[a.when]}` : '', a.budget ? `Budget: ${L.budget[a.budget]}` : '', a.langs ? `Language: ${L.langs[a.langs]}` : '',
    `Contact: ${a.contact} (${L.role[a.role] || a.role}), WhatsApp ${a.phone}`, a.insta ? `Instagram: ${a.insta}` : ''
  ].filter(Boolean);
  const row = {
    club_name: a.name.slice(0, 200), contact_name: a.contact.slice(0, 200), contact_role: (L.role[a.role] || '').slice(0, 200) || null,
    whatsapp: a.phone.slice(0, 40), lang, answers: a, summary: lines.join('\n\n').slice(0, 20000)
  };
  sending = true; const b = $('c-send'); b.disabled = true; b.dataset.t = b.innerHTML;
  b.textContent = ar() ? 'بيتبعت...' : 'Sending...';
  try {
    if (!cfg || !cfg.url || !cfg.key) throw new Error('config');
    const r = await fetch(cfg.url + '/rest/v1/setup_forms', {method:'POST', headers:{apikey:cfg.key, 'Content-Type':'application/json', Prefer:'return=minimal'}, body:JSON.stringify(row)});
    if (!r.ok) throw new Error('http ' + r.status);
    try { localStorage.removeItem(KEY); } catch (e) {}
    showDone(ref);
  } catch (err) {
    $('e-send').textContent = ar() ? 'الطلب ما اتبعتش. اتأكد من النت وجرّب تاني، وكل اللي كتبته لسه محفوظ.' : "Your request didn't send. Check your connection and try again. Everything you typed is still saved.";
    b.disabled = false; b.innerHTML = b.dataset.t;
  } finally { sending = false; }
});

function showDone(ref) {
  $('wrapf').innerHTML = `<div class="blk done" role="status"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  <h2><span class="ar">وصلنا طلبك</span><span class="en">We got your request</span></h2>
  <p><span class="ar">هنقرا كل اللي كتبته ونكلمك على واتساب، وبعدها نبعتلك عرض سعر واضح.</span><span class="en">We'll read everything you wrote, contact you on WhatsApp, then send you a clear quote.</span></p>
  <span class="ref">${esc(ref)}</span>
  <p style="font-size:15px"><span class="ar">ده رقم طلبك لو حبيت تسأل عليه.</span><span class="en">This is your request number, in case you ask about it.</span></p>
  <a class="btn g" href="../"><span class="ar">ارجع للرئيسية</span><span class="en">Back to the home page</span></a></div>`;
  scrollTo({top: 0, behavior: 'smooth'});
  if (window.TKMicro) setTimeout(() => TKMicro.burst(document.querySelector('#wrapf .ok')), 350);
}

load(); cnt(); applyLang();
})();

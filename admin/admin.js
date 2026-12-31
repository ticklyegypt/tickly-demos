(() => {
'use strict';
const CFG = window.TICKLY_DB || {};
const $ = id => document.getElementById(id);
const SKEY = 'tickly_owner_session';
const IDLE_MS = 30 * 60 * 1000;
let session = null, rows = [], current = null, idleTimer = null;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const has = v => String(v ?? '').trim() !== '';
const when = iso => { try { return new Date(iso).toLocaleString('en-GB', {day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Africa/Cairo'}); } catch (e) { return iso; } };
const isAr = s => /[؀-ۿ]/.test(String(s || ''));
const txt = s => has(s) ? `<span${isAr(s) ? ' dir="auto" class="ar"' : ''}>${esc(String(s).trim())}</span>` : '<span class="mute">Not filled in</span>';

// ---------- session ----------
function saveSession(s) { session = s; if (s) sessionStorage.setItem(SKEY, JSON.stringify(s)); else sessionStorage.removeItem(SKEY); }
function loadSession() { try { session = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch (e) { session = null; } }
async function auth(path, body) {
  const r = await fetch(CFG.url + '/auth/v1/' + path, {method:'POST', headers:{apikey:CFG.key, 'Content-Type':'application/json'}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'Sign in failed');
  return {access_token:j.access_token, refresh_token:j.refresh_token, expires_at:Date.now() + (j.expires_in || 3600) * 1000};
}
async function token() {
  if (!session) throw new Error('signed out');
  if (Date.now() > session.expires_at - 60000) {
    try { saveSession(await auth('token?grant_type=refresh_token', {refresh_token:session.refresh_token})); }
    catch (e) { signOut(); throw e; }
  }
  return session.access_token;
}
async function api(path, opts = {}) {
  const t = await token();
  const r = await fetch(CFG.url + '/rest/v1/' + path, Object.assign({}, opts, {headers:Object.assign({apikey:CFG.key, Authorization:'Bearer ' + t, 'Content-Type':'application/json'}, opts.headers || {})}));
  if (r.status === 401) { signOut(); throw new Error('Your sign in ended. Please sign in again.'); }
  if (!r.ok) throw new Error('Could not load (' + r.status + ')');
  return r.status === 204 ? null : r.json();
}
async function signOut() {
  const s = session; saveSession(null); rows = []; current = null;
  if (s) fetch(CFG.url + '/auth/v1/logout', {method:'POST', headers:{apikey:CFG.key, Authorization:'Bearer ' + s.access_token}}).catch(() => {});
  show('login');
}
function bumpIdle() { clearTimeout(idleTimer); if (session) idleTimer = setTimeout(signOut, IDLE_MS); }
['click','keydown','touchstart'].forEach(e => document.addEventListener(e, bumpIdle, {passive:true}));

function show(which) {
  $('login').hidden = which !== 'login';
  $('app').hidden = which !== 'app';
  $('out').hidden = which !== 'app';
  if (which === 'login') { $('pw').value = ''; closeOne(); }
}

// ---------- login ----------
$('lf').addEventListener('submit', async e => {
  e.preventDefault();
  $('lerr').textContent = ''; $('lb').disabled = true; $('lb').textContent = 'Signing in...';
  try {
    saveSession(await auth('token?grant_type=password', {email:$('em').value.trim(), password:$('pw').value}));
    $('pw').value = '';
    const owner = await api('rpc/is_owner', {method:'POST', body:'{}'});
    if (owner !== true) { await signOut(); $('lerr').textContent = 'This login is not set as the Tickly owner.'; return; }
    bumpIdle(); show('app'); await loadList();
  } catch (err) {
    $('lerr').textContent = /invalid/i.test(err.message) ? 'Email or password is wrong.' : err.message;
  } finally { $('lb').disabled = false; $('lb').textContent = 'Sign in'; }
});
$('out').addEventListener('click', signOut);

const TYPES = {pi:'Panoramic, indoor', po:'Panoramic, outdoor', ci:'Classic, indoor', co:'Classic, outdoor', ot:'Other'};
const DAYS = [['sat','Saturday'],['sun','Sunday'],['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday']];
const SLOTS = {'60':'60 minutes', '90':'90 minutes', both:'Players choose 60 or 90'};
const BDAYS = {all:'Every day', wk:'Saturday to Thursday', we:'Friday only', th:'Thursday and Friday'};
const DEPS = {none:'No deposit', pct:'A percentage of the price', fix:'A fixed amount', full:'Full price paid ahead'};
const LATES = {keep:'The club keeps the deposit', full:'The player pays the full price', none:'No charge'};
const PAYS = {cash:'Cash at the club', card:'Card at the club', insta:'InstaPay', voda:'Vodafone Cash', wallet:'Other mobile wallets', bank:'Bank transfer'};
const ROLES = {owner:'Owner', mgr:'Manager', rec:'Reception', coach:'Coach'};
const ACCESS = {all:'Everything, including prices and reports', edit:'Add, move and cancel bookings', view:'See bookings only'};
const color = c => /^#[0-9a-fA-F]{6}$/.test(String(c || '')) ? `<span class="sw" style="background:${c}"></span>${esc(c)}` : txt(c);
const safeMap = u => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' && /^((www|maps)\.google\.(com|com\.eg)|goo\.gl|maps\.app\.goo\.gl)$/.test(x.hostname) ? x.href : null; } catch (e) { return null; } };
const waLink = n => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '20' + d.slice(1); return d.length >= 10 && d.length <= 15 ? 'https://wa.me/' + d : null; };
const table = (head, body) => body.length ? `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="mute">Not filled in</p>';

function renderV1(r) {
  const a = r.answers || {}, f = a.f || {};
  const arr = k => Array.isArray(a[k]) ? a[k] : [];
  const branches = arr('branches'), courts = arr('courts').filter(c => has(c.name)), bands = arr('bands').filter(b => has(b.p60) || has(b.p90)), staff = arr('staff').filter(s => has(s.name));
  const brName = i => { const b = branches[+i]; return b && has(b.name) ? txt(b.name) : 'Branch ' + (+i + 1); };
  const dep = f.dep === 'pct' ? `${esc(f.depV)}% of the price` : f.dep === 'fix' ? `${esc(f.depV)} EGP` : DEPS[f.dep] ? DEPS[f.dep] : txt('');
  const wa = waLink(f.wa || r.whatsapp);
  const slot = a.slot;
  return `
  <h3>Club</h3>
  <dl><dt>Name in English</dt><dd>${txt(f.nameEn)}</dd><dt>Name in Arabic</dt><dd>${txt(f.nameAr)}</dd>
  <dt>Colours</dt><dd>${color(f.col1)} &nbsp; ${color(f.col2)}</dd><dt>Logo</dt><dd>${a.logo ? 'They will send it on WhatsApp' : '<span class="mute">No logo picked</span>'}</dd></dl>

  <h3>Branches</h3>
  ${table(['Branch','Area and address','Map'], branches.map((b, i) => [has(b.name) ? txt(b.name) : 'Branch ' + (i + 1), txt(b.area), safeMap(b.map) ? `<a href="${esc(safeMap(b.map))}" target="_blank" rel="noopener noreferrer">Open map</a>` : txt(b.map)]))}

  <h3>Courts (${courts.length})</h3>
  ${table(branches.length > 1 ? ['Court','Type','Branch'] : ['Court','Type'], courts.map(c => { const x = [txt(c.name), esc(TYPES[c.type] || c.type)]; if (branches.length > 1) x.push(brName(c.branch)); return x; }))}

  <h3>Opening hours</h3>
  ${table(['Day','Hours'], DAYS.map(([k, l]) => { const h = (a.hours || {})[k] || {}; return [l, h.open ? `${esc(h.from || '?')} to ${esc(h.to || '?')}` : '<span class="mute">Closed</span>']; }))}
  <dl style="margin-top:10px"><dt>One booking</dt><dd>${SLOTS[slot] || txt('')}</dd></dl>

  <h3>Prices (EGP per court)</h3>
  ${table(['Name','Days','Time'].concat(slot !== '90' ? ['60 min'] : []).concat(slot !== '60' ? ['90 min'] : []), bands.map(b => { const x = [txt(b.name), esc(BDAYS[b.days] || b.days), `${esc(b.from || '?')} to ${esc(b.to || '?')}`]; if (slot !== '90') x.push(txt(b.p60)); if (slot !== '60') x.push(txt(b.p90)); return x; }))}

  <h3>Deposit and cancellation</h3>
  <dl><dt>Deposit</dt><dd>${dep}</dd><dt>Free cancellation</dt><dd>${has(f.cxH) ? 'Until ' + esc(f.cxH) + ' hours before' : txt('')}</dd>
  <dt>Late cancel or no-show</dt><dd>${LATES[f.late] || txt('')}</dd><dt>Notes for players</dt><dd>${txt(f.rulesX)}</dd></dl>

  <h3>Payment</h3>
  <dl><dt>Ways to pay</dt><dd>${(arr('pay').length || has(f.payOther)) ? `<span class="chips">${arr('pay').map(k => `<span>${esc(PAYS[k] || k)}</span>`).join('')}${has(f.payOther) ? `<span>${esc(f.payOther)}</span>` : ''}</span>` : txt('')}</dd>
  <dt>Deposits go to</dt><dd>${txt(f.payTo)}</dd></dl>

  <h3>Staff logins</h3>
  ${table(['Name','Phone','Role','Can do'], staff.map(s => [txt(s.name), txt(s.phone), esc(ROLES[s.role] || s.role), esc(ACCESS[s.access] || s.access)]))}

  <h3>How players reach them</h3>
  <dl><dt>WhatsApp</dt><dd>${txt(f.wa)}</dd><dt>Calls</dt><dd>${txt(f.call)}</dd><dt>Instagram</dt><dd>${txt(f.ig)}</dd></dl>

  <h3>Memberships, packages or coaches</h3>
  ${has(f.extra) ? `<div class="box" dir="auto">${esc(f.extra)}</div>` : '<p class="mute">Not filled in</p>'}

`;
}
// ---------- board ----------
const STATUS = {new:'New', in_progress:'In progress', live:'Live', archived:'Archived'};
const FLOW = ['new', 'in_progress', 'live'];
const KIND = {padel:'Padel courts', gym:'Gym', study:'Study or coworking', clinic:'Clinic', salon:'Salon or barber', academy:'Academy', custom:'Custom system request'};
const CHECK = [
  ['called', 'Called them back'],
  ['assets', 'Got the logo and photos'],
  ['info', 'Got hours, prices and current bookings'],
  ['page', 'Built the booking page'],
  ['dash', 'Built the dashboard and staff logins'],
  ['ok', 'Client checked it and said OK'],
  ['live', 'Sent the link, page is live']
];
function parseNotes(raw) {
  const t = String(raw || '');
  if (t.startsWith('{')) { try { const o = JSON.parse(t); if (o && o.tk === 1) return {notes: String(o.notes || ''), done: Array.isArray(o.done) ? o.done.filter(k => CHECK.some(c => c[0] === k)) : []}; } catch (e) {} }
  return {notes: t, done: []};
}
const packNotes = n => { const s = JSON.stringify({tk: 1, notes: n.notes.slice(0, 4500), done: n.done}); return s.length <= 5000 ? s : JSON.stringify({tk: 1, notes: n.notes.slice(0, 4000), done: n.done}); };
const telLink = n => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2); return d.length >= 8 && d.length <= 15 ? 'tel:' + (d.startsWith('0') ? '+20' + d.slice(1) : '+' + d) : null; };
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }

async function loadList() {
  $('board').innerHTML = '<p class="mute">Loading...</p>';
  try {
    rows = await api('setup_forms?select=id,submitted_at,club_name,contact_name,contact_role,whatsapp,status,is_sample,owner_notes,lang,atype:answers->>type,aref:answers->>ref,aquick:answers->>quick&order=submitted_at.desc&limit=500');
    drawBoard();
  } catch (e) { $('board').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
function visible() {
  const q = $('q').value.trim().toLowerCase(), samp = $('showSample').checked;
  return rows.filter(r => (samp || !r.is_sample) && (!q || [r.club_name, r.contact_name, r.aref, r.whatsapp].join(' ').toLowerCase().includes(q)));
}
function drawCounts() {
  const samp = $('showSample').checked, base = rows.filter(r => samp || !r.is_sample);
  const week = Date.now() - 7 * 864e5;
  const nNew = base.filter(r => r.status !== 'archived' && new Date(r.submitted_at).getTime() >= week).length;
  const nProg = base.filter(r => r.status === 'in_progress').length, nLive = base.filter(r => r.status === 'live').length;
  $('counts').innerHTML = `<div class="c-new"><b>${nNew}</b><span>New this week</span></div><div class="c-prog"><b>${nProg}</b><span>Being built</span></div><div class="c-live"><b>${nLive}</b><span>Live</span></div>`;
}
function card(r) {
  const n = parseNotes(r.owner_notes), pct = Math.round(n.done.length / CHECK.length * 100);
  const wa = waLink(r.whatsapp), tel = telLink(r.whatsapp);
  const i = FLOW.indexOf(r.status);
  const kind = KIND[r.atype] || (r.atype ? r.atype : 'Padel club (old form)');
  return `<div class="kc" data-id="${esc(r.id)}">
  <button type="button" class="open" data-open="${esc(r.id)}"><span class="nm">${txt(r.club_name)}${r.is_sample ? '<span class="badge sample">Sample</span>' : ''}${r.aquick === 'true' ? '<span class="badge quick">Call me</span>' : ''}${r.atype === 'custom' ? '<span class="badge quick">Custom</span>' : ''}${String(r.aref || '').startsWith('BS-') ? '<span class="badge quick">Built online</span>' : ''}</span>
  <span class="sub">${esc(kind)}${has(r.contact_name) ? ' · ' + esc(r.contact_name) : ''}</span>
  <span class="sub">${esc(when(r.submitted_at))}${has(r.aref) ? ' · ' + esc(r.aref) : ''}</span></button>
  <div class="prog"><span><i style="width:${pct}%"></i></span>${n.done.length}/${CHECK.length}</div>
  <div class="kb">${tel ? `<a href="${tel}">Call</a>` : ''}${wa ? `<a class="wa" href="${wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
  ${r.status === 'archived' ? `<span class="mv"><button type="button" data-mv="${esc(r.id)}" data-to="new" title="Bring back">↩</button></span>` : `<span class="mv"><button type="button" data-mv="${esc(r.id)}" data-to="${FLOW[i - 1] || ''}" aria-label="Move back"${i <= 0 ? ' disabled' : ''}>←</button><button type="button" data-mv="${esc(r.id)}" data-to="${FLOW[i + 1] || ''}" aria-label="Move forward"${i < 0 || i >= FLOW.length - 1 ? ' disabled' : ''}>→</button></span>`}</div>
</div>`;
}
function drawBoard() {
  drawCounts();
  const list = visible(), cols = FLOW.concat($('showArch').checked ? ['archived'] : []);
  $('board').innerHTML = cols.map(s => { const c = list.filter(r => r.status === s); return `<section class="col" data-s="${s}"><h2><i></i>${STATUS[s]}<small>${c.length}</small></h2><div class="cards">${c.map(card).join('') || `<div class="none">${s === 'new' ? 'New forms land here.' : 'Drag a card here.'}</div>`}</div></section>`; }).join('');
  $('empty').hidden = rows.length > 0;
  $('empty').textContent = 'No forms yet. When a place sends the form, it shows up here.';
}
['q', 'showSample', 'showArch'].forEach(id => $(id).addEventListener('input', drawBoard));
$('showSample').addEventListener('change', drawBoard); $('showArch').addEventListener('change', drawBoard);
$('reload').addEventListener('click', loadList);

async function patch(id, body) {
  await api('setup_forms?id=eq.' + encodeURIComponent(id), {method: 'PATCH', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(body)});
}
async function move(id, to) {
  const r = rows.find(x => x.id === id); if (!r || !STATUS[to] || r.status === to) return;
  const was = r.status; r.status = to; drawBoard(); if (current === id) drawDetailStatus();
  try { await patch(id, {status: to}); toast(`Moved to ${STATUS[to]}`); }
  catch (e) { r.status = was; drawBoard(); if (current === id) drawDetailStatus(); toast('Not saved: ' + e.message); }
}
$('board').addEventListener('click', e => {
  if (dragJustEnded) return;
  const m = e.target.closest('[data-mv]'); if (m) { if (m.dataset.to) move(m.dataset.mv, m.dataset.to); return; }
  const o = e.target.closest('[data-open]'); if (o) openOne(o.dataset.open);
});

// drag cards between columns (mouse, pen and touch with a short hold)
let drag = null, dragJustEnded = false;
$('board').addEventListener('pointerdown', e => {
  const kc = e.target.closest('.kc'); if (!kc || e.button > 0 || e.target.closest('a,[data-mv]')) return;
  drag = {kc, id: kc.dataset.id, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId, touch: e.pointerType === 'touch', t0: Date.now()};
  if (drag.touch) drag.hold = setTimeout(() => { if (drag) startDrag(e.clientX, e.clientY); }, 350);
});
function startDrag(x, y) {
  drag.on = true;
  const r = drag.kc.getBoundingClientRect();
  const g = drag.kc.cloneNode(true); g.classList.add('ghostcard'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
  drag.dx = x - r.left; drag.dy = y - r.top; drag.g = g; document.body.appendChild(g); drag.kc.classList.add('drag');
  try { drag.kc.setPointerCapture(drag.pid); } catch (e) {}
  if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
}
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) {
    const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    if (drag.touch) { if (d > 10) { clearTimeout(drag.hold); drag = null; } return; }
    if (d < 6) return;
    startDrag(e.clientX, e.clientY);
  }
  e.preventDefault();
  drag.g.style.left = (e.clientX - drag.dx) + 'px'; drag.g.style.top = (e.clientY - drag.dy) + 'px';
  const el = document.elementFromPoint(e.clientX, e.clientY), col = el && el.closest('.col');
  document.querySelectorAll('.col.over').forEach(c => c !== col && c.classList.remove('over'));
  if (col) col.classList.add('over'); drag.col = col;
  const b = $('board').getBoundingClientRect();
  if (e.clientX > b.right - 40) $('board').scrollLeft += 12; else if (e.clientX < b.left + 40) $('board').scrollLeft -= 12;
}, {passive: false});
function endDrag() {
  if (!drag) return;
  clearTimeout(drag.hold);
  if (drag.on) {
    const to = drag.col && drag.col.dataset.s, id = drag.id;
    drag.g.remove(); drag.kc.classList.remove('drag');
    document.querySelectorAll('.col.over').forEach(c => c.classList.remove('over'));
    dragJustEnded = true; setTimeout(() => dragJustEnded = false, 50);
    drag = null; if (to) move(id, to);
  } else drag = null;
}
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
$('board').addEventListener('contextmenu', e => { if (drag && drag.touch) e.preventDefault(); });

// ---------- detail drawer ----------
const PAYS2 = {cash:'Cash at the place', instapay:'InstaPay', wallet:'Vodafone Cash or a wallet', card:'Card'};
const DEPS2 = {none:'No deposit', part:'Part of the price', full:'Pay it all upfront'};
const CANS2 = {'24':'Up to 24 hours before', '6':'Up to 6 hours before', '3':'Up to 3 hours before', no:'No free cancellation'};
const ROLES2 = {owner:'Owner', manager:'Manager', staff:'Staff'};
const PRE2 = {all:'Every day, 8 AM to midnight', week:'Sat to Thu 9 AM to 10 PM, Friday off', '24':'Open 24 hours', custom:'Different hours each day'};
const LOGO_RX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
function renderV2(r) {
  const a = r.answers || {}, arr = v => Array.isArray(v) ? v : [];
  const hours = a.hours && typeof a.hours === 'object' ? a.hours : null;
  const map = safeMap(a.maps);
  const ig = String(a.insta || '').replace(/^@/, '').trim();
  const igOk = /^[A-Za-z0-9._]{1,30}$/.test(ig);
  return `
  <h3>Place</h3>
  <dl><dt>Kind of place</dt><dd>${esc(KIND[a.type] || a.type || '')}</dd><dt>Name</dt><dd>${txt(a.name)}</dd>
  <dt>Name in Arabic</dt><dd>${txt(a.nameAr)}</dd><dt>Name in English</dt><dd>${txt(a.nameEn)}</dd>
  <dt>WhatsApp</dt><dd>${txt(a.phone || r.whatsapp)}</dd>
  <dt>Colour</dt><dd>${color(a.color)}</dd>
  <dt>Logo</dt><dd>${LOGO_RX.test(String(a.logo || '')) ? `<img class="logo-img" src="${a.logo}" alt="Logo they uploaded">` : '<span class="mute">No logo yet</span>'}</dd></dl>
  ${a.quick ? '<p class="mute" style="margin-top:12px">They sent only the first step and asked for a call to do the rest.</p>' : ''}
  <h3>What people book</h3>
  <dl><dt>List</dt><dd>${arr(a.resources).length ? `<span class="chips">${arr(a.resources).map(x => `<span dir="auto">${esc(x)}</span>`).join('')}</span>` : txt('')}</dd>
  <dt>One booking</dt><dd>${a.len ? esc(a.len) + ' minutes' : txt('')}</dd></dl>
  <h3>Hours and place</h3>
  <dl><dt>Hours</dt><dd>${esc(PRE2[a.hoursPreset] || '') || txt('')}</dd></dl>
  ${hours && a.hoursPreset ? table(['Day', 'Hours'], DAYS.map(([k, l]) => { const h = hours[k] || {}; return [l, h.open ? `${esc(h.from || '?')} to ${esc(h.to || '?')}` : '<span class="mute">Closed</span>']; })) : ''}
  <dl style="margin-top:10px"><dt>Area</dt><dd>${txt(a.area)}</dd><dt>Branches</dt><dd>${esc(a.branches || 1)}</dd>
  <dt>Map</dt><dd>${map ? `<a href="${esc(map)}" target="_blank" rel="noopener noreferrer">Open map</a>` : txt(a.maps)}</dd></dl>
  <h3>Payments and cancelling</h3>
  <dl><dt>Ways to pay</dt><dd>${arr(a.pay).length ? `<span class="chips">${arr(a.pay).map(k => `<span>${esc(PAYS2[k] || k)}</span>`).join('')}</span>` : txt('')}</dd>
  <dt>Deposit</dt><dd>${esc(DEPS2[a.deposit] || '') || txt('')}</dd><dt>Free cancelling</dt><dd>${esc(CANS2[a.cancel] || '') || txt('')}</dd></dl>
  <h3>About them</h3>
  <dl><dt>Name</dt><dd>${txt(a.contact)}</dd><dt>Role</dt><dd>${esc(ROLES2[a.role] || '') || txt('')}</dd>
  <dt>Instagram</dt><dd>${igOk ? `<a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener noreferrer">@${esc(ig)}</a>` : txt(a.insta)}</dd>
  <dt>Team on the dashboard</dt><dd>${a.staff != null && a.staff !== '' ? esc(a.staff) : txt('')}</dd></dl>
  ${has(a.notes) ? `<h3>Their notes</h3><div class="box" dir="auto">${esc(a.notes)}</div>` : ''}`;
}
const CU = {
  place: {padel:'Courts', gym:'Gym', study:'Study or coworking', clinic:'Clinic', salon:'Salon or barber', academy:'Academy', other:'Something else'},
  needs: {bookings:'Online booking for customers', dashboard:'Dashboard for owner and team', staff:'Different access for each staff member', members:'Memberships, packages and renewals', classes:'Classes or groups, with coaches', payments:'Deposits and payments', checkin:'Customer check-in', clients:'A record for each customer', invoices:'Invoices and receipts as PDF', reports:'Income and usage reports', branches:'Several branches in one system', sales:'Selling products or a café', reminders:'Reminding customers of bookings', other:'Something else'},
  now: {notebook:'Notebook', whatsapp:'WhatsApp and calls', sheets:'Excel or a sheet', app:'An app or program'},
  daily: {lt20:'0 to 20', '20-50':'20 to 50', '50-150':'50 to 150', '150+':'Over 150'},
  when: {asap:'As soon as possible', month:'Within a month', '3months':'In 1 to 3 months', asking:'Just asking for now'},
  budget: {'15-20':'14,900 to 20,000 EGP', '20-35':'20,000 to 35,000 EGP', '35+':'Over 35,000 EGP', unsure:'Not sure yet'},
  langs: {both:'Arabic and English', ar:'Arabic only', en:'English only'},
  role: {owner:'Owner', manager:'Manager', staff:'Staff', other:'Other'}
};
function renderBuild(r) {
  return `<h3>Their build-your-system offer</h3><div class="box" dir="auto">${esc(r.summary || '')}</div>`;
}
function renderCustom(r) {
  const a = r.answers || {}, arr = v => Array.isArray(v) ? v : [];
  const pick = (m, k) => has(k) ? esc(m[k] || k) : txt('');
  const chips = (m, v) => arr(v).length ? `<span class="chips">${arr(v).map(k => `<span>${esc(m[k] || k)}</span>`).join('')}</span>` : txt('');
  const ig = String(a.insta || '').replace(/^@/, '').trim(), igOk = /^[A-Za-z0-9._]{1,30}$/.test(ig);
  return `
  <h3>What they want built</h3>
  <dl><dt>Kind of place</dt><dd>${pick(CU.place, a.place)}</dd><dt>Area</dt><dd>${txt(a.area)}</dd><dt>Branches</dt><dd>${txt(a.branches)}</dd>
  <dt>Needs</dt><dd>${chips(CU.needs, a.needs)}</dd></dl>
  <h3>In their words</h3><div class="box" dir="auto">${esc(a.story || '')}</div>
  <h3>How they work today</h3>
  <dl><dt>Bookings now</dt><dd>${chips(CU.now, a.now)}</dd><dt>About their program</dt><dd>${txt(a.nowApp)}</dd>
  <dt>People on the dashboard</dt><dd>${a.staff != null && a.staff !== '' ? esc(a.staff) : txt('')}</dd><dt>Bookings a day</dt><dd>${pick(CU.daily, a.daily)}</dd>
  <dt>An app or site they like</dt><dd>${txt(a.example)}</dd></dl>
  <h3>Timing and budget</h3>
  <dl><dt>When</dt><dd>${pick(CU.when, a.when)}</dd><dt>Budget</dt><dd>${pick(CU.budget, a.budget)}</dd><dt>Language</dt><dd>${pick(CU.langs, a.langs)}</dd></dl>
  <h3>Contact</h3>
  <dl><dt>Name</dt><dd>${txt(a.contact)}</dd><dt>Role</dt><dd>${pick(CU.role, a.role)}</dd><dt>WhatsApp</dt><dd>${txt(a.phone || r.whatsapp)}</dd>
  <dt>Instagram</dt><dd>${igOk ? `<a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener noreferrer">@${esc(ig)}</a>` : txt(a.insta)}</dd></dl>`;
}
let detailRow = null, notesState = null;
function drawDetailStatus() {
  const r = rows.find(x => x.id === current) || detailRow; if (!r || !$('stsel')) return;
  $('stsel').innerHTML = Object.entries(STATUS).map(([k, l]) => `<button type="button" data-st="${k}" aria-pressed="${r.status === k}">${l}</button>`).join('');
}
function closeOne() {
  current = null; detailRow = null;
  const d = $('drawer'); if (d) { d.hidden = true; $('scrim').hidden = true; $('detail').innerHTML = ''; }
  document.body.style.overflow = '';
}
$('scrim').addEventListener('click', closeOne);
addEventListener('keydown', e => { if (e.key === 'Escape' && current) closeOne(); });
async function openOne(id) {
  current = id;
  const d = $('detail'); $('drawer').hidden = false; $('scrim').hidden = false; document.body.style.overflow = 'hidden';
  d.innerHTML = '<p class="mute">Loading...</p>'; $('drawer').scrollTop = 0;
  try {
    const res = await api('setup_forms?select=*&id=eq.' + encodeURIComponent(id));
    if (!res || !res[0]) throw new Error('Not found');
    if (current !== id) return;
    const r = res[0]; detailRow = r;
    const lr = rows.find(x => x.id === id); if (lr) { lr.status = r.status; lr.owner_notes = r.owner_notes; }
    notesState = parseNotes(r.owner_notes);
    const a = r.answers || {}, wa = waLink(r.whatsapp || (a.f || {}).wa), tel = telLink(r.whatsapp || (a.f || {}).wa);
    d.innerHTML = `<div class="dtop"><div class="dh"><h2>${txt(r.club_name)}</h2>
    <p class="mute">Sent ${esc(when(r.submitted_at))}${has(r.contact_name) ? ' by ' + esc(r.contact_name) + (has(r.contact_role) ? ', ' + esc(r.contact_role) : '') : ''}${r.lang ? ' · filled in ' + (r.lang === 'ar' ? 'Arabic' : 'English') : ''}${has(a.ref) ? ' · ' + esc(a.ref) : ''}</p>
    <p>${r.is_sample ? '<span class="badge sample">Sample, made up</span> ' : ''}${a.quick ? '<span class="badge quick">Call me</span>' : ''}</p></div>
    <button type="button" class="x" id="dx" aria-label="Close">✕</button></div>
    <div class="acts">${tel ? `<a href="${tel}">Call ${esc(r.whatsapp)}</a>` : ''}${wa ? `<a class="wa" href="${wa}" target="_blank" rel="noopener noreferrer">Open WhatsApp chat</a>` : ''}</div>
    <div class="stsel" id="stsel"></div>
    <h3>Checklist</h3>
    <ul class="check">${CHECK.map(([k, l]) => `<li><label><input type="checkbox" data-ck="${k}"${notesState.done.includes(k) ? ' checked' : ''}><span>${l}</span></label></li>`).join('')}</ul>
    <div class="own"><h3>Your notes</h3><label for="nt" class="mute" style="font-weight:400">Only you see these.</label><textarea id="nt" maxlength="4500">${esc(notesState.notes)}</textarea>
    <button type="button" class="pri" id="save">Save notes</button><span class="saved" id="svd" role="status"></span></div>
    ${a.form === 'build' ? renderBuild(r) : a.v === 3 && a.type === 'custom' ? renderCustom(r) : a.v === 2 ? renderV2(r) : renderV1(r)}
    <details><summary>See the form as they sent it (text)</summary><div class="box" dir="auto" style="margin-top:10px">${esc(r.summary || '')}</div></details>`;
    drawDetailStatus();
    $('dx').onclick = closeOne;
    $('stsel').onclick = e => { const b = e.target.closest('[data-st]'); if (b) move(id, b.dataset.st); };
    d.querySelector('.check').onchange = async e => {
      const k = e.target.dataset.ck; if (!k) return;
      const before = notesState.done.slice();
      notesState.done = CHECK.map(c => c[0]).filter(c => c === k ? e.target.checked : notesState.done.includes(c));
      const packed = packNotes(notesState); const lr2 = rows.find(x => x.id === id); const old = lr2 && lr2.owner_notes;
      if (lr2) lr2.owner_notes = packed; drawBoard();
      try { await patch(id, {owner_notes: packed}); }
      catch (err) { notesState.done = before; e.target.checked = !e.target.checked; if (lr2) lr2.owner_notes = old; drawBoard(); toast('Not saved: ' + err.message); }
    };
    $('save').onclick = async () => {
      $('save').disabled = true; $('svd').textContent = '';
      notesState.notes = $('nt').value.slice(0, 4500);
      const packed = packNotes(notesState);
      try { await patch(id, {owner_notes: packed}); const lr2 = rows.find(x => x.id === id); if (lr2) lr2.owner_notes = packed; $('svd').textContent = 'Saved'; }
      catch (e) { $('svd').textContent = e.message; }
      finally { $('save').disabled = false; }
    };
  } catch (e) { d.innerHTML = `<p class="err">${esc(e.message)}</p><button type="button" class="ghost" id="dx">Close</button>`; $('dx').onclick = closeOne; }
}

// ---------- start ----------
if (!CFG.url || !CFG.key) { show('login'); $('lerr').textContent = 'The database is not connected yet.'; $('lb').disabled = true; }
else {
  loadSession();
  if (session) api('rpc/is_owner', {method:'POST', body:'{}'}).then(ok => { if (ok === true) { bumpIdle(); show('app'); loadList(); } else signOut(); }).catch(() => signOut());
  else show('login');
}
})();

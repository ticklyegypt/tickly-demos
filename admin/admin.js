(() => {
'use strict';
const CFG = window.TICKLY_DB || {};
const $ = id => document.getElementById(id);
const SKEY = 'tickly_owner_session';
const IDLE_MS = 30 * 60 * 1000;
let session = null, rows = [], current = null, filter = 'all', idleTimer = null;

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
  document.body.classList.remove('open');
  if (which === 'login') { $('pw').value = ''; $('detail').hidden = true; $('pickMsg').hidden = false; }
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

// ---------- list ----------
const STATUS = {new:'New', in_progress:'In progress', live:'Live', archived:'Archived'};
const FILTERS = [['all','All'],['new','New'],['in_progress','In progress'],['live','Live'],['archived','Archived']];
function drawFilters() {
  $('filters').innerHTML = FILTERS.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${l}</button>`).join('');
}
$('filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; drawFilters(); drawList(); } });
async function loadList() {
  $('items').innerHTML = '<li class="mute">Loading...</li>';
  try {
    rows = await api('setup_forms?select=id,submitted_at,club_name,contact_name,whatsapp,status,is_sample&order=submitted_at.desc&limit=500');
    drawList();
  } catch (e) { $('items').innerHTML = `<li class="err">${esc(e.message)}</li>`; }
}
function drawList() {
  const q = $('q').value.trim().toLowerCase();
  const list = rows.filter(r => (filter === 'all' ? r.status !== 'archived' : r.status === filter) &&
    (!q || (r.club_name + ' ' + (r.contact_name || '')).toLowerCase().includes(q)));
  $('empty').hidden = list.length > 0;
  $('empty').textContent = rows.length ? 'Nothing matches.' : 'No forms yet. When a club sends the form, it shows up here.';
  $('items').innerHTML = list.map(r => `<li><button type="button" data-id="${esc(r.id)}" aria-current="${current === r.id}">
    <span class="nm">${txt(r.club_name)}${r.is_sample ? '<span class="badge sample">Sample</span>' : ''}<span class="badge ${esc(r.status)}">${esc(STATUS[r.status] || r.status)}</span></span>
    <span class="sub">${esc(when(r.submitted_at))}${has(r.contact_name) ? ' · ' + esc(r.contact_name) : ''}</span></button></li>`).join('');
}
$('q').addEventListener('input', drawList);
$('reload').addEventListener('click', loadList);
$('items').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) openOne(b.dataset.id); });

// ---------- detail ----------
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

function render(r) {
  const a = r.answers || {}, f = a.f || {};
  const arr = k => Array.isArray(a[k]) ? a[k] : [];
  const branches = arr('branches'), courts = arr('courts').filter(c => has(c.name)), bands = arr('bands').filter(b => has(b.p60) || has(b.p90)), staff = arr('staff').filter(s => has(s.name));
  const brName = i => { const b = branches[+i]; return b && has(b.name) ? txt(b.name) : 'Branch ' + (+i + 1); };
  const dep = f.dep === 'pct' ? `${esc(f.depV)}% of the price` : f.dep === 'fix' ? `${esc(f.depV)} EGP` : DEPS[f.dep] ? DEPS[f.dep] : txt('');
  const wa = waLink(f.wa || r.whatsapp);
  const slot = a.slot;
  return `
  <button type="button" class="ghost sm back" id="back">← All clients</button>
  <div class="dh"><div><h2>${txt(r.club_name)}</h2><p class="mute">Sent ${esc(when(r.submitted_at))}${has(r.contact_name) ? ' by ' + esc(r.contact_name) + (has(r.contact_role) ? ', ' + esc(r.contact_role) : '') : ''}${r.lang ? ' · filled in ' + (r.lang === 'ar' ? 'Arabic' : 'English') : ''}</p></div>
  <div>${r.is_sample ? '<span class="badge sample">Sample, made up</span> ' : ''}<span class="badge ${esc(r.status)}">${esc(STATUS[r.status] || r.status)}</span></div></div>
  <div class="acts">${wa ? `<a class="wa" href="${wa}" target="_blank" rel="noopener noreferrer">Open WhatsApp chat</a>` : ''}</div>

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

  <details><summary>See the form as the club sent it (text)</summary><div class="box" dir="auto" style="margin-top:10px">${esc(r.summary || '')}</div></details>

  <div class="own"><h3>Your notes</h3>
    <div class="row"><div><label for="st">Status</label><select id="st">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}"${r.status === k ? ' selected' : ''}>${l}</option>`).join('')}</select></div></div>
    <label for="nt">Notes (only you see these)</label><textarea id="nt" maxlength="5000">${esc(r.owner_notes || '')}</textarea>
    <button type="button" class="pri" id="save">Save</button><span class="saved" id="svd" role="status"></span>
  </div>`;
}
async function openOne(id) {
  current = id; drawList();
  $('pickMsg').hidden = true; const d = $('detail'); d.hidden = false; d.innerHTML = '<p class="mute">Loading...</p>';
  document.body.classList.add('open'); scrollTo(0, 0);
  try {
    const res = await api('setup_forms?select=*&id=eq.' + encodeURIComponent(id));
    if (!res || !res[0]) throw new Error('Not found');
    d.innerHTML = render(res[0]);
    $('back').onclick = () => { document.body.classList.remove('open'); current = null; drawList(); };
    $('save').onclick = async () => {
      $('save').disabled = true; $('svd').textContent = '';
      try {
        await api('setup_forms?id=eq.' + encodeURIComponent(id), {method:'PATCH', headers:{Prefer:'return=minimal'}, body:JSON.stringify({status:$('st').value, owner_notes:$('nt').value.slice(0, 5000)})});
        const row = rows.find(x => x.id === id); if (row) row.status = $('st').value; drawList();
        $('svd').textContent = 'Saved';
      } catch (e) { $('svd').textContent = e.message; }
      finally { $('save').disabled = false; }
    };
  } catch (e) { d.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}

// ---------- start ----------
drawFilters();
if (!CFG.url || !CFG.key) { show('login'); $('lerr').textContent = 'The database is not connected yet.'; $('lb').disabled = true; }
else {
  loadSession();
  if (session) api('rpc/is_owner', {method:'POST', body:'{}'}).then(ok => { if (ok === true) { bumpIdle(); show('app'); loadList(); } else signOut(); }).catch(() => signOut());
  else show('login');
}
})();

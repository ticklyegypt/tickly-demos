// Tickly HQ data: Supabase (owner only) or made-up demo data
(() => {
'use strict';
const CFG = window.TICKLY_DB || {};
const SKEY = 'tickly_owner_session';
const DEMO = /[?&]demo\b/.test(location.search);
let session = null;

function save(s) { session = s; try { if (s) sessionStorage.setItem(SKEY, JSON.stringify(s)); else sessionStorage.removeItem(SKEY); } catch (e) {} }
function load() { try { session = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch (e) { session = null; } return session; }
async function auth(path, body) {
  const r = await fetch(CFG.url + '/auth/v1/' + path, {method: 'POST', headers: {apikey: CFG.key, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error_description || j.msg || j.message || 'Sign in failed'); e.status = r.status; throw e; }
  return {access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000};
}
let refreshing = null;
async function token() {
  if (!session) { const e = new Error('signed out'); e.auth = true; throw e; }
  if (Date.now() > session.expires_at - 90000) {
    if (!refreshing) refreshing = auth('token?grant_type=refresh_token', {refresh_token: session.refresh_token}).then(s => { save(s); HQDB.onToken && HQDB.onToken(s.access_token); }).finally(() => { refreshing = null; });
    try { await refreshing; } catch (e) { save(null); e.auth = true; throw e; }
  }
  return session.access_token;
}
async function rest(path, opts = {}) {
  const t = await token();
  const r = await fetch(CFG.url + '/rest/v1/' + path, Object.assign({}, opts, {headers: Object.assign({apikey: CFG.key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json'}, opts.headers || {})}));
  if (r.status === 401) { save(null); const e = new Error('auth'); e.auth = true; throw e; }
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || ('Error ' + r.status)); }
  if (r.status === 204 || r.status === 201 && !String(opts.headers && opts.headers.Prefer || '').includes('representation')) return null;
  const txt = await r.text(); return txt ? JSON.parse(txt) : null;
}
const enc = encodeURIComponent;
const signCache = new Map();

const real = {
  demo: false,
  hasConfig: () => !!(CFG.url && CFG.key),
  session: () => load(),
  async signIn(email, password) { save(await auth('token?grant_type=password', {email, password})); return session; },
  async isOwner() { return (await rest('rpc/is_owner', {method: 'POST', body: '{}'})) === true; },
  signOut() { const s = session; save(null); signCache.clear(); if (s) fetch(CFG.url + '/auth/v1/logout', {method: 'POST', headers: {apikey: CFG.key, Authorization: 'Bearer ' + s.access_token}}).catch(() => {}); },
  token,
  async loadAll() {
    const [deals, acts, posts, files, forms, leads, settings] = await Promise.all([
      rest('deals?select=*&order=position.asc,created_at.asc&limit=2000'),
      rest('activities?select=*&order=at.desc&limit=1500'),
      rest('posts?select=*&order=day.asc,id.asc&limit=1000'),
      rest('vault_files?select=*&order=folder.asc,name.asc,version.desc&limit=3000'),
      rest('setup_forms?select=id,submitted_at,club_name,contact_name,contact_role,whatsapp,status,is_sample,lang,summary,answers&order=submitted_at.desc&limit=300'),
      rest('leads?select=*&order=created_at.desc&limit=300'),
      rest('settings?select=key,value')
    ]);
    const set = {}; (settings || []).forEach(s => { set[s.key] = s.value; });
    return {deals: deals || [], acts: acts || [], posts: posts || [], files: files || [], forms: forms || [], leads: leads || [], settings: set};
  },
  async insert(table, row) { const r = await rest(table, {method: 'POST', headers: {Prefer: 'return=representation'}, body: JSON.stringify(row)}); return r && r[0]; },
  async update(table, id, patch, key = 'id') { await rest(`${table}?${key}=eq.${enc(id)}`, {method: 'PATCH', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(patch)}); },
  async remove(table, id, key = 'id') { await rest(`${table}?${key}=eq.${enc(id)}`, {method: 'DELETE', headers: {Prefer: 'return=minimal'}}); },
  async setSetting(key, value) { await rest('settings?on_conflict=key', {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}, body: JSON.stringify({key, value, updated_at: new Date().toISOString()})}); },
  async sign(paths, opt = {}) {
    const out = {}, need = [], now = Date.now(), ttl = opt.expires || 3600;
    paths.forEach(p => { const c = !opt.fresh && signCache.get(p); if (c && c.exp > now + 120000) out[p] = c.url; else if (p) need.push(p); });
    for (let i = 0; i < need.length; i += 100) {
      const chunk = need.slice(i, i + 100);
      const t = await token();
      const r = await fetch(CFG.url + '/storage/v1/object/sign/vault', {method: 'POST', headers: {apikey: CFG.key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json'}, body: JSON.stringify({expiresIn: ttl, paths: chunk})});
      if (!r.ok) throw new Error('Could not open files (' + r.status + ')');
      const j = await r.json();
      j.forEach(x => { if (x.signedURL) { const url = CFG.url + '/storage/v1' + x.signedURL; out[x.path] = url; if (!opt.fresh) signCache.set(x.path, {url, exp: now + ttl * 1000}); } });
    }
    return out;
  },
  async upload(path, blob, type) {
    const t = await token();
    const r = await fetch(CFG.url + '/storage/v1/object/vault/' + path.split('/').map(enc).join('/'), {method: 'POST', headers: {apikey: CFG.key, Authorization: 'Bearer ' + t, 'Content-Type': type || blob.type || 'application/octet-stream', 'x-upsert': 'false', 'cache-control': '3600'}, body: blob});
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || j.error || ('Upload failed ' + r.status)); }
  },
  async removeFiles(paths) {
    const t = await token();
    const r = await fetch(CFG.url + '/storage/v1/object/vault', {method: 'DELETE', headers: {apikey: CFG.key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json'}, body: JSON.stringify({prefixes: paths})});
    if (!r.ok) throw new Error('Could not delete (' + r.status + ')');
    paths.forEach(p => signCache.delete(p));
  },
  async fetchText(path) { const u = (await real.sign([path]))[path]; const r = await fetch(u); if (!r.ok) throw new Error('Could not open'); return r.text(); },
  realtime(onEvent, onState) { return startRealtime(onEvent, onState); }
};

// ---------- live updates (Supabase Realtime, plain websocket) ----------
function startRealtime(onEvent, onState) {
  let ws = null, hb = null, ref = 0, stopped = false, retry = 1000, joined = false;
  const topic = 'realtime:tickly-hq';
  const send = (event, payload, t = topic) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({topic: t, event, payload, ref: String(++ref), join_ref: t === topic ? '1' : undefined})); };
  async function open() {
    if (stopped) return;
    let tk; try { tk = await token(); } catch (e) { onState(false); return; }
    const u = CFG.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + enc(CFG.key) + '&vsn=1.0.0';
    ws = new WebSocket(u);
    ws.onopen = () => {
      retry = 1000;
      send('phx_join', {config: {broadcast: {self: false}, presence: {key: ''}, private: false, postgres_changes: [
        {event: 'INSERT', schema: 'public', table: 'setup_forms'}, {event: 'INSERT', schema: 'public', table: 'leads'}, {event: '*', schema: 'public', table: 'deals'}]}, access_token: tk});
      clearInterval(hb); hb = setInterval(() => send('heartbeat', {}, 'phoenix'), 25000);
    };
    ws.onmessage = m => {
      let j; try { j = JSON.parse(m.data); } catch (e) { return; }
      if (j.event === 'phx_reply' && j.topic === topic && j.payload && j.payload.status === 'ok' && !joined) { joined = true; onState(true); }
      else if (j.event === 'phx_reply' && j.payload && j.payload.status === 'error') onState(false);
      else if (j.event === 'postgres_changes' && j.payload && j.payload.data) onEvent(j.payload.data);
      else if (j.event === 'system' && j.payload && j.payload.status === 'ok' && !joined) { joined = true; onState(true); }
    };
    ws.onclose = () => { joined = false; onState(false); clearInterval(hb); if (!stopped) setTimeout(open, retry = Math.min(retry * 2, 30000)); };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  HQDB.onToken = t => send('access_token', {access_token: t});
  open();
  return {stop() { stopped = true; clearInterval(hb); try { ws && ws.close(); } catch (e) {} }};
}

window.HQDB = DEMO ? null : real;
window.HQ_DEMO = DEMO;
})();

// Level 27 reminders: a Supabase Edge Function named "l27-push".
// It keeps its own web push keys in the database, so no secret has to be pasted anywhere.
//   GET  ?vapid=1                -> the public key a browser needs to subscribe
//   POST {"action":"tick"}       -> sends the reminders that are due now (run every 5 minutes by pg_cron)
//   POST {"action":"test"} + the signed-in user's token -> sends a test to that user's devices
import { createClient } from 'npm:@supabase/supabase-js@2';

// ---- core start (plain JavaScript, tested outside Supabase) ----
const te = new TextEncoder();
const b64e = (buf) => { let s = ''; for (const c of new Uint8Array(buf)) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64d = (str) => { str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; const s = atob(str); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0); const o = new Uint8Array(n); let i = 0; for (const x of xs) { o.set(x, i); i += x.length; } return o; };
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }

async function makeVapid() {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { publicKey: b64e(await crypto.subtle.exportKey('raw', kp.publicKey)), privateJwk: await crypto.subtle.exportKey('jwk', kp.privateKey) };
}
async function vapidAuth(endpoint, keys, subject) {
  const enc = (o) => b64e(te.encode(JSON.stringify(o)));
  const unsigned = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject });
  const jwk = { ...keys.privateJwk }; delete jwk.key_ops; delete jwk.ext;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(unsigned));
  return `vapid t=${unsigned}.${b64e(sig)}, k=${keys.publicKey}`;
}
// RFC 8291 message encryption (aes128gcm)
async function encryptPush(sub, text) {
  const ua = b64d(sub.p256dh), auth = b64d(sub.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hmac(await hmac(auth, shared), cat(te.encode('WebPush: info\0'), ua, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}
async function sendPush(sub, payload, keys, subject) {
  const body = await encryptPush(sub, JSON.stringify(payload));
  const r = await fetch(sub.endpoint, { method: 'POST', body, headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Authorization: await vapidAuth(sub.endpoint, keys, subject) } });
  await r.body?.cancel?.();
  return r.status;
}

// Prayer times, Egyptian General Authority method (same as the app)
const CITIES = { 'Cairo': [30.0444, 31.2357], 'New Cairo': [30.03, 31.47], 'Sherouk City': [30.1266, 31.605], 'Nasr City': [30.0561, 31.3301], 'Giza': [30.0131, 31.2089], '6th of October': [29.9285, 30.9188], 'Alexandria': [31.2001, 29.9187] };
const R = Math.PI / 180, sn = (d) => Math.sin(d * R), cs = (d) => Math.cos(d * R), tn = (d) => Math.tan(d * R), asn = (x) => Math.asin(x) / R, acs = (x) => Math.acos(x) / R, at2 = (y, x) => Math.atan2(y, x) / R, act = (x) => Math.atan(1 / x) / R, fa = (a) => ((a % 360) + 360) % 360, fh = (h) => ((h % 24) + 24) % 24;
function cairoOff(d) { try { const s = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', timeZoneName: 'shortOffset' }).formatToParts(d).find((p) => p.type === 'timeZoneName').value; const m = s.match(/GMT([+-]\d+)/); return m ? +m[1] : 2; } catch (e) { return 2; } }
function prayers(cityName, s) {
  const [lat, lng] = CITIES[cityName] || CITIES['Cairo']; const [y, m, d] = s.split('-').map(Number);
  let Y = y, M = m; if (M <= 2) { Y--; M += 12; } const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4); const jd0 = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5 - lng / 360;
  const sun = (t) => { const D = jd0 + t - 2451545, g = fa(357.529 + 0.98560028 * D), q = fa(280.459 + 0.98564736 * D), L = fa(q + 1.915 * sn(g) + 0.02 * sn(2 * g)), e = 23.439 - 0.00000036 * D, RA = at2(cs(e) * sn(L), cs(L)) / 15; return { decl: asn(sn(e) * sn(L)), eqt: q / 15 - fh(RA) }; };
  const mid = (t) => fh(12 - sun(t).eqt);
  const ang = (a, t, ccw) => { const so = sun(t), n = mid(t), x = acs((-sn(a) - sn(so.decl) * sn(lat)) / (cs(so.decl) * cs(lat))) / 15; return n + (ccw ? -x : x); };
  const asr = (t) => { const so = sun(t); return ang(-act(1 + tn(Math.abs(lat - so.decl))), t); };
  const tz = cairoOff(new Date(Date.UTC(y, m - 1, d, 10)));
  const raw = { Fajr: ang(19.5, 5 / 24, true), Dhuhr: mid(0.5) + 1 / 60, Asr: asr(13 / 24), Maghrib: ang(0.833, 0.75), Isha: ang(17.5, 0.75) };
  const o = {}; for (const k in raw) o[k] = Math.round(fh(raw[k] + tz - lng / 15) * 60); return o;
}
const pad = (n) => String(n).padStart(2, '0');
const hm = (m) => { let h = Math.floor(m / 60) % 24; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(m % 60) + ' ' + ap; };
function cairoNow(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`; const [y, m, dd] = date.split('-').map(Number);
  return { date, mins: (+p.hour % 24) * 60 + +p.minute, dow: new Date(Date.UTC(y, m - 1, dd)).getUTCDay() };
}
// What is due for one person right now. WINDOW minutes of slack covers a late or missed run.
const WINDOW = 15;
function dueFor(docs, now) {
  const st = docs.settings; if (!st) return [];
  const on = (k) => (st.reminders || {})[k] !== false;
  const T = now.date, mk = T.slice(0, 7), day = docs.days[T] || {};
  const out = []; const add = (key, at, body, tag) => { if (at <= now.mins && now.mins - at < WINDOW) out.push({ key, payload: { title: 'Level 27', body, tag, url: './' } }); };
  if (on('check') && !day.checked) add(`check:${T}`, 18 * 60, 'Your 6 PM check is open. Two to fifteen minutes, then you\'re done for today.', 'check');
  if (on('review') && now.dow === 5 && !day.review) add(`review:${T}`, 16 * 60, 'Friday check-in time. About 15 minutes, and your tree grows a branch.', 'review');
  if (on('prayers')) { const p = prayers(st.city, T); for (const k in p) add(`p:${T}:${k}`, p[k], `It's time for ${k} (${hm(p[k])}).`, 'prayer'); }
  if (on('month') && T.endsWith('-01') && !docs.months[mk]) add(`month:${mk}`, 10 * 60, 'New month. Tell Level 27 how much money you have, so it can count what\'s left each day.', 'month');
  if (on('ice')) for (const [id, x] of Object.entries(docs.ice)) if (x && x.status === 'wait' && x.until === T) add(`ice:${id}`, 10 * 60, `Your wait on ${String(x.name || 'something').slice(0, 60)} is over. Still want it?`, 'ice:' + id);
  return out;
}
// ---- core end ----

const SUBJECT = 'https://ticklyegypt.github.io/tickly-demos/level27/';
function adminKey() { try { const j = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); if (j.default) return j.default; } catch (_) { /* fall back */ } return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''; }
const db = createClient(Deno.env.get('SUPABASE_URL')!, adminKey(), { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

let KEYS: any = null;
async function keys() {
  if (KEYS) return KEYS;
  let r = await db.from('l27_push_keys').select('public_key, private_jwk').eq('id', 1).maybeSingle();
  if (r.error) throw r.error;
  if (!r.data) {
    const k = await makeVapid();
    const ins = await db.from('l27_push_keys').insert({ id: 1, public_key: k.publicKey, private_jwk: k.privateJwk });
    if (ins.error && ins.error.code !== '23505') throw ins.error;
    r = await db.from('l27_push_keys').select('public_key, private_jwk').eq('id', 1).single();
    if (r.error) throw r.error;
  }
  return (KEYS = { publicKey: r.data.public_key, privateJwk: r.data.private_jwk });
}
async function deliver(subs: any[], payload: unknown) {
  const k = await keys(); let sent = 0;
  for (const s of subs) {
    try {
      const status = await sendPush(s, payload, k, SUBJECT);
      if (status === 404 || status === 410) await db.from('l27_push_subs').delete().eq('user_id', s.user_id).eq('endpoint', s.endpoint);
      else if (status < 300) sent++;
      else console.log('push refused', status, new URL(s.endpoint).host);
    } catch (e) { console.log('push failed', String(e)); }
  }
  return sent;
}
async function tick() {
  const now = cairoNow(new Date());
  const subs = await db.from('l27_push_subs').select('*');
  if (subs.error) throw subs.error;
  const byUser = new Map<string, any[]>();
  for (const s of subs.data) byUser.set(s.user_id, [...(byUser.get(s.user_id) || []), s]);
  let sent = 0;
  for (const [uid, list] of byUser) {
    const r = await db.from('l27_docs').select('col, id, data').eq('user_id', uid)
      .or(`col.eq.settings,col.eq.ice,and(col.eq.days,id.eq.${now.date}),and(col.eq.months,id.eq.${now.date.slice(0, 7)})`);
    if (r.error) { console.log('read failed', r.error.message); continue; }
    const docs: any = { settings: null, days: {}, ice: {}, months: {} };
    for (const row of r.data) { if (row.col === 'settings') docs.settings = row.data; else if (docs[row.col]) docs[row.col][row.id] = row.data; }
    for (const d of dueFor(docs, now)) {
      const claim = await db.from('l27_push_sent').insert({ user_id: uid, key: d.key });
      if (claim.error) { if (claim.error.code !== '23505') console.log('claim failed', claim.error.message); continue; }
      sent += await deliver(list, d.payload);
    }
  }
  if (now.mins < 5) await db.from('l27_push_sent').delete().lt('sent_at', new Date(Date.now() - 40 * 864e5).toISOString());
  return { ok: true, users: byUser.size, sent, at: `${now.date} ${hm(now.mins)}` };
}
async function test(req: Request) {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const u = await db.auth.getUser(token);
  if (u.error || !u.data.user) return json({ error: 'Please sign in again.' }, 401);
  const subs = await db.from('l27_push_subs').select('*').eq('user_id', u.data.user.id);
  if (subs.error) throw subs.error;
  const sent = await deliver(subs.data, { title: 'Level 27', body: 'Reminders are on for this device.', tag: 'test', url: './' });
  return json({ ok: true, devices: subs.data.length, sent });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const url = new URL(req.url);
    if (req.method === 'GET' && url.searchParams.has('vapid')) return json({ publicKey: (await keys()).publicKey });
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    if (body.action === 'tick') return json(await tick());
    if (body.action === 'test') return await test(req);
    return json({ ok: true, name: 'l27-push' });
  } catch (e) {
    console.log('error', String((e as any)?.message || e));
    return json({ error: String((e as any)?.message || e) }, 500);
  }
});

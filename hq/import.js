(() => {
'use strict';
const CFG = window.TICKLY_DB || {};
const $ = id => document.getElementById(id);
const log = m => { $('log').textContent = m + '\n' + $('log').textContent; };
let K = '';
let done = 0, failed = 0, busy = 0;
const parts = new Map();
const sum = () => { $('sum').textContent = 'Uploaded ' + done + (failed ? ' · failed ' + failed : '') + (busy ? ' · working' : ' · idle'); };
const types = {png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', mp4: 'video/mp4', pdf: 'application/pdf', html: 'text/html', csv: 'text/csv', txt: 'text/plain', md: 'text/markdown', ttf: 'font/ttf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const typeOf = n => types[(n.split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
function entries(buf) {
  const v = new DataView(buf); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const count = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = [];
  const dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip');
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nl));
    if (method !== 0) throw new Error('compressed entry ' + name);
    const ln = v.getUint16(lo + 26, true), le = v.getUint16(lo + 28, true), start = lo + 30 + ln + le;
    out.push({name, data: buf.slice(start, start + size)});
    p += 46 + nl + el + cl;
  }
  return out;
}
async function up(path, blob) {
  const r = await fetch(CFG.url + '/storage/v1/object/vault/' + path.split('/').map(encodeURIComponent).join('/'), {method: 'POST', headers: {apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': typeOf(path), 'x-upsert': 'false', 'cache-control': '3600'}, body: blob});
  if (r.ok) return 'ok';
  const t = await r.text();
  if (r.status === 409 || /exists|Duplicate/i.test(t)) return 'exists';
  throw new Error(r.status + ' ' + t.slice(0, 160));
}
async function seed(data) {
  const r = await fetch(CFG.url + '/rest/v1/rpc/hq_import', {method: 'POST', headers: {apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json'}, body: JSON.stringify({k: K, data})});
  const t = await r.text();
  if (!r.ok) throw new Error('seed ' + r.status + ' ' + t.slice(0, 200));
  log('Rows added: ' + t);
}
async function run(file) {
  busy++; sum();
  try {
    const list = entries(await file.arrayBuffer());
    log(file.name + ': ' + list.length + ' entries');
    const jobs = [];
    for (const en of list) {
      if (en.name === '_seed.json') { await seed(JSON.parse(new TextDecoder().decode(en.data))); continue; }
      const m = en.name.match(/^(.*)\.part(\d+)of(\d+)$/);
      if (m) {
        const g = parts.get(m[1]) || {n: +m[3], got: {}}; g.got[m[2]] = en.data; parts.set(m[1], g);
        if (Object.keys(g.got).length < g.n) { log('part ' + m[2] + '/' + m[3] + ' of ' + m[1] + ' kept'); continue; }
        const chunks = []; for (let i = 1; i <= g.n; i++) chunks.push(g.got[i]);
        parts.delete(m[1]);
        jobs.push({name: m[1], blob: new Blob(chunks, {type: typeOf(m[1])})});
      } else jobs.push({name: en.name, blob: new Blob([en.data], {type: typeOf(en.name)})});
    }
    let i = 0;
    const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; try { await up(j.name, j.blob); done++; } catch (e) { failed++; log('FAILED ' + j.name + ': ' + e.message); } sum(); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    log(file.name + ' finished');
  } catch (e) { failed++; log('ERROR ' + file.name + ': ' + e.message); }
  busy--; sum();
}
$('kf').addEventListener('submit', e => { e.preventDefault(); K = $('k').value.trim(); $('k').value = ''; $('ks').textContent = K ? 'Key set (' + K.length + ' characters)' : 'Key not set'; });
$('f').addEventListener('change', e => { const f = e.target.files[0]; if (f) run(f); e.target.value = ''; });
sum();
})();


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
    ul.append(h('button.ii', {type: 'button', 'aria-current': String(x.id === S.ib.sel), onclick: () => { S.ib.sel = x.id; markSeen(x.id); render(); }},
      avatar(x.club_name || '?', kind, 38),
      h('div.t', h('b', h('span', x.club_name || '—'), x.is_sample ? h('span.chip', T.sample) : null), h('small', (x.contact_name || '') + (x.contact_name ? ' · ' : '') + rel(when)), h('small', S.ib.tab === 'forms' ? T.fstatus[x.status] || x.status : T.leadSt[x.status] || x.status)),
      isNew ? h('span.unread', {'aria-label': T.unseen}) : null));
  });
  const wrap = h('div.inbox' + (sel ? '.open' : ''),
    h('div.ilist-wrap', h('div.card', {style: {padding: '12px'}}, h('div', {style: {marginBottom: '10px'}}, tabs), list.length ? ul : h('div.empty', ic('inbox'), T.inboxEmpty))),
    h('div.idetail', sel ? inboxDetail(sel) : h('div.card.empty', ic('inbox'), T.inboxEmpty)));
  if (sel) markSeen(sel.id);
  v.append(h('div.bar', h('h2', {style: {margin: 0, fontSize: '18px'}}, T.inboxTitle), h('div.sp'), link('../admin/', T.openAdmin, 'sm', 'ext')), wrap);
};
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
    [T.cmdGo + ' ' + T.home, 'home', () => go('home')], [T.cmdGo + ' ' + T.inbox, 'inbox', () => go('inbox')], [T.cmdGo + ' ' + T.sales, 'board', () => go('sales')],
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
  sheet(T.keysTitle, h('div.keys', k(['Ctrl', 'K'], T.kOpen), k(['/'], T.kOpen), k(['g', 'h'], T.cmdGo + ' ' + T.home), k(['g', 'i'], T.cmdGo + ' ' + T.inbox), k(['g', 's'], T.cmdGo + ' ' + T.sales), k(['g', 'c'], T.cmdGo + ' ' + T.content), k(['g', 'f'], T.cmdGo + ' ' + T.files), k(['n'], T.kNew), k(['o'], T.cmdFocus), k(['?'], T.kHelp), k(['Esc'], T.kEsc)));
}
let gKey = 0;
document.addEventListener('keydown', e => {
  if (!S.ready) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); const p = $('.pal'); if (p) layers[layers.length - 1].close(); else openPalette(); return; }
  if (e.key === 'Escape') { const l = layers[layers.length - 1]; if (l) { e.preventDefault(); l.close(); } return; }
  const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
  if (typing || e.ctrlKey || e.metaKey || e.altKey || layers.length) return;
  const k = e.key;
  if (Date.now() - gKey < 1200) { const m = {h: 'home', i: 'inbox', s: 'sales', c: 'content', f: 'files'}[k]; gKey = 0; if (m) { e.preventDefault(); go(m); } return; }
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
    toggle(T.themeDark, !prefs.light, v => { setTheme(!v); return v; }),
    h('div.sw', h('span', T.lang), h('div.seg', ['ar', 'en'].map(x => h('button', {type: 'button', 'aria-pressed': String(lang === x), onclick: () => { s.close(); setLang(x); }}, x === 'ar' ? T.langAr : T.langEn)))),
    h('h4', T.install), h('p.mute', {style: {fontSize: '13px', margin: 0}}, T.installHow),
    installBtn && h('button.btn.sm', {type: 'button', style: {marginTop: '8px'}, onclick: async () => { installBtn.prompt(); installBtn = null; s.close(); }}, ic('dl'), T.install2),
    h('h4', T.keysTitle), h('button.btn.sm.hide-s', {type: 'button', onclick: () => { s.close(); openKeys(); }}, ic('keyb'), T.keysTitle),
    h('div', {style: {marginTop: '22px'}}, h('button.btn.sm', {type: 'button', onclick: doSignOut}, ic('out'), T.signOut))));
}
let installBtn = null;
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
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (S.ready && VIEWS[v] && v !== S.view) { layers.slice().forEach(l => l.close()); closeDrawer(true); S.view = v; render(); window.scrollTo(0, 0); const m = $('.main'); if (m) m.scrollTop = 0; } });
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
async function boot() {
  applyPrefs();
  S.extraFolders = store.get('folders', []);
  if (DEMO && !DB) { await loadScript('demo.js?v=1'); DB = window.HQDB; }
  if (!DB || !DB.hasConfig()) return renderLogin(T.noDb);
  if (!DB.session()) return renderLogin();
  const app = clear($('#app'));
  app.append(h('div.boot', {style: {minHeight: '100vh', display: 'grid', placeItems: 'center'}}, h('div', {style: {textAlign: 'center'}}, h('div.logo', {style: {justifyContent: 'center', fontSize: '28px'}}, 'tickly', h('b', 'HQ')), h('p.mute', T.loading))));
  try {
    if (!DEMO && !(await DB.isOwner())) { DB.signOut(); return renderLogin(T.notOwner); }
    S.data = await DB.loadAll();
  } catch (e) {
    console.error(e);
    if (e && e.auth) return renderLogin(T.ended);
    clear(app).append(h('div', {style: {minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '20px'}}, h('div', h('p', T.loadFail), h('button.btn.pri', {type: 'button', onclick: boot}, T.retry), ' ', h('button.btn', {type: 'button', onclick: doSignOut}, T.signOut))));
    return;
  }
  S.ready = true;
  const hv = location.hash.slice(1);
  S.view = VIEWS[hv] ? hv : 'home';
  shell(); render();
  rt = DB.realtime(onLive, on => { S.live = !!on; chrome(); });
  idleT = Date.now();
  if (!DEMO) idleTimer = setInterval(() => { if (Date.now() - idleT > 30 * 60000) signedOut(); }, 30000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
})();

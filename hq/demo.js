// Made-up data for the Tickly HQ demo. Nothing here is real and nothing is saved.
(() => {
'use strict';
const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
let seq = 0; const id = () => 'demo-' + (++seq);
const svg = (w, h, a, b, label, sub) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * .82}" cy="${h * .18}" r="${w * .22}" fill="#fff" opacity=".08"/><rect x="${w * .08}" y="${h * .08}" width="${w * .14}" height="${w * .14}" rx="${w * .04}" fill="#ff5b24"/><path d="M${w * .115} ${h * .08 + w * .075}l${w * .03} ${w * .03} ${w * .055}-${w * .065}" stroke="#fff" stroke-width="${w * .022}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="${w * .08}" y="${h * .62}" font-family="Sora,Arial" font-weight="800" font-size="${w * .095}" fill="#fff">${label}</text><text x="${w * .08}" y="${h * .62 + w * .1}" font-family="Inter,Arial" font-size="${w * .05}" fill="#fff" opacity=".75">${sub || ''}</text></svg>`);
const blobs = {};
const PAL = [['#15171c', '#3a1f14'], ['#ff5b24', '#a4320c'], ['#1d2a44', '#15171c'], ['#2b1e3f', '#ff5b24'], ['#0f3a2c', '#15171c'], ['#f5f2ee', '#ffd9c7']];

const places = [
  ['Court 9 Padel Club', 'padel', 'New Cairo, 90th Street', 'signed', 750, 4500, 'Starter'],
  ['The Quiet Desk', 'study', 'El Shorouk', 'live', 1250, 9500, 'Plus'],
  ['Iron Room Gym', 'gym', 'Madinaty', 'meeting', 1250, 9500, 'Plus'],
  ['Smile Lab Clinic', 'clinic', 'Fifth Settlement', 'demo', 750, 4500, 'Starter'],
  ['Fade House Barbers', 'salon', 'El Rehab', 'replied', 0, 0, ''],
  ['Little Kickers Academy', 'academy', 'El Shorouk', 'dmed', 0, 0, ''],
  ['Smash Point Padel', 'padel', 'New Cairo', 'dmed', 0, 0, ''],
  ['Focus Hub Coworking', 'study', 'Heliopolis', 'dmed', 0, 0, ''],
  ['Glass Court Arena', 'padel', 'Mostakbal City', 'todo', 0, 0, ''],
  ['Pulse Fitness Studio', 'gym', 'New Cairo', 'todo', 0, 0, ''],
  ['Calm Physio Center', 'clinic', 'El Shorouk', 'todo', 0, 0, ''],
  ['Ace Tennis Academy', 'academy', 'Madinaty', 'todo', 0, 0, ''],
  ['Nile Study Lounge', 'study', 'Maadi', 'todo', 0, 0, ''],
  ['Sky Padel Courts', 'padel', 'Sheikh Zayed', 'todo', 0, 0, ''],
  ['Blade and Co', 'salon', 'New Cairo', 'todo', 0, 0, ''],
  ['North Pole Padel', 'padel', 'El Obour', 'lost', 0, 0, '']
];
const deals = places.map((p, i) => ({id: id(), created_at: ago(400 - i * 10), updated_at: ago(5), name: p[0], kind: p[1], area: p[2], stage: p[3], channel: 'Instagram', instagram: 'https://www.instagram.com/', whatsapp: i % 3 === 1 ? '' : '01000000' + String(200 + i).slice(-3), website: '', phone: p[3] === 'todo' ? '' : '01000000' + String(100 + i).slice(-3), contact_name: ['signed', 'live', 'meeting'].includes(p[3]) ? ['Karim', 'Nour', 'Omar'][i % 3] : '', plan: p[6], setup_fee: p[5] || null, monthly_fee: p[4] || null,
  next_at: ['dmed', 'replied', 'demo'].includes(p[3]) ? day(i % 3 - 1) : null, dm_day: p[3] === 'todo' ? day(0) : null, signed_at: ['signed', 'live'].includes(p[3]) ? day(-12 + i * 5) : null, notes: i === 0 ? 'Owner wants the Arabic page first. Two branches next year.' : '', form_id: null, position: i, is_sample: true}));
const acts = [];
deals.forEach((d, i) => {
  if (d.stage === 'todo') return;
  acts.push({id: id(), deal_id: d.id, at: ago(200 - i * 6), kind: 'dm', body: 'Sent the first message on Instagram.'});
  if (['replied', 'demo', 'meeting', 'signed', 'live'].includes(d.stage)) acts.push({id: id(), deal_id: d.id, at: ago(150 - i * 5), kind: 'reply', body: 'They asked how players pay the deposit.'});
  if (['demo', 'meeting', 'signed', 'live'].includes(d.stage)) acts.push({id: id(), deal_id: d.id, at: ago(100 - i * 4), kind: 'demo', body: 'Sent the demo link. They tried a booking from both sides.'});
  if (['meeting', 'signed', 'live'].includes(d.stage)) acts.push({id: id(), deal_id: d.id, at: ago(60 - i * 3), kind: 'meeting', body: 'Visited for 15 minutes, showed the owner dashboard.'});
  if (['signed', 'live'].includes(d.stage)) acts.push({id: id(), deal_id: d.id, at: ago(30 - i), kind: 'stage', body: 'Moved to Signed'});
});
for (let k = 0; k < 9; k++) if (k % 3 !== 1) acts.push({id: id(), deal_id: deals[6 + (k % 3)].id, at: ago(24 * k + 3), kind: 'dm', body: 'Sent a message on Instagram.'});
acts.sort((a, b) => b.at.localeCompare(a.at));

const posts = []; let pi = 0;
for (let n = -20; n <= 40; n++) {
  const d = day(n), wd = new Date(d + 'T12:00:00').getDay();
  const isPost = [0, 2, 4].includes(wd);
  const k = isPost ? 'post' : 'story', p = PAL[pi++ % PAL.length];
  const fmt = isPost ? (pi % 3 === 0 ? 'Reel (video)' : pi % 3 === 1 ? 'Carousel (5 photos)' : 'Photo') : 'Story';
  const titles = isPost ? ['Book in 30 seconds', 'Your page, your name', 'No more phone calls', 'Every pound, one screen', 'Busy evening? Easy.'] : ['Did you know?', 'Poll: how do you book?', 'Behind the scenes', 'Tip of the day'];
  const title = titles[pi % titles.length];
  const thumbs = [], files = [];
  const count = fmt.startsWith('Carousel') ? 3 : 1;
  for (let c = 0; c < count; c++) {
    const tp = `demo/content/${d}/${c}.jpg`;
    blobs[tp] = svg(isPost ? 400 : 270, isPost ? 500 : 480, p[0], p[1], title, isPost ? (c ? 'Slide ' + (c + 1) : 'tickly') : 'story');
    thumbs.push(tp); files.push(tp);
  }
  posts.push({id: d + '-' + k, day: d, kind: k, format: fmt, time_label: isPost ? '9:00 PM' : '1:00 PM', where_to: isPost ? 'Instagram + Facebook' : 'Instagram story', caption: isPost ? `${title} 👋\n\nهنا بيبقى الكابشن بالعربي والإنجليزي. Here goes the caption in Arabic and English.\n\n#tickly #تيكلي` : '', howto: isPost ? 'Upload the images in order, paste the caption, turn on Share to Facebook, post.' : 'Upload as a story and share to Facebook.', files, thumbs, status: n < 0 ? (n % 7 === -3 ? 'skipped' : 'posted') : 'planned', posted_at: n < 0 ? ago(-n * 24) : null});
}

const FOLDERS = [['Brand - logo, colours, fonts', ['Logo with name - dark.png', 'Logo with name - light.png', 'Logo icon.png', 'Brand colours and rules.html']], ['Plans and documents', ['6-month business plan.pdf', 'Client agreement (draft).docx', 'Competitors.pdf', 'Referral offer.pdf']], ['Portfolio', ['Portfolio - both projects.pdf', 'Booking page - phone.png', 'Owner dashboard.png']], ['Reels and ads', ['Website launch reel.mp4', 'Ad - 15 seconds.mp4']], ['Instagram highlights/How it works', ['Story 1.png', 'Story 2.png', 'Story 3.png']], ['Finding clients', ['DM tracker.xlsx', 'All 100 places.csv']]];
const files = []; let fi = 0;
FOLDERS.forEach(([folder, names]) => names.forEach(name => {
  const path = 'demo/files/' + (++fi) + '-' + name.replace(/[^\w.\- ]/g, '');
  const ext = name.split('.').pop().toLowerCase();
  if (ext === 'png') blobs[path] = svg(600, 450, ...PAL[fi % PAL.length], name.replace(/\.png$/, '').slice(0, 18), 'tickly');
  files.push({id: id(), path, folder, name, size: 40000 + fi * 37311, mime: ext === 'png' ? 'image/png' : ext === 'mp4' ? 'video/mp4' : ext === 'pdf' ? 'application/pdf' : 'application/octet-stream', version: 1, group_key: folder + '/' + name, uploaded_at: ago(fi * 9), pinned: fi === 1 || fi === 5, note: ''});
}));
files.push(Object.assign({}, files[4], {id: id(), version: 2, path: files[4].path + '-v2', uploaded_at: ago(2)}));
blobs[files[files.length - 1].path] = files[4].path;

const forms = [
  {id: id(), submitted_at: ago(0.4), club_name: 'Court 9 Padel Club', contact_name: 'Karim', contact_role: 'Owner', whatsapp: '01000000101', status: 'new', is_sample: true, lang: 'ar', answers: {v: 2, type: 'padel', name: 'Court 9 Padel Club', resources: ['Court 1', 'Court 2', 'Court 3'], len: 90, area: 'New Cairo', pay: ['cash', 'instapay'], deposit: 'part', cancel: '6'}, summary: 'Court 9 Padel Club\nKind: Padel\nCourts: Court 1, Court 2, Court 3\nOne booking: 90 minutes\nArea: New Cairo\nPayment: Cash, InstaPay\nDeposit: part of the price\nFree cancelling: up to 6 hours before'},
  {id: id(), submitted_at: ago(30), club_name: 'The Quiet Desk', contact_name: 'Nour', contact_role: 'Manager', whatsapp: '01000000102', status: 'in_progress', is_sample: true, lang: 'en', answers: {v: 2, type: 'study'}, summary: 'The Quiet Desk\nKind: Study space\nHall: 30 seats\nRooms: 3\nArea: El Shorouk'},
  {id: id(), submitted_at: ago(120), club_name: 'Iron Room Gym', contact_name: 'Omar', contact_role: 'Owner', whatsapp: '01000000103', status: 'live', is_sample: true, lang: 'ar', answers: {v: 2, type: 'gym', quick: true}, summary: 'Iron Room Gym\nKind: Gym\nAsked for a call to finish the rest.'}
];
const leads = [{id: id(), created_at: ago(5), club_name: 'Pulse Fitness Studio', contact_name: 'Mariam', phone: '01000000104', source: 'website', details: {note: 'Asked about class bookings'}, status: 'new', owner_notes: null}];
const settings = {
  profile: {name: 'Youssef'},
  goal: {monthly: 50000, stretch: 100000, by: day(170)},
  daily_dms: 10,
  plans: [{id: 'starter', name: 'Starter', setup: 4500, monthly: 750}, {id: 'plus', name: 'Plus', setup: 9500, monthly: 1250}]
};

const tables = {deals, activities: acts, posts, vault_files: files, setup_forms: forms, leads};
const wait = (ms = 120) => new Promise(r => setTimeout(r, ms));
window.HQDB = {
  demo: true,
  hasConfig: () => true,
  session: () => ({demo: true}),
  async signIn() { return {demo: true}; },
  async isOwner() { return true; },
  signOut() { location.href = location.pathname; },
  async token() { return 'demo'; },
  async loadAll() { await wait(450); return JSON.parse(JSON.stringify({deals, acts, posts, files, forms, leads, settings})); },
  async insert(table, row) { await wait(); const r = Object.assign({id: id(), created_at: new Date().toISOString()}, row); (tables[table] || []).push(r); return r; },
  async update() { await wait(); },
  async remove() { await wait(); },
  async setSetting(k, v) { settings[k] = v; await wait(); },
  async sign(paths) { const o = {}; paths.forEach(p => { let b = blobs[p]; if (b && !b.startsWith('data:')) b = blobs[b]; o[p] = b || svg(600, 450, '#26292f', '#15171c', 'File', 'demo'); }); return o; },
  async upload(path, blob) { await wait(400); blobs[path] = URL.createObjectURL(blob); },
  async removeFiles() { await wait(); },
  async fetchText() { return '<h1 style="font-family:sans-serif">Demo file</h1><p style="font-family:sans-serif">This is a made-up file in the demo.</p>'; },
  realtime(onEvent, onState) {
    setTimeout(() => onState(true), 800);
    const t = setTimeout(() => onEvent({type: 'INSERT', table: 'setup_forms', record: {id: id(), submitted_at: new Date().toISOString(), club_name: 'Glass Court Arena', contact_name: 'Hany', contact_role: 'Owner', whatsapp: '01000000105', status: 'new', is_sample: true, lang: 'ar', answers: {v: 2, type: 'padel'}, summary: 'Glass Court Arena\nKind: Padel\nCourts: 4\nArea: Mostakbal City'}}), 14000);
    return {stop() { clearTimeout(t); }};
  }
};
})();

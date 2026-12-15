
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
function themeBtn(cls) { return h('button.btn.icon.' + (cls || 'sm'), {type: 'button', title: prefs.light ? T.themeDark : T.theme, 'aria-label': prefs.light ? T.themeDark : T.theme, onclick: () => setTheme(!prefs.light)}, ic(prefs.light ? 'moon' : 'sun')); }
function applyPrefs() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.classList.toggle('light', !!prefs.light);
  const mc = $('meta[name=theme-color]'); if (mc) mc.content = prefs.light ? '#f4f1ec' : '#121318';
}
function setLang(l) { lang = l; T = L[l]; store.set('lang', l); applyPrefs(); if (S.ready) { shell(); render(); refreshDrawer(); } else renderLogin(); }
function setTheme(light) { prefs.light = light; store.set('prefs', prefs); applyPrefs(); if (S.ready) { shell(); render(); } else renderLogin(); }

// ---------- shell ----------
const NAV = [['home', 'home'], ['inbox', 'inbox'], ['sales', 'board'], ['content', 'cal'], ['files', 'folder']];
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
  const vt = $('.view-title'); if (vt) vt.textContent = S.view === 'home' ? T.appName : T[S.view === 'sales' ? 'sales' : S.view];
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
    h('button.btn.pri.sm', {type: 'button', onclick: () => newDeal()}, ic('plus'), T.newDeal)));
  v.append(h('div.board#board'));
  drawBoard();
};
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
    if (!ds.length) cards.append(h('div.empty', {style: {padding: '14px 6px'}}, T.emptyBoard));
    b.append(h('section.col', {'data-stage': s}, h('h2', h('i', {style: {background: SC[s]}}), T.stages[s], h('small', ds.length), tot ? h('em', egp(tot) + T.perMonth) : null), cards));
  });
}
function dealCard(d) {
  const isDue = d.next_at && d.next_at <= today() && OPEN.includes(d.stage);
  const c = h('article.kc', {tabindex: '0', 'data-id': d.id, onkeydown: e => { if (e.key === 'Enter') openDeal(d); }},
    h('div.n', kindIcon(d.kind), h('span', d.name)),
    h('div.m', d.area && h('span.chip', d.area.split(',')[0].slice(0, 24)),
      isDue ? h('span.chip.warn', ic('clock'), d.next_at < today() ? T.overdue : T.due) : d.next_at && OPEN.includes(d.stage) ? h('span.chip', relDay(d.next_at)) : null,
      d.stage === 'todo' && d.dm_day && h('span.chip', dayName(d.dm_day)),
      d.form_id && h('span.chip.blue', ic('form')),
      d.monthly_fee ? h('span.v', egp(d.monthly_fee)) : null));
  dragify(c, d);
  return c;
}
let dragJust = false;
function dragify(card, d) {
  card.addEventListener('click', () => { if (!dragJust) openDeal(d); });
  card.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, pid = e.pointerId, touch = e.pointerType === 'touch';
    let ghost = null, timer = null, over = null, ox = 0, oy = 0;
    const begin = (x, y) => {
      const r = card.getBoundingClientRect(); ox = x - r.left; oy = y - r.top;
      ghost = card.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; document.body.append(ghost);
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
      const col = over; ghost.remove(); card.classList.remove('drag'); over && over.classList.remove('over');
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
  const s = sheet(T.del, h('div', h('p', {style: {marginTop: 0}}, msg), h('div', {style: {display: 'flex', gap: '8px', justifyContent: 'flex-end'}}, h('button.btn', {type: 'button', onclick: () => s.close()}, T.cancel), h('button.btn.pri', {type: 'button', style: {background: 'var(--bad)', borderColor: 'var(--bad)'}, onclick: () => { s.close(); onYes(); }}, ic('trash'), yes))));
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
      if (await save('deals', d, {[key]: val})) { toast(T.saved); if (key === 'monthly_fee' || key === 'name') render(); }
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
  const igU = safeUrl(d.instagram), fbU = safeUrl(d.facebook), webU = safeUrl(d.website);
  const qa = h('div.qa',
    igU && link(igU, T.openIg, 'sm', 'ig'), fbU && link(fbU, 'Facebook', 'sm', 'globe'), webU && link(webU, T.openSite, 'sm', 'globe'),
    waLink(d.phone) && link(waLink(d.phone), T.openWa, 'sm.wa', 'msg'), telLink(d.phone) && link(telLink(d.phone), T.call, 'sm', 'phone'),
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
      field('phone', T.phone, 'tel', {max: 40, im: 'tel'}), field('instagram', T.instagram),
      field('facebook', T.facebook), field('website', T.website),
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
    const igU = safeUrl(d.instagram) || safeUrl(d.facebook) || safeUrl(d.website);
    const txt = dmText(d, 'dm', l, true);
    const segL = h('div.seg', ['ar', 'en'].map(x => h('button', {type: 'button', 'aria-pressed': String(l === x), onclick: () => { l = x; draw(); }}, x === 'ar' ? T.langAr : T.langEn)));
    body.append(h('div.fcard',
      h('div.place', avatar(d.name, d.kind, 56), h('div', {style: {minWidth: 0}}, h('h2', d.name), h('div.facts', {style: {marginTop: '6px'}}, h('span.chip', T.kinds[d.kind]), d.area && h('span.chip', d.area), d.dm_day && h('span.chip', dayName(d.dm_day)), h('span.chip.or', (dmsOn(today()) + 1) + ' ' + T.of + ' ' + daily)))),
      d.notes && h('div.fact-note', d.notes),
      h('div', {style: {display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '16px'}}, h('small.mute', T.personalise), segL),
      h('div.dmtext', {dir: l === 'ar' ? 'rtl' : 'ltr', lang: l}, markText(txt)),
      h('div.factions',
        h('button.btn.pri', {type: 'button', onclick: async () => { await copy(txt.replace(/\[\[|\]\]/g, '')); if (igU) window.open(igU, '_blank', 'noopener'); }}, ic('copy'), igU ? T.copyDm.split(' ')[0] + ' + ' + T.openProfile : T.copyDm),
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

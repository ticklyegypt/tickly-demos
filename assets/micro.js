/* Tickly small touches shared by the public pages:
   - a short burst of dots when something is sent (TKMicro.burst)
   - live feedback on WhatsApp number fields as people type
   - the demo phone shows a placeholder until its page has loaded
   - sideways lists stretch a little at their ends on touch and spring back (TKMicro.elastic)
   - press and hold buttons for steps that undo work (TKMicro.hold)
   Everything here stays still when the visitor asks for reduced motion. */
(function () {
'use strict';
var reduce = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
var ar = function () { return document.documentElement.lang === 'ar'; };

/* 9. A small burst of dots around an element, for a finished send. */
function burst(el) {
  if (!el || reduce()) return;
  var r = el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  var c = document.createElement('canvas'), S = 260;
  c.className = 'tk-burst'; c.width = c.height = S * dpr;
  c.style.cssText = 'position:fixed;pointer-events:none;z-index:90;width:' + S + 'px;height:' + S + 'px;left:' + (r.left + r.width / 2 - S / 2) + 'px;top:' + (r.top + r.height / 2 - S / 2) + 'px';
  document.body.appendChild(c);
  var x = c.getContext('2d'), cols = ['#ff5b24', '#ffb08f', '#c6ea2c', '#ffffff'], ps = [];
  for (var i = 0; i < 34; i++) { var a = Math.PI * 2 * i / 34 + Math.random() * .3, v = 2.2 + Math.random() * 2.6; ps.push({x: S / 2, y: S / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 2.6, c: cols[i % cols.length]}); }
  var f = 0;
  (function frame() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, S, S);
    var k = 1 - f / 46;
    ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy = p.vy * .93 + .05; x.globalAlpha = Math.max(0, k); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r * (.6 + k * .4), 0, 7); x.fill(); });
    if (++f < 46) requestAnimationFrame(frame); else c.remove();
  })();
}

/* 4. Live feedback on phone fields: counts the digits and says when the number looks right. */
var PHONES = ['b-phone', 'c-phone', 'f-phone'];
function digits(v) {
  var d = String(v || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[^\d+]/g, '');
  if (d.indexOf('+20') === 0) d = '0' + d.slice(3); else if (d.indexOf('0020') === 0) d = '0' + d.slice(4); else if (d.indexOf('20') === 0 && d.length === 12) d = '0' + d.slice(2);
  return d.replace(/\D/g, '');
}
function hint(inp) {
  var h = inp.nextElementSibling && inp.nextElementSibling.classList.contains('tk-live') ? inp.nextElementSibling : null;
  if (!h) { h = document.createElement('div'); h.className = 'tk-live'; h.setAttribute('aria-live', 'polite'); inp.insertAdjacentElement('afterend', h); }
  var d = digits(inp.value), ok = /^01[0125]\d{8}$/.test(d), n = d.length;
  h.classList.toggle('ok', ok); h.classList.toggle('on', n > 0);
  var steps = [n >= 2 && /^01/.test(d), n >= 3 && /^01[0125]/.test(d), n === 11];
  var lab = ar() ? ['يبدأ بـ 01', 'شبكة مصرية', '11 رقم'] : ['Starts with 01', 'Egyptian network', '11 digits'];
  h.innerHTML = lab.map(function (l, i) { return '<span class="' + (steps[i] ? 'y' : '') + '"><i></i>' + l + '</span>'; }).join('') + '<b>' + (ok ? (ar() ? 'الرقم تمام' : 'Looks right') : (n ? n + (ar() ? ' من 11' : ' of 11') : '')) + '</b>';
  if (ok) { var e = document.getElementById('e-phone'); if (e && e.textContent) e.textContent = ''; inp.classList.remove('bad'); }
}
document.addEventListener('input', function (e) { var t = e.target; if (t && PHONES.indexOf(t.id) >= 0) hint(t); }, true);

/* 3. The demo phone: a placeholder that fades into the real demo page in the same frame. */
// ----- rubber-band pull at the ends of a sideways list (touch only) -----
function elastic(el) {
  if (!el || el._tkEl) return; el._tkEl = 1;
  var sx = 0, sy = 0, lock = null, edge = null, on = false;
  var dir = function () { return getComputedStyle(el).direction === 'rtl' ? -1 : 1; };
  el.addEventListener('touchstart', function (e) { if (reduce() || e.touches.length > 1) return; on = true; lock = null; edge = null; sx = e.touches[0].clientX; sy = e.touches[0].clientY; el.style.transition = 'none'; }, {passive: true});
  el.addEventListener('touchmove', function (e) {
    if (!on) return;
    var x = e.touches[0].clientX, dx = x - sx, dy = e.touches[0].clientY - sy;
    if (lock === null && Math.hypot(dx, dy) > 8) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (lock !== 'x') return;
    var max = el.scrollWidth - el.clientWidth, sl = Math.abs(el.scrollLeft);
    var past = (sl <= 1 && dx * dir() > 0) || (sl >= max - 1 && dx * dir() < 0) || max <= 1;
    if (!past) { edge = null; el.style.transform = ''; return; }
    if (edge === null) edge = x;
    var o = x - edge, m = Math.min(Math.abs(o), 260);
    el.style.transform = 'translateX(' + (Math.sign(o) * m * 0.3).toFixed(1) + 'px)';
  }, {passive: true});
  var end = function () { if (!on) return; on = false; el.style.transition = 'transform .5s cubic-bezier(.2,1.5,.4,1)'; el.style.transform = ''; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
function elasticAll() { Array.prototype.forEach.call(document.querySelectorAll('.types-bar,.tkp-res,[data-elastic]'), elastic); }

// ----- press and hold (about 1.2 s); letting go early cancels. Keyboard presses and reduced motion confirm at once. -----
function hold(btn, onDone, ms) {
  if (!btn || btn._tkHold) return; btn._tkHold = 1; ms = ms || 1200;
  var tm = null;
  btn.classList.add('tk-hold'); btn.style.setProperty('--tk-hold', ms + 'ms');
  var stop = function () { clearTimeout(tm); tm = null; btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', function (e) {
    if (reduce() || e.button > 0) return; e.preventDefault(); btn.classList.add('holding');
    tm = setTimeout(function () { stop(); if (navigator.vibrate) navigator.vibrate(15); onDone(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { btn.addEventListener(t, stop); });
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  btn.addEventListener('click', function (e) { if (reduce() || e.detail === 0) onDone(); });
}

function watchFrames() {
  var box = document.getElementById('dscr'); if (!box) return;
  new MutationObserver(function () {
    var f = box.querySelector('iframe:not([data-sk])'); if (!f) return;
    f.setAttribute('data-sk', '1'); box.classList.add('tk-loading');
    var done = function () { box.classList.remove('tk-loading'); };
    f.addEventListener('load', done); setTimeout(done, 8000);
  }).observe(box, {childList: true, subtree: true});
}

var css = '.tk-live{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:13.5px;color:var(--mute);margin-top:8px;max-height:0;opacity:0;overflow:hidden;transition:max-height .25s,opacity .25s}' +
  '.tk-live.on{max-height:60px;opacity:1}' +
  '.tk-live span{display:inline-flex;align-items:center;gap:6px}' +
  '.tk-live i{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--line);display:inline-block;transition:background .2s,border-color .2s,transform .2s}' +
  '.tk-live span.y{color:var(--ink)}.tk-live span.y i{background:var(--o);border-color:var(--o);transform:scale(1.1)}' +
  '.tk-live b{margin-inline-start:auto;font-weight:700;color:var(--mute)}.tk-live.ok b{color:var(--good)}' +
  '#dscr{position:relative}#dscr.tk-loading iframe{opacity:0}#dscr iframe{transition:opacity .35s}' +
  '#dscr.tk-loading::before{content:"";position:absolute;inset:12px;border-radius:22px;z-index:1;background:linear-gradient(var(--card2),var(--card2)) 16px 20px/45% 18px no-repeat,linear-gradient(var(--card2),var(--card2)) 16px 54px/70% 12px no-repeat,repeating-linear-gradient(var(--card2) 0 46px,transparent 46px 58px) 16px 92px/calc(100% - 32px) 290px no-repeat,var(--card)}' +
  '#dscr.tk-loading::after{content:"";position:absolute;inset:12px;border-radius:22px;z-index:2;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.08) 50%,transparent 70%) -100% 0/200% 100%;animation:tk-sh 1.2s linear infinite}' +
  '@keyframes tk-sh{to{background-position:100% 0}}' +
  '.types-bar,.tkp-res,[data-elastic]{overscroll-behavior-x:contain}' +
  '.tk-hold{position:relative;overflow:hidden;isolation:isolate;touch-action:none;-webkit-user-select:none;user-select:none}' +
  '.tk-hold::before{content:"";position:absolute;inset:0;background:rgba(255,91,36,.25);transform:scaleX(0);transform-origin:left;z-index:-1;transition:transform .2s ease-out}' +
  '[dir=rtl] .tk-hold::before{transform-origin:right}' +
  '.tk-hold.holding::before{transform:scaleX(1);transition:transform var(--tk-hold,1.2s) linear}.tk-hold.holding{transform:scale(.97)}' +
  '@media(prefers-reduced-motion:reduce){.tk-live,.tk-live i,#dscr iframe{transition:none}#dscr.tk-loading::after{animation:none}}';
var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

window.TKMicro = {burst: burst, elastic: elastic, hold: hold};
function init() { watchFrames(); elasticAll(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

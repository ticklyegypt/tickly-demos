/* Tickly site-wide: dark / light switch that remembers the choice, and smooth page-to-page transitions.
   Loaded in <head> on every public page so the saved theme applies before the page paints. */
(function () {
'use strict';
var KEY = 'tickly_site_theme', root = document.documentElement;
function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
var saved = get();
if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);

var css = '@view-transition{navigation:auto}' +
  'header{view-transition-name:tk-head}' +
  '::view-transition-old(root){animation:.26s cubic-bezier(.4,0,1,1) both tk-vt-out}' +
  '::view-transition-new(root){animation:.42s cubic-bezier(0,0,.2,1) both tk-vt-in}' +
  '@keyframes tk-vt-out{to{opacity:0;transform:translateY(-12px)}}' +
  '@keyframes tk-vt-in{from{opacity:0;transform:translateY(18px)}}' +
  'html.tk-vt-theme::view-transition-old(root){animation:none}' +
  'html.tk-vt-theme::view-transition-new(root){animation:.55s cubic-bezier(.4,0,.2,1) both tk-vt-clip}' +
  '@keyframes tk-vt-clip{from{clip-path:circle(0 at var(--tk-x,90%) var(--tk-y,30px))}to{clip-path:circle(150% at var(--tk-x,90%) var(--tk-y,30px))}}' +
  'html.tk-vt-lang::view-transition-old(root){animation:.18s ease both tk-vt-fade}' +
  'html.tk-vt-lang::view-transition-new(root){animation:.3s ease both tk-vt-fade;animation-direction:reverse}' +
  '@keyframes tk-vt-fade{to{opacity:0}}' +
  '@media(prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}' +
  '.thm{margin-inline-start:auto;margin-inline-end:4px;flex:none;display:inline-grid;place-items:center;width:42px;min-width:42px;min-height:42px;padding:0!important;border-radius:50%;background:transparent;border:1.5px solid var(--line);color:inherit;cursor:pointer}' +
  '.thm svg{display:block}';
var st = document.createElement('style'); st.id = 'tk-site-css'; st.textContent = css;
(document.head || root).appendChild(st);

function current() {
  var t = root.getAttribute('data-theme');
  if (t === 'light' || t === 'dark') return t;
  if (root.getAttribute('data-def-theme') === 'dark') return 'dark';
  return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
var SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
var btn;
function label() {
  if (!btn) return;
  var dark = current() === 'dark', ar = root.lang === 'ar';
  btn.innerHTML = dark ? SUN : MOON;
  var l = dark ? (ar ? 'الوضع الفاتح' : 'Light mode') : (ar ? 'الوضع الغامق' : 'Dark mode');
  btn.setAttribute('aria-label', l); btn.title = l;
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#16181d' : '#f7f5f2';
}
function flip(e) {
  var next = current() === 'dark' ? 'light' : 'dark';
  var apply = function () { root.setAttribute('data-theme', next); put(next); label(); document.dispatchEvent(new CustomEvent('tk-theme', {detail: next})); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { apply(); return; }
  var r = btn.getBoundingClientRect();
  root.style.setProperty('--tk-x', (r.left + r.width / 2) + 'px');
  root.style.setProperty('--tk-y', (r.top + r.height / 2) + 'px');
  root.classList.add('tk-vt-theme');
  var vt = document.startViewTransition(apply);
  vt.finished.then(function () { root.classList.remove('tk-vt-theme'); }, function () { root.classList.remove('tk-vt-theme'); });
}
/* A soft fade when the language switches, for pages that call it. */
window.TKSite = {
  lang: function (fn) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { fn(); label(); return; }
    root.classList.add('tk-vt-lang');
    var vt = document.startViewTransition(function () { fn(); label(); });
    vt.finished.then(function () { root.classList.remove('tk-vt-lang'); }, function () { root.classList.remove('tk-vt-lang'); });
  },
  theme: current, relabel: label
};
function mount() {
  var lng = document.getElementById('lng');
  if (!lng || document.getElementById('thm')) return;
  btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'thm'; btn.className = 'thm';
  lng.parentNode.insertBefore(btn, lng);
  btn.addEventListener('click', flip);
  label();
  new MutationObserver(label).observe(root, {attributes: true, attributeFilter: ['lang']});
  if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', label); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

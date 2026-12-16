/* Tickly HQ: "something went wrong" button. Loads before the app, so it works even if the app itself fails. */
(function () {
  'use strict';
  var L = 'en';
  try { var s = localStorage.getItem('tkhq_lang'); L = s ? JSON.parse(s) : (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'); } catch (e) {}
  var W = {
    en: {err: 'Something went wrong on this page.', stuck: "The page didn't open.", fix: 'Fix and reload', copy: 'Copy error details', copied: 'Copied. Send it to Claude.', close: 'Close'},
    ar: {err: 'حصلت مشكلة في الصفحة دي.', stuck: 'الصفحة مفتحتش.', fix: 'صلّحها وحمّل تاني', copy: 'انسخ تفاصيل المشكلة', copied: 'اتنسخت. ابعتها لـ Claude.', close: 'اقفل'}
  }[L === 'ar' ? 'ar' : 'en'];
  var log = [], bar = null;
  function note(m) { log.push(new Date().toISOString() + ' ' + String(m).slice(0, 400)); if (log.length > 12) log.shift(); }
  function details() {
    return ['Tickly HQ problem report', 'Page: ' + location.pathname + location.hash, 'When: ' + new Date().toString(), 'App: ' + ((document.querySelector('script[src*="app.js"]') || {}).getAttribute ? document.querySelector('script[src*="app.js"]').getAttribute('src') : '?'), 'Browser: ' + navigator.userAgent, ''].concat(log).join('\n');
  }
  function fix() {
    var jobs = [];
    try { if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (r) { return Promise.all(r.map(function (x) { return x.unregister(); })); })); } catch (e) {}
    try { if (window.caches) jobs.push(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('tkhq') === 0; }).map(function (n) { return caches.delete(n); })); })); } catch (e) {}
    Promise.all(jobs).catch(function () {}).then(function () { var u = location.pathname + location.search; location.replace(u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now() + location.hash); });
  }
  function copy(btn) {
    var t = details();
    var done = function () { btn.textContent = W.copied; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(t); done(); });
    else { fallback(t); done(); }
  }
  function fallback(t) { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function btn(label, main, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.style.cssText = 'font:600 14px Inter,Cairo,system-ui,sans-serif;border-radius:12px;padding:10px 14px;cursor:pointer;min-height:42px;' + (main ? 'background:#ff5b24;color:#fff;border:1px solid #ff5b24' : 'background:transparent;color:#f5f2ee;border:1px solid #3a3f4b');
    b.onclick = function () { fn(b); }; return b;
  }
  function show(stuck) {
    if (bar) { bar.firstChild.textContent = stuck ? W.stuck : W.err; return; }
    if (!document.body) return;
    bar = document.createElement('div'); bar.className = 'tk-rescue'; bar.setAttribute('role', 'alert'); bar.dir = L === 'ar' ? 'rtl' : 'ltr';
    bar.style.cssText = 'position:fixed;z-index:2147483000;inset-inline:12px;bottom:max(12px,env(safe-area-inset-bottom));margin:0 auto;max-width:620px;background:#1f222a;color:#f5f2ee;border:1px solid #3a3f4b;border-top:3px solid #ff5b24;border-radius:16px;padding:14px;box-shadow:0 20px 60px -20px rgba(0,0,0,.6);display:flex;flex-wrap:wrap;align-items:center;gap:10px;font:500 14.5px Inter,Cairo,system-ui,sans-serif';
    var t = document.createElement('b'); t.textContent = stuck ? W.stuck : W.err; t.style.cssText = 'flex:1 1 100%';
    bar.appendChild(t);
    bar.appendChild(btn(W.fix, true, fix));
    bar.appendChild(btn(W.copy, false, copy));
    bar.appendChild(btn(W.close, false, function () { bar.remove(); bar = null; }));
    document.body.appendChild(bar);
  }
  function ours(f) { return !f || f.indexOf(location.origin) === 0; }
  window.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el !== window && (el.tagName === 'SCRIPT' || el.tagName === 'LINK')) { var u = el.src || el.href || ''; if (u.indexOf(location.origin) === 0) { note('Could not load ' + u); show(false); } return; }
    if (!ours(e.filename)) return;
    note((e.message || 'Error') + ' @ ' + (e.filename || '') + ':' + (e.lineno || '') + (e.error && e.error.stack ? '\n' + e.error.stack.split('\n').slice(0, 4).join('\n') : ''));
    show(false);
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason; if (r && r.auth) return;
    note('Unhandled: ' + (r && (r.message || r.toString ? r.message || r.toString() : r)));
    show(false);
  });
  setTimeout(function () { var a = document.getElementById('app'); if (!a || !a.firstElementChild || a.querySelector('.boot')) { note('Page did not open after 20s'); show(true); } }, 20000);
  window.TKRescue = {show: show, fix: fix, note: note, details: details};
})();

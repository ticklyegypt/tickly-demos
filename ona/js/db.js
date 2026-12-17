/* ONA — storage layer.
   Local first: everything lives in IndexedDB on the phone.
   Cloud (optional): when js/config.js has Supabase details and she signs in,
   every key is mirrored to the table `ona_kv` and merged across devices.
   List keys (products, sales:YYYY-MM, expenses:YYYY-MM, log:YYYY-MM) are merged
   item by item using each item's `u` (updated) time, so two phones never
   overwrite each other's sales. */
(function () {
  const CFG = window.ONA_CONFIG || {};
  const SHOP = CFG.SHOP || 'ona';
  const cloudConfigured = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  let idb;

  function openDB() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('ona-db', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kv', { keyPath: 'key' }); };
      r.onsuccess = () => { idb = r.result; res(idb); };
      r.onerror = () => rej(r.error);
    });
  }
  function tx(mode) { return idb.transaction('kv', mode).objectStore('kv'); }
  function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

  const local = {
    get: async (key) => { const row = await req(tx('readonly').get(key)); return row || null; },
    put: (row) => req(tx('readwrite').put(row)),
    del: (key) => req(tx('readwrite').delete(key)),
    all: () => req(tx('readonly').getAll()),
    clear: () => req(tx('readwrite').clear()),
  };

  const isList = (k) => k === 'products' || k === 'orders' || k === 'events' || /^(sales|expenses|log):/.test(k);
  const isBlob = (k) => /^(photo|thumb):/.test(k);

  function mergeLists(a, b) {
    const m = new Map();
    (a || []).forEach(x => m.set(x.id, x));
    (b || []).forEach(x => { const c = m.get(x.id); if (!c || (x.u || 0) >= (c.u || 0)) m.set(x.id, x); });
    return Array.from(m.values());
  }

  /* ---------- Supabase (tiny REST client, no library needed) ---------- */
  const S = {
    session: null,
    base: (CFG.SUPABASE_URL || '').replace(/\/$/, ''),
    hdr(extra) {
      const h = { apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
      h.Authorization = 'Bearer ' + (this.session ? this.session.access_token : CFG.SUPABASE_ANON_KEY);
      return Object.assign(h, extra || {});
    },
    load() { try { this.session = JSON.parse(localStorage.getItem('ona_session')); } catch (e) { this.session = null; } },
    store(s) { this.session = s; if (s) { s.expires_at = s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)); localStorage.setItem('ona_session', JSON.stringify(s)); } else localStorage.removeItem('ona_session'); },
    async signIn(email, password) {
      const r = await fetch(this.base + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (!r.ok) throw new Error('auth');
      this.store(await r.json());
    },
    async refresh() {
      if (!this.session) return false;
      if (this.session.expires_at - 60 > Date.now() / 1000) return true;
      try {
        const r = await fetch(this.base + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: this.session.refresh_token }) });
        if (r.status === 400 || r.status === 401) { this.store(null); return false; }
        if (!r.ok) return false;
        this.store(await r.json()); return true;
      } catch (e) { return false; }
    },
    async signOut() {
      try { await fetch(this.base + '/auth/v1/logout', { method: 'POST', headers: this.hdr() }); } catch (e) { }
      this.store(null);
    },
    async role() {
      const r = await fetch(this.base + '/rest/v1/ona_members?select=role,shop&user_id=eq.' + this.session.user.id, { headers: this.hdr() });
      if (!r.ok) throw new Error('members');
      const rows = await r.json();
      return rows.length ? rows[0].role : null;
    },
    async pull(since, includeBlobs) {
      let q = '/rest/v1/ona_kv?select=key,value,updated_at&shop=eq.' + encodeURIComponent(SHOP);
      if (since) q += '&updated_at=gt.' + encodeURIComponent(since);
      if (!includeBlobs) q += '&key=not.like.photo:*&key=not.like.thumb:*';
      q += '&order=updated_at.asc';
      const r = await fetch(this.base + q, { headers: this.hdr() });
      if (!r.ok) throw new Error('pull ' + r.status);
      return r.json();
    },
    async getOne(key) {
      const r = await fetch(this.base + '/rest/v1/ona_kv?select=value&shop=eq.' + encodeURIComponent(SHOP) + '&key=eq.' + encodeURIComponent(key), { headers: this.hdr() });
      if (!r.ok) return null; const rows = await r.json(); return rows.length ? rows[0].value : null;
    },
    async push(rows) {
      const r = await fetch(this.base + '/rest/v1/ona_kv?on_conflict=shop,key', {
        method: 'POST', headers: this.hdr({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify(rows.map(x => ({ shop: SHOP, key: x.key, value: x.value })))
      });
      if (!r.ok) throw new Error('push ' + r.status);
    },
    async remove(key) {
      const r = await fetch(this.base + '/rest/v1/ona_kv?shop=eq.' + encodeURIComponent(SHOP) + '&key=eq.' + encodeURIComponent(key), { method: 'DELETE', headers: this.hdr() });
      if (!r.ok) throw new Error('del');
    }
  };

  const listeners = new Set();
  let status = 'local';
  function setStatus(s) { status = s; listeners.forEach(f => f(s)); }

  const DB = {
    SHOP, cloudConfigured,
    get status() { return status; },
    onStatus(f) { listeners.add(f); },
    async init() { await openDB(); if (cloudConfigured) S.load(); },
    signedIn() { return cloudConfigured && !!S.session; },
    async signIn(e, p) { await S.signIn(e, p); },
    async signOut() { await S.signOut(); localStorage.removeItem('ona_last_pull'); },
    async role() { return S.role(); },
    userEmail() { return S.session && S.session.user ? S.session.user.email : ''; },

    async get(key, def) { const r = await local.get(key); return r ? r.value : def; },
    async set(key, value) {
      const row = { key, value, t: Date.now(), dirty: DB.signedIn() };
      await local.put(row);
      if (DB.signedIn()) DB.flushSoon();
    },
    async remove(key) {
      await local.del(key);
      if (DB.signedIn()) { try { await S.refresh(); await S.remove(key); } catch (e) { const q = JSON.parse(localStorage.getItem('ona_del_q') || '[]'); q.push(key); localStorage.setItem('ona_del_q', JSON.stringify(q)); } }
    },
    async allRows() { return local.all(); },
    async wipe() {
      const rows = await local.all();
      await local.clear();
      if (DB.signedIn()) { for (const r of rows) { try { await S.remove(r.key); } catch (e) { } } }
    },

    /* photos are stored as their own keys and fetched lazily from the cloud */
    _blobCache: new Map(), _inflight: new Map(),
    async blob(key) {
      if (!key) return null;
      if (DB._blobCache.has(key)) return DB._blobCache.get(key);
      const r = await local.get(key);
      if (r) { DB._blobCache.set(key, r.value); return r.value; }
      if (!DB.signedIn()) return null;
      if (DB._inflight.has(key)) return DB._inflight.get(key);
      const p = (async () => { try { await S.refresh(); const v = await S.getOne(key); if (v) { await local.put({ key, value: v, t: Date.now(), dirty: false }); DB._blobCache.set(key, v); } return v; } catch (e) { return null; } finally { DB._inflight.delete(key); } })();
      DB._inflight.set(key, p); return p;
    },
    async setBlob(key, value) { DB._blobCache.set(key, value); await DB.set(key, value); },

    _timer: null,
    flushSoon() { clearTimeout(DB._timer); DB._timer = setTimeout(() => DB.flush(), 400); },
    async flush() {
      if (!DB.signedIn()) return;
      if (!navigator.onLine) { setStatus('offline'); return; }
      setStatus('syncing');
      try {
        if (!(await S.refresh())) { setStatus(S.session ? 'offline' : 'signedout'); return; }
        const dq = JSON.parse(localStorage.getItem('ona_del_q') || '[]');
        for (const k of dq) await S.remove(k);
        localStorage.removeItem('ona_del_q');
        const dirty = (await local.all()).filter(r => r.dirty);
        // small batches so photos don't make one huge request
        let batch = [], size = 0;
        const send = async () => { if (!batch.length) return; await S.push(batch); for (const r of batch) { const cur = await local.get(r.key); if (cur && cur.t === r.t) { cur.dirty = false; await local.put(cur); } } batch = []; size = 0; };
        for (const r of dirty) { const s = JSON.stringify(r.value).length; if (size + s > 900000) await send(); batch.push(r); size += s; }
        await send();
        setStatus('synced');
      } catch (e) { console.warn(e); setStatus('offline'); }
    },
    /* pull remote changes; returns true if anything changed locally */
    async pull() {
      if (!DB.signedIn() || !navigator.onLine) return false;
      setStatus('syncing');
      try {
        if (!(await S.refresh())) { setStatus('signedout'); return false; }
        const since = localStorage.getItem('ona_last_pull');
        const rows = await S.pull(since, false);
        let changed = false, last = since;
        for (const row of rows) {
          last = row.updated_at;
          const cur = await local.get(row.key);
          const rt = Date.parse(row.updated_at);
          if (isList(row.key)) {
            const merged = mergeLists(cur ? cur.value : [], row.value);
            const localHadMore = cur && JSON.stringify(merged) !== JSON.stringify(row.value);
            if (!cur || JSON.stringify(merged) !== JSON.stringify(cur.value) || localHadMore) {
              await local.put({ key: row.key, value: merged, t: localHadMore ? Date.now() : rt, dirty: !!localHadMore });
              changed = true;
            }
          } else if (!cur || (!cur.dirty && rt > cur.t) || (cur.dirty && rt > cur.t)) {
            await local.put({ key: row.key, value: row.value, t: rt, dirty: false }); changed = true;
          }
        }
        if (!since) { // first sync on this phone: send up whatever was saved here before signing in
          const remote = new Set(rows.map(r => r.key));
          for (const r of await local.all()) if (!remote.has(r.key) && !r.dirty) { r.dirty = true; await local.put(r); }
        }
        if (last) localStorage.setItem('ona_last_pull', last);
        await DB.flush();
        return changed;
      } catch (e) { console.warn(e); setStatus('offline'); return false; }
    },
    resetPullMarker() { localStorage.removeItem('ona_last_pull'); },
    mergeLists, isList,
  };

  window.addEventListener('online', () => { if (DB.signedIn()) DB.flush(); });
  window.DB = DB;
})();

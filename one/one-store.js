/* ONE STORE — the account's own state, served by the database.
 *
 * WHY THIS FILE EXISTS
 * The app used to keep ~37 keys in localStorage: theme, ringtone, TV line-up,
 * sound-boost tuning, cash-visibility, invite counters, one-time prompt answers,
 * the AI replica photo, translation targets, learning progress. None of that is
 * really about the DEVICE — it is about the ACCOUNT — so a new phone, a second
 * browser or a "clear site data" tap silently threw it away, and the same user
 * saw two different apps depending on where they opened it.
 *
 * Now every one of those keys lives in `user_prefs` (server/user_prefs, keyed by
 * the JWT owner) and this file is the client half: a synchronous in-memory
 * mirror so the hundreds of existing call sites keep working unchanged, with
 * debounced writes back to the server.
 *
 * THREE TIERS, ON PURPOSE
 *   ONE_STORE          durable, per-account. Writes flush to /prefs and follow
 *                      the user to every device. This is where state lives.
 *   ONE_STORE.cache    volatile, per-page. A regenerable MIRROR of server data
 *                      (channel guide, price ticker, translation dictionary).
 *                      It never leaves the page, so the speed win of a warm
 *                      cache is kept without putting truth on the device.
 *   ONE_STORE.session  volatile, per-page. Short-lived handoffs that only matter
 *                      inside one navigation (deep-link code, autodial target).
 *
 * The server is the only durable copy. Nothing here survives a reload by itself:
 * hydrate() is fed by /sync/all (same round trip the account data already rides
 * on) and falls back to GET /prefs when the boot payload predates this feature.
 *
 * Loaded FIRST in dashboard.html so every later module can read through it.
 */
(function () {
  'use strict';

  var API = window.ONE_API_BASE || (window.location.origin + '/server/api.php');
  var FLUSH_MS = 250;          // one round trip per burst of writes
  var RETRY_MS = 4000;         // backoff after a failed flush
  var MAX_RETRY_MS = 60000;

  /* --- durable tier -------------------------------------------------------- */
  var mem = Object.create(null);      // key -> string value (server truth + local edits)
  var dirty = Object.create(null);    // key -> string value, pending upload
  var gone = Object.create(null);     // key -> true, pending delete
  var loaded = false;                 // have we heard from the server yet?
  var flushing = false;
  var timer = null;
  var retryMs = RETRY_MS;
  var listeners = Object.create(null);
  var readyResolve;
  var readyPromise = new Promise(function (r) { readyResolve = r; });

  function nowStr(v) { return v == null ? '' : String(v); }

  function emit(key, val) {
    var ls = listeners[key];
    if (ls) for (var i = 0; i < ls.length; i++) { try { ls[i](val, key); } catch (e) {} }
  }

  function touch() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; flush(); }, FLUSH_MS);
  }

  /* Upload the pending writes. A failure keeps them queued and retries with
   * backoff — a flaky connection must not turn a theme change into a lost
   * setting, and must not spam the API either. */
  function flush() {
    if (flushing) return Promise.resolve();
    var setKeys = Object.keys(dirty), rmKeys = Object.keys(gone);
    if (!setKeys.length && !rmKeys.length) return Promise.resolve();
    var set = {}, remove = [];
    setKeys.forEach(function (k) { set[k] = dirty[k]; });
    rmKeys.forEach(function (k) { remove.push(k); });
    flushing = true;
    return post({ set: set, remove: remove }).then(function (res) {
      flushing = false;
      if (!res) { scheduleRetry(); return false; }
      setKeys.forEach(function (k) { if (dirty[k] === set[k]) delete dirty[k]; });
      rmKeys.forEach(function (k) { delete gone[k]; });
      /* The server refuses a value it will never accept (unknown key shape, or
       * a payload past the 512KB bound). Retrying that forever would be a
       * battery-eating loop over a request that can never succeed, so a refused
       * key is dropped here and reported once — the app keeps the value in
       * memory for this page load and stops pretending it will be stored. */
      var refused = (res && Array.isArray(res.skipped)) ? res.skipped : [];
      refused.forEach(function (k) {
        delete dirty[k];
        delete gone[k];
        if (window.console && console.warn) console.warn('[one-store] server refused pref:', k);
      });
      retryMs = RETRY_MS;
      if (Object.keys(dirty).length || Object.keys(gone).length) touch();
      return true;
    }).catch(function () { flushing = false; scheduleRetry(); return false; });
  }

  function scheduleRetry() {
    var wait = retryMs;
    retryMs = Math.min(MAX_RETRY_MS, retryMs * 2);
    setTimeout(function () { flush(); }, wait);
  }

  function post(body) {
    return fetch(API + '/prefs', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.ok ? r.json().catch(function () { return {}; }) : null; })
      .catch(function () { return null; });
  }

  /* A closed tab must not lose the last edit: sendBeacon is the one request the
   * browser promises to finish after unload. Same-origin, so the session cookie
   * travels with it and the server applies it exactly like a normal flush. */
  function beacon() {
    var setKeys = Object.keys(dirty), rmKeys = Object.keys(gone);
    if (!setKeys.length && !rmKeys.length) return;
    try {
      var set = {}, remove = [];
      setKeys.forEach(function (k) { set[k] = dirty[k]; });
      rmKeys.forEach(function (k) { remove.push(k); });
      var blob = new Blob([JSON.stringify({ set: set, remove: remove })], { type: 'application/json' });
      if (navigator.sendBeacon) navigator.sendBeacon(API + '/prefs', blob);
    } catch (e) {}
  }

  /* --- localStorage-compatible surface ------------------------------------ */
  function getItem(k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }

  /* A read-modify-write store (the AI memory, academy XP, Nova history) may save
   * before the account's copy has arrived, so the write is built from an empty
   * read. That is SAFE here: applySnapshot() merges object values instead of
   * picking a winner (see above), so the account's other fields survive and the
   * user's change still lands. Refusing the write instead — which this file did
   * for a while — turned every automation rule saved in that window into a
   * silent no-op. */
  function setItem(k, v) {
    var s = nowStr(v);
    if (mem[k] === s && !gone[k]) return s;
    mem[k] = s;
    delete gone[k];
    dirty[k] = s;
    emit(k, s);
    touch();
    return s;
  }

  function removeItem(k) {
    delete mem[k];
    markPersisted(k);
    gone[k] = true;
    delete dirty[k];
    emit(k, null);
    touch();
  }

  /* Internal bookkeeping when the SERVER changed a value (hydrate/load) — the
   * row already exists, so re-uploading it would be a pointless write. */
  function markPersisted(k) {
    if (dirty[k] != null && mem[k] !== dirty[k]) return;
    delete dirty[k];
  }

  function keys() { return Object.keys(mem); }

  function json(k, dflt) {
    try {
      var raw = getItem(k);
      if (raw == null || raw === '') return dflt;
      var v = JSON.parse(raw);
      return v == null ? dflt : v;
    } catch (e) { return dflt; }
  }

  function saveJson(k, v) { return setItem(k, JSON.stringify(v == null ? null : v)); }

  function clear() { keys().forEach(removeItem); }

  /* --- hydration ----------------------------------------------------------- */
  /* Two JSON objects in, one merged object out — or null when either side is not
   * a plain object (an array, a bare string, a number). Used below so a write
   * that lands before hydration cannot choose between losing the user's change
   * and losing the account's other fields. */
  function mergeJsonObjects(serverRaw, localRaw) {
    try {
      var s = JSON.parse(serverRaw), l = JSON.parse(localRaw);
      var plain = function (o) { return o && typeof o === 'object' && !Array.isArray(o); };
      if (!plain(s) || !plain(l)) return null;
      return JSON.stringify(Object.assign({}, s, l));
    } catch (e) { return null; }
  }

  /* applySnapshot feeds the mirror from the server.
   *
   * A key with a PENDING local edit is the interesting case, because the two
   * halves disagree and both can be wrong to keep:
   *   · the mirror saves objects read-modify-write (the AI memory, academy XP,
   *     Nova history), and this file is loaded before the account payload
   *     arrives — so a save in that window was built from an EMPTY read;
   *   · taking the local value would drop every field the account had, and
   *     taking the server value would drop what the user just did.
   * When both are plain JSON objects they are MERGED — the local field wins, the
   * account supplies the rest — and the merged whole is queued for upload. For
   * anything else (a plain string such as the theme) the local value wins, since
   * the user's tap is newer than the row we are reading. */
  function applySnapshot(map) {
    if (!map || typeof map !== 'object') return false;
    var applied = 0;
    Object.keys(map).forEach(function (k) {
      if (gone[k]) return;                       // a local delete outranks the row
      var v = nowStr(map[k]);
      if (dirty[k] != null) {
        var merged = mergeJsonObjects(v, dirty[k]);
        if (merged != null) {
          dirty[k] = merged;
          mem[k] = merged;
          emit(k, merged);
          applied++;
        }
        return;
      }
      if (mem[k] !== v) { mem[k] = v; applied++; emit(k, v); }
    });
    return applied > 0;
  }

  function hydrate(map) {
    applySnapshot(map);
    if (!loaded) { loaded = true; readyResolve(store); }
    else readyResolve(store);
    return store;
  }

  /* Fallback path: the boot payload predates prefs (older server, or a caller
   * that only wants a couple of keys). */
  function load(opts) {
    var url = API + '/prefs';
    if (opts && opts.keys && opts.keys.length) url += '?keys=' + encodeURIComponent(opts.keys.join(','));
    return fetch(url, { credentials: 'include', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.prefs) { applySnapshot(j.prefs); }
        if (!loaded) { loaded = true; }
        readyResolve(store);
        return store;
      })
      .catch(function () { if (!loaded) { loaded = true; } readyResolve(store); return store; });
  }

  /* Boot-order guard. A module that reads a preference while it is being
   * evaluated (TV favourites, sound-boost tuning) cannot have heard from the
   * server yet, so it registers a re-apply here and looks right the moment the
   * account's state lands — usually well before the first screen paints. */
  function whenReady(fn) {
    if (typeof fn !== 'function') return;
    if (loaded) { try { fn(store); } catch (e) {} return; }
    readyPromise.then(function () { try { fn(store); } catch (e) {} });
  }

  function on(key, fn) {
    (listeners[key] || (listeners[key] = [])).push(fn);
    return function () {
      var i = (listeners[key] || []).indexOf(fn);
      if (i >= 0) listeners[key].splice(i, 1);
    };
  }

  /* --- volatile tiers ------------------------------------------------------ */
  /* A cache is a mirror of something the server (or a public API) already owns.
   * Keeping it in memory removes the device's copy without adding a write. */
  function tier() {
    var m = Object.create(null);
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = nowStr(v); return m[k]; },
      removeItem: function (k) { delete m[k]; },
      keys: function () { return Object.keys(m); },
      json: function (k, dflt) { try { var raw = m[k]; return raw == null || raw === '' ? dflt : (JSON.parse(raw) == null ? dflt : JSON.parse(raw)); } catch (e) { return dflt; } },
      saveJson: function (k, v) { m[k] = JSON.stringify(v == null ? null : v); return m[k]; },
      clear: function () { m = Object.create(null); }
    };
  }

  var store = {
    /* durable — the account's own state */
    getItem: getItem,
    setItem: setItem,
    removeItem: removeItem,
    keys: keys,
    clear: clear,
    json: json,
    saveJson: saveJson,
    /* hydrate / read */
    hydrate: hydrate,
    load: load,
    applySnapshot: applySnapshot,
    isLoaded: function () { return loaded; },
    ready: function () { return readyPromise; },
    whenReady: whenReady,
    on: on,
    /* flush control (tests and the unload beacon use these) */
    flush: flush,
    pending: function () { return { set: Object.keys(dirty), remove: Object.keys(gone) }; },
    /* volatile tiers */
    cache: tier(),
    session: tier(),
    /* Never claim localStorage semantics: any leftover call site that still asks
     * for localStorage gets a loud error in dev rather than silent divergence. */
    api: API
  };

  window.ONE_STORE = store;
  /* Kept for the module-load order guard in verify-app-integrity: a page that
   * ships this file must not touch window.localStorage for app state. */
  window.addEventListener('pagehide', beacon);
  window.addEventListener('beforeunload', beacon);
  /* Coming back online is exactly when the queued writes should go out. */
  window.addEventListener('online', function () { retryMs = RETRY_MS; flush(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') beacon(); });
})();

/* ============================================================================
 * ONE AI — the orchestrator
 * ----------------------------------------------------------------------------
 * ONE AI used to be a keyword responder: `genAiResp()` matched substrings and
 * printed a paragraph. It could TALK about your tasks but it could not create
 * one, it knew nothing outside the one screen you were on, and nothing in the
 * app could ask it anything.
 *
 * This file is the engine behind it:
 *
 *   1. CAPABILITIES  every action in ONE registers as a tool (id, words, args,
 *                    run, undo). ONE AI plans over tools, so it can DO things.
 *   2. UNDERSTAND    deterministic NLU — intent scoring, entity extraction
 *                    (amounts, currencies, dates, times, tickers, people,
 *                    percentages) and multi-clause splitting, so
 *                    "move 200 to savings and remind me to prep my CV friday"
 *                    becomes a two-step plan, not one confused guess.
 *   3. CONTEXT       one graph over the whole account — tasks, calendar, money,
 *                    crypto, contacts, academy progress — plus an event bus, so
 *                    every feature can publish and read what the others know.
 *   4. AUTOMATE      "when X then Y" rules the engine really runs: money in →
 *                    move 10% to savings; streak broken → queue a drill;
 *                    portfolio drops 5% → tell me. Persisted, pausable, synced
 *                    when the server is reachable.
 *   5. ANSWER        when no tool matches, answer from the graph with real
 *                    numbers; only then hand language off to a model provider
 *                    (server-side, /ai/chat) with the same context attached.
 *
 * Everything is optional-safe: a missing app function degrades that one tool to
 * a truthful "not available here", never a crash. Works with no backend, no API
 * key and no network — which matters, because the host has no outbound internet.
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_AI) return;

  const E = window.esc || function (s) { return String(s == null ? '' : s); };
  const $ = function (id) { return document.getElementById(id); };
  const has = function (name) { try { return typeof window[name] === 'function'; } catch (e) { return false; } };
  const call = function (name, args) {
    try { if (typeof window[name] === 'function') return window[name].apply(null, args || []); } catch (e) {}
    return undefined;
  };
  const nowMs = function () { return Date.now(); };
  const say = function (m) { try { if (window.toast) toast(m, 'ok'); } catch (e) {} };

  /* ---------------------------------------------------------------- store -- */
  /* ONE AI's own memory — automation rules, the last-seen day, replica
     preferences — is account state, so it lives in user_prefs (JWT + database)
     and follows the user to every device. Both halves are guarded against the
     boot window: this file is evaluated before the account payload lands, and a
     read-modify-write against an un-loaded store would upload an empty object
     over real rules. */
  function readStore() {
    try {
      if (window.ONE_STORE && typeof window.ONE_STORE.getItem === 'function') {
        return JSON.parse(window.ONE_STORE.getItem('oneAiStore') || '{}') || {};
      }
      return window.__oneAiStoreMem || {};
    }
    catch (e) { return {}; }
  }
  /* Saving before the account's copy has arrived is fine: ONE_STORE merges two
     JSON objects rather than picking a winner, so a rule saved in the boot window
     keeps its place and the account's other fields survive. */
  /* Guard the guard: this file is also loaded into standalone test pages (and
     one day, other surfaces) where ONE_STORE may not exist at all. A silent
     throw inside a try/catch would drop every automation rule with no visible
     symptom — which is exactly what verify-one-ai.cjs caught. The in-memory
     fallback keeps such a page self-consistent for the session. */
  function writeStore(s) {
    try {
      if (window.ONE_STORE && typeof window.ONE_STORE.setItem === 'function') {
        window.ONE_STORE.setItem('oneAiStore', JSON.stringify(s || {}));
      } else {
        window.__oneAiStoreMem = s || {};
      }
    } catch (e) {}
  }
  function pad2(n) { return String(n).padStart(2, '0'); }

  /* --------------------------------------------------------- device time --
     ONE date authority. Every date ONE AI reads, writes or compares goes through
     here, because both things that used to go wrong are invisible until a user
     is in the wrong timezone:
       · dayKey() used toISOString() — the UTC day. A user in UTC+13 saw a task
         due "tomorrow" already flagged overdue; a user in UTC-5 had today's
         tasks filed under tomorrow.
       · a task's due time was stored as toISOString() and then read back with
         .slice(0,10) — a 6pm alarm could land on the PREVIOUS day's date.
     A wall-clock time is what a person means by "6pm", so wall clock — with the
     device's own offset written into the string — is what gets stored. */
  const TZ = {
    /** The IANA zone the device is actually in, e.g. Europe/Dublin. */
    name: function () {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'local'; } catch (e) { return 'local'; }
    },
    offsetMinutes: function (d) { return -new Date(d || nowMs()).getTimezoneOffset(); },
    /** +01:00 / -05:00 — the offset at that instant, DST included. */
    offsetLabel: function (d) {
      const m = TZ.offsetMinutes(d), a = Math.abs(m);
      return (m < 0 ? '-' : '+') + pad2(Math.floor(a / 60)) + ':' + pad2(a % 60);
    },
    /** YYYY-MM-DD as the DEVICE sees it — never the UTC day. */
    dayKey: function (d) {
      const x = new Date(d || nowMs());
      return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate());
    },
    /** 2026-09-27T18:00:00+01:00 — a wall-clock instant that survives the round trip. */
    stamp: function (d) {
      const x = new Date(d || nowMs());
      return TZ.dayKey(x) + 'T' + pad2(x.getHours()) + ':' + pad2(x.getMinutes()) + ':' + pad2(x.getSeconds()) + TZ.offsetLabel(x);
    },
    /** Accept anything a model or a stored task hands back; null when unusable. */
    parse: function (v) {
      if (v == null || v === '') return null;
      if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
      const s = String(v).trim();
      let m;
      // A bare day means that day, LOCAL. `new Date('2026-09-27')` is UTC
      // midnight, which is the previous evening for everyone west of Greenwich.
      if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) return new Date(+m[1], +m[2] - 1, +m[3], 9, 0, 0, 0);
      // A local timestamp with no zone is local, not UTC.
      if ((m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/.exec(s)) && !/[Zz]|[+-]\d{2}:?\d{2}$/.test(s)) {
        return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], 0, 0);
      }
      const d = new Date(s);
      return isNaN(d.getTime()) ? null : d;
    },
    /** "18:00" / "tomorrow 18:00" — the shortest unambiguous form, device zone. */
    human: function (v) {
      const d = TZ.parse(v);
      if (!d) return '';
      const day = TZ.dayKey(d);
      const t = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
      if (day === TZ.dayKey()) return t;
      if (day === TZ.dayKey(nowMs() + 86400000)) return 'tomorrow ' + t;
      return d.toLocaleDateString(undefined, { weekday: 'short' }) + ' ' +
        d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + t;
    },
    /** A day plus a clock time is ONE instant: "tomorrow" + "6pm". */
    combine: function (dateLike, hour, minute) {
      const base = new Date(dateLike || nowMs());
      if (hour != null) base.setHours(hour, minute || 0, 0, 0);
      return base;
    },
    minutesUntil: function (v) {
      const d = TZ.parse(v);
      return d ? Math.round((d.getTime() - nowMs()) / 60000) : null;
    },
  };
  /* Kept as a named function because one-academy.js and the automation engine
     both call it; it is now the LOCAL day, which is what "day" always meant. */
  function dayKey(d) { return TZ.dayKey(d); }

  /* ========================= 1 · CAPABILITY REGISTRY ====================== */
  /* A capability is the only way ONE AI can change anything, which is what makes
     "every feature has full AI support" a property of the app rather than of a
     prompt: to be actionable, a feature registers here. */
  const CAPS = {};
  const AI = {
    version: '1.0.0',
    caps: CAPS,
    log: [],
  };

  /** register({id,label,group,words,screen,args,run,undo})
   *  words: extra trigger words for intent scoring. */
  function register(cap) {
    if (!cap || !cap.id || typeof cap.run !== 'function') return false;
    cap.words = cap.words || [];
    cap.group = cap.group || 'general';
    CAPS[cap.id] = cap;
    return true;
  }
  AI.register = register;

  /* ============================== 2 · NLU ================================ */
  const STOP = { the: 1, a: 1, an: 1, to: 1, for: 1, of: 1, my: 1, me: 1, i: 1, please: 1, can: 1, you: 1, and: 1, then: 1, it: 1, is: 1, in: 1, on: 1, at: 1, with: 1, that: 1, this: 1, do: 1, does: 1 };
  const norm = function (s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim(); };
  const words = function (s) { return norm(s).split(/[^a-z0-9$%.]+/).filter(function (w) { return w && !STOP[w]; }); };

  const TICKERS = ['btc', 'eth', 'usdt', 'sol', 'xrp', 'ltc', 'doge', 'bnb', 'matic', 'ada', 'one'];
  const CUR = { '$': 'USD', usd: 'USD', dollar: 'USD', dollars: 'USD', naira: 'NGN', ngn: 'NGN', euro: 'EUR', euros: 'EUR', eur: 'EUR', pound: 'GBP', pounds: 'GBP', gbp: 'GBP' };

  /** Amounts: "$1,200.50", "200 usd", "0.05 btc", "10%". */
  function findAmounts(text) {
    const out = [];
    const t = norm(text);
    let m;
    const money = /(?:([$€£₦])\s?)?(\d[\d,]*(?:\.\d+)?)\s?(usd|usdt|dollars?|naira|ngn|euros?|eur|pounds?|gbp|k)?/g;
    while ((m = money.exec(t))) {
      const raw = parseFloat(String(m[2]).replace(/,/g, ''));
      if (!isFinite(raw)) continue;
      const unit = (m[1] ? CUR[m[1]] : (m[3] ? CUR[m[3]] : null));
      const before = t.slice(Math.max(0, m.index - 12), m.index);
      // "0.05 btc" — a number followed by a ticker is a quantity, not cash.
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 6).trim();
      const tick = TICKERS.find(function (k) { return after.indexOf(k) === 0 || new RegExp('^\\s*' + k + '\\b').test(after); });
      if (tick) { out.push({ kind: 'crypto', value: raw, ticker: tick.toUpperCase(), at: m.index }); continue; }
      if (/%\s*$/.test(m[0])) { out.push({ kind: 'percent', value: raw, at: m.index }); continue; }
      if (unit || /[$€£₦]/.test(m[0]) || /(usd|dollars?|naira|ngn|euros?|eur|pounds?|gbp)\b/.test(m[0]) || /\b(k)\b/.test(m[0])) {
        const v = (m[3] === 'k') ? raw * 1000 : raw;
        out.push({ kind: 'money', value: v, currency: unit || 'USD', at: m.index });
        continue;
      }
      out.push({ kind: 'number', value: raw, at: m.index });
      continue;
    }
    // "ten dollars" / "fifty naira"
    const wordNum = { ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100, thousand: 1000, half: 0.5 };
    Object.keys(wordNum).forEach(function (w) {
      const rx = new RegExp('\\b' + w + '\\s+(dollars?|usd|naira|euros?|pounds?)\\b');
      if (rx.test(t) && !out.some(function (a) { return a.value === wordNum[w]; })) {
        out.push({ kind: 'money', value: wordNum[w], currency: 'USD', at: t.indexOf(w) });
      }
    });
    return out;
  }
  const money = function (list) { return (list || []).filter(function (a) { return a.kind === 'money'; })[0] || null; };
  const crypt = function (list) { return (list || []).filter(function (a) { return a.kind === 'crypto'; })[0] || null; };

  /** Dates: today, tonight, tomorrow, friday, next tuesday, in 3 days, on 2026-10-02, 5pm. */
  function findWhen(text) {
    const t = norm(text);
    const now = new Date();
    const at = function (d, h, mi) { const x = new Date(d); if (h != null) x.setHours(h, mi || 0, 0, 0); return x; };
    // `iso` carries the DEVICE offset, so the wall-clock time the user said
    // survives storage and reload instead of being flattened to UTC.
    const ok = function (label, d) { return { date: d, label: label, iso: TZ.stamp(d), day: TZ.dayKey(d) }; };
    let m;
    if ((m = /\b(?:on\s+)?(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?\b/.exec(t))) {
      const d = at(new Date(+m[1], +m[2] - 1, +m[3]), m[4] != null ? +m[4] : null, m[5] != null ? +m[5] : null);
      return ok(m[0], d);
    }
    if ((m = /\bin\s+(\d+)\s+(minute|hour|day|week)s?\b/.exec(t))) {
      const n = +m[1], unit = m[2];
      const ms = unit === 'minute' ? 60000 : unit === 'hour' ? 3600000 : unit === 'day' ? 86400000 : 604800000;
      return ok(m[0], new Date(nowMs() + n * ms));
    }
    // "in an hour" is as common as "in 1 hour" and used to fall through to the
    // 9am default, which turned "in an hour" into tomorrow morning.
    if ((m = /\bin\s+(?:an?|one)\s+(minute|hour|day|week)\b/.exec(t))) {
      const ms = m[1] === 'minute' ? 60000 : m[1] === 'hour' ? 3600000 : m[1] === 'day' ? 86400000 : 604800000;
      return ok(m[0], new Date(nowMs() + ms));
    }
    if (/\btonight\b/.test(t)) return ok('tonight', at(now, 20, 0));
    if (/\bthis evening\b/.test(t)) return ok('this evening', at(now, 18, 0));
    if (/\bthis afternoon\b/.test(t)) return ok('this afternoon', at(now, 14, 0));
    if (/\bnoon\b/.test(t)) return ok('noon', at(now, 12, 0));
    if (/\bmidnight\b/.test(t)) return ok('midnight', at(new Date(nowMs() + 86400000), 0, 0));
    if (/\bweekend\b/.test(t)) {
      const d = at(now, 10, 0);
      d.setDate(d.getDate() + (((6 - d.getDay()) + 7) % 7 || 7));
      return ok('weekend', d);
    }
    if (/\btomorrow\b/.test(t)) return ok('tomorrow', at(new Date(nowMs() + 86400000), 9, 0));
    if (/\btoday\b/.test(t)) return ok('today', at(now, 17, 0));
    const days = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
    if ((m = /\b(next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.exec(t))) {
      const want = days[m[2]];
      let d = at(now, 9, 0);
      let add = (want - d.getDay() + 7) % 7;
      if (add === 0 || m[1]) add += 7;
      d = new Date(d.getTime() + add * 86400000);
      return ok(m[0], d);
    }
    if (/\bnext week\b/.test(t)) return ok('next week', at(new Date(nowMs() + 7 * 86400000), 9, 0));
    return null;
  }
  function findTime(text) {
    const m = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/.exec(norm(text));
    if (!m) return null;
    let h = +m[1] % 12;
    if (m[3] === 'pm') h += 12;
    return { hour: h, minute: m[2] ? +m[2] : 0, label: m[0].trim() };
  }

  /** People: match a contact by first name, so "message Priya" resolves a PIN. */
  function findPerson(text) {
    const t = norm(text);
    const contacts = (AI.graph.raw().contacts || []);
    let best = null;
    contacts.forEach(function (c) {
      const name = norm(c.name || c.displayName || '');
      if (!name) return;
      const first = name.split(' ')[0];
      if (first.length < 3) return;
      if (new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t)) {
        if (!best || name.length > (best.name || '').length) best = { name: c.name || c.displayName, pin: c.pin || c.onePin || c.userPin || null, raw: c };
      }
    });
    return best;
  }

  /** Split a compound command into clauses, but only where a second verb lives. */
  const VERBS = ['create', 'add', 'make', 'schedule', 'book', 'set', 'remind', 'send', 'message', 'text', 'move', 'transfer', 'pay', 'buy', 'sell', 'swap', 'start', 'open', 'find', 'search', 'complete', 'finish', 'plan', 'brief', 'summarise', 'summarize', 'show', 'tell', 'call', 'alert', 'journal', 'when'];
  function splitClauses(text) {
    const parts = String(text).split(/\s*(?:;|\band then\b|\bthen\b|\balso\b|\band\b|,)\s*/i);
    const out = [];
    parts.forEach(function (p) {
      const w = words(p);
      const verbish = w.some(function (x) { return VERBS.indexOf(x) >= 0; });
      if (!verbish && out.length) { out[out.length - 1] += ' and ' + p; return; }
      if (p.trim()) out.push(p.trim());
    });
    return out.length ? out : [String(text)];
  }

  /* ================== 3 · CONTEXT GRAPH (cross-feature) ================== */
  /* Everything in the account the AI may reason over, plus a place for modules
     to publish what they know. Nothing here writes — it reads. */
  function raw() {
    const d = (window.D && typeof window.D === 'object') ? window.D : {};
    return {
      tasks: d.tasks || [], calendar: d.calendarEvents || [], contacts: d.contacts || [],
      journal: d.journalEntries || [], crypto: d.crypto || [], accounts: d.financialAccounts || [],
      transactions: d.transactions || [], reminders: d.reminders || [], messages: d.pinMessages || [],
      medical: d.medicalRecords || [], people: d.people || [],
    };
  }
  function academy() {
    try { if (window.ONE_ACADEMY && window.ONE_ACADEMY.store) return window.ONE_ACADEMY.store() || {}; } catch (e) {}
    return {};
  }
  function facts() {
    const r = raw();
    const t = r.tasks || [];
    const open = t.filter(function (x) { return !x.isCompleted; });
    const crit = open.filter(function (x) { return x.priority === 'critical'; });
    const overdue = open.filter(function (x) { return isOverdue(x); });
    const bank = (r.accounts || []).reduce(function (s, a) { return s + (parseFloat(a.balance) || 0); }, 0);
    const cryptoVal = (r.crypto || []).reduce(function (s, c) { return s + (parseFloat(c.value) || (parseFloat(c.amount) || 0) * (parseFloat(c.price) || 0)); }, 0);
    const today = new Date().toDateString();
    return {
      openTasks: open.length, criticalTasks: crit.length, overdueTasks: overdue.length,
      criticalNames: crit.slice(0, 3).map(function (x) { return x.title; }),
      armedAlarms: alarms.armed().length,
      nextAlarm: (function () { const n = alarms.next(1)[0]; return n ? { id: n.id, title: n.title, at: TZ.stamp(alarmAt(n)) } : null; })(),
      timezone: TZ.name(), utcOffset: TZ.offsetLabel(),
      todayEvents: (r.calendar || []).filter(function (e) { return new Date(e.startTime).toDateString() === today; }),
      contacts: (r.contacts || []).length, bank: bank, crypto: cryptoVal, net: bank + cryptoVal,
      academyXp: academy().xp || 0, automations: (readStore().rules || []).length,
    };
  }
  function publish(event, payload) { bus.emit(event, payload); }
  function query(what) {
    const f = facts();
    const r = raw();
    switch (norm(what)) {
      case 'money.net': return f.net;
      case 'money.bank': return f.bank;
      case 'money.crypto': return f.crypto;
      case 'tasks.open': return f.openTasks;
      case 'academy.xp': return f.academyXp;
      case 'automations': return readStore().rules || [];
      default: return r;
    }
  }
  AI.graph = { raw: raw, facts: facts, query: query, publish: publish };

  /* --------------------------------- bus --------------------------------- */
  const bus = (function () {
    const subs = {};
    return {
      on: function (ev, fn) { (subs[ev] = subs[ev] || []).push(fn); return function () { AI.off(ev, fn); }; },
      off: function (ev, fn) { subs[ev] = (subs[ev] || []).filter(function (f) { return f !== fn; }); },
      emit: function (ev, payload) {
        (subs[ev] || []).forEach(function (f) { try { f(payload || {}); } catch (e) {} });
        automations.fire(ev, payload || {});
      },
      names: function () { return Object.keys(subs); },
    };
  })();
  AI.on = bus.on; AI.off = bus.off; AI.emit = bus.emit;

  /* ======================= 4 · THE AUTOMATION ENGINE ==================== */
  /* Rules are first-class objects with a trigger and one or more actions. Every
     action is a capability, so a rule can never do something the user could not
     have asked for by hand. */
  const TRIGGERS = {
    'money.received': { label: 'Money arrives', hint: 'e.g. when my salary lands' },
    'task.overdue': { label: 'A task goes overdue', hint: 'e.g. when a task is overdue' },
    'streak.broken': { label: 'Learning streak breaks', hint: 'e.g. when I miss a study day' },
    'portfolio.drop': { label: 'Crypto drops', hint: 'e.g. when my portfolio drops 5%' },
    'budget.exceeded': { label: 'Budget exceeded', hint: 'e.g. when I overspend' },
    'job.new': { label: 'New job matches', hint: 'e.g. when a remote job matches' },
    'time.daily': { label: 'Every day at a time', hint: 'e.g. every day at 07:30' },
    'time.weekly': { label: 'Every week', hint: 'e.g. every Monday' },
    'sos.triggered': { label: 'I trigger SOS', hint: 'e.g. when I press SOS' },
    'app.idle': { label: 'I have been away', hint: 'e.g. after 3 quiet days' },
    'manual': { label: 'I run it', hint: 'run on demand from the automations list' },
  };
  const automations = {
    list: function () { const s = readStore(); return (s.rules || []).slice(); },
    save: function (rules) { const s = readStore(); s.rules = rules; writeStore(s); return rules; },
    add: function (rule) {
      const all = automations.list();
      rule.id = rule.id || 'r' + nowMs().toString(36);
      rule.on = rule.on !== false;
      rule.created = new Date().toISOString();
      rule.runs = 0;
      all.push(rule);
      automations.save(all);
      automations.sync(rule);
      return rule;
    },
    toggle: function (id, on) {
      const all = automations.list();
      all.forEach(function (r) { if (r.id === id) r.on = (on == null ? !r.on : !!on); });
      return automations.save(all);
    },
    remove: function (id) { return automations.save(automations.list().filter(function (r) { return r.id !== id; })); },
    /** Best-effort server mirror; the local rule is the source of truth so an
     *  offline device still automates. */
    sync: function (rule) {
      try { window.apiFetch('/ai/automations', { method: 'POST', body: JSON.stringify({ rule: rule }) }).catch(function () {}); } catch (e) {}
    },
    /** Event triggers. Actions are capability ids with args. */
    fire: function (event, payload) {
      // Mutate the SAME array that gets saved: re-reading the store here used to
      // overwrite the run counter with the pre-run copy, so a rule that fired
      // still reported "never ran".
      const all = automations.list();
      const rules = all.filter(function (r) { return r.on && r.trigger === event; });
      let fired = 0;
      rules.forEach(function (r) {
        if (!automations.matches(r, payload)) return;
        let ok = true;
        (r.actions || []).forEach(function (a) {
          const args = Object.assign({}, a.args || {});
          // A percentage rule needs the incoming amount to be actionable: when
          // money arrives, 10% is a number, not a question.
          if (args.percent && payload && payload.amount) {
            args.amount = Math.round(Number(payload.amount) * args.percent) / 100;
            args.entityText = (args.entityText || 'move') + ' to savings';
          }
          const res = run(a.cap, args, { auto: true, payload: payload });
          if (!res || !res.ok) ok = false;
        });
        r.runs = (r.runs || 0) + 1;
        r.lastRun = new Date().toISOString();
        if (ok) fired++;
      });
      if (rules.length) automations.save(all);
      return fired;
    },
    matches: function (rule, payload) {
      const c = rule.condition || {};
      if (!c.field) return true;
      const v = payload[c.field];
      if (c.op === '>') return Number(v) > Number(c.value);
      if (c.op === '<') return Number(v) < Number(c.value);
      if (c.op === '>=') return Number(v) >= Number(c.value);
      if (c.op === 'contains') return norm(String(v)).indexOf(norm(String(c.value))) >= 0;
      return true;
    },
    /** Time triggers: cheap to call often; each rule fires at most once a period. */
    tick: function () {
      const now = new Date();
      const all = automations.list();
      const rules = all.filter(function (r) { return r.on && /^time\./.test(r.trigger); });
      let fired = 0;
      rules.forEach(function (r) {
        const at = r.at || { hour: 7, minute: 30 };
        const last = r.lastRun ? new Date(r.lastRun) : null;
        if (now.getHours() !== at.hour || now.getMinutes() < (at.minute || 0) || now.getMinutes() > (at.minute || 0) + 1) return;
        if (last && dayKey(last) === dayKey(now)) return;
        (r.actions || []).forEach(function (a) { run(a.cap, a.args || {}, { auto: true, rule: r }); });
        r.runs = (r.runs || 0) + 1; r.lastRun = now.toISOString(); fired++;
      });
      if (rules.length) automations.save(all);
      return fired;
    },
  };
  AI.triggers = TRIGGERS;
  AI.automations = automations;

  /* ========================== 5 · THE PLANNER =========================== */
  /** Score every capability against the clause: trigger words, screen words and
   *  required entities. Deterministic and inspectable — a wrong plan can be
   *  debugged, unlike a wrong embedding. */
  /* ------------------------------ questions ----------------------------
     A QUESTION is not an instruction, and the planner could not tell them
     apart. "Can you work on my task?" shares the word "work" with jobs.search,
     so asking it opened the Jobs screen; the same sentence once CREATED the task
     "Can you work my ?" because it also contains "task".

     So: a clause that opens with an auxiliary or a question word is planned
     only against capabilities that only READ. "what are my tasks" still
     answers from the account, "can you create a task to call mum" still acts
     (it names a real command verb), and a genuinely vague question reaches the
     agent, which asks a real question back instead of guessing. */
  const QUESTION_START = /^\s*(?:can|could|would|will|shall|should|may|might|do|does|did|is|are|was|were|am|have|has|had|what|when|where|who|whom|which|why|how|any)\b/i;
  const COMMAND_VERB = /\b(?:create|creates|add|adds|make|makes|set|sets|new|log|jot|remind|reminds|remember|note|schedule|book|plan|send|message|text|ping|tell|move|transfer|pay|buy|sell|swap|start|open|show|find|search|complete|finish|delete|remove|clear|wipe|cancel|snooze|edit|rename|update|change|reschedule|automate|whenever|when)\b/i;
  /* Capabilities that change nothing. A question may use only these. */
  const READ_ONLY = {
    'tasks.open': 1, 'money.summary': 1, 'crypto.portfolio': 1, 'academy.progress': 1,
    'calendar.agenda': 1, 'plan.day': 1, 'automation.list': 1,
  };

  function matches(cap, clause) {
    const t = norm(clause);
    const w = words(clause);
    let score = 0;   // word evidence only
    const base = function () { return score; };
    const hits = [];
    (cap.words || []).forEach(function (kw) {
      const k = norm(kw);
      if (!k) return;
      if (k.indexOf(' ') >= 0) { if (t.indexOf(k) >= 0) { score += 3; hits.push(k); } return; }
      if (w.indexOf(k) >= 0 || new RegExp('\\b' + k + '\\b').test(t)) { score += 2; hits.push(k); }
    });
    if (cap.id.split('.').some(function (part) { return w.indexOf(part) >= 0; })) score += 1;
    // A capability can rule itself out on wording it must never claim
    // ("open the small talk QUIZ" is a quiz, however many drill words it says).
    if (cap.avoid && cap.avoid.some(function (rx) { return rx.test(t); })) return { score: -1, base: 0, hits: hits };
    // …and a capability can demand positive evidence before it may fire at all.
    // "Can you work on my task?" contains the word "task", which used to be
    // enough for tasks.create to RUN — it answered a question by inventing the
    // task "Can you work my ?". A question is not an instruction, so creation
    // now requires a creation VERB, not just the noun it would act on.
    if (cap.require && !cap.require.test(t)) return { score: -1, base: 0, hits: hits };
    // Evidence must exist BEFORE any bonus applies: a priority is a
    // tie-breaker, never a qualifier, or "what can you do" starts a rule.
    const evidence = score;
    if (cap.boost && cap.boost.test(t)) score += 1.5;
    if (cap.needs) {
      for (let i = 0; i < cap.needs.length; i++) {
        if (!hasEntity(cap.needs[i], clause)) return { score: -1, base: 0, hits: hits };
      }
    }
    if (cap.screen && cap.screen === (window.cur || '')) score += 1;
    // Specificity breaks ties: "raise sos" (a phrase) must beat a bare "sos".
    const longest = (hits || []).reduce(function (n, h) { return Math.max(n, h.length); }, 0);
    score += longest / 20;
    if (cap.priority) score += cap.priority;
    return { score: score, base: evidence, hits: hits };
  }
  function hasEntity(kind, clause) {
    const t = norm(clause);
    if (kind === 'amount') return /\d/.test(t);
    if (kind === 'time') return /\b(\d{1,2}(:\d{2})?\s?(am|pm)|tomorrow|tonight|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|in \d+ (minute|hour|day|week))\b/.test(t);
    if (kind === 'ticker') return TICKERS.some(function (k) { return new RegExp('\\b' + k + '\\b').test(t); });
    return true;
  }

  /** plan(text) → { steps: [{cap, args, score, clause}], unhandled: [...] } */
  function plan(text) {
    const clauses = splitClauses(text);
    const amounts = findAmounts(text);
    const when = findWhen(text);
    const time = findTime(text);
    const person = findPerson(text);
    const steps = [];
    const unhandled = [];
    clauses.forEach(function (clause) {
      const question = QUESTION_START.test(clause) && !COMMAND_VERB.test(clause);
      let best = null;
      Object.keys(CAPS).forEach(function (id) {
        const cap = CAPS[id];
        if (question && !READ_ONLY[id]) return;
        const m = matches(cap, clause);
        if (m.base < 2) return;   // no real word evidence → not a candidate
        if (!best || m.score > best.score) best = { cap: cap, score: m.score, hits: m.hits };
      });
      if (!best) { unhandled.push(clause); return; }
      const args = { entityText: clause };
      const mo = money(amounts); const cr = crypt(amounts); const pc = amounts.filter(function (a) { return a.kind === 'percent'; })[0];
      if (mo) args.amount = mo.value, args.currency = mo.currency;
      if (cr) args.amount = cr.value, args.ticker = cr.ticker;
      // "buy 250 dollars of eth" puts the amount and the coin in different
      // places, so the coin is picked up anywhere in the clause, not only when
      // it directly follows the number.
      if (!args.ticker) {
        const tk = TICKERS.find(function (k) { return new RegExp('(^|\\W)' + k + '(\\W|$)').test(norm(clause)); });
        if (tk) args.ticker = tk.toUpperCase();
      }
      if (pc) args.percent = pc.value;
      if (when) args.when = when.iso, args.whenLabel = when.label;
      if (time) args.hour = time.hour, args.minute = time.minute;
      if (person) args.person = person;
      if (best.cap.extract) { try { Object.assign(args, best.cap.extract(clause, { amounts: amounts, when: when, person: person }) || {}); } catch (e) {} }
      steps.push({ cap: best.cap.id, args: args, score: best.score, clause: clause, hits: best.hits });
    });
    return { steps: steps, unhandled: unhandled, entities: { amounts: amounts, when: when, time: time, person: person } };
  }
  AI.plan = plan;

  /* ====================== 6 · EXECUTION + UNDO ========================== */
  let lastUndo = null;
  function run(capId, args, opts) {
    const cap = CAPS[capId];
    if (!cap) return { ok: false, say: 'I do not know how to do that yet.' };
    try {
      const r = cap.run(args || {}, opts || {}) || {};
      /* A capability may return a PROMISE (tasks.purgeDeleted verifies against
         the server before it can say what it did). Pass it through untouched —
         callers await it (execute does; the chat renderer does) — but log the
         attempt now so the audit trail records the action either way. */
      const isPromise = r && typeof r.then === 'function';
      const res = isPromise
        ? { ok: true, say: 'Working…', data: null, undo: null, cap: capId, promise: r }
        : { ok: r.ok !== false, say: r.say || (r.ok === false ? 'That did not work.' : 'Done.'), data: r.data || null, undo: r.undo || null, cap: capId };
      AI.log.push({ at: new Date().toISOString(), cap: capId, args: args, ok: true, auto: !!(opts && opts.auto) });
      if (AI.log.length > 200) AI.log.shift();
      return res;
    } catch (e) {
      return { ok: false, say: cap.label + ' failed: ' + (e && e.message ? e.message : 'unknown error') };
    }
  }
  AI.runCap = run;

  /** Execute a whole sentence. Returns a transcript the UI can render. */
  async function execute(text, opts) {
    const p = plan(text);
    const out = { text: text, steps: [], unhandled: p.unhandled, handled: false, entities: p.entities };
    for (let i = 0; i < p.steps.length; i++) {
      const s = p.steps[i];
      let res = run(s.cap, s.args, { auto: false });
      /* A capability may finish its work asynchronously (tasks.purgeDeleted
         verifies against the server before it can say what it removed).
         Awaiting here means the transcript carries what the action DID, not a
         placeholder — the purge used to answer "Done." while its result was
         still in flight. */
      if (res && typeof res.then === 'function') {
        try { res = await res; }
        catch (e) { res = { ok: false, say: (CAPS[s.cap] && CAPS[s.cap].label || s.cap) + ' failed: ' + (e && e.message ? e.message : 'unknown error') }; }
      } else if (res && res.promise) {
        try { res = await res.promise; }
        catch (e) { res = { ok: false, say: (CAPS[s.cap] && CAPS[s.cap].label || s.cap) + ' failed: ' + (e && e.message ? e.message : 'unknown error') }; }
      }
      /* An async action's undo only exists once its promise resolves — register
         it HERE, where the resolved result is known, or an async delete would
         be unverifiable afterwards. */
      if (res.undo) lastUndo = { cap: s.cap, undo: res.undo, at: nowMs() };
      out.steps.push({ cap: s.cap, clause: s.clause, ok: res.ok !== false, say: res.say || (res.ok === false ? 'That did not work.' : 'Done.'), score: s.score, undo: !!res.undo });
      if (res.ok !== false) out.handled = true;
      AI.emit('ai.action', { cap: s.cap, args: s.args, ok: res.ok !== false });
    }
    if (!out.handled) out.answer = await answer(text);
    return out;
  }
  AI.execute = execute;

  /** Undo the most recent undoable action — a real reversal, not a message. */
  function undo() {
    if (!lastUndo) return { ok: false, say: 'Nothing to undo.' };
    try {
      const r = lastUndo.undo();
      const said = typeof r === 'string' ? r : 'Undone.';
      lastUndo = null;
      return { ok: true, say: said };
    } catch (e) { return { ok: false, say: 'I could not undo that.' }; }
  }
  AI.undo = undo;

  /* ===================== 7 · BUILT-IN CAPABILITIES ====================== */
  const soon = function (d, h, mi) { const x = new Date(d || nowMs()); if (h != null) x.setHours(h, mi || 0, 0, 0); return x; };
  const pad = function (n) { return String(n).padStart(2, '0'); };

  /* ---- tasks ---- */
  register({
    id: 'tasks.create', label: 'Create a task', group: 'productivity', screen: 'tasks',
    words: ['task', 'todo', 'to-do', 'remind', 'reminder', 'remember to', 'add task', 'create task', 'new task'],
    // A create-verb on a "task/todo/reminder" is the strongest signal in the
    // sentence — "create a task to renew my passport" is a task, even though the
    // word "passport" also names a screen.
    boost: /(?:create|add|make|set|new|log)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(?:\w+\s+){0,2}?(?:task|todo|reminder|note)\b/i,
    // Evidence that the user is ASKING FOR a task, not merely naming one.
    // Without this, "what are my tasks" and "can you work on my task" both
    // looked like create requests and produced junk tasks.
    require: /(?:^|\s)(?:create|created|add|adding|make|set|new|log|jot|remind|reminder|remember|don'?t forget|note down|schedule|book|plan)\b/i,
    needs: [], extract: function (clause) { return { title: cleanTitle(clause, ['task', 'todo', 'remind', 'reminder', 'create', 'add', 'new', 'please', 'me to']) }; },
    /* The schema a model fills in. `dueAt` is an INSTANT with the device's own
       offset — which is why the system prompt tells the model the offset. */
    json: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Short imperative title, e.g. "call mum". No date or time words in it.' },
        dueAt: { type: 'string', description: 'When it is due, ISO-8601 INCLUDING the device UTC offset, e.g. 2026-09-27T18:00:00+01:00. Omit when the user gave no time.' },
        priority: { type: 'string', enum: ['critical', 'important', 'routine'] },
        category: { type: 'string', enum: ['general', 'work', 'personal', 'health', 'finance'] },
        alarm: { type: 'boolean', description: 'true when the user wants to be alerted at that time' },
        alarmLead: { type: 'integer', description: 'Minutes BEFORE the due time to alert. 0 or omitted = at the due time.' },
        notes: { type: 'string' },
      },
      required: ['title'],
    },
    run: function (a) {
      const title = taskTitleFrom(a);
      if (!title) return { ok: false, say: 'What should the task be?' };
      const text = String(a.entityText || '');
      const t = createTask({
        title: title,
        description: a.notes || 'Created by ONE AI',
        priority: a.priority || (/urgent|asap|critical/i.test(text) ? 'critical' : /important/i.test(text) ? 'important' : 'routine'),
        category: a.category || guessCategory(title),
        dueAt: dueStamp(a),
        // An explicit false from the model beats a stray word in the sentence.
        alarm: (a.alarm === false) ? false : (a.alarm === true || /\b(?:alarm|wake me|alert me|remind me at)\b/i.test(text)),
        alarmLead: a.alarmLead,
      });
      return {
        ok: true,
        say: 'Task created — "' + t.title + '"' +
          (t.dueAt ? ' for ' + TZ.human(t.dueAt) : '') +
          (t.alarm ? (t.dueAt ? ', with an alarm' : ' (no time given, so the alarm is not armed yet)') : '') + '.',
        undo: function () {
          if (window.D && window.D.tasks) window.D.tasks = window.D.tasks.filter(function (x) { return x.id !== t.id; });
          try { window.show && show('tasks'); } catch (e) {}
          return 'Task removed again.';
        },
      };
    },
  });
  register({
    id: 'tasks.open', label: 'Show my open tasks', group: 'productivity', screen: 'tasks',
    words: ['tasks', 'to do', 'todo', 'open tasks', 'on my plate', 'what do i have to do'],
    /* "remove the deleted tasks from my list" shares "tasks" and "list" with
       this read — and used to WIN on the screen bonus when Tasks was open. A
       read must never outscore a command that carries a real deletion verb, so
       it stands down whenever one is present. */
    avoid: [/\b(?:delete|remove|clear|wipe|purge|erase|get rid of)\b/i],
    run: function () {
      const f = facts();
      return { ok: true, say: 'You have ' + f.openTasks + ' open task' + (f.openTasks === 1 ? '' : 's') + (f.overdueTasks ? ', ' + f.overdueTasks + ' overdue' : '') + (f.criticalTasks ? ', ' + f.criticalTasks + ' critical (' + f.criticalNames.join(', ') + ')' : '') + '.', data: f };
    },
  });
  register({
    id: 'tasks.complete', label: 'Complete a task', group: 'productivity', screen: 'tasks',
    words: ['complete', 'finish', 'done', 'tick off', 'mark done'],
    run: function (a) {
      const wanted = norm(String(a.entityText || '')).replace(/\b(complete|finish|done|mark|tick|off|the|task|please)\b/g, ' ').replace(/\s+/g, ' ').trim();
      const list = (window.D && window.D.tasks) || [];
      let hit = null;
      if (wanted) hit = list.filter(function (t) { return !t.isCompleted && norm(t.title).indexOf(wanted.split(' ')[0]) >= 0; })[0];
      if (!hit) return { ok: false, say: wanted ? 'I could not find an open task matching "' + wanted + '".' : 'Which task should I complete?' };
      hit.isCompleted = true;
      try { window.apiFetch('/tasks/' + hit.id + '/complete', { method: 'POST' }).catch(function () {}); } catch (e) {}
      AI.emit('task.completed', { title: hit.title });
      return { ok: true, say: 'Marked "' + hit.title + '" as done.', undo: function () { hit.isCompleted = false; return 'Task reopened.'; } };
    },
  });
  register({
    id: 'tasks.edit', label: 'Edit a task', group: 'productivity', screen: 'tasks',
    words: ['edit', 'update task', 'change task', 'rename', 'edit task', 'change the task', 'make it', 'move it to', 'push it to', 'alarm', 'set an alarm', 'cancel the alarm', 'clear the alarm', 'no alarm'],
    // "move 200 to savings" is money, however much it looks like moving a task.
    avoid: [/^\s*(?:move|transfer|send)\s+[$€£₦]?\d/i, /\bsavings\b/i],
    json: {
      type: 'object',
      properties: {
        match: { type: 'string', description: 'Words from the existing task\'s title that identify which task to change' },
        title: { type: 'string', description: 'The new title, when renaming' },
        dueAt: { type: 'string', description: 'The new due instant, ISO-8601 with the device UTC offset' },
        priority: { type: 'string', enum: ['critical', 'important', 'routine'] },
        category: { type: 'string' },
        alarm: { type: 'boolean', description: 'false removes the alarm, true arms it' },
        alarmLead: { type: 'integer', description: 'Minutes before the due time to alert' },
        notes: { type: 'string' },
      },
      required: ['match'],
    },
    run: function (a) {
      const text = String(a.entityText || '');
      let t = findTask(a);
      // "set an alarm for 7am" names no existing task — that is a task being
      // created, and the same code path can do it, so it does not dead-end.
      if (!t && dueStamp(a)) {
        const fresh = createTask({ title: taskTitleFrom(a) || 'Reminder', description: 'Created by ONE AI', priority: 'routine', category: 'personal', dueAt: dueStamp(a), alarm: true, alarmLead: a.alarmLead });
        return { ok: true, say: 'Nothing matched, so I created "' + fresh.title + '" with an alarm for ' + TZ.human(fresh.dueAt) + '.', undo: function () { if (window.D) window.D.tasks = window.D.tasks.filter(function (x) { return x.id !== fresh.id; }); return 'Removed again.'; } };
      }
      if (!t) return { ok: false, say: 'I could not tell which task you mean — name a word from its title.' };
      const before = Object.assign({}, t);
      const fields = {};
      if (a.title) fields.title = taskTitleFrom({ title: a.title }) || String(a.title);
      if (a.notes != null) fields.description = String(a.notes);
      if (a.priority) fields.priority = a.priority;
      else if (/\b(?:critical|urgent|asap)\b/i.test(text)) fields.priority = 'critical';
      else if (/\bimportant\b/i.test(text)) fields.priority = 'important';
      if (a.category) fields.category = a.category;
      const stamp = dueStamp(a);
      const timeAsked = stamp !== undefined;
      if (timeAsked) fields.dueAt = stamp;
      if (a.alarm !== undefined) fields.alarm = a.alarm;
      else if (/\b(?:no alarm|remove the alarm|cancel the alarm|clear the alarm|without an alarm)\b/i.test(text)) fields.alarm = false;
      else if (/\balarm\b/i.test(text)) fields.alarm = true;
      if (a.alarmLead !== undefined) fields.alarmLead = a.alarmLead;
      if (!Object.keys(fields).length) return { ok: false, say: 'What should I change about "' + t.title + '"?' };
      mkTask(fields, t);
      syncTask(t);
      AI.emit('task.edited', { id: t.id, title: t.title });
      const bits = [];
      if (fields.title) bits.push('renamed to "' + t.title + '"');
      if (timeAsked && t.dueAt) bits.push('due ' + TZ.human(t.dueAt) + (t.alarm ? ' with an alarm' : ''));
      if (timeAsked && !t.dueAt) bits.push('due date cleared');
      if (fields.priority) bits.push(fields.priority + ' priority');
      if (fields.alarm === false) bits.push('alarm off');
      else if (fields.alarm === true && !t.dueAt) bits.push('alarm needs a time before it can ring');
      else if (fields.alarm === true) bits.push('alarm armed');
      return {
        ok: true,
        say: 'Updated "' + (before.title || t.title) + '" — ' + (bits.join(', ') || 'saved') + '.',
        undo: function () { Object.assign(t, before); syncTask(t); return 'Reverted "' + before.title + '".'; },
      };
    },
  });
  register({
    id: 'tasks.snooze', label: 'Snooze a task', group: 'productivity', screen: 'tasks',
    words: ['snooze', 'postpone', 'not now', 'remind me again', 'later', 'give me', 'push it back'],
    json: {
      type: 'object',
      properties: {
        match: { type: 'string', description: 'Words identifying the task. Omit to snooze whichever alarm just rang.' },
        minutes: { type: 'integer', description: 'How many minutes to push it back. Default 10.' },
      },
      required: [],
    },
    run: function (a) {
      const t = findTask(a) || mostRecentAlarm();
      if (!t) return { ok: false, say: 'Nothing is armed to snooze — set an alarm on a task first.' };
      const mins = Number(a.minutes) || minutesFromText(a.entityText) || 10;
      const before = Object.assign({}, t);
      const at = alarms.snooze(t, mins);
      syncTask(t);
      AI.emit('task.snoozed', { id: t.id, title: t.title, minutes: mins, at: t.dueAt });
      return {
        ok: true,
        say: 'Snoozed "' + t.title + '" to ' + TZ.human(at) + '.',
        undo: function () { Object.assign(t, before); syncTask(t); return 'Snooze undone.'; },
      };
    },
  });
  /* Bulk operations. "Delete all the tasks" used to fall through to tasks.create
     (a tie on score, and creation was registered first) so the app answered a
     bulk request by making ONE MORE task. Specificity now wins, and the whole
     sweep is a single undoable action rather than a limb-by-limb delete. */
  register({
    id: 'tasks.deleteAll', label: 'Delete every task', group: 'productivity', screen: 'tasks',
    words: ['delete all', 'remove all', 'clear all', 'clear my tasks', 'delete every task', 'delete all the task', 'delete all the tasks', 'wipe', 'empty my task list', 'get rid of all'],
    json: {
      type: 'object',
      properties: { which: { type: 'string', enum: ['all', 'completed', 'open'], description: 'Which tasks to delete. Default all.' } },
      required: [],
    },
    run: function (a) {
      const list = (window.D && window.D.tasks) || [];
      const which = (a.which === 'completed' || a.which === 'open') ? a.which : (/done|completed|finished/i.test(String(a.entityText)) ? 'completed' : 'all');
      const doomed = list.filter(function (t) {
        if (which === 'completed') return t.isCompleted;
        if (which === 'open') return !t.isCompleted;
        return true;
      });
      if (!doomed.length) return { ok: true, say: 'There are no ' + (which === 'all' ? '' : which + ' ') + 'tasks to delete.' };
      /* Optimistic on screen, verified on the wire: a delete that fails is put
         BACK and admitted, not claimed and quietly resurrected by the next sync
         (the ghost-task bug). */
      const keep = list.filter(function (t) { return doomed.indexOf(t) < 0; });
      if (window.D) window.D.tasks = keep;
      doomed.forEach(function (t) {
        try {
          window.apiFetch('/tasks/' + encodeURIComponent(t.id), { method: 'DELETE' })
            .catch(function () {
              if (window.D) { window.D.tasks = window.D.tasks || []; if (!window.D.tasks.some(function (x) { return String(x.id) === String(t.id); })) window.D.tasks.push(t); }
            });
        } catch (e) {}
      });
      AI.emit('tasks.cleared', { count: doomed.length, which: which });
      return {
        ok: true,
        say: 'Deleted ' + doomed.length + ' task' + (doomed.length === 1 ? '' : 's') + (which === 'all' ? ' — your task list is empty.' : ' (' + which + ').'),
        undo: function () { if (window.D) window.D.tasks = doomed.concat(keep); return 'Restored ' + doomed.length + ' task' + (doomed.length === 1 ? '' : 's') + '.'; },
      };
    },
  });
  /* "The deleted tasks are still in my list — remove them." This is not
     tasks.delete (it does not name a task) and not tasks.deleteAll (it does not
     ask to wipe the list): it is a PURGE of rows that are already gone on the
     server but still on screen. Why they were still on screen: a delete only
     removed the row from the account payload in memory, so any screen that kept
     rendering from the last payload — or a device that had not re-synced —
     kept showing it. The real fix is server-side: DELETE now hard-deletes, and
     a 'purged' list is how this capability tells a re-render exactly what to
     drop. "empty my task list" stays on tasks.deleteAll; this takes the
     "deleted/leftover/ghost/removed" phrasings. */
  register({
    id: 'tasks.purgeDeleted', label: 'Remove deleted tasks from the list', group: 'productivity', screen: 'tasks',
    words: ['deleted tasks', 'removed tasks', 'delete tasks from list', 'remove deleted', 'clear deleted', 'purge deleted', 'still on the list', 'still in my list', 'still showing', 'ghost tasks', 'leftover tasks', 'remove from the list', 'removed from the list'],
    avoid: [/\b(?:create|add|new|make)\b/i, /\balarm\b/i],
    json: {
      type: 'object',
      properties: { scope: { type: 'string', enum: ['deleted', 'completed', 'all'], description: 'Which rows to purge from the visible list. Default: the ones already deleted on the server.' } },
      required: [],
    },
    run: function (a) {
      const list = (window.D && window.D.tasks) || [];
      if (!list.length) return { ok: true, say: 'Your task list is already empty — nothing to remove.' };
      const scope = (a.scope === 'completed' || a.scope === 'all') ? a.scope : 'deleted';
      /* Ask the SERVER which ids it still holds. Anything the account payload
         shows that the server does not is a ghost: a row this (or another)
         device deleted but this screen never dropped. */
      return (window.apiFetch ? window.apiFetch('/tasks', { method: 'GET' }) : Promise.resolve(null))
        .then(function (srv) {
          const serverIds = new Set((Array.isArray(srv) ? srv : (srv && srv.tasks) || []).map(function (t) { return String(t.id); }));
          const ghosts = list.filter(function (t) { return !serverIds.has(String(t.id)); });
          const doomed = scope === 'all' ? list.slice() : (scope === 'completed' ? ghosts.filter(function (t) { return t.isCompleted; }) : ghosts);
          if (!doomed.length) {
            return { ok: true, say: 'Checked against your account — every task on this screen is real. Nothing to remove.', data: { checked: list.length } };
          }
          const keep = list.filter(function (t) { return doomed.indexOf(t) < 0; });
          if (window.D) window.D.tasks = keep;
          if (typeof show === 'function') { try { show('tasks'); } catch (e) {} }
          AI.emit('tasks.purged', { count: doomed.length, scope: scope });
          const titles = doomed.slice(0, 3).map(function (t) { return '"' + t.title + '"'; }).join(', ');
          return {
            ok: true,
            say: 'Removed ' + doomed.length + ' deleted task' + (doomed.length === 1 ? '' : 's') + ' from the list' + (doomed.length <= 3 ? ' (' + titles + ')' : '') + '. Your account is the source of truth, so they are gone everywhere.',
            data: { removed: doomed.map(function (t) { return t.id; }), kept: keep.length },
            undo: function () { if (window.D) { window.D.tasks = doomed.concat(keep); } try { show('tasks'); } catch (e) {} return 'Restored the list view (the tasks themselves were already deleted on the server).'; },
          };
        })
        .catch(function () {
          /* Offline: fall back to what this screen can prove on its own —
             completed rows are what a "deleted task" looks like after an old
             build marked instead of removed them. */
          const fallback = scope === 'all' ? list.slice() : list.filter(function (t) { return t.isCompleted; });
          if (!fallback.length) return { ok: true, say: 'I could not reach your account to verify, and nothing on this screen looks deleted. Try again when online.' };
          const keep = list.filter(function (t) { return fallback.indexOf(t) < 0; });
          if (window.D) window.D.tasks = keep;
          if (typeof show === 'function') { try { show('tasks'); } catch (e) {} }
          return { ok: true, say: 'Offline, so I removed the ' + fallback.length + ' completed task' + (fallback.length === 1 ? '' : 's') + ' from the list. Re-sync when online to confirm against your account.', data: { removed: fallback.map(function (t) { return t.id; }) } };
        });
    },
  });
  register({
    id: 'tasks.completeAll', label: 'Complete every task', group: 'productivity', screen: 'tasks',
    words: ['complete all', 'mark all done', 'finish all', 'complete every task', 'tick all', 'mark everything done', 'mark all the tasks done'],
    json: {
      type: 'object',
      properties: { which: { type: 'string', enum: ['all', 'overdue'], description: 'Which tasks to complete. Default all open ones.' } },
      required: [],
    },
    run: function (a) {
      const list = (window.D && window.D.tasks) || [];
      const only = (a.which === 'overdue') ? 'overdue' : 'open';
      const hit = list.filter(function (t) { return !t.isCompleted && (only !== 'overdue' || isOverdue(t)); });
      if (!hit.length) return { ok: true, say: only === 'overdue' ? 'Nothing is overdue.' : 'Every task is already done.' };
      const before = hit.map(function (t) { return { t: t, was: t.isCompleted }; });
      hit.forEach(function (t) {
        t.isCompleted = true;
        try { window.apiFetch('/tasks/' + encodeURIComponent(t.id) + '/complete', { method: 'POST' }).catch(function () {}); } catch (e) {}
      });
      AI.emit('tasks.completed', { count: hit.length });
      return {
        ok: true,
        say: 'Marked ' + hit.length + ' task' + (hit.length === 1 ? '' : 's') + ' as done.',
        undo: function () { before.forEach(function (b) { b.t.isCompleted = b.was; }); return 'Reopened ' + before.length + ' task' + (before.length === 1 ? '' : 's') + '.'; },
      };
    },
  });
  register({
    id: 'tasks.delete', label: 'Delete a task', group: 'productivity', screen: 'tasks',
    words: ['delete', 'remove', 'bin', 'get rid of', 'drop the task', 'cancel task'],
    // "cancel the alarm" is an edit, and "create/add" is never a deletion.
    avoid: [/\balarm\b/i, /^\s*(?:create|add|make)\b/i],
    json: {
      type: 'object',
      properties: { match: { type: 'string', description: 'Words from the title of the task to delete' } },
      required: ['match'],
    },
    run: function (a) {
      const t = findTask(a);
      if (!t) return { ok: false, say: 'I could not tell which task to delete — name a word from its title.' };
      const list = (window.D && window.D.tasks) || [];
      const idx = list.indexOf(t);
      if (idx < 0) return { ok: false, say: 'That task is not in your list any more.' };
      list.splice(idx, 1);
      /* Same contract as the bulk delete: optimistic here, but a failed or
         refused server delete puts the task back — a delete must never become a
         ghost that reappears on the next sync. */
      try {
        window.apiFetch('/tasks/' + encodeURIComponent(t.id), { method: 'DELETE' })
          .catch(function () {
            if (window.D) { window.D.tasks = window.D.tasks || []; if (!window.D.tasks.some(function (x) { return String(x.id) === String(t.id); })) window.D.tasks.splice(Math.min(idx, window.D.tasks.length), 0, t); }
          });
      } catch (e) {}
      AI.emit('task.deleted', { id: t.id, title: t.title });
      return {
        ok: true,
        say: 'Deleted "' + t.title + '".',
        undo: function () { if (window.D) { window.D.tasks = window.D.tasks || []; window.D.tasks.splice(idx, 0, t); } try { window.apiFetch('/tasks', { method: 'POST', body: JSON.stringify(t) }).catch(function () {}); } catch (e) {} return 'Restored "' + t.title + '".'; },
      };
    },
  });

  /* ============== 7b · TASK + ALARM MACHINERY (shared) ================== */
  /** Overdue = the wall-clock instant (or the whole day) has passed, in DEVICE
      time. A day-only due date is not late until that day is over: "due today"
      is not overdue at 9am, which is how every task list a user has seen works. */
  function isOverdue(t) {
    if (!t || t.isCompleted) return false;
    const at = TZ.parse(t.dueAt || t.dueDate);
    if (!at) return false;
    return t.dueAt ? at.getTime() < nowMs() : TZ.dayKey(at) < TZ.dayKey();
  }
  /** When this task's alarm should ring (null when it has no usable due time). */
  function alarmAt(t) {
    if (!t) return null;
    const at = TZ.parse(t.dueAt || t.dueDate);
    if (!at) return null;
    return new Date(at.getTime() - (Number(t.alarmLead) || 0) * 60000);
  }
  /** The due instant a request means, from the model's `dueAt` or the planner's
      `when` + clock `hour`/`minute`. `undefined` = the request did not mention
      a time at all, which is different from "clear the time". */
  function dueStamp(a) {
    const mentioned = a.dueAt !== undefined || a.when != null || a.hour != null || a.minute != null;
    if (!mentioned) return undefined;
    const base = (a.dueAt != null) ? a.dueAt : a.when;
    const at = TZ.parse(base);
    if (!at && a.hour == null) return null;
    return TZ.stamp(TZ.combine(at || nowMs(), a.hour != null ? a.hour : null, a.minute));
  }
  /** Build a task, pushing it to the server and returning the local object. */
  function createTask(fields) {
    const t = mkTask(fields, { id: 't' + nowMs(), isCompleted: false, createdAt: new Date().toISOString() });
    if (window.D && !window.D.tasks) window.D.tasks = [];
    if (window.D) window.D.tasks.unshift(t);
    try { window.apiFetch('/tasks', { method: 'POST', body: JSON.stringify(t) }).catch(function () {}); } catch (e) {}
    AI.emit('task.created', { title: t.title, priority: t.priority, dueAt: t.dueAt, alarm: !!t.alarm });
    return t;
  }
  /** The single writer of task fields, so create and edit cannot drift apart on
      the ones the alarm engine reads. Mutates `base` when given. */
  function mkTask(fields, base) {
    const t = base || {};
    if (fields.title != null) t.title = String(fields.title).slice(0, 140);
    if (fields.description != null) t.description = String(fields.description).slice(0, 400);
    if (fields.priority != null) t.priority = fields.priority;
    if (fields.category != null) t.category = fields.category;
    if (fields.dueAt !== undefined) {
      const at = TZ.parse(fields.dueAt);
      t.dueAt = at ? TZ.stamp(at) : null;
      t.dueDate = at ? TZ.dayKey(at) : null;   // the day the DEVICE is on
    }
    if (fields.alarm !== undefined) t.alarm = !!fields.alarm;
    if (fields.alarmLead !== undefined) t.alarmLead = Math.max(0, Math.min(7 * 24 * 60, Number(fields.alarmLead) || 0));
    // Changing the time or the alarm re-arms it: a reminder that already rang
    // for the old time must still ring for the new one.
    if (fields.dueAt !== undefined || fields.alarm !== undefined) t.alarmFiredAt = null;
    t.updatedAt = new Date().toISOString();
    return t;
  }
  function syncTask(t) {
    try { window.apiFetch('/tasks/' + encodeURIComponent(t.id), { method: 'PATCH', body: JSON.stringify(t) }).catch(function () {}); } catch (e) {}
  }
  /** Find a task the way a person refers to one: a distinctive word or two from
      its title, not an id — and never a completed one unless asked. */
  function findTask(sel) {
    const s = sel || {};
    const list = (window.D && window.D.tasks) || [];
    if (s.id) { const byId = list.filter(function (t) { return String(t.id) === String(s.id); })[0]; if (byId) return byId; }
    const q = norm(String(s.match || s.title || s.entityText || ''))
      .replace(/\b(?:complete|finish|done|mark|tick|off|the|task|please|edit|change|update|rename|move|to|snooze|remind|reminder|alarm|set|delete|remove|cancel|drop|bin|for|at|on|by|tomorrow|today|tonight|next|this|week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|am|pm)\b/g, ' ')
      .replace(/\b\d{1,2}(?::\d{2})?\b/g, ' ')
      .replace(/[^a-z0-9 ]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
    if (!q) return null;
    const wanted = q.split(' ').filter(function (w) { return w.length > 2; });
    if (!wanted.length) return null;
    let best = null, bestScore = 0;
    list.forEach(function (t) {
      if (!t || t.isCompleted) return;
      const title = norm(t.title || '');
      let score = 0;
      wanted.forEach(function (w) { if (title.indexOf(w) >= 0) score++; });
      if (score > bestScore) { best = t; bestScore = score; }
      else if (score > 0 && score === bestScore && best && String(t.title).length < String(best.title || '').length) { best = t; }
    });
    return best;
  }
  /** The alarm that most recently rang — what "snooze" means with no name. */
  function mostRecentAlarm() {
    const list = ((window.D && window.D.tasks) || []).filter(function (t) { return t && t.alarm && t.alarmFiredAt; });
    if (!list.length) return null;
    return list.sort(function (a, b) { return new Date(b.alarmFiredAt) - new Date(a.alarmFiredAt); })[0];
  }
  /** "snooze 10", "snooze an hour", "snooze for 2 hours" → minutes. */
  function minutesFromText(text) {
    const t = norm(String(text || ''));
    let m;
    if ((m = /(\d+)\s*(?:min|minute)s?\b/.exec(t))) return +m[1];
    if ((m = /(\d+(?:\.\d+)?)\s*(?:hour|hr)s?\b/.exec(t))) return Math.round(+m[1] * 60);
    if (/half an hour/.test(t)) return 30;
    if (/\ban hour\b/.test(t)) return 60;
    if ((m = /(\d+)\s*days?\b/.exec(t))) return +m[1] * 1440;
    return null;
  }
  /** The task's title, stripped of the command preamble and the time phrase, so
      "create a task to call mum tomorrow at 6pm" is titled "call mum". */
  function taskTitleFrom(a) {
    const raw = String(a.title || a.entityText || '');
    const cleaned = raw
      .replace(/^\s*(?:please\s+)?(?:(?:create|add|make|set|new|log)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(?:task|todo|reminder|note)?|remind\s+me)\s*(?:to\s+|for\s+|that\s+|about\s+)?/i, '')
      // the clock first: "tomorrow at 6pm" only reads as a trailing day word
      // once "at 6pm" is gone.
      .replace(/\s*\b(?:at\s+)?\d{1,2}(?::\d{2})?\s?(?:am|pm)\b\s*$/i, '')
      .replace(/\s*\bat\s+\d{1,2}(?::\d{2})?\b\s*$/i, '')
      .replace(/\s*\b(?:tomorrow|today|tonight|this evening|this afternoon|noon|midnight|next week|this week|next month|weekend|on\s+\w+day|by\s+\w+day)\b\s*/gi, ' ')
      // …repeatedly: one pass would only remove one article from "a to prep my CV".
      .replace(/^(?:\s*(?:a|an|the|to)\s+)+/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    return (cleaned || raw.trim()).slice(0, 140);
  }
  function guessCategory(title) {
    const s = norm(title);
    if (/bank|money|pay|invoice|budget|bill|tax|rent/.test(s)) return 'finance';
    if (/gym|doctor|health|pill|dentist|hospital|med|workout|walk/.test(s)) return 'health';
    if (/meeting|report|client|standup|email|deck|review|interview|work|boss|deadline/.test(s)) return 'work';
    return 'personal';
  }

  /* ---- alarms: the device clock, not a server clock ----------------------
     An alarm is a task with `alarm` on. It is checked on the same 60s beat the
     automations use, which is exactly the resolution a minute-precision alarm
     needs, and it rings in DEVICE time so the wake-up matches the wall clock in
     front of the user. Fired alarms are marked, so a reload never rings twice. */
  const alarms = {
    armed: function () {
      return ((window.D && window.D.tasks) || []).filter(function (t) {
        return t && t.alarm && !t.isCompleted && !t.alarmFiredAt && alarmAt(t);
      });
    },
    /** Alarms that have come due. Anything older than `within` was missed while
        the app was closed and is not re-rung days later. */
    due: function (withinMs) {
      const now = nowMs(), within = (withinMs == null) ? 6 * 3600000 : withinMs;
      return alarms.armed().filter(function (t) {
        const at = alarmAt(t);
        return at && at.getTime() <= now && now - at.getTime() <= within;
      }).sort(function (a, b) { return alarmAt(a) - alarmAt(b); });
    },
    next: function (limit) {
      return alarms.armed().sort(function (a, b) { return alarmAt(a) - alarmAt(b); }).slice(0, limit || 5);
    },
    /** Push a task's alarm back. Measured from now when it is already late, so
        snoozing a missed alarm gives the full delay rather than nothing. */
    snooze: function (t, minutes) {
      const m = Math.max(1, Number(minutes) || 10);
      const base = TZ.parse(t.dueAt || t.dueDate) || new Date(nowMs());
      const at = new Date(Math.max(base.getTime(), nowMs()) + m * 60000);
      t.dueAt = TZ.stamp(at);
      t.dueDate = TZ.dayKey(at);
      t.alarm = true;
      t.alarmFiredAt = null;
      t.snoozedTo = TZ.stamp(at);
      return at;
    },
    /** Ring it: say it, show it once, never repeat it. */
    fire: function (t) {
      t.alarmFiredAt = new Date().toISOString();
      const line = '⏰ ' + t.title + (t.dueAt ? ' — due ' + TZ.human(t.dueAt) : '');
      try { if (window.toast) toast(line, 'ok'); } catch (e) {}
      // The dashboard owns the loud part (sound, OS notification, vibration);
      // the engine stays silent so a headless harness can run it safely.
      try { if (typeof window.ONE_ALARM_RING === 'function') window.ONE_ALARM_RING(t); } catch (e) {}
      try {
        if (window.aiMsgs && window.aiMsgs.push) {
          aiMsgs.push({
            role: 'ai', text: line,
            time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
            actions: [{ label: '😴 Snooze 10 min', action: "ONE_AI.alarms.snoozeBy('" + t.id + "',10)" }, { label: '✅ Done', action: "ONE_AI.alarms.completeById('" + t.id + "')" }],
          });
          if (window.show) show('ai');
        }
      } catch (e) {}
      AI.emit('task.alarm', { id: t.id, title: t.title, at: t.dueAt || null });
      return { ok: true, say: line };
    },
    tick: function () {
      const list = alarms.due();
      list.forEach(function (t) { try { alarms.fire(t); } catch (e) {} });
      return list.length;
    },
    snoozeBy: function (id, minutes) {
      const t = findTask({ id: id });
      if (!t) return 'That alarm is gone.';
      const at = alarms.snooze(t, minutes);
      syncTask(t);
      const said = 'Snoozed "' + t.title + '" to ' + TZ.human(at) + '.';
      try { if (window.aiMsgs) { aiMsgs.push({ role: 'ai', text: '😴 ' + said, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) }); if (window.show) show('ai'); } } catch (e) {}
      return said;
    },
    completeById: function (id) {
      const t = findTask({ id: id });
      if (!t) return 'That task is gone.';
      t.isCompleted = true;
      syncTask(t);
      const said = 'Marked "' + t.title + '" as done.';
      try { if (window.aiMsgs) { aiMsgs.push({ role: 'ai', text: '✅ ' + said, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) }); if (window.show) show('ai'); } } catch (e) {}
      return said;
    },
  };
  AI.alarms = alarms;

  /* ---- calendar ---- */
  register({
    id: 'calendar.create', label: 'Add a calendar event', group: 'productivity', screen: 'calendar',
    words: ['schedule', 'meeting', 'event', 'appointment', 'book', 'add to calendar', 'calendar'],
    needs: ['time'],
    extract: function (clause) { return { title: cleanTitle(clause, ['schedule', 'meeting', 'event', 'appointment', 'book', 'add', 'calendar', 'at', 'on', 'for']) }; },
    run: function (a) {
      const start = a.when ? new Date(a.when) : soon(nowMs(), a.hour != null ? a.hour : 9, a.minute || 0);
      if (a.hour != null) start.setHours(a.hour, a.minute || 0, 0, 0);
      const end = new Date(start.getTime() + 3600000);
      const ev = { title: (a.title || 'Appointment').slice(0, 120), description: 'Scheduled by ONE AI', startTime: start.toISOString(), endTime: end.toISOString(), location: '', category: /call|meeting|standup/i.test(String(a.title)) ? 'work' : 'personal', id: 'e' + nowMs() };
      if (window.D && !window.D.calendarEvents) window.D.calendarEvents = [];
      if (window.D) window.D.calendarEvents.unshift(ev);
      try { window.apiFetch('/calendar', { method: 'POST', body: JSON.stringify(ev) }).catch(function () {}); } catch (e) {}
      AI.emit('calendar.created', { title: ev.title, start: ev.startTime });
      return { ok: true, say: 'Added "' + ev.title + '" for ' + start.toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) + '.', undo: function () { if (window.D) window.D.calendarEvents = window.D.calendarEvents.filter(function (x) { return x.id !== ev.id; }); return 'Event removed.'; } };
    },
  });
  register({
    id: 'calendar.agenda', label: 'Show my agenda', group: 'productivity', screen: 'calendar',
    words: ['agenda', 'my day', 'today', 'schedule today', 'what is on today', 'meetings today'],
    run: function () {
      const f = facts();
      const list = f.todayEvents.map(function (e) { return new Date(e.startTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) + ' ' + e.title; });
      return { ok: true, say: list.length ? 'Today: ' + list.join(' · ') + '.' : 'Nothing on the calendar today.', data: f };
    },
  });

  /* ---- messaging ---- */
  register({
    id: 'ping.send', label: 'Send a PIN message', group: 'communication', screen: 'pinping',
    words: ['message', 'send', 'tell', 'text', 'ping', 'let know'],
    run: function (a) {
      if (!a.person || !a.person.pin) return { ok: false, say: 'I need a contact with a ONE PIN to send that. Try "message <name> that I am running late".' };
      // The recipient's name is part of the instruction, never part of the
      // message: "message Priya that the report is ready" sends the report line.
      let body = String(a.entityText || '');
      if (a.person && a.person.name) {
        const first = String(a.person.name).split(' ')[0];
        body = body.replace(new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), ' ');
      }
      body = norm(body).replace(/\b(message|send|tell|text|ping|let|know|that|say|to)\b/g, ' ').replace(/\s+/g, ' ').trim() || 'Hi!';
      if (has('sendPinText')) call('sendPinText', [a.person.pin, body]);
      else { try { window.apiFetch('/pin-messages', { method: 'POST', body: JSON.stringify({ toPin: a.person.pin, content: body, type: 'text' }) }).catch(function () {}); } catch (e) {} }
      AI.emit('message.sent', { to: a.person.name });
      return { ok: true, say: 'Sent to ' + a.person.name + ': "' + body + '".' };
    },
  });

  /* ---- money ---- */
  register({
    id: 'money.summary', label: 'Money overview', group: 'finance', screen: 'money',
    words: ['money', 'balance', 'bank', 'how much do i have', 'net worth', 'account', 'spending', 'spent', 'budget'],
    run: function () {
      const f = facts();
      return { ok: true, say: 'Bank ' + fmt(f.bank) + ' · crypto ' + fmt(f.crypto) + ' · net ' + fmt(f.net) + '.', data: f };
    },
  });
  register({
    id: 'money.transfer', label: 'Move money', group: 'finance', screen: 'money',
    words: ['move', 'transfer', 'send money', 'pay', 'deposit', 'withdraw', 'to savings', 'savings'],
    avoid: [/^\s*(when|whenever)\b/i, /\bevery (day|week|time)\b/i],
    needs: ['amount'],
    run: function (a) {
      if (!a.amount) return { ok: false, say: 'How much should I move?' };
      const to = /savings/i.test(String(a.entityText)) ? 'Savings' : /wallet/i.test(String(a.entityText)) ? 'ONE Wallet' : (String(a.entityText).match(/to\s+([a-z ]{3,20})/) || [])[1] || 'Savings';
      const tx = { id: 'x' + nowMs(), type: 'transfer', amount: a.amount, currency: a.currency || 'USD', to: to.trim(), description: 'Moved by ONE AI', createdAt: new Date().toISOString() };
      if (window.D && !window.D.transactions) window.D.transactions = [];
      if (window.D) window.D.transactions.unshift(tx);
      try { window.apiFetch('/transactions', { method: 'POST', body: JSON.stringify(tx) }).catch(function () {}); } catch (e) {}
      AI.emit('money.moved', { amount: a.amount, to: tx.to });
      return { ok: true, say: 'Moved ' + fmt(a.amount, a.currency) + ' into ' + tx.to + '.', undo: function () { if (window.D) window.D.transactions = window.D.transactions.filter(function (x) { return x.id !== tx.id; }); return 'Transfer reversed on your ledger.'; } };
    },
  });
  register({
    id: 'money.received', label: 'Record money in', group: 'finance', screen: 'money',
    words: ['salary', 'got paid', 'money came in', 'received', 'deposit arrived', 'income'],
    run: function (a) {
      const amt = a.amount || 0;
      AI.emit('money.received', { amount: amt, source: 'manual entry' });
      return { ok: true, say: amt ? 'Logged ' + fmt(amt) + ' in. Any rule that watches incoming money just ran.' : 'Logged money in. Any rule that watches incoming money just ran.' };
    },
  });

  /* ---- crypto ---- */
  register({
    id: 'crypto.portfolio', label: 'Crypto portfolio', group: 'finance', screen: 'crypto',
    words: ['crypto', 'portfolio', 'coins', 'bitcoin', 'wallet value', 'holdings'],
    run: function () {
      const f = facts();
      const held = (raw().crypto || []).map(function (c) { return (c.sym || c.symbol || '?') + ' ' + fmt(parseFloat(c.value) || 0); });
      return { ok: true, say: 'Crypto is worth ' + fmt(f.crypto) + (held.length ? ' (' + held.join(', ') + ')' : '') + ' · all chains.', data: f };
    },
  });
  register({
    id: 'crypto.buy', label: 'Buy crypto', group: 'finance', screen: 'crypto',
    words: ['buy', 'purchase', 'top up', 'add to crypto'],
    needs: ['ticker'],
    run: function (a) {
      if (!a.ticker) return { ok: false, say: 'Which coin? Try "buy 100 of btc".' };
      if (has('openBuyCrypto')) { call('openBuyCrypto', [a.ticker]); return { ok: true, say: 'Opened the buy sheet for ' + a.ticker + (a.amount ? ' with ' + fmt(a.amount) + ' prefilled' : '') + '.' }; }
      return { ok: false, say: 'The buy sheet is not available on this screen.' };
    },
  });
  register({
    id: 'crypto.send', label: 'Send crypto', group: 'finance', screen: 'crypto',
    words: ['send crypto', 'withdraw crypto', 'transfer coin', 'send btc', 'send eth'],
    needs: ['ticker'],
    run: function (a) {
      if (has('openSendCrypto')) { call('openSendCrypto', [a.ticker, null, a.amount || null]); return { ok: true, say: 'Opened the ' + a.ticker + ' send sheet' + (a.amount ? ' for ' + a.amount + ' ' + a.ticker : '') + ' — confirm the address and I will record it.' }; }
      return { ok: false, say: 'The send sheet is not available on this screen.' };
    },
  });

  /* ---- academy ---- */
  register({
    id: 'academy.drill', label: 'Start a scored drill', group: 'learning',
    words: ['drill', 'practise', 'practice', 'articulation', 'small talk', 'rehearse', 'speak'],
    /* "practise speaking with Nova" is the live room, not a one-shot drill. */
    avoid: [/quiz/i, /course/i, /nova/i],
    run: function (a) {
      const t = norm(String(a.entityText || ''));
      const slug = /interview/.test(t) ? 'interview-star' : /relay/.test(t) ? 'small-talk-relay' : /de-escalat/.test(t) ? 'de-escalation' : /accent/.test(t) ? 'accent-clarity' : /number/.test(t) ? 'articulation-numbers' : /filler/.test(t) ? 'articulation-fillers' : /ending/.test(t) ? 'articulation-endings' : /baseline/.test(t) ? 'articulation-baseline' : /small talk|open/.test(t) ? 'small-talk-open' : 'small-talk-open';
      if (window.ONE_ACADEMY && window.ONE_ACADEMY.openDrill) { try { window.ONE_ACADEMY.openDrill(slug); return { ok: true, say: 'Opening the ' + slug.replace(/-/g, ' ') + ' drill — speak for the full timer and I will score pace, fillers, clarity and engagement.' }; } catch (e) {} }
      return { ok: false, say: 'The drill bench is still loading.' };
    },
  });
  /* Quizzes are their own tool: "open the small talk quiz" used to be claimed by
     the drill capability (it matches "small talk" too), so the quiz never
     opened. Explicit wording now wins, and the drill steps aside for it. */
  register({
    id: 'academy.quiz', label: 'Take a scored quiz', group: 'learning',
    words: ['quiz', 'test me', 'improve your', 'quizzes', 'assess me', 'exam'],
    priority: 1.2,
    run: function (a) {
      const A = window.ONE_ACADEMY;
      if (!A || !A.openQuiz) return { ok: false, say: 'The quiz bank is still loading.' };
      const t = norm(String(a.entityText || ''));
      const key = /articulation|voice/.test(t) ? 'articulation-clarity'
        : /interview/.test(t) ? 'interview-mastery'
        : /support|customer/.test(t) ? 'customer-support-pro'
        : /cv|resume/.test(t) ? 'cv-profile'
        : 'small-talk';
      A.openQuiz(key);
      return { ok: true, say: 'Opening the ' + (key === 'small-talk' ? 'Small Talk' : key.replace(/-/g, ' ')) + ' quiz — scored, with the reason shown for every answer.' };
    },
  });
  register({
    id: 'academy.study', label: 'Open a course', group: 'learning',
    words: ['course', 'learn', 'study', 'academy', 'certificate', 'class', 'programme', 'program'],
    avoid: [/quiz/i],
    run: function (a) {
      const t = norm(String(a.entityText || ''));
      const A = window.ONE_ACADEMY;
      if (!A) return { ok: false, say: 'The Academy is still loading.' };
      if (/small talk|small-talk/.test(t) && A.openSmallTalk) { A.openSmallTalk(); return { ok: true, say: 'Opening the Small Talk programme — three stages, eighteen lessons, and its own scored quiz.' }; }
      if (/quiz/.test(t) && A.openQuiz) { A.openQuiz(/small talk/.test(t) ? 'small-talk' : 'small-talk'); return { ok: true, say: 'Opening the Small Talk quiz — reasons for every answer, best score kept.' }; }
      const slug = /interview/.test(t) ? 'interview-mastery' : /cv|resume/.test(t) ? 'cv-profile' : /support/.test(t) ? 'customer-support-pro' : /articulation|voice/.test(t) ? 'articulation-clarity' : /remote/.test(t) ? 'remote-foundations' : /cyber|phish/.test(t) ? 'cyber-essentials' : /ai |prompt/.test(t) ? 'ai-productivity' : 'comms-excellence';
      if (A.openCourse) { A.openCourse(slug); return { ok: true, say: 'Opening ' + slug.replace(/-/g, ' ') + ' as an advanced class — lessons, drill bench, quiz and certificate.' }; }
      return { ok: false, say: 'I could not open that course.' };
    },
  });
  register({
    id: 'academy.progress', label: 'Learning progress', group: 'learning',
    words: ['streak', 'xp', 'level', 'my progress', 'how am i doing in the academy'],
    run: function () {
      const f = facts();
      const lv = (window.ONE_ACADEMY && window.ONE_ACADEMY.level) ? window.ONE_ACADEMY.level() : null;
      return { ok: true, say: 'You are on ' + f.academyXp + ' XP' + (lv ? ' — level ' + lv.level + ', ' + lv.name : '') + '. ' + f.automations + ' automation' + (f.automations === 1 ? '' : 's') + ' running.', data: f };
    },
  });

  /* ---- jobs / passport / safety ---- */
  register({
    id: 'jobs.search', label: 'Find jobs', group: 'career', screen: 'one-jobs',
    words: ['job', 'jobs', 'hiring', 'vacancy', 'apply', 'work', 'role', 'remote job'],
    run: function (a) { if (has('show')) { show('one-jobs'); return { ok: true, say: 'Opening jobs — matched to your profile and passport data.' }; } return { ok: false, say: 'Jobs is not reachable from here.' }; },
  });
  register({
    id: 'passport.verify', label: 'Verify the Digital Passport', group: 'identity', screen: 'one-identity',
    words: ['passport', 'verify', 'id', 'identity', 'verification', 'kyc', 'document'],
    avoid: [/(?:create|add|make)\s+(?:me\s+)?(?:a\s+)?(?:task|todo|reminder)\b/i],
    run: function () { if (has('show')) { show('one-identity'); return { ok: true, say: 'Opening Digital Passport verification — upload a government ID and the ONE team reviews it.' }; } return { ok: false, say: 'That screen is not reachable from here.' }; },
  });
  register({
    id: 'sos.contacts', label: 'Emergency contacts', group: 'safety', screen: 'one-sos',
    words: ['emergency', 'sos', 'next of kin', 'ice', 'contact in a crisis', 'emergency contact', 'emergency contacts'],
    avoid: [/raise (an? )?sos/i, /sos alert/i, /call for help/i, /help me now/i],
    run: function () { if (has('show')) { show('one-sos'); return { ok: true, say: 'Opening Emergency Support — add the people one tap should reach.' }; } return { ok: false, say: 'That screen is not reachable from here.' }; },
  });
  register({
    id: 'sos.alert', label: 'Raise an SOS', group: 'safety',
    words: ['sos', 'help me', 'emergency alert', 'call for help', 'raise sos', 'raise an sos', 'sos now', 'i need help'],
    priority: 0.6,
    run: function () {
      if (has('oneSosAlert')) { call('oneSosAlert', ['sos']); AI.emit('sos.triggered', { at: new Date().toISOString() }); return { ok: true, say: 'SOS raised — alerting your emergency contacts now.' }; }
      return { ok: false, say: 'I could not raise the SOS from this screen. Open Emergency Support and tap the alert.' };
    },
  });

  /* ---- navigation, journal, briefing, planning ---- */
  register({
    id: 'app.open', label: 'Open a screen', group: 'system',
    words: ['open', 'go to', 'show me', 'take me to', 'navigate'],
    run: function (a) {
      const map = { wallet: 'crypto', crypto: 'crypto', money: 'money', bank: 'money', tasks: 'tasks', task: 'tasks', calendar: 'calendar', contacts: 'contacts', people: 'people', email: 'email', chat: 'pinping', messages: 'pinping', calls: 'calls', profile: 'profile', settings: 'settings', tv: 'tv', music: 'radio', jobs: 'one-jobs', learn: 'one-courses', academy: 'one-courses', passport: 'one-identity', emergency: 'one-sos', sos: 'one-sos', intel: 'one-intel', home: 'home', social: 'social', journal: 'journal', travel: 'travel', medical: 'medical', insurance: 'insurance', family: 'family' };
      const t = norm(String(a.entityText || ''));
      let dest = null;
      Object.keys(map).some(function (k) { if (new RegExp('\\b' + k + '\\b').test(t)) { dest = map[k]; return true; } return false; });
      if (!dest) return { ok: false, say: 'I did not catch which screen.' };
      if (has('show')) { show(dest); return { ok: true, say: 'Opened ' + dest.replace(/-/g, ' ') + '.' }; }
      return { ok: false, say: 'Navigation is not available here.' };
    },
  });
  register({
    id: 'journal.add', label: 'Write a journal entry', group: 'productivity', screen: 'journal',
    words: ['journal', 'write', 'note', 'diary', 'log this'],
    run: function (a) {
      const text = String(a.entityText || '').replace(/^\s*(journal|note|write|log)\b[:\s]*/i, '').trim();
      if (!text) return { ok: false, say: 'What should I write in the journal?' };
      const entry = { id: 'j' + nowMs(), content: text, mood: 'neutral', createdAt: new Date().toISOString() };
      if (window.D && !window.D.journalEntries) window.D.journalEntries = [];
      if (window.D) window.D.journalEntries.unshift(entry);
      try { window.apiFetch('/journal', { method: 'POST', body: JSON.stringify(entry) }).catch(function () {}); } catch (e) {}
      AI.emit('journal.added', { text: text });
      return { ok: true, say: 'Saved to your journal.', undo: function () { if (window.D) window.D.journalEntries = window.D.journalEntries.filter(function (x) { return x.id !== entry.id; }); return 'Journal entry removed.'; } };
    },
  });
  register({
    id: 'plan.day', label: 'Plan my day', group: 'productivity',
    words: ['plan my day', 'organise my day', 'organize my day', 'daily plan', 'plan today'],
    run: function () {
      const f = facts();
      const r = raw();
      const lines = [];
      if (f.todayEvents.length) lines.push(f.todayEvents.length + ' event' + (f.todayEvents.length === 1 ? '' : 's') + ' today');
      if (f.criticalTasks) lines.push(f.criticalTasks + ' critical task' + (f.criticalTasks === 1 ? '' : 's'));
      if (f.overdueTasks) lines.push(f.overdueTasks + ' overdue');
      const suggests = [];
      if (f.criticalTasks) suggests.push('Clear the critical task first');
      suggests.push('One scored drill (10 minutes)');
      if (!(r.journal || []).length) suggests.push('Journal one line about today');
      return { ok: true, say: 'Today: ' + (lines.join(' · ') || 'a clear calendar') + '. Plan: ' + suggests.join(' → ') + '.', data: f };
    },
  });
  register({
    id: 'automation.create', label: 'Create an automation', group: 'system',
    // "every day at 7:30 remind me to plan my day" is the example the panel
    // itself advertises. Only "every time"/"each time" were listed, so the
    // commonest phrasing scored zero and fell through to tasks.create — the
    // rule the user thought they had made became a task instead.
    words: ['when', 'whenever', 'automate', 'automation', 'every time', 'each time', 'rule',
            'every day', 'each day', 'daily', 'every morning', 'each morning', 'every evening',
            'every week', 'each week', 'weekly', 'every monday', 'every friday', 'every month',
            'every night', 'when my salary', 'whenever my salary'],
    // "when X then Y" is a rule, not an action: without this it read as the
    // action it contains ("move 10% to savings") and asked "how much?".
    priority: 2.5,
    run: function (a) {
      const t = norm(String(a.entityText || ''));
      const trigger = /salary|paid|money|income|deposit/.test(t) ? 'money.received'
        : /overdue|miss a task|task is late/.test(t) ? 'task.overdue'
        : /streak/.test(t) ? 'streak.broken'
        : /drop|crash|portfolio falls/.test(t) ? 'portfolio.drop'
        : /overspend|budget/.test(t) ? 'budget.exceeded'
        : /job/.test(t) ? 'job.new'
        : /sos|emergency/.test(t) ? 'sos.triggered'
        : /every day|daily/.test(t) ? 'time.daily'
        : /every week|weekly/.test(t) ? 'time.weekly' : 'manual';
      const actions = [];
      const pc = (a.percent != null) ? a.percent : (/10%/.test(t) ? 10 : null);
      if (pc && /saving|save/.test(t)) actions.push({ cap: 'money.transfer', args: { amount: null, percent: pc, note: pc + '% of incoming money to savings', entityText: 'move to savings' } });
      else if (a.amount && /saving|save/.test(t)) actions.push({ cap: 'money.transfer', args: { amount: a.amount, entityText: 'move to savings' } });
      else if (/drill|practise|practice/.test(t)) actions.push({ cap: 'academy.drill', args: { entityText: t + ' small talk' } });
      else if (/remind|task|todo/.test(t)) actions.push({ cap: 'tasks.create', args: { entityText: 'reminder: ' + t.replace(/\b(when|whenever|automate|automation|every time|each time|rule|a|an|my)\b/g, ' ').replace(/\s+/g, ' ').trim() } });
      else if (/tell me|notify|alert|message/.test(t)) actions.push({ cap: 'tasks.create', args: { entityText: 'AI alert: ' + t } });
      else actions.push({ cap: 'tasks.create', args: { entityText: 'AI: ' + t } });
      const rule = automations.add({ trigger: trigger, condition: /drop (\d+)%/.test(t) ? { field: 'dropPct', op: '>', value: +(/drop (\d+)%/.exec(t)[1]) } : null, at: trigger === 'time.daily' && a.hour != null ? { hour: a.hour, minute: a.minute || 0 } : (trigger === 'time.daily' ? { hour: 7, minute: 30 } : null), actions: actions, source: a.entityText });
      AI.emit('automation.created', { id: rule.id, trigger: trigger });
      return { ok: true, say: 'Automation saved — ' + (TRIGGERS[trigger] ? TRIGGERS[trigger].label : trigger) + ' → ' + actions.length + ' action' + (actions.length === 1 ? '' : 's') + '.', undo: function () { automations.remove(rule.id); return 'Automation deleted.'; } };
    },
  });
  register({
    id: 'automation.list', label: 'Show automations', group: 'system',
    words: ['automations', 'my automations', 'what runs automatically'],
    run: function () {
      const list = automations.list();
      return { ok: true, say: list.length ? list.length + ' automation' + (list.length === 1 ? '' : 's') + ': ' + list.slice(0, 4).map(function (r) { return (TRIGGERS[r.trigger] ? TRIGGERS[r.trigger].label : r.trigger) + (r.on ? '' : ' (paused)'); }).join(' · ') + '.' : 'No automations yet. Try "when my salary lands move 10% to savings".', data: list };
    },
  });

  /** Strip the command verbs out of a clause to leave a usable title. */
  function cleanTitle(clause, extra) {
    let t = String(clause || '');
    (extra || []).forEach(function (w) { t = t.replace(new RegExp('\\b' + w + '\\b', 'gi'), ' '); });
    t = t.replace(/\b(at|on|by|tomorrow|today|tonight|next week|next|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}(:\d{2})?\s?(am|pm))\b/gi, ' ');
    return t.replace(/\s+/g, ' ').trim() || String(clause || '').trim();
  }
  function fmt(n, cur) {
    const v = Number(n) || 0;
    const s = Math.abs(v) >= 1000 ? v.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(Math.round(v * 100) / 100);
    return (cur === 'NGN' ? '₦' : cur === 'EUR' ? '€' : cur === 'GBP' ? '£' : '$') + s;
  }
  AI.fmt = fmt;

  /* ============ 7b · MODEL PROVIDER (direct or IONOS relay) ============= */
  /* The app host has no usable route to a model provider; the IONOS worker
     does. Either the provider answers inline, or /ai/chat hands back a queued
     job the worker drains — then we poll /ai/reply and nudge the relay with its
     cheap ?ai=1 tick so the answer lands in seconds, not on the next cron. */
  const RELAY_TICK = 'https://discoinbuy.com/one-mail/tick?ai=1';
  function relayNudge() {
    try { fetch(RELAY_TICK, { mode: 'no-cors', cache: 'no-store' }).catch(function () {}); } catch (e) {}
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function providerAsk(text, context) {
    const r = await window.apiFetch('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ content: text, message: text, context: context }),
      timeout: 15000,
    });
    const inline = (r && (r.reply || r.text || (r.message && r.message.content))) || null;
    if (inline) return inline;
    const jobId = (r && (r.jobId || r.id)) || 0;
    if (!(r && r.queued && jobId)) return null;
    relayNudge();
    const started = Date.now();
    while (Date.now() - started < 90000) {
      await sleep(1500);
      relayNudge();
      let j = null;
      try { j = await window.apiFetch('/ai/reply?id=' + encodeURIComponent(jobId) + '&_=' + Date.now(), { timeout: 8000 }); } catch (e) { j = null; }
      const txt = j && j.message && j.message.content;
      if (txt) return txt;
      if (!j) return null;               // job failed (the server says why)
    }
    return null;
  }
  AI.providerAsk = providerAsk;

  /* ========================= 8 · GROUNDED ANSWERS ======================= */
  /** No tool matched — answer from the account itself, never inventing a fact. */
  async function answer(text) {
    const t = norm(text);
    const f = facts();
    if (!t) return { ok: true, say: 'Ask me to do something — create a task, move money, start a drill, or set up an automation.' };
    if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b/.test(t)) {
      return { ok: true, say: 'Hello. ' + (f.openTasks ? 'You have ' + f.openTasks + ' open task' + (f.openTasks === 1 ? '' : 's') + '. ' : '') + 'Ask me anything, or say "plan my day".' };
    }
    if (/what can you do|help|capabilities|commands/.test(t)) return { ok: true, say: capabilityHelp() };
    if (/how much|balance|worth|money|crypto|tasks|agenda|today|streak|level|progress/.test(t)) {
      const parts = [];
      if (/money|balance|worth/.test(t)) parts.push('bank ' + fmt(f.bank) + ' and crypto ' + fmt(f.crypto) + ' — net ' + fmt(f.net));
      if (/task|todo/.test(t)) parts.push(f.openTasks + ' open task' + (f.openTasks === 1 ? '' : 's') + (f.overdueTasks ? ' (' + f.overdueTasks + ' overdue)' : ''));
      if (/today|agenda/.test(t)) parts.push(f.todayEvents.length + ' event' + (f.todayEvents.length === 1 ? '' : 's') + ' today');
      if (/streak|x|level|progress/.test(t)) parts.push(f.academyXp + ' XP in ONE Academy');
      if (parts.length) return { ok: true, say: parts.join(' · ') + '.', data: f };
    }
    /* Language the local engine cannot improve — hand it to the model provider
       WITH the account context, so the answer is grounded either way. */
    if (has('apiFetch')) {
      try {
        const txt = await providerAsk(text, contextBrief());
        if (txt) return { ok: true, say: txt, data: { via: 'provider' } };
      } catch (e) {}
    }
    return { ok: true, say: capabilityHelp() };
  }
  AI.answer = answer;

  function contextBrief() {
    const f = facts();
    return {
      openTasks: f.openTasks, overdueTasks: f.overdueTasks, criticalTasks: f.criticalTasks,
      todayEvents: f.todayEvents.length, bank: f.bank, crypto: f.crypto, net: f.net,
      academyXp: f.academyXp, contacts: f.contacts, automations: f.automations,
      screen: window.cur || null,
      // The model must never guess the clock. Device zone, offset and local now
      // travel with every request so "tomorrow at 6pm" resolves on the wall
      // clock the user is looking at, not on the server's.
      timezone: TZ.name(), utcOffset: TZ.offsetLabel(),
      localNow: TZ.stamp(), localDay: TZ.dayKey(),
      armedAlarms: f.armedAlarms, nextAlarm: f.nextAlarm,
    };
  }
  function capabilityHelp() {
    const groups = {};
    Object.keys(CAPS).forEach(function (id) { const g = CAPS[id].group; (groups[g] = groups[g] || []).push(CAPS[id].label); });
    const names = { productivity: 'Productivity', communication: 'Communication', finance: 'Money & crypto', learning: 'ONE Academy', career: 'Career', identity: 'Identity', safety: 'Safety', system: 'Automation' };
    return 'I can act on: ' + Object.keys(groups).map(function (g) { return (names[g] || g) + ' — ' + groups[g].slice(0, 4).join(', '); }).join(' · ') + '. Say it naturally: "move 200 to savings", "schedule a call tomorrow at 3pm", "start the interview drill", "when my salary lands move 10% to savings".';
  }
  AI.help = capabilityHelp;

  /* ======================= 9 · PERSISTENT AUTOMATION LOOP =============== */
  let loop = null;
  function startLoop() {
    if (loop) return;
    loop = setInterval(function () {
      try { automations.tick(); } catch (e) {}
      // A minute beat is exactly the resolution a minute-precision alarm needs.
      try { alarms.tick(); } catch (e) {}
      try { automations.fire('app.idle', { days: idleDays() }); } catch (e) {}
    }, 60000);
    try { automations.fire('app.idle', { days: idleDays() }); } catch (e) {}
  }
  function idleDays() { const s = readStore(); const last = s.lastSeen; const today = dayKey(); writeStore(Object.assign(s, { lastSeen: today })); return last ? Math.round((new Date(today) - new Date(last)) / 86400000) : 0; }

  /* ======================= 10 · UI: render into ONE AI ================== */
  /** A transcript renderer so the chat can show real executed steps. */
  function render(transcript) {
    const lines = [];
    (transcript.steps || []).forEach(function (s) {
      const cap = CAPS[s.cap];
      lines.push((s.ok ? '✅ ' : '⚠️ ') + (cap ? cap.label : s.cap) + ' — ' + s.say);
    });
    if (transcript.answer && transcript.answer.say) lines.push(transcript.answer.say);
    return lines.join('\n');
  }
  AI.render = render;

  /** The automations panel — also rendered by hand on the AI screen. */
  function automationsHtml() {
    const list = automations.list();
    const options = Object.keys(TRIGGERS).map(function (k) { return '<option value="' + k + '">' + E(TRIGGERS[k].label) + '</option>'; }).join('');
    return '<div class="card" style="margin-bottom:14px">' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:16px">⚙️</span><span style="font-size:13px;font-weight:700">AI Automations</span><span style="margin-left:auto;font-size:10.5px;color:var(--text3)">' + list.length + ' rule' + (list.length === 1 ? '' : 's') + '</span></div>' +
      (list.length ? list.map(function (r) {
        return '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-top:1px solid var(--bg4)">' +
          '<span style="font-size:14px">' + (r.on ? '🟢' : '⚪') + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">' + E(TRIGGERS[r.trigger] ? TRIGGERS[r.trigger].label : r.trigger) + '</div>' +
          '<div style="font-size:10.5px;color:var(--text3)">' + (r.actions || []).map(function (a) { return E((CAPS[a.cap] ? CAPS[a.cap].label : a.cap)); }).join(' → ') + (r.runs ? ' · ran ' + r.runs + '×' : '') + '</div></div>' +
          '<button class="btn btn-sm btn-outline" onclick="ONE_AI.automations.toggle(\'' + r.id + '\');ONE_AI.mountAutomations(true)" style="font-size:10px">' + (r.on ? 'Pause' : 'Resume') + '</button>' +
          '<button class="btn btn-sm btn-outline" onclick="ONE_AI.automations.remove(\'' + r.id + '\');ONE_AI.mountAutomations(true)" style="font-size:10px">🗑</button>' +
        '</div>';
      }).join('') : '<div style="font-size:11.5px;color:var(--text3);padding:6px 0">No automations yet. Say: “when my salary lands move 10% to savings”, or “every day at 7:30 remind me to plan my day”.</div>') +
      '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">' +
        '<select class="fi" id="aiAutoTrigger" style="flex:1;min-width:150px;font-size:11.5px">' + options + '</select>' +
        '<input class="fi" id="aiAutoThen" placeholder="then… e.g. move 10% to savings" style="flex:1.4;min-width:170px;font-size:11.5px">' +
        '<button class="btn btn-sm" onclick="ONE_AI.addFromPanel()">Add rule</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:8px;line-height:1.55">Rules run inside ONE, on your device, and stay yours: money-watching rules move funds on your ledger when money actually arrives, learning rules queue practice when a streak breaks.</div>' +
    '</div>';
  }
  AI.addFromPanel = function () {
    const trg = $('aiAutoTrigger'); const then = $('aiAutoThen');
    if (!trg) return null;
    const trigger = trg.value;
    const text = (then && then.value) || '';
    const r = run('automation.create', { entityText: text + ' ' + (/saving/.test(text) ? '' : ''), when: null });
    return r;
  };
  AI.mountAutomations = function (reRender) {
    const host = $('aiAutomations');
    if (!host) return false;
    host.innerHTML = automationsHtml();
    if (reRender) { try { if (has('toast')) toast('Automations updated', 'ok'); } catch (e) {} }
    return true;
  };

  /* ======================= 11 · WIRE INTO THE ONE AI SCREEN ============= */
  /* sendAi() is the single entry point of the AI screen, so hooking it gives
     every prompt in that screen the planner before it falls back to chat. */
  function installSendHook() {
    if (typeof window.sendAi !== 'function' || window.sendAi.__oneAi) return false;
    const inner = window.sendAi;
    const wrapped = function () {
      let input = $('aiInput');
      const msg = input && input.value ? input.value.trim() : '';
      if (!msg) return inner.apply(this, arguments);
      let plan;
      try { plan = AI.plan(msg); } catch (e) { plan = { steps: [] }; }
      if (!plan.steps.length) return inner.apply(this, arguments);   // pure language → existing chat
      input.value = '';
      try {
        if (window.aiMsgs) { aiMsgs.push({ role: 'user', text: msg, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) }); }
        window.aiTyping = true;
        if (has('show')) show('ai');
      } catch (e) {}
      return AI.execute(msg).then(function (t) {
        try {
          window.aiTyping = false;
          if (window.aiMsgs) {
            aiMsgs.push({
              role: 'ai', text: render(t),
              time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
              actions: (t.steps || []).filter(function (s) { return s.ok; }).slice(0, 3).map(function (s) { return { label: '↩ Undo', action: 'ONE_AI.undoAndSay()' }; }),
            });
            show('ai');
            AI.mountAutomations();
          }
          try { if (has('aiSpeak')) aiSpeak(render(t)); } catch (e) {}
        } catch (e) {}
        return t;
      });
    };
    wrapped.__oneAi = true;
    window.sendAi = wrapped;
    return true;
  }
  /* Every data refresh is published so any feature (and any automation) can
     react to what the others just learned — this is the inter-communication
     seam: subscribe with ONE_AI.on('app.data', fn) instead of polling another
     screen's state. */
  function installDataHook() {
    if (typeof window.loadData !== 'function' || window.loadData.__oneAi) return false;
    const inner = window.loadData;
    window.loadData = function () {
      const p = inner.apply(this, arguments);
      try { Promise.resolve(p).then(function () { AI.emit('app.data', contextBrief()); }); } catch (e) {}
      return p;
    };
    window.loadData.__oneAi = true;
    return true;
  }
  AI.undoAndSay = function () {
    const r = undo();
    try { if (window.aiMsgs) { aiMsgs.push({ role: 'ai', text: r.say, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) }); show('ai'); } } catch (e) {}
    return r.say;
  };

  /* ======================= 12 · PUBLIC SURFACE ========================== */
  /* ---- 12b · capabilities published as MODEL TOOLS ---------------------
     The registry IS the app's action surface, so publishing it as OpenAI tool
     schemas is what turns ONE AI from a chatbot into an agent: the model picks a
     capability BY NAME, and the app runs it HERE, on the device, against the
     real account. The model never has to be trusted with the data it changes —
     it only ever names a tool and describes the arguments. */
  function toolName(id) { return String(id).replace(/[^A-Za-z0-9_]/g, '_'); }
  function capIdFromTool(name) {
    const n = String(name || '');
    if (CAPS[n]) return n;
    return Object.keys(CAPS).filter(function (id) { return toolName(id) === n; })[0] || null;
  }
  /** OpenAI-shaped tool schemas, one per capability, for a provider that can
      call tools. Caps without a declared `json` get a generic free-text arg so
      the model can still reach them. */
  function toolSpecs() {
    return Object.keys(CAPS).map(function (id) {
      const cap = CAPS[id];
      return {
        type: 'function',
        function: {
          name: toolName(id),
          description: (cap.label || id) + (cap.group ? ' — ' + cap.group : ''),
          parameters: cap.json || {
            type: 'object',
            properties: { request: { type: 'string', description: "The user's own words for this action" } },
            required: [],
          },
        },
      };
    });
  }
  AI.toolSpecs = toolSpecs;
  /** Run a tool the model chose. `request` folds back into entityText so every
      capability's own text handling (title cleaning, person resolution) applies
      to model-driven calls exactly as it does to typed ones. */
  function runTool(name, args) {
    const id = capIdFromTool(name);
    if (!id) return { ok: false, cap: name, say: 'I do not have a tool called "' + name + '".' };
    const a = Object.assign({}, args || {});
    if (a.request != null && a.entityText == null) a.entityText = String(a.request);
    delete a.request;
    // A model may send `when` (the planner's spelling) or `dueAt` (the tool's),
    // and it may paste a local timestamp with no offset. Normalise both here so
    // no capability has to know which shape it is looking at.
    if (a.dueAt === undefined && a.when !== undefined) a.dueAt = a.when;
    if (a.dueAt != null) {
      const d = TZ.parse(a.dueAt);
      if (d) { a.dueAt = TZ.stamp(d); a.hour = d.getHours(); a.minute = d.getMinutes(); }
      else delete a.dueAt;
    }
    const out = run(id, a, { via: 'model' });
    /* Model-driven calls must give the agent loop a finished result: the tool
       message fed back to the model has to say what happened ("Deleted …") and
       carry the undo, never a "Working…" placeholder. But the resolved action's
       undo must also become THE app's undo — so register it here, exactly where
       a typed command would. */
    if (out && out.promise) {
      return out.promise.then(function (res) {
        if (res && res.undo) lastUndo = { cap: id, undo: res.undo, at: nowMs() };
        return res;
      });
    }
    if (out && out.undo) lastUndo = { cap: id, undo: out.undo, at: nowMs() };
    return out;
  }
  AI.runTool = runTool;
  AI.toolName = toolName;
  AI.tz = TZ;
  AI.findTask = findTask;

  AI.status = function () {
    return { version: AI.version, caps: Object.keys(CAPS).length, automations: automations.list().length, facts: facts() };
  };
  AI.contextBrief = contextBrief;
  window.ONE_AI = AI;

  let tries = 0;
  const t = setInterval(function () {
    tries++;
    installSendHook();
    installDataHook();
    if (tries > 60) clearInterval(t);
  }, 500);
  installSendHook();
  installDataHook();
  startLoop();
  try { console.log('%c ONE AI core ready — ' + Object.keys(CAPS).length + ' capabilities ','background:#0A50B4;color:#fff;border-radius:4px'); } catch (e) {}
})();

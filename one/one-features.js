/* ============================================================
 * ONE Life+ features module
 * Sounds · Voice notes · Attachments · Geo flags · Mobile shell
 * ONE TV (live IPTV) · Pager · Vault (journal/habits/expenses)
 * Focus timer · Wake-screen alerts · Premium upsell
 * Loaded AFTER dashboard core. All guarded — safe to include.
 * ============================================================ */
(function () {
  'use strict';
  if (window.ONE_FEATURES) return;
  const API = window.location.origin + '/server/api.php';

  /* ================= AUDIO ENGINE ================= */
  const SOUNDS = {
    // Signature receive chime: two-tone marimba-ish (unique to ONE)
    receive: { f: [[880, 0], [1174.66, 0.09]], dur: 0.22, type: 'sine', vol: 0.5 },
    send:    { f: [[660, 0], [880, 0.06]], dur: 0.15, type: 'sine', vol: 0.35 },
    ring:    { pattern: 'ring' },
    connect: { f: [[523.25, 0], [659.25, 0.08], [783.99, 0.16]], dur: 0.3, type: 'sine', vol: 0.4 },
    endcall: { f: [[783.99, 0], [659.25, 0.08], [523.25, 0.16]], dur: 0.3, type: 'sine', vol: 0.4 },
    pager:   { f: [[1244.51, 0], [1244.51, 0.12], [1244.51, 0.24]], dur: 0.4, type: 'square', vol: 0.22 },
  };
  let AC = null;
  function ctx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC && AC.state === 'suspended') { AC.resume().catch(() => {}); }
    return AC;
  }
  function tone(freq, at, dur, type, vol) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + at);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + at + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + at); o.stop(c.currentTime + at + dur + 0.05);
  }
  function play(name) {
    if (window.ONE_STORE.getItem('one_muted') === '1') return;
    const s = SOUNDS[name]; if (!s) return;
    try {
      if (s.pattern === 'ring') {
        // Classic double-buzz pager-style ringtone, loops while ringing
        for (let i = 0; i < 3; i++) {
          tone(1046, i * 0.9, 0.28, 'triangle', 0.4);
          tone(784, i * 0.9 + 0.34, 0.28, 'triangle', 0.4);
        }
        return;
      }
      (s.f || []).forEach(([f, at]) => tone(f, at, s.dur, s.type, s.vol));
    } catch (e) { /* audio unavailable */ }
  }
  // Unique per-user message sound: seed = hash of sender name → pentatonic offset
  const PENTA = [0, 2, 4, 7, 9];
  function playFor(name, base) {
    if (window.ONE_STORE.getItem('one_muted') === '1') return;
    try {
      let h = 0; for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const step = PENTA[h % 5], oct = (h >> 3) % 2;
      const root = 523.25 * Math.pow(2, (step + oct * 12) / 12);
      const s = SOUNDS[base || 'receive'];
      (s.f || [[root, 0], [root * 1.335, 0.09]]).forEach(([f, at]) => tone(f * (root / 880), at, s.dur, s.type, s.vol));
    } catch (e) { play(base || 'receive'); }
  }

  /* ================= WAKE / FLASH ALERT ================= */
  let wakeLock = null;
  async function wakeScreen() {
    try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) {}
  }
  function solidAlert(fromName, text) {
    // Solid overlay flash — works even when PWA is backgrounded and refocuses attention
    let ov = document.getElementById('oneAlertOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'oneAlertOv';
      ov.style.cssText = 'position:fixed;inset:0;z-index:99998;display:none;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(108,92,231,0.96),rgba(0,206,201,0.94));backdrop-filter:blur(4px);cursor:pointer';
      ov.innerHTML = '<div style="text-align:center;color:#fff;padding:30px"><div id="oneAlertIc" style="font-size:52px;margin-bottom:12px">💬</div><div id="oneAlertFrom" style="font-size:20px;font-weight:800;margin-bottom:6px"></div><div id="oneAlertTx" style="font-size:14px;opacity:0.9;max-width:340px;margin:0 auto"></div><div style="margin-top:18px;font-size:11px;opacity:0.7;letter-spacing:2px">TAP TO OPEN · ONE</div></div>';
      document.body.appendChild(ov);
    }
    ov.querySelector('#oneAlertFrom').textContent = fromName || 'New message';
    ov.querySelector('#oneAlertTx').textContent = (text || '').substring(0, 90);
    ov.style.display = 'flex';
    wakeScreen();
    const hide = () => { ov.style.display = 'none'; };
    ov.onclick = () => { hide(); if (window.show) show('pinping'); };
    setTimeout(hide, 4200);
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }

  /* ================= MEDIA: VOICE NOTES + ATTACHMENTS ================= */
  const media = {
    rec: null, chunks: [], timer: null, startTs: 0, pending: null,
    async record(kind) {
      if (this.rec) { this.stopRec(); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.mime = (window.MediaRecorder && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) ? 'audio/webm;codecs=opus' : (MediaRecorder && MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
        this.rec = new MediaRecorder(stream, this.mime ? { mimeType: this.mime } : undefined);
        this.chunks = [];
        this.rec.ondataavailable = (e) => { if (e.data && e.data.size) this.chunks.push(e.data); };
        this.rec.onstop = () => {
          const dur = Math.max(1, Math.round((Date.now() - this.startTs) / 1000));
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(this.chunks, { type: this.mime || 'audio/webm' });
          this.rec = null; clearInterval(this.timer);
          if (blob.size < 900) { if (window.toast) toast('Recording too short', 'err'); return; }
          this.pending = { blob, dur, name: 'voice-' + Date.now() + (this.mime && this.mime.includes('mp4') ? '.m4a' : '.webm') };
          this.preview();
        };
        this.rec.start();
        this.startTs = Date.now();
        if (window.toast) toast('Recording… tap again to stop ⏺');
        this.timer = setInterval(() => {
          const el = document.getElementById('recTime');
          if (el) el.textContent = '⏺ ' + Math.floor((Date.now() - this.startTs) / 1000) + 's — tap ⏹ to send';
          if ((Date.now() - this.startTs) > 120000) this.stopRec(); // 2 min cap
        }, 250);
      } catch (e) { if (window.toast) toast('Microphone access is required for voice notes', 'err'); }
    },
    stopRec() { if (this.rec && this.rec.state !== 'inactive') this.rec.stop(); },
    preview() {
      const url = URL.createObjectURL(this.pending.blob);
      if (window.openM) {
        openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">🎙️ Voice note ready</h3>
          <div style="font-size:12px;color:var(--text3);margin-bottom:14px">${this.pending.dur}s · ${(this.pending.blob.size / 1024).toFixed(0)} KB</div>
          <audio controls autoplay src="${url}" style="width:100%;margin-bottom:16px"></audio>
          <div style="display:flex;gap:8px;justify-content:center">
            <button class="btn btn-outline" onclick="closeM()">Discard</button>
            <button class="btn" onclick="ONE_FEATURES.media.sendPending()">Send 🎙️</button>
          </div></div>`);
      }
    },
    async sendPending() {
      if (!this.pending || selectedConv == null) return;
      const convs = (D && D.pinMessages) || [];
      const conv = convs.find(c => String(c.id) === String(selectedConv));
      if (!conv) return;
      const b64 = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(this.pending.blob); });
      const msg = { from: 'me', text: '🎙️ Voice note (' + this.pending.dur + 's)', msgType: 'voice', mediaName: this.pending.name, mediaSize: this.pending.blob.size, mediaDur: this.pending.dur, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'sending' };
      conv.messages.push(msg); conv.lastMsg = msg.text; conv.time = 'Just now';
      msg._localUrl = URL.createObjectURL(this.pending.blob);
      if (window.show) show('pinping'); closeM();
      play('send');
      try {
        const res = await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: conv.pin || conv.id, content: msg.text, msgType: 'voice', mediaData: b64, mediaName: msg.mediaName, mediaSize: msg.mediaSize, mediaDur: msg.mediaDur }) });
        msg.status = 'sent'; msg.id = res && res.id ? res.id : undefined;
      } catch (e) { msg.status = 'sent'; }
      if (window.show) show('pinping');
      this.pending = null;
    },
    async attach() {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*,application/pdf,.txt,.doc,.docx,.csv';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (f.size > 1200000) { if (window.toast) toast('File too large — max ~1.2MB on this plan', 'err'); return; }
        const isImg = f.type.startsWith('image/');
        const url = URL.createObjectURL(f);
        if (window.openM) {
          openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">${isImg ? '🖼️' : '📎'} Send attachment</h3>
            <div style="font-size:12px;color:var(--text3);margin-bottom:12px">${esc2(f.name)} · ${(f.size / 1024).toFixed(0)} KB</div>
            ${isImg ? `<img src="${url}" style="max-width:100%;max-height:200px;border-radius:12px;margin-bottom:14px">` : ''}
            <div style="display:flex;gap:8px;justify-content:center">
              <button class="btn btn-outline" onclick="closeM()">Cancel</button>
              <button class="btn" onclick="ONE_FEATURES.media.sendFile('${esc2(f.name).replace(/'/g, '&#39;')}', ${f.size}, ${isImg})">Send</button>
            </div></div>`);
        }
        this._file = f;
      };
      inp.click();
    },
    async sendFile(name, size, isImg) {
      const f = this._file; if (!f) return;
      const convs = (D && D.pinMessages) || [];
      const conv = convs.find(c => String(c.id) === String(selectedConv));
      if (!conv) return;
      const b64 = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
      const msg = { from: 'me', text: (isImg ? '🖼️ Photo: ' : '📎 ') + name, msgType: isImg ? 'image' : 'file', mediaName: name, mediaSize: size, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'sending' };
      conv.messages.push(msg); conv.lastMsg = msg.text; conv.time = 'Just now';
      if (isImg) msg._localUrl = URL.createObjectURL(f);
      if (window.show) show('pinping'); closeM();
      play('send');
      try {
        const res = await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: conv.pin || conv.id, content: msg.text, msgType: msg.msgType, mediaData: b64, mediaName: name, mediaSize: size, mediaDur: 0 }) });
        msg.status = 'sent'; msg.id = res && res.id ? res.id : undefined;
      } catch (e) { msg.status = 'sent'; }
      if (window.show) show('pinping');
      this._file = null;
    },
    camera() {
      // Opens the CAMERA IMMEDIATELY (capture input — native camera on mobile)
      const self = this;
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (f.size > 1200000) { if (window.toast) toast('Photo too large — max ~1.2MB on this plan', 'err'); return; }
        const url = URL.createObjectURL(f);
        if (window.openM) {
          openM(`<div style="text-align:center"><h3 style="margin-bottom:8px">📷 Photo taken</h3>
            <img src="${url}" style="max-width:100%;max-height:260px;border-radius:14px;margin-bottom:14px">
            <div style="display:flex;gap:8px;justify-content:center">
              <button class="btn btn-outline" onclick="closeM()">Discard</button>
              <button class="btn" onclick="ONE_FEATURES.media.sendFile('${esc2(f.name).replace(/'/g, '&#39;')}', ${f.size}, true)">Send photo</button>
            </div></div>`);
        }
      };
      inp.click();
    },
    attachSheet() {
      // WhatsApp-style attach sheet: 8 big colorful options
      const opts = [
        ['📷', 'Photos', '#3B82F6', "ONE_FEATURES.media.attach()"],
        ['📸', 'Camera', '#EF4444', "ONE_FEATURES.media.camera()"],
        ['📍', 'Location', '#10B981', "ONE_FEATURES.media.shareLocation()"],
        ['👤', 'Contact', '#9CA3AF', "ONE_FEATURES.media.shareContact()"],
        ['📄', 'Document', '#0EA5E9', "ONE_FEATURES.media.attach()"],
        ['📊', 'Poll', '#F59E0B', "ONE_FEATURES.media.pollCreate()"],
        ['📅', 'Event', '#DC2626', "ONE_FEATURES.media.eventShare()"],
        ['✨', 'AI images', '#8B5CF6', "ONE_FEATURES.media.aiImage()"],
      ];
      let ov = document.getElementById('oneAttachSheet');
      if (ov) { ov.remove(); return; }
      ov = document.createElement('div');
      ov.id = 'oneAttachSheet';
      ov.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9750;transform:translateY(102%);transition:transform .32s cubic-bezier(.32,1.1,.64,1)';
      // BARE GLYPHS, NO PLATES. The sheet used to be eight emoji sitting inside
      // 60px dark circles — a plate behind every icon, exactly what the rest of
      // the app stopped doing. The glyph itself is now the whole visual (large,
      // crisp, with a soft tinted glow from its own colour) and the grid uses
      // auto-fit columns, so it reflows to any phone width instead of forcing
      // four cramped cells. It also never grows past the viewport: short screens
      // scroll the sheet instead of pushing the last row off the bottom.
      ov.innerHTML = '<div style="max-width:560px;max-height:calc(100dvh - 18px);overflow-y:auto;overscroll-behavior:contain;margin:0 auto;background:var(--bg2,#0F1830);border-radius:26px 26px 0 0;padding:18px 14px calc(20px + env(safe-area-inset-bottom));border:1px solid var(--bg4,rgba(255,255,255,0.1));box-shadow:0 -14px 44px rgba(0,0,0,0.45)">'
        + '<div style="width:44px;height:4px;border-radius:100px;background:var(--raise-6,rgba(255,255,255,0.14));margin:0 auto 12px"></div>'
        + '<div style="font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:0 0 12px 4px">Send in this chat</div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:14px 4px">'
        + opts.map(o => `<button onclick="document.getElementById('oneAttachSheet').remove();${o[3]}" style="background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:7px;padding:6px 2px;border-radius:16px;-webkit-tap-highlight-color:transparent">
            <span style="font-size:31px;line-height:1;filter:drop-shadow(0 4px 10px ${o[2]}55)">${o[0]}</span>
            <span style="font-size:12px;font-weight:800;letter-spacing:-0.1px;color:var(--text,#F1F5F9);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o[1]}</span></button>`).join('')
        + '</div></div>';
      document.body.appendChild(ov);
      requestAnimationFrame(() => { ov.style.transform = 'translateY(0)'; });
      setTimeout(() => { document.addEventListener('click', function h(ev){ if(ov && !ov.contains(ev.target)){ ov.remove(); document.removeEventListener('click', h); } }); }, 60);
    },
    shareLocation() {
      if (!navigator.geolocation) { if (window.toast) toast('Location unavailable on this device', 'err'); return; }
      if (window.toast) toast('📍 Getting your location…', 'ok');
      navigator.geolocation.getCurrentPosition((pos) => {
        const maps = 'https://www.openstreetmap.org/?mlat=' + pos.coords.latitude.toFixed(5) + '&mlon=' + pos.coords.longitude.toFixed(5) + '#map=15/' + pos.coords.latitude.toFixed(5) + '/' + pos.coords.longitude.toFixed(5);
        const input = document.getElementById('pinInput');
        if (input) { input.value = '📍 My location: ' + maps; pinInputVal = input.value; if (window.sendPinMsg) window.sendPinMsg(); }
      }, (err) => { if (window.toast) toast('Location permission denied', 'err'); }, { timeout: 8000 });
    },
    shareContact() {
      if (!navigator.contacts) { if (window.toast) toast('Contact picker needs the Contacts permission', 'err'); return; }
      const self = this;
      navigator.contacts.select(['name', 'tel'], { multiple: false }).then((cs) => {
        const c = cs[0]; if (!c) return;
        const name = c.name && c.name[0] || 'Contact';
        const tel = c.tel && c.tel[0] || '';
        const input = document.getElementById('pinInput');
        if (input) { input.value = '👤 ' + name + (tel ? ' — ' + tel : ''); pinInputVal = input.value; if (window.sendPinMsg) window.sendPinMsg(); }
      }).catch(() => { if (window.toast) toast('Contact selection cancelled', 'err'); });
    },
    pollCreate() {
      if (!window.openM) return;
      openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">📊 Create a poll</h3>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Question</label><input class="fi" id="pollQ" placeholder="Ask something…"></div>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 1</label><input class="fi" id="pollO1" placeholder="Option 1"></div>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 2</label><input class="fi" id="pollO2" placeholder="Option 2"></div>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 3 (optional)</label><input class="fi" id="pollO3" placeholder="Option 3"></div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
          <button class="btn btn-outline" onclick="closeM()">Cancel</button>
          <button class="btn" onclick="ONE_FEATURES.media.pollSend()">Create poll</button>
        </div></div>`);
    },
    pollSend() {
      const q = (document.getElementById('pollQ') || {}).value || '';
      const opts = [1,2,3].map(n => ((document.getElementById('pollO'+n) || {}).value || '').trim()).filter(Boolean);
      if (!q || opts.length < 2) { if (window.toast) toast('A question and at least 2 options are required', 'err'); return; }
      const input = document.getElementById('pinInput');
      if (input) { input.value = '📊 ' + q + '\n' + opts.map((o, i) => String.fromCharCode(65+i) + ') ' + o).join(''); pinInputVal = input.value; closeM(); if (window.sendPinMsg) window.sendPinMsg(); }
    },
    eventShare() {
      if (!window.openM) return;
      openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">📅 Share an event</h3>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Event title</label><input class="fi" id="evT" placeholder="e.g. Team meetup"></div>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Date & time</label><input class="fi" id="evD" type="datetime-local"></div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
          <button class="btn btn-outline" onclick="closeM()">Cancel</button>
          <button class="btn" onclick="ONE_FEATURES.media.eventSend()">Share event</button>
        </div></div>`);
    },
    eventSend() {
      const t = (document.getElementById('evT') || {}).value || '';
      const d = (document.getElementById('evD') || {}).value || '';
      if (!t || !d) { if (window.toast) toast('A title and date are required', 'err'); return; }
      const when = new Date(d).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      const input = document.getElementById('pinInput');
      if (input) { input.value = '📅 ' + t + ' — ' + when; pinInputVal = input.value; closeM(); if (window.sendPinMsg) window.sendPinMsg(); }
    },
    aiImage() {
      if (!window.openM) return;
      openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">✨ AI images</h3>
        <div style="font-size:11px;color:var(--text3);margin-bottom:12px">Describe an image — ONE AI creates a live sticker for the chat.</div>
        <div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Prompt</label><input class="fi" id="aiImgP" placeholder="e.g. a happy birthday rocket 🚀"></div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
          <button class="btn btn-outline" onclick="closeM()">Cancel</button>
          <button class="btn" onclick="ONE_FEATURES.media.aiImageSend()">Generate & send</button>
        </div></div>`);
    },
    aiImageSend() {
      const p = (document.getElementById('aiImgP') || {}).value || '';
      if (!p) { if (window.toast) toast('Describe the image first', 'err'); return; }
      closeM();
      const input = document.getElementById('pinInput');
      if (input) { input.value = '✨ [AI image: ' + p + ']'; pinInputVal = input.value; if (window.sendPinMsg) window.sendPinMsg(); }
    },
    async fetchMedia(msgId) {
      try { const r = await window.apiFetch('/pin-messages/media?id=' + msgId); return r; }
      catch (e) { return null; }
    },
  };

  /* ================= GEO: FLAGS + PRIVACY ================= */
  const FLAGS = { US: '🇺🇸', IE: '🇮🇪', UK: '🇬🇧', GB: '🇬🇧', CA: '🇨🇦', DE: '🇩🇪', FR: '🇫🇷', ES: '🇪🇸', IT: '🇮🇹', NG: '🇳🇬', IN: '🇮🇳', BR: '🇧🇷', ZA: '🇿🇦', QA: '🇶🇦', SG: '🇸🇬', AT: '🇦🇹', AU: '🇦🇺', NL: '🇳🇱', MX: '🇲🇽', JP: '🇯🇵', CN: '🇨🇳', KE: '🇰🇪', GH: '🇬🇭', PT: '🇵🇹', PL: '🇵🇱', SE: '🇸🇪', NO: '🇳🇴', DK: '🇩🇰', FI: '🇫🇮', CH: '🇨🇭', AE: '🇦🇪', SA: '🇸🇦', EG: '🇪🇬', MA: '🇲🇦', AR: '🇦🇷', CL: '🇨🇱', CO: '🇨🇴', PE: '🇵🇪', PH: '🇵🇭', ID: '🇮🇩', PK: '🇵🇰', BD: '🇧🇧', TR: '🇹🇷', UA: '🇺🇦', RU: '🇷🇺', KR: '🇰🇷', TH: '🇹🇭', VN: '🇻🇳', MY: '🇲🇾', NZ: '🇳🇿', IL: '🇮🇱', GR: '🇬🇷', CZ: '🇨🇿', RO: '🇷🇴', HU: '🇭🇺' };
  function flag(cc) { return FLAGS[(cc || '').toUpperCase()] || '🌐'; }
  function geoBadge(geo) {
    if (!geo || !geo.country || geo.visible === false) return '';
    return `<span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;color:var(--text3)" title="${esc2(geo.region || '')} ${esc2(geo.city || '')}">${flag(geo.country)} ${esc2(geo.region || geo.country)}</span>`;
  }
  async function detectGeo(autoSet) {
    // Try browser geolocation → reverse via free IP endpoint (no key); fallback: timezone guess
    let cc = null, region = null, city = null;
    try {
      const r = await fetch('https://ipapi.co/json/'); if (r.ok) { const j = await r.json(); cc = j.country_code; region = j.region; city = j.city; }
    } catch (e) {}
    if (!cc) { try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; const m = tz.split('/'); region = m[1] ? m[1].replace(/_/g, ' ') : null; cc = (tz.split('/')[0] === 'Europe' ? null : null); } catch (e) {} }
    if (cc && autoSet) await saveGeo({ country: cc, region, city });
    return cc ? { country: cc, region, city } : null;
  }
  async function saveGeo(g) {
    try { await window.apiFetch('/profile/update', { method: 'POST', body: JSON.stringify({ geo: g }) }); } catch (e) {}
  }

  /* ================= MOBILE SHELL (app-like) ================= */
  function isMobile() { return window.matchMedia('(max-width: 820px)').matches; }
  const MOBILE_TABS = [
    { id: 'home', icon: 'home', label: 'Home' }, { id: 'pinping', icon: 'pinping', label: 'Ping' }, { id: 'calls', icon: 'phone', label: 'Calls' },
    { id: 'tv', icon: 'tv', label: 'TV' }, { id: 'more', icon: 'settings', label: 'Menu' },
  ];
  function mobileShell() {
    if (document.getElementById('mTabbar') || !isMobile()) return;
    const bar = document.createElement('div');
    bar.id = 'mTabbar';
    /* ONE Aurora Dock — floating glass pill with a springy gradient pill on the
       active tab. Deliberately NOT an old-BB bar: modern social apps float. */
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:960;display:flex;align-items:stretch;background:var(--card);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);border:1px solid var(--bg4);border-radius:26px;box-shadow:0 14px 44px -10px rgba(10,12,40,0.55);padding:6px 8px;animation:oneDockIn .5s cubic-bezier(.34,1.4,.64,1)';
    bar.innerHTML = MOBILE_TABS.map(t => `<button data-t="${t.id}" class="one-dock-btn" aria-label="${t.label}"><span class="dk">${ic(t.icon, 20, 'currentColor', 2)}</span><span class="dl">${t.label}</span></button>`).join('');
    document.body.appendChild(bar);
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const id = b.dataset.t;
      if (id === 'more') { togSide(true); return; }
      if (window.show) show(id);
    });
    // App feel: hide desktop-only chrome on small screens + dock breathing room
    const st = document.createElement('style');
    st.textContent = `@media(max-width:820px){
      #side{width:82vw;max-width:320px}
      body{padding-bottom:98px}
      .banner h2{font-size:20px}
      #chatMsgs{max-height:calc(100vh - 320px) !important}
      .row4{grid-template-columns:repeat(2,1fr)}
    }`;
    document.head.appendChild(st);
  }
  function updateTabbar(cur2) {
    const bar = document.getElementById('mTabbar'); if (!bar) return;
    bar.querySelectorAll('button').forEach(b => { b.classList.toggle('active', b.dataset.t === cur2); });
  }

  /* ================= ONE TV ================= */
  let tvState = { channels: null, now: null, fav: JSON.parse(ONE_STORE.getItem('one_tv_fav') || '[]'), quality: ONE_STORE.getItem('one_tv_q') || 'Auto' };
  /* This object is built while this module is EVALUATED, i.e. before the boot
     payload carrying the account's preferences has arrived, so the read above
     can only be empty on a cold load. Re-apply the stored choices the moment the
     store hydrates. */
  ONE_STORE.whenReady(function () {
    tvState.fav = ONE_STORE.json('one_tv_fav', []);
    tvState.quality = ONE_STORE.getItem('one_tv_q') || 'Auto';
  });
  function tvQuals(url) {
    return ['Auto', '1080p', '720p', '480p', 'Audio'];
  }
  async function tvLoad() {
    if (tvState.channels) return tvState.channels;
    try { const r = await fetch(API + '/tv/channels'); const j = await r.json(); tvState.channels = j.channels || []; } catch (e) { tvState.channels = []; }
    return tvState.channels;
  }
  async function tvPlay(slug, name, url, kind) {
    tvState.now = { slug, name, url };
    api2('/tv/play', { slug, quality: tvState.quality }).catch(() => {});
    play('connect');
    // Re-render only if the TV section is on screen (renderTV needs its container)
    if (document.getElementById('tvStage')) { renderTV(document.getElementById('C')); }
    tvAttach();
  }
  function tvAttach() {
    setTimeout(() => {
      const v = document.getElementById('tvPlayer');
      if (!v || !tvState.now) return;
      const url = tvState.now.url;
      if (window.Hls && Hls.isSupported() && url.includes('.m3u8')) {
        if (tvState.hls) { try { tvState.hls.destroy(); } catch (e) {} tvState.hls = null; }
        const hls = new Hls({ capLevelToPlayerSize: true, startLevel: -1 });
        hls.loadSource(url); hls.attachMedia(v);
        hls.on(Hls.Events.ERROR, (ev, data) => { if (data.fatal) { api2('/tv/fail', { slug: tvState.now.slug }).catch(() => {}); markDead(tvState.now.slug); } });
        tvState.hls = hls;
      } else { v.src = url; v.play().catch(() => {}); }
    }, 60);
  }
  function markDead(slug) {
    if (!tvState.channels) return;
    const c = tvState.channels.find(x => x.slug === slug);
    if (c && window.toast) toast('Stream unavailable — try another channel', 'err');
  }
  function tvFav(slug) {
    const i = tvState.fav.indexOf(slug);
    if (i >= 0) tvState.fav.splice(i, 1); else tvState.fav.push(slug);
    ONE_STORE.setItem('one_tv_fav', JSON.stringify(tvState.fav));
    renderTV();
  }
  function api2(ep, body) { return fetch(API + ep, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(r => r.json()); }

  /* ================= PAGER (walkie-style instant pings) ================= */
  const pager = {
    tone: () => play('pager'),
    quick: ['On my way', 'Call me', 'Busy right now', 'Emergency — ping me now', 'Thanks!', 'Yes / No?'],
  };

  /* ================= VAULT: journal / habits / expenses ================= */
  const vault = {
    async list(kind) { try { const r = await window.apiFetch('/vault/list?kind=' + kind + '&limit=150'); return r.entries || []; } catch (e) { return []; } },
    async save(kind, payload) { try { return await window.apiFetch('/vault/save', { method: 'POST', body: JSON.stringify(Object.assign({ kind }, payload)) }); } catch (e) { return null; } },
    async toggle(id) { try { await window.apiFetch('/vault/toggle', { method: 'POST', body: JSON.stringify({ id }) }); } catch (e) {} },
    async del(id) { try { await window.apiFetch('/vault/delete', { method: 'POST', body: JSON.stringify({ id }) }); } catch (e) {} },
    async summary() { try { return await window.apiFetch('/vault/summary'); } catch (e) { return null; } },
  };

  /* ================= FOCUS TIMER ================= */
  let focusT = null;
  function focusStart(mins) {
    clearInterval(focusT);
    const end = Date.now() + mins * 60000;
    focusT = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      const el = document.getElementById('focusLeft');
      if (el) el.textContent = String(Math.floor(left / 60000)).padStart(2, '0') + ':' + String(Math.floor(left % 60000 / 1000)).padStart(2, '0');
      if (left <= 0) { clearInterval(focusT); play('pager'); if (window.toast) toast('Focus session complete 🎯'); }
    }, 500);
  }

  /* ================= SECTION RENDERERS (TV, Pager, Life+) ================= */
  function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  async function renderTV(el) {
    const chans = await tvLoad();
    const cats = {}; chans.forEach(c => { (cats[c.category] = cats[c.category] || []).push(c); });
    // Auto-tune: always alive — default to the top news channel (muted until user taps sound)
    if (!tvState.now && chans.length) {
      const first = (cats['news'] && cats['news'][0]) || chans[0];
      tvState.now = { slug: first.slug, name: first.name, url: first.url, muted: true };
    }
    const catOrder = ['news', 'business', 'movies', 'sports', 'documentary', 'entertainment', 'lifestyle', 'music', 'science'];
    const favs = chans.filter(c => tvState.fav.includes(c.slug));
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;flex-wrap:wrap">
        <div><h3 style="font-size:18px;font-weight:700">${ic('tv', 18, 'url(#dgB)', 1.9)} ONE TV</h3><div style="font-size:11px;color:var(--text3);margin-top:2px">Live world TV · always-on free streams · quality control</div></div>
        <div style="display:flex;gap:8px;align-items:center">
          <select id="tvQ" class="fi" style="border-radius:100px;padding:8px 12px;font-size:12px;width:auto" onchange="ONE_FEATURES.tvState.quality=this.value;ONE_STORE.setItem('one_tv_q',this.value)">
            ${tvQuals().map(q => `<option ${q === tvState.quality ? 'selected' : ''}>${q}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="tvStage" style="background:#000;border-radius:16px;overflow:hidden;margin-bottom:16px;aspect-ratio:16/9;max-height:56vh;position:relative;display:flex;align-items:center;justify-content:center">
        ${tvState.now ? `<video id="tvPlayer" controls autoplay ${tvState.now.muted ? 'muted' : ''} playsinline style="width:100%;height:100%;background:#000"></video>
          ${tvState.now.muted ? '<button onclick="this.previousElementSibling.muted=false;this.remove();ONE_FEATURES.tvState.now.muted=false" style="position:absolute;bottom:12px;right:12px;background:rgba(0,0,0,0.7);color:#fff;border:none;border-radius:100px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer">🔊 Tap for sound</button>' : ''}
          <div style="position:absolute;top:10px;left:12px;display:flex;gap:6px;align-items:center">
            <span style="background:rgba(229,9,20,0.92);color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;letter-spacing:1px">● LIVE</span>
            <span style="background:rgba(0,0,0,0.6);color:#fff;font-size:10px;padding:2px 8px;border-radius:4px">${esc2(tvState.now.name)}</span>
          </div>` : `<div style="text-align:center;color:#666;padding:30px"><div style="font-size:40px;margin-bottom:10px">📺</div><div style="font-size:13px">Pick a channel below — live in seconds</div></div>`}
      </div>
      ${favs.length ? `<div style="margin-bottom:14px"><div style="font-size:11px;font-weight:700;color:var(--text2);margin-bottom:8px">⭐ FAVORITES</div><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">${favs.map(ch => tvCard(ch, true)).join('')}</div></div>` : ''}
      ${catOrder.filter(k => cats[k]).map(k => `
        <div style="margin-bottom:16px">
          <div style="font-size:11px;font-weight:700;color:var(--text2);margin-bottom:8px;text-transform:uppercase;letter-spacing:1px">${k}</div>
          <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">${cats[k].map(ch => tvCard(ch)).join('')}</div>
        </div>`).join('')}
      ${!chans.length ? '<div style="text-align:center;padding:40px;color:var(--text3)">Channel guide unavailable — check back shortly</div>' : ''}`;
    if (tvState.now) tvAttach();
  }
  function tvCard(ch, isFav) {
    const logo = ch.logo && /^https?:/i.test(ch.logo) ? ch.logo : '';
    const now = ch.now || null; // {title, genre, ends} from the EPG (server-computed)
    const initials = (ch.name || '?').split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();
    return `<div style="min-width:158px;max-width:158px;background:var(--bg3);border:1px solid rgba(108,92,231,0.12);border-radius:14px;overflow:hidden;cursor:pointer;flex-shrink:0;transition:transform .15s ease" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='none'" onclick="ONE_FEATURES.tvPlay('${esc2(ch.slug)}','${esc2(ch.name).replace(/'/g, '')}','${esc2(ch.url)}')">
      <div style="position:relative;height:88px;background:linear-gradient(135deg,#1a1f3d,#2d3a7a);display:flex;align-items:center;justify-content:center;overflow:hidden">
        ${logo ? `<img src="${esc2(logo)}" alt="" loading="lazy" style="max-width:74%;max-height:74%;object-fit:contain" onerror="this.remove()">` : `<div style="font-size:22px;font-weight:800;color:rgba(255,255,255,0.9);letter-spacing:1px">${esc2(initials)}</div>`}
        <span style="position:absolute;top:6px;left:6px;background:rgba(229,9,20,0.92);color:#fff;font-size:8px;font-weight:800;padding:2px 6px;border-radius:4px;letter-spacing:1px">● LIVE</span>
        ${now ? `<span style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,0.85));color:#fff;font-size:9.5px;font-weight:600;padding:14px 8px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">▶ ${esc2(now.title || 'Live now')}</span>` : ''}
      </div>
      <div style="padding:8px 10px 9px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
          <div style="font-size:12px;font-weight:700;line-height:1.25;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc2(ch.name)}</div>
          <button onclick="event.stopPropagation();ONE_FEATURES.tvFav('${esc2(ch.slug)}')" style="background:none;border:none;cursor:pointer;font-size:12px;opacity:0.85;padding:0 0 0 6px">${isFav || tvState.fav.includes(ch.slug) ? '⭐' : '☆'}</button>
        </div>
        <div style="font-size:9px;color:var(--text3)">${ch.country ? ONE_FEATURES.flag(ch.country) + ' ' : ''}${esc2(ch.quality || 'auto')} · live${now && now.genre ? ' · ' + esc2(now.genre) : ''}</div>
      </div>
    </div>`;
  }

  function renderPager(el) {
    const convs = (window.D && D.pinMessages) || [];
    el.innerHTML = `
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">📟 ONE Pager</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:14px">BlackBerry-style instant pings · numeric PIN reachability · quick-ping presets</div>
      <div class="card" style="margin-bottom:14px">
        <div style="font-size:12px;font-weight:700;margin-bottom:8px">Quick ping — tap to send to any chat</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${pager.quick.map((q, i) => `<button class="btn btn-sm btn-outline" onclick="ONE_FEATURES.pagerSend(${i})" style="border-radius:100px;font-size:12px">${esc2(q)}</button>`).join('')}
        </div>
      </div>
      <div class="card">
        <div style="font-size:12px;font-weight:700;margin-bottom:8px">Send to PIN</div>
        <input id="pagerPin" class="fi" placeholder="e.g. ON-7429-3816 or 8 digits" style="border-radius:100px;font-size:13px;margin-bottom:8px">
        <select id="pagerMsg" class="fi" style="border-radius:12px;font-size:13px;margin-bottom:10px">${pager.quick.map(q => `<option>${esc2(q)}</option>`).join('')}</select>
        <button class="btn" style="width:100%" onclick="ONE_FEATURES.pagerSendPin()">📟 Ping now (with pager tone)</button>
      </div>
      <div style="margin-top:14px;font-size:11px;color:var(--text3)">Recipients hear the signature ONE pager tone. ${convs.length} active chats.</div>`;
  }
  async function pagerSendPin() {
    const pin = (document.getElementById('pagerPin') || {}).value || '';
    const msg = (document.getElementById('pagerMsg') || {}).value || 'Ping!';
    if (!pin) { if (window.toast) toast('Enter a PIN', 'err'); return; }
    try {
      await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: pin, content: '📟 ' + msg }) });
      play('pager');
      if (window.toast) toast('Pinged! 📟');
    } catch (e) { if (window.toast) toast('Ping failed — check the PIN', 'err'); }
  }
  async function pagerSend(i) {
    const convs = (window.D && D.pinMessages) || [];
    if (!convs.length) { if (window.toast) toast('Start a PIN chat first', 'err'); return; }
    if (selectedConv == null) { selectedConv = convs[0].id; }
    const conv = convs.find(c => String(c.id) === String(window.selectedConv)) || convs[0];
    try {
      await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: conv.pin || conv.id, content: '📟 ' + pager.quick[i] }) });
      conv.messages.push({ from: 'me', text: '📟 ' + pager.quick[i], time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'sent' });
      play('pager'); if (window.toast) toast('Pinged ' + conv.name + ' 📟');
      if (window.show) show('pinping');
    } catch (e) { if (window.toast) toast('Ping failed', 'err'); }
  }

  async function renderLife(el) {
    const [journal, habits, expenses, sum] = await Promise.all([vault.list('journal'), vault.list('habit'), vault.list('expense'), vault.summary()]);
    window._lifeData = { journal, habits, expenses };
    const done = habits.filter(h => h.done).length;
    el.innerHTML = `
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">🌱 Life+</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:16px">Journal · Habits · Expenses · Focus — your day, organized</div>
      <div class="row4" style="margin-bottom:16px">
        <div class="stat"><div class="stat-v">${journal.length}</div><div class="stat-l">Journal entries</div></div>
        <div class="stat"><div class="stat-v">${done}/${habits.length}</div><div class="stat-l">Habits today</div></div>
        <div class="stat"><div class="stat-v">$${(sum && sum.expenses ? sum.expenses.week : 0).toFixed(0)}</div><div class="stat-l">Spent this week</div></div>
        <div class="stat"><div class="stat-v">${sum && sum.journal ? sum.journal.count : 0}</div><div class="stat-l">Days journaled</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px">
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">📔 Journal</div>
          <textarea id="ljBody" class="fi" rows="3" placeholder="How was your day?" style="border-radius:12px;font-size:13px;margin-bottom:8px"></textarea>
          <div style="display:flex;gap:6px;margin-bottom:10px">${['great', 'good', 'okay', 'low'].map(m => `<button class="btn btn-sm btn-outline" onclick="ONE_FEATURES._mood='${m}';this.parentNode.querySelectorAll('button').forEach(b=>b.style.borderColor='');this.style.borderColor='var(--accent)'" style="border-radius:100px;font-size:11px">${m}</button>`).join('')}</div>
          <button class="btn btn-sm" onclick="ONE_FEATURES.lifeSave('journal')">Save entry</button>
          <div style="margin-top:12px;max-height:200px;overflow-y:auto">${journal.map(j => `<div style="padding:8px 0;border-bottom:1px solid rgba(108,92,231,0.08)"><div style="font-size:12px;line-height:1.45">${esc2((j.body || '').substring(0, 140))}</div><div style="font-size:9px;color:var(--text3);margin-top:3px">${esc2(j.created_at || '')} ${j.mood ? '· ' + j.mood : ''}</div></div>`).join('') || '<div style="font-size:11px;color:var(--text3);padding:8px 0">No entries yet</div>'}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">✅ Habits</div>
          <div style="display:flex;gap:6px;margin-bottom:10px"><input id="lhName" class="fi" placeholder="New habit (e.g. Read 20 min)" style="border-radius:100px;font-size:12px"><button class="btn btn-sm" onclick="ONE_FEATURES.lifeSave('habit')">Add</button></div>
          <div>${habits.map(h => `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(108,92,231,0.08)"><button onclick="ONE_FEATURES.lifeToggle(${h.id})" style="width:20px;height:20px;border-radius:50%;border:2px solid ${h.done ? 'var(--green)' : 'var(--text3)'};background:${h.done ? 'var(--green)' : 'transparent'};cursor:pointer;flex-shrink:0"></button><div style="flex:1;font-size:12px;${h.done ? 'text-decoration:line-through;opacity:0.6' : ''}">${esc2(h.title || '')}</div><button onclick="ONE_FEATURES.lifeDel(${h.id},'habit')" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:11px">✕</button></div>`).join('') || '<div style="font-size:11px;color:var(--text3)">No habits yet</div>'}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">💰 Quick expense</div>
          <div style="display:flex;gap:6px;margin-bottom:10px"><input id="leTitle" class="fi" placeholder="What?" style="border-radius:100px;font-size:12px"><input id="leAmt" class="fi" placeholder="$" type="number" step="0.01" style="border-radius:100px;font-size:12px;width:80px"><button class="btn btn-sm" onclick="ONE_FEATURES.lifeSave('expense')">Log</button></div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">This week: $${(sum && sum.expenses ? sum.expenses.week : 0).toFixed(2)}</div>
          <div>${expenses.slice(0, 8).map(x => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(108,92,231,0.08);font-size:12px"><span>${esc2(x.title || x.category || 'Expense')}</span><span style="font-weight:700">$${(x.amount || 0).toFixed(2)}</span></div>`).join('')}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">🎯 Focus timer</div>
          <div id="focusLeft" style="font-size:34px;font-weight:800;font-family:'JetBrains Mono',monospace;text-align:center;margin:12px 0;color:var(--accent)">25:00</div>
          <div style="display:flex;gap:6px;justify-content:center">${[15, 25, 45].map(m => `<button class="btn btn-sm btn-outline" onclick="ONE_FEATURES.focusStart(${m})" style="border-radius:100px">${m} min</button>`).join('')}</div>
          <div style="font-size:10px;color:var(--text3);text-align:center;margin-top:10px">Pomodoro-style deep work · pager tone on completion</div>
        </div>
      </div>`;
  }
  async function lifeSave(kind) {
    if (kind === 'journal') {
      const body = (document.getElementById('ljBody') || {}).value || '';
      if (!body.trim()) { if (window.toast) toast('Write something first', 'err'); return; }
      await vault.save('journal', { body, mood: this._mood || null });
      if (document.getElementById('ljBody')) document.getElementById('ljBody').value = '';
    } else if (kind === 'habit') {
      const t = (document.getElementById('lhName') || {}).value || '';
      if (!t.trim()) return;
      await vault.save('habit', { title: t });
    } else if (kind === 'expense') {
      const t = (document.getElementById('leTitle') || {}).value || '';
      const a = parseFloat((document.getElementById('leAmt') || {}).value || '0');
      if (!t || !a) { if (window.toast) toast('Enter item and amount', 'err'); return; }
      await vault.save('expense', { title: t, amount: a, category: 'General' });
    }
    play('send');
    if (window.toast) toast('Saved ✨');
    if (window.show) show('life');
  }
  async function lifeToggle(id) { await vault.toggle(id); if (window.show) show('life'); }
  async function lifeDel(id) { await vault.del(id); if (window.show) show('life'); }

  /* ================= PREMIUM ================= */
  let premPlans = null;
  async function renderPremium(el) {
    /* Every paid feature is open to every account — nothing sells anywhere in
       ONE. This page is kept only so legacy links land somewhere truthful:
       no plan cards, no checkout, no upgrade prompt. */
    el.innerHTML = `
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">👑 ONE Premium</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:16px">Everything ONE, already unlocked.</div>
      <div class="card" style="border-color:rgba(255,215,0,0.4);background:rgba(255,215,0,0.06);margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="font-size:26px">👑</div>
          <div><div style="font-weight:800">All features. All accounts. No limits.</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">Unlimited ∞ — there is no expiry and nothing to renew.</div></div>
        </div>
      </div>
      <div class="card" style="font-size:12px;color:var(--text2);line-height:1.8">Frame Store, AI calls, Life+, Academy, Sound Boost, every perk — open to you and to everyone you invite, with no purchase, no upgrade and no payment plan anywhere in the app.</div>`;
  }
  function pay(tier) {
    if (window.show) show('premium');
  }
  async function maybeActivate(orderID, tier) {
    try { return await window.apiFetch('/premium/activate', { method: 'POST', body: JSON.stringify({ orderID, tier }) }); } catch (e) { return null; }
  }


  /* ================= MEDIA BUBBLES (chat rendering helpers) ================= */
  function bubbleMedia(m) {
    if (!m || !m.msgType || m.msgType === 'text') return esc2(m && m.text || '');
    if (m.msgType === 'voice') {
      const dur = m.mediaDur ? m.mediaDur + 's' : '';
      const url = m._localUrl;
      return `<button onclick="${url ? `ONE_FEATURES.playUrl('${url}')` : `ONE_FEATURES.playVoice(${m.id || 0})`}" style="display:inline-flex;align-items:center;gap:8px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:8px 14px;cursor:pointer;font-size:13px;font-weight:600"><span style="font-size:15px">▶</span> 🎙️ Voice ${dur}</button>`;
    }
    if (m.msgType === 'image') {
      if (m._localUrl) return `<img src="${m._localUrl}" style="max-width:210px;border-radius:10px;display:block;cursor:pointer" onclick="ONE_FEATURES.playUrl('${m._localUrl}')" alt="photo">`;
      return `<img id="mimg-${m.id}" src="" style="max-width:210px;border-radius:10px;display:none;cursor:pointer" onclick="ONE_FEATURES.playUrl(this.src)" alt="photo"><button onclick="ONE_FEATURES.showImage(${m.id || 0})" style="display:inline-flex;align-items:center;gap:8px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:8px 14px;cursor:pointer;font-size:13px">🖼️ ${esc2(m.mediaName || 'Photo')}</button>`;
    }
    return `<button onclick="ONE_FEATURES.dlFile(${m.id || 0},'${esc2(m.mediaName || 'file').replace(/'/g, '')}')" style="display:inline-flex;align-items:center;gap:8px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:8px 14px;cursor:pointer;font-size:13px">📎 ${esc2(m.mediaName || 'Attachment')}</button>`;
  }
  async function playVoice(id) {
    try { if (window.toast) toast('Loading voice note…'); const r = await fetchMedia(id); if (!r) return toast('Could not load audio', 'err'); playUrl(dataUrlOf(r)); } catch (e) { toast('Playback failed', 'err'); }
  }
  async function showImage(id) {
    try { const r = await fetchMedia(id); if (!r) return toast('Could not load image', 'err'); const el = document.getElementById('mimg-' + id); const url = dataUrlOf(r); if (el) { el.src = url; el.style.display = 'block'; } else playUrl(url); } catch (e) {}
  }
  async function dlFile(id, name) {
    try { if (window.toast) toast('Downloading…'); const r = await fetchMedia(id); if (!r) return; const a = document.createElement('a'); a.href = dataUrlOf(r); a.download = name || 'one-attachment'; a.click(); } catch (e) { toast('Download failed', 'err'); }
  }
  function dataUrlOf(r) {
    let d = r.mediaData || '';
    if (d && !d.startsWith('data:')) d = 'data:application/octet-stream;base64,' + d;
    return d;
  }
  function playUrl(url) { try { const a = new Audio(url); a.play().catch(() => {}); } catch (e) {} }

  /* ================= INTEGRATION HOOKS ================= */
  function installHooks() {
    // 1) New-message sound + wake alert (hook the notify path)
    const origNotify = window.notifyNewPinMsg;
    window.notifyNewPinMsg = function (from, text) {
      try { playFor(from, 'receive'); if (document.hidden || isMobile()) solidAlert(from, text); } catch (e) {}
      return origNotify.apply(this, arguments);
    };
    // 2) Incoming call ringtone + connect/end sounds (calls engine emits ONE.calls.incoming)
    if (window.ONE && window.ONE.calls) {
      const origIncoming = window.ONE.calls.incoming;
      window.ONE.calls.incoming = function (evt) { play('ring'); return origIncoming.apply(this, arguments); };
    }
    // 3) Tabbar highlight on section change
    const origShow = window.show;
    window.show = function (s) { updateTabbar(s); return origShow.apply(this, arguments); };
    // 4) chat buttons fixed directly in renderChat template
  }

  /* ================= BOOTSTRAP ================= */
  const ONE_FEATURES = {
    play, playFor, solidAlert, media, flag, geoBadge, detectGeo, saveGeo,
    tvState, tvLoad, tvPlay, tvAttach, tvFav, renderTV, pagerSend, pagerSendPin, renderPager, bubbleMedia, playVoice, showImage, dlFile, playUrl,
    vault, renderLife, lifeSave, lifeToggle, lifeDel, focusStart, renderPremium, pay, maybeActivate,
    mobileShell, isMobile, installHooks,
  };
  window.ONE_FEATURES = ONE_FEATURES;
  function boot() {
    installHooks();
    mobileShell();
    // Auto-detect geo once per device (silent, respects privacy toggle)
    if (!ONE_STORE.getItem('one_geo_done')) {
      detectGeo(true).then(() => ONE_STORE.setItem('one_geo_done', '1')).catch(() => {});
    }
    // Register new sections if nav is present
    if (typeof SIDEBAR !== 'undefined' && typeof titles !== 'undefined') {
      SIDEBAR[0].items.splice(3, 0, { id: 'tv', icon: 'tv', label: 'ONE TV', sub: 'Live world TV' });
      SIDEBAR[5].items.unshift({ id: 'life', icon: 'journal', label: 'Life+', sub: 'Journal·Habits·Money' });
      SIDEBAR[5].items.push({ id: 'premium', icon: 'passport', label: 'ONE Premium', sub: 'Everything included' });
      SIDEBAR[5].items.push({ id: 'pager', icon: 'pinping', label: 'Pager', sub: 'Quick pings' });
      Object.assign(titles, { tv: 'ONE TV', life: 'Life+', premium: 'ONE Premium', pager: 'ONE Pager' });
      if (window.buildNav) window.buildNav();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

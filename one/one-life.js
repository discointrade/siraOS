/* ONE Life+ features module — extracted from dashboard.html (was inlined for
   CDN-cache reasons that the ?v= content-hash stamping now handles better). */
/* ONE Life+ features (inlined — immune to CDN JS caching) */
/* ============================================================
 * ONE Life+ features module
 * Sounds · Voice notes · Attachments · Geo flags · Mobile shell
 * ONE TV (live IPTV) · Pager · Vault (journal/habits/expenses)
 * Focus timer · Wake-screen alerts · Self-development suite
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
  /* ================= ONE TONES — premium ringtones & caller tones =================
     Studio-grade synthesized rings (layered timbres, real envelopes, sub-bass),
     looping while a call is ringing with a gentle back-off, and user-selectable
     per device in Settings → Ringtones & Caller Tones. */
  const RINGTONES = [
    { id:'aurora',   name:'✨ Aurora',   desc:'Luminous ONE signature', build:(T,t)=>{ T(880,.0,.28,'sine',.5);T(1174.66,.10,.34,'triangle',.38);T(1760,.20,.42,'sine',.16);T(440,.0,.5,'sine',.12); } },
    { id:'pulse',    name:'⚡ Pulse',    desc:'Bold & urgent',          build:(T,t)=>{ T(659.25,.0,.14,'square',.30);T(659.25,.18,.14,'square',.30);T(987.77,.36,.30,'sawtooth',.22);T(220,.0,.62,'sine',.16); } },
    { id:'velvet',   name:'🃏 Velvet',   desc:'Smooth jazz-phone',      build:(T,t)=>{ T(587.33,.0,.2,'triangle',.34);T(880,.14,.24,'sine',.3);T(698.46,.3,.4,'triangle',.26);T(146.83,.0,.72,'sine',.18); } },
    { id:'horizon',  name:'🌅 Horizon',  desc:'Wide cinematic swell',   build:(T,t)=>{ T(523.25,.0,.5,'sine',.34);T(659.25,.12,.5,'sine',.3);T(783.99,.24,.66,'triangle',.24);T(130.81,.0,.94,'sine',.2); } },
    { id:'neon',     name:'🛸 Neon',     desc:'Retro synthwave',        build:(T,t)=>{ for(let i=0;i<4;i++){T(440*Math.pow(2,[0,3,7,10][i]/12),i*.13,.12,'sawtooth',.16);}T(110,0,.56,'square',.12);T(880,.56,.3,'triangle',.3); } },
    { id:'classic', name:'📞 Classic', desc:'Full telephone double-ring', cadence:4000, build:(T)=>{ for(const at of [0,.65]){T(659.25,at,.5,'triangle',.28);T(880,at,.5,'sine',.24);} } },
  ];
  const CALLER_TONES = [
    { id:'rb-classic', name:'📞 Ring-back', desc:'European telephone · 1s on / 4s off', cadence:5000, build:(T)=>{ T(425,0,1,'sine',.22); } },
    { id:'rb-us', name:'🗽 US Ring', desc:'American telephone · 2s on / 4s off', cadence:6000, build:(T)=>{ T(440,0,2,'sine',.2);T(480,0,2,'sine',.16); } },
    { id:'rb-uk', name:'🇬🇧 UK Ring', desc:'British telephone double-ring', cadence:3000, build:(T)=>{ for(const at of [0,.6]){T(440,at,.4,'sine',.18);T(450,at,.4,'sine',.14);} } },
    { id:'rb-pulse',   name:'⚡ Pulseback', desc:'ONE signature ring-back', build:(T,t)=>{ T(659.25,0,.12,'triangle',.26);T(880,.16,.12,'triangle',.26);T(1046.5,.32,.24,'sine',.2); } },
  ];
  const ringNodes = new Set(), callerNodes = new Set();
  function trackedTone(nodes) { return (...args) => { const o=tone(...args);if(o){nodes.add(o);o.onended=()=>nodes.delete(o);} }; }
  function silenceTones(nodes) { nodes.forEach(o=>{try{o.stop();o.disconnect();}catch(e){}});nodes.clear(); }
  const oneTones = {
    list: RINGTONES, callers: CALLER_TONES,
    get(){ try{ return ONE_STORE.getItem('one_ringtone')||'classic'; }catch(e){ return 'classic'; } },
    getCt(){ try{ return ONE_STORE.getItem('one_callertone')||'rb-classic'; }catch(e){ return 'rb-classic'; } },
    set(id){ try{ ONE_STORE.setItem('one_ringtone',id); }catch(e){} oneTones.preview(id); },
    setCt(id){ try{ ONE_STORE.setItem('one_callertone',id); }catch(e){} oneTones.previewCt(id); },
    isMuted(){ try{ return ONE_STORE.getItem('one_muted')==='1'; }catch(e){ return false; } },
    setMuted(m){ try{ ONE_STORE.setItem('one_muted',m?'1':'0'); }catch(e){} if(m){oneTones.stopRing();oneTones.stopCaller();} if(window.show)show('settings'); },
    preview(id){ oneTones.stopRing(); const r=RINGTONES.find(x=>x.id===id)||RINGTONES.find(x=>x.id==='classic'); try{ if(!oneTones.isMuted())r.build(trackedTone(ringNodes),null); }catch(e){} },
    previewCt(id){ oneTones.stopCaller(); const r=CALLER_TONES.find(x=>x.id===id)||CALLER_TONES[0]; try{ if(!oneTones.isMuted())r.build(trackedTone(callerNodes),null); }catch(e){} },
    /* Loop the selected ringtone while a call is incoming — a REAL phone ring:
       a loud burst every ~2.2s, continuously (up to the 90s ring window), like
       the built-in dialer and WhatsApp — not a one-shot chime that rings out. */
    startRing(){
      oneTones.stopRing();
      try { unlockAudioForRing(); } catch(e) {} // resume/sync the AudioContext so the FIRST burst is audible
      const r=RINGTONES.find(x=>x.id===oneTones.get())||RINGTONES[0];
      const until=Date.now()+90000;
      const burst=()=>{
        if(Date.now()>=until){oneTones.stopRing();return;}
        try { if(!oneTones.isMuted())r.build(trackedTone(ringNodes),null); }catch(e){}
        try { if(!oneTones.isMuted()&&navigator.vibrate)navigator.vibrate([500,150,500]); }catch(e){}
        oneRingT=setTimeout(burst,r.cadence||4000);
      };
      burst();
    },
    stopRing(){ if(oneRingT){ clearTimeout(oneRingT); oneRingT=null; } silenceTones(ringNodes);try{if(navigator.vibrate)navigator.vibrate(0);}catch(e){} },
    startCaller(){ oneTones.stopCaller();if(oneTones.isMuted())return;const r=CALLER_TONES.find(x=>x.id===oneTones.getCt())||CALLER_TONES[0];const burst=()=>{try{if(!oneTones.isMuted())r.build(trackedTone(callerNodes),null);}catch(e){}};burst();oneRbT=setInterval(burst,r.cadence||4000); },
    stopCaller(){ if(oneRbT){ clearInterval(oneRbT); oneRbT=null; } silenceTones(callerNodes); },
  };
  let oneRingT=null, oneRbT=null;
  try{ window.oneTones=oneTones; }catch(e){}
  // Caller ring-out now uses the selectable premium caller tone (Settings → Ringtones)
  let rbT = null;
  const ringback = {
    start() {
      ringback.stop();
      try { if (window.oneTones) { oneTones.startCaller(); return; } } catch (e) {}
      const burst = () => { try { tone(425, 0, 0.9, 'sine', 0.22); tone(450, 0, 0.9, 'sine', 0.14); } catch (e) {} };
      burst();
      rbT = setInterval(burst, 2000);
    },
    stop() { if (rbT) { clearInterval(rbT); rbT = null; } try { if (window.oneTones) oneTones.stopCaller(); } catch (e) {} },
  };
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
    return o;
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
    try { if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); } catch (e) {}
  }
  function solidAlert(fromName, text) {
    // WhatsApp-style in-app banner: a slim rounded card that slides down from
    // the top — never a full-screen takeover. Tap to open the chat; it
    // auto-dismisses. (Device notification still fires when backgrounded.)
    let ov = document.getElementById('oneAlertOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'oneAlertOv';
      ov.style.cssText = 'position:fixed;top:calc(10px + env(safe-area-inset-top));left:12px;right:12px;z-index:99998;display:none;transform:translateY(-16px);opacity:0;transition:transform .28s cubic-bezier(.34,1.3,.64,1),opacity .28s;cursor:pointer';
      ov.innerHTML = '<div style="display:flex;align-items:center;gap:12px;padding:13px 16px;border-radius:20px;background:var(--card);border:1px solid var(--bg4);box-shadow:var(--shadow2),0 2px 8px rgba(10,12,40,0.10);color:var(--text)">'
        +'<div id="oneAlertIc" style="width:44px;height:44px;flex-shrink:0;border-radius:50%;background:linear-gradient(135deg,#0A50B4,#E21836);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;color:#fff">💬</div>'
        +'<div style="flex:1;min-width:0"><div id="oneAlertFrom" style="font-size:13.5px;font-weight:800;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div><div id="oneAlertTx" style="font-size:12.5px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px"></div></div>'
        +'<div style="font-size:9.5px;font-weight:800;letter-spacing:1.2px;color:var(--accent);flex-shrink:0">NOW</div></div>';
      document.body.appendChild(ov);
    }
    const name=(fromName||'New message');
    ov.querySelector('#oneAlertIc').textContent = name==='New message'?'💬':name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    ov.querySelector('#oneAlertFrom').textContent = name;
    ov.querySelector('#oneAlertTx').textContent = (text || '').substring(0, 90) || 'Tap to open the conversation';
    ov.style.display = 'block';
    requestAnimationFrame(()=>{ ov.style.transform='translateY(0)'; ov.style.opacity='1'; });
    wakeScreen();
    clearTimeout(ov.__t);
    const hide = () => { ov.style.transform='translateY(-16px)'; ov.style.opacity='0'; setTimeout(()=>{ov.style.display='none';},300); };
    ov.onclick = () => { hide(); if (window.show) show('pinping'); };
    ov.__t = setTimeout(hide, 4200);
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  /* ================= MEDIA: VOICE NOTES + ATTACHMENTS ================= */
  const media = {
    rec: null, chunks: [], timer: null, startTs: 0, pending: null, starting: false, sending: false, recordToken: 0,
    discardPending() {
      if (this.sending) return;
      if (this.pending && this.pending.url) URL.revokeObjectURL(this.pending.url);
      if (this.pending && this.pending.pr && !this.pending.pr.msg) URL.revokeObjectURL(this.pending.pr.previewUrl);
      this.pending = null;
      if (window.closeM) closeM();
    },
    /* ---- UPLOAD PIPELINE -------------------------------------------------
       The API accepts an attachment whose base64 payload is at most 1,600,000
       characters (~1.2 MB of file). The client used to refuse anything larger
       than 1.2 MB BEFORE it ever read the file, so every real phone photo
       (3–12 MB) bounced with "File too large" and nothing was ever uploaded.
       Now a photo is decoded, downscaled and re-encoded right here until it
       fits — uploads simply work — and a file that genuinely cannot fit gets
       one precise, honest message instead of a silent bounce. */
    MAX_B64: 1560000,
    _b64Len(file) { return Math.ceil((file && file.size || 0) * 4 / 3) + 64; },
    _loadImg(blob) {
      return new Promise((res, rej) => {
        const url = URL.createObjectURL(blob);
        const im = new Image();
        im.onload = () => res({ im, url });
        im.onerror = () => { try { URL.revokeObjectURL(url); } catch (e) {} rej(new Error('decode')); };
        im.src = url;
      });
    },
    /** Downscale + re-encode an image until its data URL fits the API budget. */
    async _shrink(file) {
      const { im, url } = await this._loadImg(file);
      const ow = im.naturalWidth || im.width, oh = im.naturalHeight || im.height;
      let edge = Math.min(2000, Math.max(ow, oh)), q = 0.86, data = '';
      for (let i = 0; i < 9; i++) {
        const scale = Math.min(1, edge / Math.max(ow, oh));
        const w = Math.max(24, Math.round(ow * scale)), h = Math.max(24, Math.round(oh * scale));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);   // JPEG has no alpha — never a black photo
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, 0, 0, w, h);
        data = c.toDataURL('image/jpeg', q);
        if (data.length <= this.MAX_B64) break;
        if (q > 0.5) q = Math.max(0.5, q - 0.1); else { q = 0.82; edge = Math.round(edge * 0.78); }
      }
      try { URL.revokeObjectURL(url); } catch (e) {}
      return data;
    },
    /** Everything the send path needs: the payload plus what to show. */
    async prep(file) {
      if (!file) return { ok: false, why: 'No file selected' };
      const isImg = /^image\//.test(file.type || '') || /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif)$/i.test(file.name || '');
      if (this._b64Len(file) <= this.MAX_B64) {
        if(isImg){
          try{const decoded=await this._loadImg(file);URL.revokeObjectURL(decoded.url);}
          catch(e){return {ok:false,why:'That image could not be decoded — try a JPG, PNG or WebP photo.'};}
        }
        return { ok: true, isImg, data: null, file, name: file.name, size: file.size, previewUrl: isImg ? URL.createObjectURL(file) : '' };
      }
      if (!isImg) {
        return { ok: false, why: (file.name || 'That file') + ' is ' + (file.size / 1048576).toFixed(1) + ' MB. Attachments are capped at about 1.1 MB — try a smaller file or share a link.' };
      }
      if (!file.type || !/^image\//.test(file.type)) return { ok: false, why: 'That image format cannot be read here — try a JPG or PNG.' };
      try {
        const data = await this._shrink(file);
        if (!data || data.length > this.MAX_B64 || data.length < 500) {
          return { ok: false, why: 'That image could not be compressed enough to send — try a smaller photo.' };
        }
        return { ok: true, isImg: true, data, file, name: String(file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', size: Math.round((data.length - 64) * 3 / 4), previewUrl: data, optimised: true };
      } catch (e) {
        return { ok: false, why: 'That image could not be read — try another photo.' };
      }
    },
    /** Read the prepared payload and POST it, reporting the REAL outcome. */
    async _post(pr, text, msgType, dur, target) {
      const convs = (D && D.pinMessages) || [];
      const conv = convs.find(c => String(c.id) === String(target || selectedConv));
      if (!conv) { if (window.toast) toast('Open a conversation first', 'err'); return null; }
      let b64 = pr.data;
      if (!b64) b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('could not read the file')); r.readAsDataURL(pr.file); });
      if (!b64 || b64.length > this.MAX_B64) { if (window.toast) toast('That file is too large to send', 'err'); return null; }
      const msg = pr.msg || { from: 'me', text, msgType, mediaName: pr.name, mediaSize: pr.size || (pr.file && pr.file.size) || 0, mediaDur: dur || 0, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'sending' };
      if (pr.previewUrl) msg._localUrl = pr.previewUrl;
      if (!pr.msg) { (conv.messages || (conv.messages = [])).push(msg); pr.msg = msg; }
      msg.status = 'sending';
      conv.lastMsg = text; conv.time = 'Just now';
      const repaint = () => { if (typeof cur !== 'undefined' && cur === 'pinping' && window.show) show('pinping'); };
      repaint();
      try { if (window.play) play('send'); } catch (e) {}
      try {
        const res = await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: conv.pin || conv.id, content: text, msgType, mediaData: b64, mediaName: pr.name, mediaSize: msg.mediaSize, mediaDur: msg.mediaDur }) });
        if (!res || !res.id) throw new Error((res && res.error) || 'The server did not confirm this upload');
        msg.status = 'sent';
        msg.id = res.id;
        if (res.mediaUrl) msg.mediaUrl = res.mediaUrl;
        if (window.toast) toast(msgType === 'image' ? 'Photo sent ✓' : (msgType === 'voice' ? 'Voice note sent ✓' : 'Attachment sent ✓'), 'ok');
      } catch (err) {
        // Surface the real reason instead of pretending it was sent: the user
        // can act on "too large" or "no connection", and the bubble shows a
        // warning mark while the text stays visible to retry.
        msg.status = 'failed';
        const why = (err && (err.message || err.error)) || 'no connection';
        msg.failWhy = why;
        if (window.toast) toast('Upload failed — ' + why, 'err');
      }
      repaint();
      return msg;
    },
    async record(kind) {
      if (this.rec) { this.stopRec(); return; }
      if (this.starting || this.sending || this.stopping) return;
      if (this.pending) { this.preview(); return; }
      const conv = ((typeof D !== 'undefined' && D && D.pinMessages) || []).find(c => String(c.id) === String(selectedConv));
      if (!conv) { toast('Open a conversation first', 'err'); return; }
      if (window.ONE && ONE.calls && ONE.calls.inCall) { toast('Finish your call before recording a voice note', 'err'); return; }
      if (!window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Voice recording is unavailable in this browser', 'err'); return; }
      const token = ++this.recordToken;
      this.starting = true; this.__cancelled = false;
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (token !== this.recordToken || String(selectedConv) !== String(conv.id) || !document.getElementById('chatComposer')) { stream.getTracks().forEach(t => t.stop()); return; }
        const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(m => MediaRecorder.isTypeSupported(m)) || '';
        const rec = new MediaRecorder(stream, Object.assign({ audioBitsPerSecond: 48000 }, mime ? { mimeType: mime } : {}));
        this.rec = rec;
        const chunks = []; let bytes = 0, broken = false;
        rec.ondataavailable = e => {
          if (e.data && e.data.size) { chunks.push(e.data); bytes += e.data.size; }
          if (bytes > 1100000 && rec.state !== 'inactive') rec.stop();
        };
        rec.onerror = () => { broken = true; this.__cancelled = true; this.stopRec(); stream.getTracks().forEach(t => t.stop()); clearInterval(this.timer); this.recBarOff(); toast('Recording failed — please try again', 'err'); };
        rec.onstop = () => {
          const dur = Math.max(1, Math.round((Date.now() - this.startTs) / 1000));
          stream.getTracks().forEach(t => t.stop());
          const type = rec.mimeType || mime || 'audio/webm';
          const blob = new Blob(chunks, { type });
          this.rec = null; this.stopping = false; clearInterval(this.timer); this.timer = null;
          this.recBarOff();
          if (broken || this.__cancelled) { this.__cancelled = false; return; }
          if (blob.size < 900) { toast('Recording too short', 'err'); return; }
          if (this._b64Len(blob) > this.MAX_B64) { toast('Voice note is too large — record a shorter note', 'err'); return; }
          this.pending = { blob, dur, convId: String(conv.id), recipient: conv.name, name: 'voice-' + Date.now() + (type.includes('mp4') ? '.m4a' : type.includes('ogg') ? '.ogg' : '.webm') };
          this.preview();
        };
        this.startTs = Date.now();
        rec.start(1000);
        this.recBarOn();
        this.timer = setInterval(() => {
          const el = document.getElementById('waRecTimer');
          const s = Math.floor((Date.now() - this.startTs) / 1000);
          if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
          if (s >= 120) this.stopRec();
          if (String(selectedConv) !== String(conv.id) || !document.getElementById('chatComposer')) this.cancelRec();
        }, 250);
      } catch (e) {
        if (stream) stream.getTracks().forEach(t => t.stop());
        this.rec = null; this.recBarOff();
        toast(e.name === 'NotAllowedError' ? 'Microphone permission is required for voice notes' : 'Could not start recording — check your microphone', 'err');
      } finally { if (token === this.recordToken) this.starting = false; }
    },
    stopRec() { if (this.rec && this.rec.state !== 'inactive') { this.stopping = true; this.rec.stop(); } },
    cancelRec() { this.__cancelled = true; this.recordToken++; this.starting = false; this.stopRec(); },
    /** WhatsApp-style recording bar — slides in over the composer the moment
     *  the mic is tapped: pulsing red dot, live timer, cancel + send. */
    recBarOn() {
      let bar = document.getElementById('waRecBar');
      if (bar) { bar.remove(); }
      const composer = document.getElementById('chatComposer'); if (!composer) return;
      bar = document.createElement('div');
      bar.id = 'waRecBar';
      bar.style.cssText = 'position:relative;z-index:1;background:var(--bg);display:flex;align-items:center;gap:10px;min-height:58px;color:var(--text)';
      composer.classList.add('one-recording');
      bar.innerHTML = '<button onclick="ONE_FEATURES.media.cancelRec()" title="Cancel" aria-label="Cancel recording" style="border-radius:50%;width:40px;height:40px;border:none;background:var(--bg4);color:#FF6B6B;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center">🗑</button>'
        + '<div style="flex:1;display:flex;align-items:center;gap:10px;background:var(--bg3);border:1px solid var(--bg4);border-radius:24px;padding:10px 14px;min-width:0">'
        + '<span style="width:11px;height:11px;border-radius:50%;background:#FF3B30;box-shadow:0 0 10px #FF3B30;animation:oneRingWave 1.2s ease infinite;flex-shrink:0"></span>'
        + '<span id="waRecTimer" style="font-size:15px;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums;flex-shrink:0">0:00</span>'
        + '<span style="font-size:12.5px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Recording… stop to review</span>'
        + '</div>'
        + '<button onclick="ONE_FEATURES.media.stopRec()" title="Stop and review" aria-label="Stop and review" style="border-radius:50%;width:44px;height:44px;border:none;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12l-11.7 1.9z"/></svg></button>';
      composer.appendChild(bar);
    },
    recBarOff() {
      const bar = document.getElementById('waRecBar');
      if (bar) bar.remove();
      const composer = document.getElementById('chatComposer'); if (composer) composer.classList.remove('one-recording');
    },
    preview() {
      if (!this.pending) return;
      const url = this.pending.url || (this.pending.url = URL.createObjectURL(this.pending.blob));
      if (window.openM) {
        openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">🎙️ Voice note ready</h3>
          <div style="font-size:12px;color:var(--text2);margin-bottom:6px">To ${esc2(this.pending.recipient || 'your conversation')}</div>
          <div style="font-size:12px;color:var(--text3);margin-bottom:14px">${this.pending.dur}s · ${(this.pending.blob.size / 1024).toFixed(0)} KB</div>
          <audio controls src="${url}" style="width:100%;margin-bottom:16px"></audio>
          <div style="display:flex;gap:8px;justify-content:center">
            <button class="btn btn-outline" onclick="ONE_FEATURES.media.discardPending()">Discard</button>
            <button id="voiceSendBtn" class="btn" onclick="ONE_FEATURES.media.sendPending()">${this.pending.pr && this.pending.pr.msg && this.pending.pr.msg.status === 'failed' ? 'Retry' : 'Send voice note'}</button>
          </div></div>`);
      }
    },
    async sendPending() {
      if (!this.pending || this.sending) return;
      const pend = this.pending;
      this.sending = true;
      const button = document.getElementById('voiceSendBtn'); if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      try {
        const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('Could not read recording')); r.readAsDataURL(pend.blob); });
        const pr = pend.pr || (pend.pr = { ok: true, isImg: false, data: b64, file: pend.blob, name: pend.name, size: pend.blob.size, previewUrl: URL.createObjectURL(pend.blob) });
        const msg = await this._post(pr, '🎙️ Voice note (' + pend.dur + 's)', 'voice', pend.dur, pend.convId);
        if (msg && msg.status === 'sent') {
          if (pend.url) URL.revokeObjectURL(pend.url);
          this.pending = null;
          window.__oneToolArmed = false;
          closeM();
        } else { toast('Voice note kept — retry or discard it', 'err'); }
      } catch (e) { toast(e.message || 'Could not send voice note — recording kept', 'err'); }
      finally { this.sending = false; if (button && button.isConnected) { button.disabled = false; button.textContent = 'Retry'; } }
    },
    async attach() {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*,application/pdf,.txt,.doc,.docx,.csv';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const self = this;
        if (window.toast) toast('Preparing attachment…');
        const pr = await self.prep(f);
        if (!pr.ok) { if (window.toast) toast(pr.why, 'err'); return; }
        self._file = f; self._prep = pr;
        if (window.openM) {
          openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">${pr.isImg ? '🖼️' : '📎'} Send attachment</h3>
            <div style="font-size:12px;color:var(--text3);margin-bottom:12px">${esc2(pr.name)} · ${(pr.size / 1024).toFixed(0)} KB${pr.optimised ? ' · optimised to send' : ''}</div>
            ${pr.isImg && pr.previewUrl ? `<img src="${pr.previewUrl}" style="max-width:100%;max-height:220px;border-radius:14px;margin-bottom:14px">` : ''}
            <div style="display:flex;gap:8px;justify-content:center">
              <button class="btn btn-outline" onclick="closeM()">Cancel</button>
              <button class="btn" onclick="ONE_FEATURES.media.sendFile(${pr.isImg})">Send</button>
            </div></div>`);
        }
      };
      inp.click();
    },
    /* Send the attachment that was prepared a moment ago in attach()/camera().
       The prepared payload travels in this._prep, so no user text (file names
       with quotes and emoji included) is ever spliced into an inline handler. */
    async sendFile(isImg) {
      const pr = this._prep;
      if (!pr || !pr.ok) { if (window.toast) toast('Pick the file again — nothing is waiting to send', 'err'); return; }
      closeM();
      await this._post(pr, (isImg ? '🖼️ Photo: ' : '📎 ') + pr.name, isImg ? 'image' : 'file', 0);
      this._file = null; this._prep = null;
    },
    async camera() {
      // Opens the CAMERA immediately (capture input — native camera on phones).
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const self = this;
        const pr = await self.prep(f);
        if (!pr.ok) { if (window.toast) toast(pr.why, 'err'); return; }
        self._file = f; self._prep = pr;
        if (window.openM) {
          openM(`<div style="text-align:center"><h3 style="margin-bottom:8px">📷 Photo ready</h3>
            <img src="${pr.previewUrl}" style="max-width:100%;max-height:280px;border-radius:16px;margin-bottom:14px">
            <div style="font-size:12px;color:var(--text3);margin-bottom:12px">${(pr.size / 1024).toFixed(0)} KB${pr.optimised ? ' · optimised to send' : ''}</div>
            <div style="display:flex;gap:8px;justify-content:center">
              <button class="btn btn-outline" onclick="closeM()">Discard</button>
              <button class="btn" onclick="ONE_FEATURES.media.sendFile(true)">Send photo</button>
            </div></div>`);
        }
      };
      inp.click();
    },
    /* ---- Legacy copies kept side by side for reference ONLY. Every one of
       them is renamed: a duplicate key in this object literal would silently
       shadow the new pipeline above (the old camera() was defined twice, so
       the dead version won and photos sent with a stale file handle). */
    async cameraLegacyOld() {
      // REAL camera capture: opens the device camera directly (rear camera on
      // phones) and flows into the same send-attachment preview.
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (f.size > 1200000) { if (window.toast) toast('Photo too large — max ~1.2MB on this plan', 'err'); return; }
        const url = URL.createObjectURL(f);
        if (window.openM) {
          openM(`<div style="text-align:center"><h3 style="margin-bottom:6px">📷 Send photo</h3>
            <div style="font-size:12px;color:var(--text3);margin-bottom:12px">${esc2(f.name)} · ${(f.size / 1024).toFixed(0)} KB</div>
            <img src="${url}" style="max-width:100%;max-height:220px;border-radius:12px;margin-bottom:14px">
            <div style="display:flex;gap:8px;justify-content:center">
              <button class="btn btn-outline" onclick="closeM()">Cancel</button>
              <button class="btn" onclick="ONE_FEATURES.media.sendFile('${esc2(f.name).replace(/'/g, '&#39;')}', ${f.size}, true)">Send</button>
            </div></div>`);
        }
        this._file = f;
      };
      inp.click();
    },
    async sendFileLegacyOld(name, size, isImg) {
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
    cameraLegacyOldB() {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const url = URL.createObjectURL(f);
        if (window.openM) {
          openM('<div style="text-align:center"><h3 style="margin-bottom:8px">📷 Photo taken</h3>'
            + '<img src="' + url + '" style="max-width:100%;max-height:260px;border-radius:14px;margin-bottom:14px">'
            + '<div style="display:flex;gap:8px;justify-content:center">'
            + '<button class="btn btn-outline" onclick="closeM()">Discard</button>'
            + '<button class="btn" onclick="ONE_FEATURES.media.sendFile(\'' + esc2(f.name).replace(/'/g, '&#39;') + '\', ' + f.size + ', true)">Send photo</button>'
            + '</div></div>');
        }
      };
      inp.click();
    },
    attachSheet() {      /* ── WHATSAPP'S OWN ATTACH MENU: a solid colour disc, a white line glyph ──
         Eight cells that first WERE device emoji (📷 📸 📍 👤 📄 📊 📅 ✨), then a
         coloured glyph on a 13%-alpha tint. Neither is WhatsApp's reading: the
         paperclip menu everyone recognises is a FULLY SATURATED colour circle
         with a WHITE line icon inside it and the label underneath. The disc is
         the whole visual, the glyph is white on it, and the colours are
         WhatsApp's own family — teal, blue, green, indigo, amber — so the sheet
         reads as the same menu at a glance while every icon is still ONE's own
         drawn vector, identical on every handset. Flat, saturated, sharp: no
         glow, no blur, no drop-shadow.
         Row shape: [icon key, label, glyph colour, disc colour, action]. */
      const opts = [
        ['image', 'Photos', '#fff', '#00A884', "ONE_FEATURES.media.attach()"],
        ['camera', 'Camera', '#fff', '#009DE2', "ONE_FEATURES.media.camera()"],
        ['map', 'Location', '#fff', '#25D366', "ONE_FEATURES.media.shareLocation()"],
        ['contacts', 'Contact', '#fff', '#7F66FF', "ONE_FEATURES.media.shareContact()"],
        ['file', 'Document', '#fff', '#5F66CB', "ONE_FEATURES.media.attach()"],
        ['chart', 'Poll', '#fff', '#FFA000', "ONE_FEATURES.media.pollCreate()"],
        ['calendar', 'Event', '#fff', '#E53935', "ONE_FEATURES.media.eventShare()"],
        ['sparkles', 'AI images', '#fff', '#A142F4', "ONE_FEATURES.media.aiImage()"],
      ];
      let ov = document.getElementById('oneAttachSheet');
      if (ov) { ov.remove(); return; }
      ov = document.createElement('div');
      ov.id = 'oneAttachSheet';
      /* Fades in place — the old translateY(102%)→0 slide composited the whole
         fixed sheet on every frame and flickered on slow WebViews. */
      ov.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9750;opacity:0;transition:opacity .2s ease';
      // PLATES ARE BACK, AND THAT IS THE POINT: a WhatsApp attach cell is a
      // solid disc with a WHITE glyph sitting on it. The grid still reflows with
      // auto-fit instead of forcing four cramped cells, and the sheet never
      // grows past the viewport: short screens scroll it instead of losing the
      // last row.
      ov.innerHTML = '<div style="max-width:560px;max-height:calc(100dvh - 18px);overflow-y:auto;overscroll-behavior:contain;margin:0 auto;background:var(--card);border-radius:26px 26px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));border:1px solid var(--bg4);box-shadow:0 -14px 44px rgba(0,0,0,0.28)">'
        + '<div style="width:44px;height:4px;border-radius:100px;background:var(--bg4);margin:0 auto 18px"></div>'
        + '<div style="font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:0 0 12px 4px">Send in this chat</div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:14px 4px">'
        /* THE ACTION IS o[4], NOT o[3]. Every row carries five values and the
           handler was reading o[3] — the disc's COLOUR — as its code, so a tap
           ran `remove();rgba(59,130,246,0.13)`: the sheet closed, then
           `rgba is not defined` threw and the real action (o[4]) never ran.
           All eight cells were dead buttons. Caught by reading the rendered
           onclick off the LIVE page, which literally returned
           `document.getElementById('oneAttachSheet').remove();rgba(59,130,246,0.13)` */
        + opts.map(o => '<button onclick="document.getElementById(\'oneAttachSheet\').remove();' + o[4] + '" style="background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 2px;border-radius:16px;color:var(--text);-webkit-tap-highlight-color:transparent">'
            + '<span style="width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:' + o[3] + ';box-shadow:none;filter:none">' + ic(o[0], 26, o[2], 2.2) + '</span>'
            + '<span style="font-size:12px;font-weight:800;letter-spacing:-0.1px;color:var(--text);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + o[1] + '</span></button>').join('')
        + '</div></div>';
      document.body.appendChild(ov);
      requestAnimationFrame(() => { ov.style.opacity = '1'; });
      // Safety net: if the entry transition never runs (stalled compositor,
      // reduced motion, an in-app WebView), the sheet would stay invisible —
      // force the open state so it is ALWAYS visible.
      setTimeout(() => { if (ov.isConnected) ov.style.opacity = '1'; }, 420);
      setTimeout(() => { document.addEventListener('click', function h(ev){ if(ov && !ov.contains(ev.target)){ ov.remove(); document.removeEventListener('click', h); } }); }, 60);
    },
    shareLocation() {
      if (!navigator.geolocation) { if (window.toast) toast('Location unavailable on this device', 'err'); return; }
      if (window.toast) toast('📍 Getting your location…', 'ok');
      navigator.geolocation.getCurrentPosition((pos) => {
        const maps = 'https://www.openstreetmap.org/?mlat=' + pos.coords.latitude.toFixed(5) + '&mlon=' + pos.coords.longitude.toFixed(5) + '#map=15/' + pos.coords.latitude.toFixed(5) + '/' + pos.coords.longitude.toFixed(5);
        const input = document.getElementById('pinInput');
        if (input) { input.value = '📍 My location: ' + maps; pinInputVal = input.value; if (window.sendPinMsg) window.sendPinMsg(); }
      }, () => { if (window.toast) toast('Location permission denied', 'err'); }, { timeout: 8000 });
    },
    shareContact() {
      if (!navigator.contacts) { if (window.toast) toast('Contact picker needs the Contacts permission', 'err'); return; }
      navigator.contacts.select(['name', 'tel'], { multiple: false }).then((cs) => {
        const c = cs[0]; if (!c) return;
        const name = (c.name && c.name[0]) || 'Contact';
        const tel = (c.tel && c.tel[0]) || '';
        const input = document.getElementById('pinInput');
        if (input) { input.value = '👤 ' + name + (tel ? ' — ' + tel : ''); pinInputVal = input.value; if (window.sendPinMsg) window.sendPinMsg(); }
      }).catch(() => { if (window.toast) toast('Contact selection cancelled', 'err'); });
    },
    pollCreate() {
      if (!window.openM) return;
      openM('<div style="text-align:center"><h3 style="margin-bottom:6px">📊 Create a poll</h3>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Question</label><input class="fi" id="pollQ" placeholder="Ask something…"></div>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 1</label><input class="fi" id="pollO1" placeholder="Option 1"></div>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 2</label><input class="fi" id="pollO2" placeholder="Option 2"></div>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Option 3 (optional)</label><input class="fi" id="pollO3" placeholder="Option 3"></div>'
        + '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">'
        + '<button class="btn btn-outline" onclick="closeM()">Cancel</button>'
        + '<button class="btn" onclick="ONE_FEATURES.media.pollSend()">Create poll</button>'
        + '</div></div>');
    },
    pollSend() {
      const q = (document.getElementById('pollQ') || {}).value || '';
      const opts = [1,2,3].map(n => ((document.getElementById('pollO'+n) || {}).value || '').trim()).filter(Boolean);
      if (!q || opts.length < 2) { if (window.toast) toast('A question and at least 2 options are required', 'err'); return; }
      const input = document.getElementById('pinInput');
      if (input) { input.value = '📊 ' + q + '\n' + opts.map((o, i) => String.fromCharCode(65+i) + ') ' + o).join('\n'); pinInputVal = input.value; closeM(); if (window.sendPinMsg) window.sendPinMsg(); }
    },
    eventShare() {
      if (!window.openM) return;
      openM('<div style="text-align:center"><h3 style="margin-bottom:6px">📅 Share an event</h3>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Event title</label><input class="fi" id="evT" placeholder="e.g. Team meetup"></div>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Date & time</label><input class="fi" id="evD" type="datetime-local"></div>'
        + '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">'
        + '<button class="btn btn-outline" onclick="closeM()">Cancel</button>'
        + '<button class="btn" onclick="ONE_FEATURES.media.eventSend()">Share event</button>'
        + '</div></div>');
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
      openM('<div style="text-align:center"><h3 style="margin-bottom:6px">✨ AI images</h3>'
        + '<div style="font-size:11px;color:var(--text3);margin-bottom:12px">Describe an image — ONE AI creates a live sticker for the chat.</div>'
        + '<div class="fg" style="text-align:left;margin:10px 0"><label class="fl">Prompt</label><input class="fi" id="aiImgP" placeholder="e.g. a happy birthday rocket"></div>'
        + '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">'
        + '<button class="btn btn-outline" onclick="closeM()">Cancel</button>'
        + '<button class="btn" onclick="ONE_FEATURES.media.aiImageSend()">Generate & send</button>'
        + '</div></div>');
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
  /* Location visibility: your flag shows on BOTH ends of a conversation unless
     you hide it — the server strips geo from other-user payloads when off. */
  async function geoToggleVisible() {
    const cur = !!(window.D && D.geo && D.geo.visible !== false);
    const next = !cur;
    try { if (window.D && D.geo) D.geo.visible = next; } catch (e) {}
    try { await saveGeo({ visible: next }); } catch (e) {}
    toast(next ? '📍 Your location flag is now visible to your contacts' : '🛡️ Your location is now hidden from others');
    try { if (typeof refresh === 'function') refresh(); } catch (e) {}
  }
  /* ================= MOBILE SHELL (app-like) ================= */
  function isMobile() { return window.matchMedia('(max-width: 820px)').matches; }
  /* Each tab carries an OUTLINE glyph and its SOLID twin: iOS language — the
     chosen tab fills, the rest stay outlined. Both render into the button so
     the switch is pure CSS (no re-render, no flash on tap). */
  const MOBILE_TABS = [
    { id: 'home', icon: 'home', iconFill: 'homeFill', label: 'Home' },
    { id: 'pinping', icon: 'chat', iconFill: 'chatFill', label: 'Ping' },
    { id: 'calls', icon: 'phone', iconFill: 'phoneFill', label: 'Calls' },
    { id: 'tv', icon: 'tv', iconFill: 'tvFill', label: 'TV' },
    { id: 'avatar', icon: 'profile', label: '', avatar: true },
  ];
  // WhatsApp-style: the last tab is the USER'S PICTURE — tap it to open the menu/profile
  function dockAvatarHtml() {
    const ph = (D && (D.profilePhotoUrl || D.profile_photo_url || D.photoUrl || D.photo_url || D.avatarUrl || D.avatar_url)) || '';
    const active = typeof cur !== 'undefined' && (cur === 'profile' || cur === 'avatar');
    const initials = esc(((D&&(D.displayName||D.display_name||D.firstName||D.first_name))||'U').split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase());
    return `<button type="button" data-t="avatar" class="one-dock-btn${active ? ' active' : ''}" aria-label="My profile"${active ? ' aria-current="page"' : ''}><span class="dk" style="width:32px;height:32px;border-radius:50%;overflow:hidden;padding:0;background:var(--grad1,#0A50B4);flex:none">${ph ? `<img src="${esc(ph)}" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${initials}',style:'color:#fff;font-weight:800'}))">` : initials}</span><span class="dl">You</span></button>`;
  }
  function refreshDockAvatar() { try { const bar=document.getElementById('mTabbar'); if(bar){ const b=bar.querySelector('button[data-t="avatar"]'); if(b) b.outerHTML=dockAvatarHtml(); } } catch(e){} }
  function paintSignedInPhoto(){try{if(window.D&&typeof window.paintSideAvatar==='function')window.paintSideAvatar();refreshDockAvatar();}catch(e){}}
  window.refreshDockAvatar=refreshDockAvatar;
  window.addEventListener('one:profile-photo-updated',paintSignedInPhoto);
  window.addEventListener('one:account-synced',paintSignedInPhoto);
  function mobileShell() {
    if (document.getElementById('mTabbar') || !isMobile()) return;
    const bar = document.createElement('div');
    bar.id = 'mTabbar';
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'Main navigation');
    /* ONE Liquid-Glass Tab Bar (iOS 27).
       The CONTAINER is full-bleed and fully transparent, so page content
       scrolls behind the bar and no band of background is ever cut off; the
       GLASS is a ROUNDED panel inside it, inset 10px from the sides and lifted
       off the gesture area — the modern system tab bar, at WhatsApp's scale.
       Everything colour-wise comes from --dock-* so the panel stays legible on
       the light themes and the dark ones alike. */
    /* 2px of slack below the panel: the env() inset already clears the home
       indicator by its full height, so anything more just floats the bar up
       the screen. iOS 27's own tab bar and WhatsApp's both sit ON the gesture
       area like this. 12px of side padding leaves the capsule's rounded ends
       room to breathe instead of touching the screen edge. */
    /* NO inline cssText on the dock container. The old inline write carried a
       STALE geometry (2px slack, 12px side padding) that fought the phone-shell
       stylesheet's !important rules — exactly the inline-vs-stylesheet war that
       made the header paint itself over. The stylesheet now owns the container
       completely (the desktop rules at the top of one-dash.css and the phone
       shell's !important block both target #mTabbar); this script only builds
       the bar's children. */
    bar.innerHTML = '<div class="dock-glass">' + MOBILE_TABS.map(t => t.avatar ? dockAvatarHtml() : `<button type="button" data-t="${t.id}" class="one-dock-btn" aria-label="${t.label}"><span class="dk"><span class="ic-o">${ic(t.icon, 23, 'currentColor', 1.9)}</span><span class="ic-f">${ic(t.iconFill, 23, 'currentColor', 1.9)}</span></span><span class="dl">${t.label}</span></button>`).join('') + '</div>';
    document.body.appendChild(bar);
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const id = b.dataset.t;
      if (id === 'more' || id === 'avatar') { togSide(true); return; }
      /* A dock tap is FRESH navigation: the parked scroll offset for that page
         is cleared BEFORE show() reads it, so the tab always lands at the TOP.
         (Restoring a stale deep offset is what made the Home tap jump to the
         screen's bottom.) */
      try { if (window.__oneScrollByPage) window.__oneScrollByPage[id] = 0; const _C = document.getElementById('C'); if (_C) _C.scrollTop = 0; } catch (err) {}
      if (window.show) show(id);
    });
    /* The header's Home button (wired in the shell markup) lands at the top
       of home too — one owner for the rule. */
    window.oneHomeTop = function () {
      try { if (window.__oneScrollByPage) window.__oneScrollByPage['home'] = 0; const C = document.getElementById('C'); if (C) C.scrollTop = 0; } catch (err) {}
      if (window.show) show('home');
    };
    // App feel: hide desktop-only chrome on small screens + dock breathing room
    const st = document.createElement('style');
    st.textContent = `    @media(max-width:820px){
      /* The glass panel — content reserves its height, MEASURED into
         --one-dock-h (panel + its 8px daylight). 84px+inset against a 72px dock
         was a 12-46px band of empty background above the bar, and on a notched
         device it was the worst of the lot. */
      .content{padding-bottom:var(--one-dock-h,72px)!important}
      /* Mobile menu: full-screen sheet that FADES in place (no slide). A
         translateY on a 100dvh fixed panel forces a full-page composite on
         every frame of the run — the reported "menu flicker" on low-end
         Android WebViews. Opacity composites once and never re-flows. */
      /* NO BAND UNDER THE AVATAR — the last row reaches the bottom edge.
         This block is injected at RUNTIME, so it lands after one-dash.css in
         the document and outranks it: whatever one-dash.css says about the
         sheet's bottom padding, THIS is the value the device actually gets.
         It used to reserve 16px + the gesture inset here, which is the dead
         strip that was being reported under the avatar.
         ONE surface, ONE owner: the sheet paints to the floor and NOTHING is
         reserved under the sign-in row — the user's own picture is the last
         thing on the screen, exactly as asked. */
      .side{position:fixed;left:0;right:0;top:0;bottom:0;z-index:1001;width:100%;max-width:none;height:100dvh;max-height:none;opacity:0;transition:opacity .22s ease;border-radius:0;box-shadow:none;overflow-y:auto;overscroll-behavior:contain;padding-bottom:0 !important;visibility:hidden;pointer-events:none}
      /* …and the sign-in row keeps no floor of its own either: the avatar
         circle's bottom edge IS the bottom edge of the page. align-items
         matters as much as the padding here — the row's tallest child is the
         name/PIN/badge block, so with the default center alignment the 36px
         avatar centres against it and floats ~11px clear of the bottom edge, so the
         avatar's OWN row alignment is a first-class part of "nothing under it".
         The avatar's bottom edge IS the bottom edge of the page. */
      .side .side-user{padding-bottom:0 !important;align-items:flex-end !important}
      .side.open{opacity:1;visibility:visible;pointer-events:auto}
      .side.open::after{content:'';position:fixed;left:0;right:0;bottom:calc(100px + env(safe-area-inset-bottom));height:1px;background:transparent}
      /* the dock stays visible at the very bottom — the sheet floats ABOVE it,
         clear of the dock's top edge so the sheet header never covers the nav */
      body.side-open #mTabbar{display:flex!important}
      /* ---- ONE TV: every inline write in the live-render templates now has a
         stylesheet owner, so the theme's tokens (--line-2, --raise-4, --grad1,
         --green, --red) always win over markup. The classes carry the layout
         in one place; a theme change restyles the page without touching JS. */
      #tvRecBtn{background:var(--raise-4)!important;border:1px solid var(--line-2)!important;color:var(--text)!important}
      #tvRecBtn.one-recording{background:rgba(229,9,20,0.9)!important;color:#fff!important}
      .one-tv-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line-2)!important;background:var(--raise-4)!important;color:var(--text)!important;border-radius:100px!important;padding:8px 18px!important;font-size:12.5px!important;font-weight:700!important;font-family:inherit!important;cursor:pointer!important;line-height:1!important}
      /* Active tab = the SAME plain pill, only a slightly thicker fill. No hue,
         no gradient, no white ink: the tab you are on must never turn into a
         coloured capsule or bleed the hero's colour. */
      .one-tv-pill.on{background:var(--raise-6)!important;color:var(--text)!important}
      .ch-card{border:1px solid var(--line-2)!important}
      .one-calls-redial{background:rgba(6,122,69,0.14)!important;color:var(--green,#067A45)!important;border:none!important}
      /* The Calls hero is a FIXED DARK surface in both themes, so its controls
         cannot wear the theme's ink: --text is near-black on a light theme, and
         "👥 Contacts" / "📞 Call Direct" were black-on-navy — the two buttons
         that looked blank in the light theme were there all along. Light glass
         on the dark panel, in BOTH themes, is the only reading that is legible
         either way, and it is what the hero's own language already uses. */
      .one-calls-action{padding:13px 8px;border-radius:16px;border:1px solid rgba(255,255,255,0.26);background:rgba(255,255,255,0.16);color:#fff;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
      .one-calls-action:hover{background:rgba(255,255,255,0.24)}
      .one-calls-action:active{transform:scale(.97)}
      /* The speed-dial tray inside the hero: same light glass, so the panel no
         longer depends on which theme's raise/line tokens happen to be active. */
      .one-calls-sd{background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.18)!important}
      .one-calls-cta{border:1px solid rgba(255,255,255,0.16);background:var(--grad1);color:#fff !important;box-shadow:0 10px 24px -10px rgba(10,80,180,0.8)}
      /* TV channel art keeps its black stage + white card art — that is stage
         chrome, not theme surface, and stays hardcoded on purpose. */
      .side::before{content:'';position:sticky;top:0;display:block;width:44px;height:4px;border-radius:100px;background:var(--bg4);margin:10px auto 6px}
      .mob-toggle{display:flex}
      /* The scrim behind the menu is a FLAT wash, never a blur. This used to
         carry backdrop-filter:blur(4px), and the overlay spans the whole
         screen — so every frame it was up, the page AND the chrome behind it
         were smeared, which is the "blur ry" reading of the top panel items.
         A plain scrim dims without touching a single pixel of the page. */
      /* The menu scrim stops exactly where the dock begins, so the dock stays
         legible under it with no strip of half-dimmed page between the two. */
      .side-ov{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.35);backdrop-filter:none !important;-webkit-backdrop-filter:none !important;z-index:999;bottom:var(--one-dock-h,72px)}
      .side-ov.on{display:block}
      /* iPhone notch / Dynamic Island: push the app header below the sensor
         housing; pad for landscape ears too. viewport-fit=cover is on, so
         env() insets are real on iOS standalone. */
      .main{padding-top:env(safe-area-inset-top);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
      /* Tab-bar clearance: bottom content must never slide under the glass.
         ONE number, measured (see the shell block above) — this is the same
         value, stated twice only because the block is injected twice. */
      .content{padding-bottom:var(--one-dock-h,72px) !important}
      /* Edge to edge, top: the header's OWN surface extends into the notch
         strip, so the page backdrop can never show as a band above the app.
         Guarded to the views that actually render a header — a full-screen
         chat keeps its own inset handling. */
      /* Edge to edge, top: the header's OWN surface extends into the notch
         strip. It must not carry a FIXED height while it does — box-sizing is
         border-box, so height:56px + a 47px notch inset left a 9px content box
         and a 24px title overflowing it: the header read as clipped and
         "blurry" on an iPhone 12 Pro. min-height keeps the 56px bar on every
         device without a notch and grows it by exactly the inset on the ones
         that have one. */
      body:not(.chat-open):not(.chatlist-open) header.top{padding-top:env(safe-area-inset-top);height:auto;min-height:calc(56px + env(safe-area-inset-top))}
      body:not(.chat-open):not(.chatlist-open) .main{padding-top:0 !important}
      /* In a chat the dock hides and the composer owns the bottom edge — drop
         the dock clearance so the sticky composer sits flush, WhatsApp-style. */
      body.chat-open .content{padding-bottom:var(--one-dock-h,74px) !important}
      body.chat-open #mTabbar{display:flex !important}
      body.chat-open #chatMsgs{max-height:none !important}
      .banner h2{font-size:20px}
      .row4{grid-template-columns:repeat(2,1fr)}
    }
    @media(min-width:821px) and (max-width:1024px){
      /* Tablets: keep the drawer pattern too — desktop layout only ≥1025px */
      .side{position:fixed;left:0;top:0;bottom:0;z-index:1000;width:300px;transform:translateX(-102%);transition:transform .28s cubic-bezier(.4,0,.2,1);box-shadow:8px 0 40px rgba(0,0,0,0.5)}
      .side.open{transform:translateX(0)}
      .mob-toggle{display:flex}
      .side-ov{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:999}
      .side-ov.on{display:block}
    }
    /* ---- ONE TV / Calls: the same token classes in the DESKTOP scope. The
       old inline writes applied there too, so the stylesheet owns both. ---- */
    @media(min-width:821px){
      #tvRecBtn{background:var(--raise-4)!important;border:1px solid var(--line-2)!important;color:var(--text)!important}
      #tvRecBtn.one-recording{background:rgba(229,9,20,0.9)!important;color:#fff!important}
      .one-tv-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line-2)!important;background:var(--raise-4)!important;color:var(--text)!important;border-radius:100px!important;padding:8px 18px!important;font-size:12.5px!important;font-weight:700!important;font-family:inherit!important;cursor:pointer!important;line-height:1!important}
      /* Active tab = the SAME plain pill, only a slightly thicker fill. No hue,
         no gradient, no white ink: the tab you are on must never turn into a
         coloured capsule or bleed the hero's colour. */
      .one-tv-pill.on{background:var(--raise-6)!important;color:var(--text)!important}
      .ch-card{border:1px solid var(--line-2)!important}
      .one-calls-redial{background:rgba(6,122,69,0.14)!important;color:var(--green,#067A45)!important;border:none!important}
      /* The Calls hero is a FIXED DARK surface in both themes, so its controls
         cannot wear the theme's ink: --text is near-black on a light theme, and
         "👥 Contacts" / "📞 Call Direct" were black-on-navy — the two buttons
         that looked blank in the light theme were there all along. Light glass
         on the dark panel, in BOTH themes, is the only reading that is legible
         either way, and it is what the hero's own language already uses. */
      .one-calls-action{padding:13px 8px;border-radius:16px;border:1px solid rgba(255,255,255,0.26);background:rgba(255,255,255,0.16);color:#fff;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
      .one-calls-action:hover{background:rgba(255,255,255,0.24)}
      .one-calls-action:active{transform:scale(.97)}
      /* The speed-dial tray inside the hero: same light glass, so the panel no
         longer depends on which theme's raise/line tokens happen to be active. */
      .one-calls-sd{background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.18)!important}
      .one-calls-cta{border:1px solid rgba(255,255,255,0.16);background:var(--grad1);color:#fff !important;box-shadow:0 10px 24px -10px rgba(10,80,180,0.8)}
    }`;
    document.head.appendChild(st);
  }
  function updateTabbar(cur2) {
    const bar = document.getElementById('mTabbar'); if (!bar) return;
    bar.querySelectorAll('button').forEach(b => {
      /* ONE class, and the stylesheet does the rest: --dock-text at rest,
         --accent on the chosen tab, and the solid twin through .ic-f.

         Nothing here writes a RESOLVED colour onto the button. It used to, and
         an inline colour outranks the stylesheet — so the bar kept whatever
         theme was current when it last painted, and switching to the light
         theme left white labels on frosted-white glass until the next
         navigation. The tokens are on :root and update the instant the theme
         does, so the bar now follows the theme with no JS at all. */
      const active = b.dataset.t === (cur2 === 'profile' ? 'avatar' : cur2);
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }
  /* ================= ONE TV ================= */
  let tvState = { channels: null, now: null, fav: JSON.parse(ONE_STORE.getItem('one_tv_fav') || '[]'), quality: ONE_STORE.getItem('one_tv_q') || 'Auto', mode: 'tv', lang: ONE_STORE.getItem('one_tv_lang') || 'English', country: 'all', q: '', sort: ONE_STORE.getItem('one_tv_sort') || 'popular', cat: 'all', failCount: 0, tvHls: null, radio: null, radioEl: null };
  /* This object is built while the module is being EVALUATED — before the boot
     payload (which carries the account's prefs) has arrived — so the reading
     above can only ever be empty on a cold load. Re-apply the stored choices
     the moment the store hydrates; no second visit needed. */
  ONE_STORE.whenReady(function(){
    try{
      tvState.fav = ONE_STORE.json('one_tv_fav', []);
      tvState.quality = ONE_STORE.getItem('one_tv_q') || 'Auto';
      tvState.lang = ONE_STORE.getItem('one_tv_lang') || 'English';
      tvState.sort = ONE_STORE.getItem('one_tv_sort') || 'popular';
      if (tvState.now) tvState.now.muted = ONE_STORE.getItem('one_tv_muted') === '1';
      if (typeof cur !== 'undefined' && (cur === 'one-tv' || cur === 'live') && window.show) show(cur);
    }catch(e){}
  });
  let radioState = { station: null, playing: false };
  function tvQuals(url) {
    if (url && !url.includes('.m3u8')) return ['Auto'];
    return ['Auto', '1080p', '720p', '480p', 'Audio'];
  }
  function tvRadioStations() { return (tvState.channels || []).filter(c => c.kind === 'radio'); }
  function tvTvChannels() { return (tvState.channels || []).filter(c => c.kind !== 'radio'); }
  async function tvLoad() {
    if (tvState.channels) return tvState.channels;
    // localStorage cache (10-min TTL) — repeat visits paint the guide instantly, refresh in background
    let cached = null;
    try { const c = JSON.parse(ONE_STORE.cache.getItem('one_tv_chans') || 'null'); if (c && c.t && (Date.now() - c.t) < 600000 && Array.isArray(c.ch) && c.ch.length) cached = c.ch; } catch (e) {}
    if (cached) {
      tvState.channels = cached;
      try { const h = JSON.parse(ONE_STORE.cache.getItem('one_tv_chans') || 'null'); if (h && h.health) tvState.health = h.health; } catch (e) {}
      tvLoadRefresh();
      return tvState.channels;
    }
    // Fresh visit: timeout + 2 REAL retries — the old loop exited after one
    // attempt (an empty array is truthy, so `!channels` was already false).
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await fetch(API + '/tv/channels', { signal: _tSig(8000) });
        const j = await r.json();
        const ch = j.channels || [];
        /* The server's health line rides along with the guide: how many streams it
           last checked, when, and what the AI triage decided. Cached with the
           channels so a cached guide does not claim a freshness it cannot
           support. */
        if (j.health) tvState.health = j.health;
        if (ch.length) {
          tvState.channels = ch;
          try { ONE_STORE.cache.setItem('one_tv_chans', JSON.stringify({ t: Date.now(), ch, health: j.health || null })); } catch (e) {}
          break;
        }
      } catch (e) { /* retry below */ }
      if (attempt < 2) await new Promise(r2 => setTimeout(r2, 1200));
    }
    if (!tvState.channels || !tvState.channels.length) {
      try {
        const rp = await fetch('/tv-verified-pack.json', { signal: _tSig(5000) });
        if (rp.ok) {
          const pj = await rp.json();
          const pch = (pj && pj.channels) || [];
          if (pch.length) {
            tvState.channels = pch;
            if (!tvState.health) {
              tvState.health = {
                checked: pj.generatedAt || new Date().toISOString(),
                sweep_at: pj.generatedAt || new Date().toISOString(),
                channels: pch.length,
                triaged: true,
                kept: pch.length,
                alts: pch.filter(c => Array.isArray(c.alt) && c.alt.length > 0).length
              };
            }
          }
        }
      } catch (e) {}
    }
    if (!tvState.channels || !tvState.channels.length) {
      if (tvState._lastChannels && tvState._lastChannels.length) tvState.channels = tvState._lastChannels;
      else { try { const sg = JSON.parse(ONE_STORE.session.getItem('one_tv_guide') || 'null'); if (Array.isArray(sg) && sg.length) tvState.channels = sg; } catch (e) {} }
    }
    if (tvState.channels && tvState.channels.length) { tvState._lastChannels = tvState.channels; try { ONE_STORE.session.setItem('one_tv_guide', JSON.stringify(tvState.channels.slice(0, 200))); } catch (e) {} }
    if (!tvState.channels) tvState.channels = [];
    return tvState.channels;
  }
  function tvLoadRefresh() {
    // Background revalidation: swap in fresh data silently if the guide changed
    return fetch(API + '/tv/channels', {signal:_tSig(8000)}).then(r => {if(!r.ok)throw new Error('Guide unavailable');return r.json();}).then(j => {
      const ch = (j && j.channels) || [];
      if (j && j.health) tvState.health = j.health;
      if (ch.length) { tvState.channels = ch; try { ONE_STORE.cache.setItem('one_tv_chans', JSON.stringify({ t: Date.now(), ch, health: (j && j.health) || null })); } catch (e) {} }
    }).catch(() => {});
  }
  /* ================= GLOBAL FREE STREAMS — auto-updating client-side merge =================
     The browser fetches the community-maintained iptv-org playlists and the
     radio-browser.info directory directly (both are CORS-enabled and refresh
     continuously upstream), so ONE Music & ONE TV keep growing new stations
     and channels on every device with ZERO server dependency. 6h local cache. */
  const EXTRAS_KEY = 'one_tv_extras';
  function _tSig(ms) { try { return (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(ms) : undefined; } catch (e) { return undefined; } }
  async function tvClientExtras() {
    try { const c = JSON.parse(ONE_STORE.getItem(EXTRAS_KEY) || 'null'); if (c && c.t && (Date.now() - c.t) < 6 * 3600e3 && Array.isArray(c.ch) && c.ch.length) return c.ch; } catch (e) {}
    const ch = [];
    // 1) radio-browser.info — top-clicked live stations (music, news, talk)
    // 2) iptv-org — curated free TV playlists per category (small files)
    // ALL fetches run in PARALLEL with a short timeout — never 5 sequential
    // 9s aborts (that stalled the whole guide for up to 45s offline).
    const rbP = (async () => {
      try {
        const r = await fetch('https://de1.api.radio-browser.info/json/stations/topclick/150?hidebroken=true', { signal: _tSig(5000) });
        if (r.ok) {
          const j = await r.json();
          (Array.isArray(j) ? j : []).forEach(s => {
            const u = s.url_resolved || s.url || '';
            if (!u || !/^https:/i.test(u)) return;
            ch.push({ slug: 'rb-' + (s.stationuuid || Math.random().toString(36).slice(2, 10)), name: String(s.name || 'Radio').trim().slice(0, 60) || 'Radio', category: (String(s.tags || '').split(',')[0] || 'music').toLowerCase().slice(0, 16), country: String(s.countrycode || '').slice(0, 2).toUpperCase(), language: String(s.language || 'Various').slice(0, 20), url: u, quality: 'audio', kind: 'radio', logo: /^https:\/\//i.test(s.favicon||'') ? s.favicon : '', extra: true });
          });
        }
      } catch (e) {}
    })();
    // 3) archive.org — on-demand music + podcasts (CORS-enabled, huge free library)
    const aoP = (async () => {
      try {
        const r = await fetch('https://archive.org/advancedsearch.php?q=' + encodeURIComponent('mediatype:audio AND (collection:audio_music OR subject:podcast)') + '&fl[]=identifier&fl[]=title&fl[]=creator&rows=24&output=json', { signal: _tSig(6000) });
        if (r.ok) {
          const j = await r.json();
          const docs = (j.response && j.response.docs) || [];
          docs.forEach(d => {
            if (!d.identifier) return;
            ch.push({ slug: 'ao-' + d.identifier, name: String(d.title || 'Session').slice(0, 60), category: 'podcasts', country: '', language: 'Various', url: 'https://archive.org/details/' + d.identifier, quality: 'auto', kind: 'music-od', ondemand: true, creator: String(d.creator || ''), extra: true });
          });
        }
      } catch (e) {}
    })();
    const ioP = Promise.all(['news', 'sports', 'movies', 'documentary', 'kids'].map(async (cat) => {
      try {
        const r = await fetch('https://iptv-org.github.io/iptv/categories/' + cat + '.m3u', { signal: _tSig(5000) });
        if (!r.ok) return;
        const txt = await r.text();
        let cur = null, n = 0;
        for (const line of txt.split(/\r?\n/)) {
          if (line.indexOf('#EXTINF') === 0) {
            const nm = line.slice(line.indexOf(',') + 1).trim();
            const lg = (line.match(/tvg-logo="([^"]*)"/) || [])[1] || '';
            cur = { name: nm, logo: lg };
          } else if (/^https?:\/\//.test(line.trim()) && cur && n < 14) {
            ch.push({ slug: 'io-' + cat + '-' + n, name: (cur.name || ('Global ' + cat)).slice(0, 50), category: cat, country: '', language: 'Multi', url: line.trim(), quality: 'auto', kind: 'tv', logo: cur.logo, extra: true });
            cur = null; n++;
          }
        }
      } catch (e) {}
    }));
    await Promise.all([rbP, ioP, aoP]);
    if (ch.length) { try { ONE_STORE.setItem(EXTRAS_KEY, JSON.stringify({ t: Date.now(), ch })); } catch (e) {} }
    return ch;
  }
  function tvExtrasCacheFresh() {
    try { const c = JSON.parse(ONE_STORE.getItem(EXTRAS_KEY) || 'null'); return !!(c && c.t && (Date.now() - c.t) < 6 * 3600e3 && Array.isArray(c.ch) && c.ch.length); } catch (e) { return false; }
  }
  function tvExtrasFromCache() {
    try { const c = JSON.parse(ONE_STORE.getItem(EXTRAS_KEY) || 'null'); return (c && Array.isArray(c.ch)) ? c.ch : []; } catch (e) { return []; }
  }
  let tvExtrasMergeTried = false;
  function tvExtrasMergeBackground(el) {
    // Fire-and-forget, AT MOST ONCE per session: fetch fresh global streams,
    // then re-render once. If the external fetch fails it never caches, so a
    // per-render guard is mandatory — otherwise every render re-triggers the
    // merge and the guide flickers/loops forever.
    if (tvExtrasMergeTried) return;
    tvExtrasMergeTried = true;
    tvClientExtras().then(extras => {
      if (!extras || !extras.length) return;
      // NEVER re-render the page — re-renders re-attached the video (new blob =
      // new hls = the flicker). Merge extras into the channel state so they join
      // the guide on the NEXT user-initiated render; the current page is untouched.
      try {
        const existing = tvState.channels || [];
        const known = new Set(existing.map(c => c.slug));
        const fresh = (extras || []).filter(x => !known.has(x.slug));
        if (fresh.length) { tvState.channels = existing.concat(fresh); tvState._lastChannels = tvState.channels; }
      } catch (e) {}
    }).catch(() => {});
  }
  async function tvPlay(slug, name, url, kind) {
    try { if (typeof window.oneTvBriefOut === 'function') window.oneTvBriefOut(); } catch (e) {}
    /* Sound is ON unless the viewer muted it themselves — the stored flag is
       written only by the sound button, never by a policy fallback. */
    const wantMuted = ONE_STORE.getItem('one_tv_muted') === '1';
    tvState.now = { slug, name, url, muted: wantMuted };
    tvState.failCount = 0;
    try { ONE_STORE.setItem('one_tv_last', JSON.stringify({ slug, name, url })); } catch (e) {}
    try {
      const chObj = (tvState.channels || []).find(c => c.slug === slug) || { slug, name, url, category: 'live' };
      if (typeof oneRecordTaste === 'function') oneRecordTaste(chObj);
    } catch (e) {}
    if (tvState.radioEl) tvStopRadio();
    radioState = { station: null, playing: false };
    api2('/tv/play', { slug, quality: tvState.quality }).catch(() => {});
    play('connect');
    radioState = { station: null, playing: false };
    // Re-render only while the user is still on the Live TV tab. A dead-channel
    // auto-next (or a click queued a beat earlier) must never yank ONE Music
    // back to Live TV: the stream still tunes, the visible tab just stays put.
    if (liveTab === 'tv') {
      if (document.getElementById('tvStage')) await renderTV(document.getElementById('C'));
      else tvAttach();
    }
  }
  function tvHaptic() { try { if (navigator.vibrate) navigator.vibrate([18, 40, 18]); } catch (e) {} }
  /* Sound is ON. The one thing that can start a stream silent is the browser's
     autoplay policy, and that is a policy compromise — never a preference: it
     is not written to the mute flag, it raises a "tap for sound" pill on the
     stage, and the next touch anywhere on the page lifts it by itself (the
     policy is satisfied by that very gesture). Before this, one refused
     autoplay left the whole session silent and the viewer had to find the
     sound button to hear anything at all. */
  function tvUnmutePrompt(on) {
    let p = document.getElementById('tvUnmuteHint');
    if (!on) { if (p) p.remove(); return; }
    const stage = document.getElementById('tvStage');
    if (!stage || p) return;
    p = document.createElement('button');
    p.id = 'tvUnmuteHint';
    p.type = 'button';
    p.textContent = '🔊 Tap for sound';
    p.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;border:none;border-radius:100px;padding:10px 18px;font-size:12.5px;font-weight:800;cursor:pointer;background:rgba(255,255,255,.94);color:#0B1220;box-shadow:0 8px 24px rgba(0,0,0,.4);font-family:inherit';
    p.onclick = ev => { ev.stopPropagation(); tvUnmuteNow(); };
    stage.appendChild(p);
  }
  function tvSoundLabel() {
    const b = document.getElementById('tvSoundBtn');
    if (b) b.textContent = (tvState.now && tvState.now.muted) ? '🔇 Muted' : '🔊 Sound';
  }
  function tvUnmuteNow() {
    const v = document.getElementById('tvPlayer');
    tvUnmutePrompt(false);
    tvState.__policyMuted = false;
    if (!v) return;
    v.muted = false;
    if (tvState.now) tvState.now.muted = false;
    tvSoundLabel();
    try { v.play().catch(() => {}); } catch (e) {}
  }
  function tvArmSoundUnlock() {
    if (tvState.__unlockArmed) return;
    tvState.__unlockArmed = true;
    const go = () => {
      document.removeEventListener('pointerdown', go, true);
      document.removeEventListener('keydown', go, true);
      document.removeEventListener('touchstart', go, true);
      tvState.__unlockArmed = false;
      const v = document.getElementById('tvPlayer');
      if (!v || (tvState.now && tvState.now.muted)) return;   // muted on purpose — leave it alone
      if (tvState.__policyMuted || v.muted) tvUnmuteNow();
    };
    document.addEventListener('pointerdown', go, true);
    document.addEventListener('keydown', go, true);
    document.addEventListener('touchstart', go, true);
  }
  function tvTryPlay(v) {
    if (v.muted && tvState.now && !tvState.now.muted) v.muted = false;   // the element drifted, the preference did not
    v.play().catch(() => {
      if (tvState.now && tvState.now.muted) { v.play().catch(() => {}); return; }  // silent by choice: nothing to fix
      v.muted = true;
      tvState.__policyMuted = true;
      tvUnmutePrompt(true);
      tvSoundLabel();
      tvArmSoundUnlock();
      v.play().catch(() => {});
    });
  }
  function tvAttach() {
    setTimeout(() => {
      const v = document.getElementById('tvPlayer');
      if (!v || !tvState.now) return;
      const url = tvState.now.url;
      const slug0 = tvState.now.slug;
      if (url.includes('.m3u8') && !window.Hls) {
        // Native fallback: if the hls.js engine cannot load (CDN blocked/slow),
        // PLAY NATIVELY — a black stage + channel cycling read as bad flickering.
        window.loadHls().then(() => {
          if (!tvState.now || tvState.now.slug !== slug0) return;
          if (window.Hls) { tvAttach(); return; }
          try { v.src = url; v.play().catch(() => {}); toast('Playing in native mode — the engine will upgrade this channel automatically', 'ok'); } catch (e) {}
        });
        return;
      }
      // Continue-watching heartbeat (best effort, every 15s)
      clearInterval(tvState.hbT);
      tvState.hbT = setInterval(() => {
        const vv = document.getElementById('tvPlayer');
        if (!vv || !tvState.now || tvState.now.slug !== slug0) { clearInterval(tvState.hbT); return; }
        try { api2('/tv/progress', { slug: slug0, seconds: Math.floor(vv.currentTime || 0) }).catch(() => {}); } catch (e) {}
      }, 15000);
      v.__oneSlug = slug0;
      if (window.Hls && Hls.isSupported() && url.includes('.m3u8')) {
        if (tvState.hls) { try { tvState.hls.destroy(); } catch (e) {} tvState.hls = null; }
        // ABR tuned for smooth playback on every connection speed (YouTube-style):
        // fast start at a low rendition, then auto-adjust upward/downward to bandwidth.
        const q = tvState.quality;
        const hls = new Hls({
          startLevel: -1, // auto: starts at a stable rendition — no low->high jump
          abrEwmaDefaultEstimate: 1200000,
          abrBandWidthFactor: 0.9, abrBandWidthUpFactor: 0.55, // gentler up-switches
          abrEwmaSlowVoD: 9, abrEwmaFastVoD: 3,
          maxBufferLength: 30, maxMaxBufferLength: 60,
          capLevelToPlayerSize: true,
          capLevelOnFPSDrop: false,
        });
        hls.loadSource(url); hls.attachMedia(v);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (q === 'Audio' || q === '480p') { const lv = hls.levels || []; if (lv.length) hls.currentLevel = 0; }
          else if (q === '720p') { const lv = hls.levels || []; hls.currentLevel = Math.max(0, lv.findIndex(l => l.height <= 720)); }
          else if (q === '1080p') { const lv = hls.levels || []; hls.currentLevel = Math.max(0, lv.findIndex(l => l.height <= 1080)); }
          else hls.currentLevel = -1; // Auto = ABR
          tvTryPlay(v);
        });
        let fatalHandled = false;
        hls.on(Hls.Events.ERROR, (ev, data) => {
          if (!data.fatal || fatalHandled) return;
          fatalHandled = true;
          /* The next known URL for this channel, if there is one. A fallback that
             works is not a failure: nothing is reported, nothing is retired. */
          const alt = tvNextAlt(slug0);
          if (alt) {
            try { hls.loadSource(alt); hls.startLoad(); fatalHandled = false; } catch (e) { fatalHandled = true; }
            if (!fatalHandled) return;
          }
          tvState.failCount = (tvState.failCount || 0) + 1;
          api2('/tv/fail', { slug: slug0 }).catch(() => {});
          markDead(slug0);
          // Never-played channel: skip it immediately — user should land on a live stream
          if (!tvState.everPlayed || tvState.everPlayed[slug0] !== true) { tvAutoNext(slug0); return; }
          if (tvState.failCount >= 2) tvAutoNext(slug0); else { try { hls.startLoad(); } catch (e) {} fatalHandled = false; }
        });
        v.addEventListener('playing', () => { tvState.everPlayed = tvState.everPlayed || {}; tvState.everPlayed[slug0] = true; tvHaptic(); }, { once: true });
        v.addEventListener('playing', () => { tvHaptic(); }, { once: false });
        v.addEventListener('stalled', () => { try { hls.startLoad(); } catch (e) {} }, { once: true });
        tvState.hls = hls;
      } else {
        /* The native path needs the same fallback as the hls.js one: without a
           listener here, a dead alternate-capable channel simply showed a black
           stage and the viewer had to guess. */
        v.onerror = () => {
          if (v.__oneAltBusy) return;
          const alt = tvNextAlt(slug0);
          if (!alt) return;
          v.__oneAltBusy = true;
          setTimeout(() => { v.__oneAltBusy = false; }, 1500);
          v.src = alt; tvTryPlay(v);
        };
        v.src = url; tvTryPlay(v);
      }
    }, 60);
  }
  /* Fallbacks, before anything is declared dead.

     A broadcaster normally publishes the same channel on several edges, and the
     pack carries up to two of the others (server/tv-pack.php field 12). When the
     URL in use fails, the honest first move is the next one the catalogue knows
     — a CDN refusing this viewer is not the channel being gone, and the viewer
     should never see a channel disappear when a working URL was sitting right
     there. Only when every URL this device can find has failed does the channel
     count as dead and leave the lineup. */
  function tvNextAlt(slug) {
    const ch = (tvState.channels || []).find(c => c.slug === slug);
    if (!ch) return null;
    const alts = (ch.alt || []).filter(u => u && u !== ch.url && u !== (tvState.now && tvState.now.url));
    ch.__altTried = ch.__altTried || 0;
    const url = alts[ch.__altTried];
    if (!url) return null;
    ch.__altTried++;
    if (tvState.now && tvState.now.slug === slug) tvState.now.url = url;
    try { ONE_STORE.setItem('one_tv_alt_used', JSON.stringify({ slug, url, at: Date.now() })); } catch (e) {}
    if (window.toast) toast('Switching stream source…');
    return url;
  }
  function markDead(slug) {
    // Dead channel vanishes from the local lineup instantly; the server flips
    // active=0 after repeated fail reports and auto-heal brings it back when live.
    if (tvState.channels) { const n = tvState.channels.filter(c => c.slug !== slug); if (n.length !== tvState.channels.length) { tvState.channels = n; try { ONE_STORE.cache.setItem('one_tv_chans', JSON.stringify({ t: Date.now(), ch: n })); } catch (e) {} } }
    document.querySelectorAll('[data-slug="' + slug + '"]').forEach(el => { try { el.remove(); } catch (e) {} });
  }
  function tvAutoNext(deadSlug) {
    // Silent auto-fallback: next healthy channel in the same category, YouTube-style "never a dead screen"
    // ...but ONLY while Live TV is the page in front of the user. Without this,
    // one dead stream in the pool cycles the guide and drags the reader out of
    // ONE Music a second after they switched tabs.
    if (liveTab !== 'tv') return;
    if (tvState.now && tvState.now.slug && tvState.now.slug !== deadSlug) return; // playback already moved on
    const chans = tvTvChannels();
    const cur = chans.find(c => c.slug === deadSlug);
    const pool = chans.filter(c => c.slug !== deadSlug && (!cur || c.category === cur.category)).concat(chans.filter(c => c.slug !== deadSlug));
    const next = pool[0];
    if (next && window.toast) toast('Switching to ' + next.name + '…');
    if (next) setTimeout(() => tvPlay(next.slug, next.name, next.url), 400);
  }
  function tvStopRadio() {
    if (tvState.radioEl) { try { tvState.radioEl.pause(); tvState.radioEl.src = ''; } catch (e) {} tvState.radioEl = null; }
    tvState.radio = null;
    const tag = document.getElementById('radioNowTag'); if (tag) tag.remove();
  }
  function tvRadioPlay(slug, name, url) {
    tvStopRadio();
    if (tvState.hls) { try { tvState.hls.destroy(); } catch (e) {} tvState.hls = null; }
    tvState.radio = { slug, name, url };
    play('connect');
    setTimeout(() => {
      let v = oneGlobalAudio();
      v.src = url;
      v.play().catch(() => {});
      renderMiniPlayer();
      const stage = document.getElementById('tvStage');
      if (stage && !document.getElementById('radioNowTag')) {
        const tag = document.createElement('div');
        tag.id = 'radioNowTag';
        tag.style.cssText = 'position:absolute;top:10px;left:12px;display:flex;gap:6px;align-items:center';
        tag.innerHTML = '<span style="background:rgba(0,184,148,0.92);color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;letter-spacing:1px">◉ ON AIR</span><span style="background:rgba(0,0,0,0.6);color:#fff;font-size:10px;padding:2px 8px;border-radius:4px">' + esc2(name) + '</span>';
        stage.appendChild(tag);
      }
    }, 50);
  }
  function tvSetMode(m) {
    // ONE LIVE hub: TV and Radio are one page — switch tabs in place
    liveTab = (m === 'radio') ? 'radio' : 'tv';
    if (document.getElementById('C')) renderLive(document.getElementById('C'), liveTab);
  }
  /* ================= ONE RADIO — dedicated audio-only module ================= */
  // ---- ONE Music — Spotify-style layout: big now-playing hero, category
  // browse rows, recently played. Distinct from TV, same live engine. ----
  let musicRecent = [];
  /* ================= ONE MUSIC — what's playing right now =================
     Spotify-style live track info. The web host has no outbound network access
     (every server-side fetch to the outside world fails), but SomaFM publishes a
     per-station track feed with `Access-Control-Allow-Origin: *`, so the BROWSER
     can read it directly — no proxy needed. Our station ids match the stream path
     segment (ice1.somafm.com/groovesalad-128-mp3 → groovesalad), so the id is
     derived from the URL we already store. Cached 20s, one request at a time.
     Stations we have no feed for keep showing their name — never a fake track. */
  const radioNowCache = new Map();
  function somaIdOf(url) {
    const m = /somafm\.com\/([a-z0-9]+)-\d+-(?:mp3|aac|h)\b/i.exec(String(url || ''));
    return m ? m[1].toLowerCase() : '';
  }
  async function radioNow(slug, url) {
    const id = somaIdOf(url);
    if (!id) return null;
    const key = slug || id;
    const hit = radioNowCache.get(key);
    if (hit && (Date.now() - hit.t) < 20000) return hit.v;
    let v = null;
    try {
      const r = await fetch('https://somafm.com/songs/' + id + '.json', { signal: _tSig(6000) });
      if (r.ok) {
        const j = await r.json();
        const s = j && j.songs && j.songs[0];
        if (s && (s.title || s.artist)) v = { title: s.title || '', artist: s.artist || '', album: s.album || '' };
      }
    } catch (e) { /* unreachable feed — fall back to the station name */ }
    radioNowCache.set(key, { t: Date.now(), v: v });
    return v;
  }
  function radioNowLine(v) {
    if (!v) return '';
    const a = String(v.artist || '').trim(), t = String(v.title || '').trim();
    if (!a && !t) return '';
    return '<span style="color:#1DB954;font-weight:800">♫</span> ' + esc2(a) + (a && t ? ' — ' : '') + '<span style="font-weight:700">' + esc2(t) + '</span>';
  }
  /** Fill the hero's now-playing line and the visible card strips from the feed. */
  async function radioNowPaint() {
    try {
      const hero = document.getElementById('radioNowLine');
      const st = radioState && radioState.station;
      if (hero && st) {
        const v = await radioNow(st.slug, st.url);
        const el2 = document.getElementById('radioNowLine');
        if (el2 && v) el2.innerHTML = radioNowLine(v);
      }
      // Visible radio cards: patch their now-strip in place (never re-render —
      // that would restart playback).
      const cards = [...document.querySelectorAll('.ch-card')].slice(0, 24);
      await Promise.all(cards.map(async (c) => {
        const strip = c.querySelector('.ch-now-strip');
        if (!strip || strip.dataset.live === '1') return;
        const slug = c.dataset.slug; if (!slug) return;
        const ch = ((tvState.channels || []).find(x => x.slug === slug));
        if (!ch || !somaIdOf(ch.url)) return;
        const v = await radioNow(slug, ch.url);
        if (v && v.title) { strip.dataset.live = '1'; strip.innerHTML = radioNowLine(v); }
      }));
    } catch (e) {}
  }
  /* ================= AI TASTE ENGINE, BRIEF-PLAY & ECOSYSTEM SHOWCASE ================= */
  let _briefTimer = null;
  let _briefState = null;
  let _musicViewMode = 'audio'; // 'audio' | 'video'
  let _musicVidNow = null;
  let _musicVidHls = null;
  let _musicQueue = [];
  let _musicSleepTimer = null;
  let _musicSleepMins = 0;

  function oneMusicGetTaste() {
    try {
      const raw = JSON.parse(ONE_STORE.getItem('one_media_taste') || 'null');
      if (raw && typeof raw === 'object') {
        raw.genres = raw.genres || {};
        raw.countries = raw.countries || {};
        raw.plays = raw.plays || 0;
        return raw;
      }
    } catch (e) {}
    return { genres: {}, countries: {}, plays: 0 };
  }
  function oneRecordTaste(ch) {
    if (!ch) return;
    try {
      const t = oneMusicGetTaste();
      const cats = String(ch.category || ch.genre || 'music').toLowerCase().split(/[,\s/]+/).filter(Boolean);
      cats.forEach(g => { t.genres[g] = (t.genres[g] || 0) + 1; });
      const cc = String(ch.country || '').toUpperCase();
      if (/^[A-Z]{2}$/.test(cc)) t.countries[cc] = (t.countries[cc] || 0) + 1;
      t.plays = (t.plays || 0) + 1;
      t.updatedAt = Date.now();
      ONE_STORE.setItem('one_media_taste', JSON.stringify(t));
      ONE_STORE.setItem('one_music_last_session', JSON.stringify({
        slug: ch.slug,
        name: ch.name,
        url: ch.url,
        logo: ch.logo || '',
        category: ch.category || 'music',
        country: ch.country || '',
        language: ch.language || '',
        isVideo: !!(ch.kind !== 'radio' && ch.kind !== 'music-od'),
        offsetSec: 0,
        savedAt: Date.now()
      }));
    } catch (e) {}
  }
  function oneObservedTopGenres(fallbackList) {
    const t = oneMusicGetTaste();
    const entries = Object.entries(t.genres || {}).sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const base = entries.length ? entries : (fallbackList || ['afrobeats', 'pop', 'jazz', 'chill', 'hiphop']);
    return base.slice(0, 5);
  }
  function oneMusicAutoResumeMode() {
    try { return ONE_STORE.getItem('one_music_autoresume') === 'beginning' ? 'beginning' : 'resume'; }
    catch (e) { return 'resume'; }
  }
  window.oneMusicToggleAutoResume = function () {
    const next = oneMusicAutoResumeMode() === 'resume' ? 'beginning' : 'resume';
    try { ONE_STORE.setItem('one_music_autoresume', next); } catch (e) {}
    if (typeof toast === 'function') {
      toast(next === 'resume'
        ? 'Auto-Resume ON — restores where you left off on reopen'
        : 'Start From 0:00 ON — tracks & sessions restart from the beginning', 'ok');
    }
    const C = document.getElementById('C');
    if (C && liveTab === 'radio') radioRender(C);
  };
  window.oneMusicSleepCycle = function () {
    const cycle = [0, 15, 30, 60];
    const idx = (cycle.indexOf(_musicSleepMins) + 1) % cycle.length;
    _musicSleepMins = cycle[idx];
    if (_musicSleepTimer) { clearTimeout(_musicSleepTimer); _musicSleepTimer = null; }
    if (_musicSleepMins > 0) {
      _musicSleepTimer = setTimeout(() => {
        _musicSleepMins = 0;
        try { radioStop(); } catch (e) {}
        if (typeof toast === 'function') toast('Sleep timer ended — playback paused', 'ok');
      }, _musicSleepMins * 60000);
      if (typeof toast === 'function') toast('Sleep timer set for ' + _musicSleepMins + ' min', 'ok');
    } else if (typeof toast === 'function') {
      toast('Sleep timer off', 'ok');
    }
    const C = document.getElementById('C');
    if (C && liveTab === 'radio') radioRender(C);
  };
  function oneUpdateMediaSession(title, artist, logo) {
    try {
      if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'ONE Music',
        artist: artist || 'ONE Live Broadcast',
        album: 'ONE Passport Media',
        artwork: logo ? [{ src: logo, sizes: '512x512', type: 'image/png' }] : [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', () => { try { radioPauseToggle(); } catch (e) {} });
      navigator.mediaSession.setActionHandler('pause', () => { try { radioPauseToggle(); } catch (e) {} });
      navigator.mediaSession.setActionHandler('previoustrack', () => { try { window.oneMusicStep(-1); } catch (e) {} });
      navigator.mediaSession.setActionHandler('nexttrack', () => { try { window.oneMusicStep(1); } catch (e) {} });
      navigator.mediaSession.setActionHandler('stop', () => { try { radioStop(); } catch (e) {} });
    } catch (e) {}
  }
  function oneStopMusicVideo() {
    if (_musicVidHls) { try { _musicVidHls.destroy(); } catch (e) {} _musicVidHls = null; }
    const mv = document.getElementById('oneMusicVid');
    if (mv) { try { mv.pause(); mv.removeAttribute('src'); mv.load(); } catch (e) {} }
  }
  function oneAttachMusicVideo() {
    const mv = document.getElementById('oneMusicVid');
    if (!mv || !_musicVidNow || !_musicVidNow.url) return;
    if (mv.__oneSlug === _musicVidNow.slug && !mv.paused) return;
    if (_musicVidHls) { try { _musicVidHls.destroy(); } catch (e) {} _musicVidHls = null; }
    const url = _musicVidNow.url;
    mv.__oneSlug = _musicVidNow.slug;
    if (/\.m3u8(\?|$)/i.test(url) && !mv.canPlayType('application/vnd.apple.mpegurl') && window.Hls && window.Hls.isSupported()) {
      const h = new window.Hls({ maxBufferLength: 14, startLevel: -1, enableWorker: true });
      _musicVidHls = h;
      h.loadSource(url);
      h.attachMedia(mv);
      h.on(window.Hls.Events.MANIFEST_PARSED, () => { mv.play().catch(() => {}); });
    } else {
      mv.src = url;
      mv.play().catch(() => {});
    }
  }
  window.oneMusicPlayVideo = async function (slug, name, url) {
    oneBriefStop();
    const a = document.getElementById('oneGlobalAudio');
    if (a) { try { a.pause(); } catch (e) {} }
    if (radioState) radioState.playing = false;
    oneMiniDismiss();
    const chans = tvState.channels || [];
    const ch = chans.find(c => c.slug === slug) || { slug, name, url, category: 'music', kind: 'tv' };
    _musicViewMode = 'video';
    _musicVidNow = ch;
    oneRecordTaste(ch);
    oneUpdateMediaSession(ch.name, 'ONE Music Video TV', ch.logo);
    api2('/tv/play', { slug, quality: 'HD' }).catch(() => {});
    const C = document.getElementById('C');
    if (C) {
      await radioRender(C);
      setTimeout(oneAttachMusicVideo, 30);
    }
  };
  window.oneMusicSetView = async function (mode) {
    _musicViewMode = mode === 'video' ? 'video' : 'audio';
    const chans = tvState.channels || await tvLoad();
    if (_musicViewMode === 'video') {
      const a = document.getElementById('oneGlobalAudio');
      if (a) { try { a.pause(); } catch (e) {} }
      if (!_musicVidNow) {
        const mvChans = chans.filter(c => c.kind !== 'radio' && c.kind !== 'music-od' && c.category === 'music');
        _musicVidNow = mvChans[0] || chans.find(c => c.kind !== 'radio' && c.kind !== 'music-od') || null;
      }
      const C = document.getElementById('C');
      if (C) { await radioRender(C); setTimeout(oneAttachMusicVideo, 30); }
    } else {
      oneStopMusicVideo();
      const C = document.getElementById('C');
      if (C) await radioRender(C);
    }
  };
  window.oneMusicStep = function (delta) {
    const chans = tvState.channels || [];
    if (_musicViewMode === 'video') {
      const vids = chans.filter(c => c.kind !== 'radio' && c.kind !== 'music-od' && c.category === 'music');
      if (!vids.length) return;
      const idx = Math.max(0, vids.findIndex(c => _musicVidNow && c.slug === _musicVidNow.slug));
      const nx = vids[(idx + (delta || 1) + vids.length) % vids.length];
      if (nx) window.oneMusicPlayVideo(nx.slug, nx.name, nx.url);
      return;
    }
    const pool = (_musicQueue && _musicQueue.length) ? _musicQueue : chans.filter(c => c.kind === 'radio' || c.kind === 'music-od');
    if (!pool.length) return;
    const curSlug = (radioState && radioState.station && radioState.station.slug) || (musicRecent[0] && musicRecent[0].slug) || '';
    const idx = Math.max(0, pool.findIndex(c => c.slug === curSlug));
    const nx = pool[(idx + (delta || 1) + pool.length) % pool.length];
    if (nx) radioPlay(nx.slug, nx.name, nx.url);
  };
  window.oneMusicPlayMix = function (mixKey) {
    const chans = tvState.channels || [];
    const radios = chans.filter(c => c.kind === 'radio' || c.kind === 'music-od');
    const vids = chans.filter(c => c.kind !== 'radio' && c.kind !== 'music-od' && c.category === 'music');
    if (mixKey === 'videos' && vids.length) {
      _musicQueue = vids;
      window.oneMusicPlayVideo(vids[0].slug, vids[0].name, vids[0].url);
      return;
    }
    let list = [];
    if (mixKey === 'observed') {
      const top = oneObservedTopGenres(['afrobeats', 'pop', 'jazz', 'chill', 'dance']);
      list = radios.filter(c => top.some(g => String(c.category || '').toLowerCase().indexOf(g) >= 0));
    } else if (mixKey === 'afro') {
      list = radios.filter(c => /afro|africa|amapiano|reggae|world|ng|za|gh|ke|sn/i.test((c.name || '') + ' ' + (c.category || '') + ' ' + (c.country || '')));
    } else if (mixKey === 'club') {
      list = radios.filter(c => /dance|hiphop|electronic|pop|edm|house|club|rock/i.test((c.name || '') + ' ' + (c.category || '')));
    } else if (mixKey === 'focus') {
      list = radios.filter(c => /jazz|classical|chill|ambient|lounge/i.test((c.name || '') + ' ' + (c.category || '')));
    }
    if (!list.length) list = radios.slice(0, 14);
    _musicQueue = list.slice(0, 20);
    if (_musicQueue[0]) {
      _musicViewMode = 'audio';
      oneStopMusicVideo();
      radioPlay(_musicQueue[0].slug, _musicQueue[0].name, _musicQueue[0].url);
      if (typeof toast === 'function') toast('Playing ' + _musicQueue.length + '-station AI Mix', 'ok');
    }
  };
  window.oneAiCurateNow = async function (mode) {
    if (tvState._aiBusy) return;
    tvState._aiBusy = true;
    const taste = oneMusicGetTaste();
    const topGenres = Object.entries(taste.genres || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e[0]);
    const topCountries = Object.entries(taste.countries || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
    if (typeof toast === 'function') toast('ONE AI organizing channels & playlists for your taste…', 'ok');
    try {
      const res = await api2('/tv/ai-organize', {
        mode: mode || liveTab || 'tv',
        observedGenres: topGenres,
        observedCountries: topCountries,
        favorites: tvState.fav || [],
        recent: (musicRecent || []).map(x => x.slug).slice(0, 8)
      });
      if (res && (res.recommendedSlugs || res.shelves)) {
        const rank = {};
        (res.recommendedSlugs || []).forEach((sl, idx) => { rank[sl] = idx + 1; });
        (res.shelves || []).forEach(sh => {
          (sh.slugs || sh.items || []).forEach((it, idx) => {
            const sl = typeof it === 'string' ? it : (it && it.slug);
            if (sl && !rank[sl]) rank[sl] = 100 + idx;
          });
        });
        tvState._aiRank = rank;
        tvState._aiSummary = res.summary || 'Sorted by your observed genres, region & stream reliability';
      }
    } catch (e) {}
    tvState._aiBusy = false;
    tvState.sort = 'ai';
    ONE_STORE.setItem('one_tv_sort', 'ai');
    if (liveTab === 'radio') {
      const C = document.getElementById('C');
      if (C) radioRender(C);
    } else {
      tvRepaintTab();
    }
    if (typeof toast === 'function') toast('AI Smart Order active — ' + (tvState._aiSummary || 'curated for your taste'), 'ok');
  };

  /* ── YOUTUBE-TV & YOUTUBE-MUSIC LIVE BRIEF-PLAY ON HOVER / FOCUS ──────────
     Debounced 210ms so fast pointer sweeps cost zero bytes. Video cards mount a
     muted 16:9 live stream preview inside the card poster; audio cards refresh
     live track metadata and softly preview when no main broadcast is active. */
  function oneBriefStop() {
    clearTimeout(_briefTimer);
    _briefTimer = null;
    if (!_briefState) return;
    const st = _briefState;
    _briefState = null;
    try { if (st.hls) st.hls.destroy(); } catch (e) {}
    try {
      if (st.vid) { st.vid.pause(); st.vid.removeAttribute('src'); st.vid.load(); }
      if (st.aud) { st.aud.pause(); st.aud.removeAttribute('src'); st.aud.load(); if (st.aud.parentNode) st.aud.parentNode.removeChild(st.aud); }
      if (st.wrap && st.wrap.parentNode) st.wrap.parentNode.removeChild(st.wrap);
      if (st.card) {
        st.card.removeAttribute('data-briefing');
        const h = st.card.querySelector('.ch-hover-now');
        if (h && !st.card.dataset.live) h.style.opacity = '0';
      }
    } catch (e) {}
  }
  window.oneTvBriefOut = function (card) {
    clearTimeout(_briefTimer);
    if (_briefState && (!card || _briefState.card === card)) oneBriefStop();
    if (card) {
      card.style.transform = '';
      card.style.boxShadow = '0 6px 20px -12px rgba(0,0,0,.55)';
      const h = card.querySelector('.ch-hover-now');
      if (h && !card.dataset.live) h.style.opacity = '0';
    }
  };
  window.oneTvBriefIn = function (card) {
    if (!card) return;
    card.style.transform = 'translateY(-4px)';
    card.style.boxShadow = '0 18px 36px -16px rgba(0,0,0,.78)';
    const hoverBox = card.querySelector('.ch-hover-now');
    if (hoverBox) hoverBox.style.opacity = '1';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (_briefState && _briefState.card === card) return;
    oneBriefStop();
    const slug = card.getAttribute('data-slug') || '';
    if (!slug) return;
    _briefTimer = setTimeout(async () => {
      if (!card.isConnected) return;
      const ch = (tvState.channels || []).find(x => x.slug === slug);
      if (!ch || !ch.url) return;
      if (/example\.(invalid|test)/i.test(ch.url)) return;
      const isRadio = card.classList.contains('ch-card-radio') || ch.kind === 'radio' || ch.kind === 'music-od';
      const poster = card.firstElementChild;
      if (!poster) return;
      if (isRadio) {
        if (somaIdOf(ch.url)) {
          radioNow(slug, ch.url).then(v => {
            if (!v || !v.title || !card.isConnected) return;
            const strip = card.querySelector('.ch-now-strip');
            if (strip) { strip.dataset.live = '1'; strip.innerHTML = radioNowLine(v); }
            const nt = card.querySelector('.ch-now-title');
            if (nt) nt.textContent = v.title + (v.artist ? ' — ' + v.artist : '');
          }).catch(() => {});
        }
        const mainBusy = (radioState && radioState.playing) || (tvState.now && document.getElementById('tvPlayer') && !document.getElementById('tvPlayer').paused) || (_musicVidNow && _musicViewMode === 'video');
        const wrap = document.createElement('div');
        wrap.className = 'ch-brief-wrap';
        wrap.style.cssText = 'position:absolute;top:7px;left:7px;z-index:4;pointer-events:none;display:inline-flex;align-items:center;gap:5px;background:rgba(29,185,84,.95);color:#04150C;font-size:8px;font-weight:900;padding:3px 8px;border-radius:100px;letter-spacing:.6px;box-shadow:0 6px 16px rgba(0,0,0,.45)';
        wrap.innerHTML = '<span>◉ BRIEF PREVIEW</span>';
        poster.appendChild(wrap);
        let aud = null;
        if (!mainBusy && !ch.ondemand && ch.kind !== 'music-od') {
          aud = document.createElement('audio');
          aud.preload = 'metadata';
          aud.volume = 0.24;
          aud.muted = false;
          aud.src = ch.url;
          aud.style.display = 'none';
          document.body.appendChild(aud);
          aud.play().catch(() => {});
        }
        card.setAttribute('data-briefing', '1');
        _briefState = { card, wrap, aud, vid: null, hls: null, timer: setTimeout(oneBriefStop, 14000) };
        return;
      }
      if (tvState.now && tvState.now.slug === slug) return;
      const wrap = document.createElement('div');
      wrap.className = 'ch-brief-wrap';
      wrap.style.cssText = 'position:absolute;inset:0;z-index:2;background:#020617;pointer-events:none;overflow:hidden;animation:oneFadeIn .2s ease-out';
      const vid = document.createElement('video');
      vid.className = 'ch-brief-vid';
      vid.width = 234;
      vid.height = 132;
      vid.muted = true;
      vid.playsInline = true;
      vid.autoplay = true;
      vid.preload = 'metadata';
      vid.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;background:#020617';
      const badge = document.createElement('span');
      badge.style.cssText = 'position:absolute;top:7px;left:7px;z-index:3;display:inline-flex;align-items:center;gap:5px;background:rgba(16,185,129,.95);color:#04150C;font-size:8px;font-weight:900;padding:2px 8px;border-radius:100px;letter-spacing:.6px;box-shadow:0 6px 16px rgba(0,0,0,.5)';
      badge.textContent = '● LIVE PREVIEW';
      wrap.appendChild(vid);
      wrap.appendChild(badge);
      if (hoverBox) {
        hoverBox.style.zIndex = '3';
        hoverBox.style.background = 'linear-gradient(0deg,rgba(3,7,18,.94),rgba(3,7,18,.46) 48%,transparent)';
      }
      poster.appendChild(wrap);
      card.setAttribute('data-briefing', '1');
      const urls = [ch.url].concat(Array.isArray(ch.alt) ? ch.alt : []).filter(Boolean);
      let uIdx = 0;
      let hls = null;
      const tryUrl = () => {
        if (!_briefState || _briefState.card !== card) return;
        if (uIdx >= urls.length) {
          api2('/tv/fail', { slug: ch.slug }).catch(() => {});
          markDead(ch.slug);
          oneBriefStop();
          return;
        }
        const u = urls[uIdx++];
        if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
        if (/\.m3u8(\?|$)/i.test(u) && !vid.canPlayType('application/vnd.apple.mpegurl') && window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ maxBufferLength: 5, maxMaxBufferLength: 8, startLevel: 0, enableWorker: true });
          _briefState.hls = hls;
          hls.loadSource(u);
          hls.attachMedia(vid);
          hls.on(window.Hls.Events.MANIFEST_PARSED, () => { vid.play().catch(() => {}); });
          hls.on(window.Hls.Events.ERROR, (_ev, data) => { if (data && data.fatal) tryUrl(); });
        } else {
          vid.onerror = () => tryUrl();
          vid.src = u;
          vid.play().catch(() => {});
        }
      };
      _briefState = { card, wrap, vid, aud: null, hls: null, timer: setTimeout(oneBriefStop, 18000) };
      tryUrl();
    }, 210);
  };

  /* ── COLORFUL COMMERCIAL AD SPACES (Sir A Ecosystem Showcase) ──────────── */
  const ONE_ECOSYSTEM_ADS = [
    {
      id: 'sira-browser',
      tag: 'ECOSYSTEM SPOTLIGHT',
      name: 'Sir A Browser',
      headline: 'Zero-Idle Data Engine & Chrome-Scale Desktop Workspace',
      copy: 'Engineered for ultra-low data consumption, offline Mail & Calendar access, background YouTube audio, and studio-grade extensions.',
      cta: 'Explore Sir A Browser',
      href: 'https://discointrade.github.io/siraOS/',
      grad: 'linear-gradient(130deg,#0F172A 0%,#1E3A8A 52%,#0EA5E9 100%)',
      accent: '#38BDF8',
      iconName: 'globe'
    },
    {
      id: 'sira-trade',
      tag: 'AI FINTECH SUITE',
      name: 'Sir A AI Stock Trade',
      headline: 'Persistent Kraken & Multi-Exchange Autonomous Trading',
      copy: 'Live institutional orderbooks, neural signal screening, blockchain vault session persistence, and real-time risk guardrails.',
      cta: 'Launch Sir A Trade',
      href: 'https://discointrade.github.io/siraOS/',
      grad: 'linear-gradient(130deg,#06281E 0%,#0F766E 54%,#10B981 100%)',
      accent: '#34D399',
      iconName: 'sparkles'
    },
    {
      id: 'sira-studio',
      tag: 'CREATIVE & ENTERPRISE',
      name: 'Sir A Studio & Pulse Studio',
      headline: 'Liquid-Glass Creative Suite, Media Mixer & Team Approvals',
      copy: '24-bit multi-stem audio mixer with auto-resume memory, 8/8 extensible plugin architecture, and enterprise workspace governance.',
      cta: 'Discover Studio',
      href: 'https://discointrade.github.io/siraOS/',
      grad: 'linear-gradient(130deg,#2E1065 0%,#6D28D9 54%,#EC4899 100%)',
      accent: '#F472B6',
      iconName: 'music'
    },
    {
      id: 'discoinbuy',
      tag: 'DIGITAL ASSET DESK',
      name: 'DISCOINBUY',
      headline: 'Instant Verified Settlement & Multi-Chain Wallet Desk',
      copy: 'Fast global liquidity, hardware-backed signing verification, and unified balance refresh across global markets.',
      cta: 'Open DISCOINBUY',
      href: 'https://discointrade.github.io/siraOS/',
      grad: 'linear-gradient(130deg,#431407 0%,#B45309 52%,#F59E0B 100%)',
      accent: '#FBBF24',
      iconName: 'star'
    },
    {
      id: 'stealthvault-gps',
      tag: 'SECURITY & TELEMETRY',
      name: 'StealthVault Pro & Sir GPS',
      headline: 'Zero-Knowledge Encrypted Vault & Precision Live Tracking',
      copy: 'Protect confidential keys offline and monitor fleet, family, and field assets in real time on SechVault Cloud.',
      cta: 'Visit SechVault',
      href: 'https://discointrade.github.io/siraOS/',
      grad: 'linear-gradient(130deg,#1F1235 0%,#be123c 55%,#fb7185 100%)',
      accent: '#FDA4AF',
      iconName: 'headset'
    }
  ];
  function oneEcosystemAdShowcase() {
    const idx = Math.floor(Date.now() / 45000) % ONE_ECOSYSTEM_ADS.length;
    const feat = ONE_ECOSYSTEM_ADS[idx];
    return `<section aria-label="Featured ONE and SechVault products" style="margin:18px 0 20px;isolation:isolate">
      <div style="position:relative;overflow:hidden;border-radius:22px;padding:18px 20px;background:${feat.grad};border:1px solid rgba(255,255,255,.2);box-shadow:0 20px 46px -24px rgba(0,0,0,.72);color:#E8EAED">
        <div style="position:absolute;right:-36px;top:-44px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.2),transparent 70%);pointer-events:none"></div>
        <div style="position:relative;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:230px">
            <div style="width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#fff">${ic(feat.iconName, 26, '#fff', 2.2)}</div>
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                <span style="font-size:9px;font-weight:900;letter-spacing:1.2px;padding:2px 8px;border-radius:100px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.22);color:${feat.accent}">SPONSORED · ${esc2(feat.tag)}</span>
                <span style="font-size:11px;font-weight:800;color:rgba(255,255,255,.88)">${esc2(feat.name)}</span>
              </div>
              <div style="font-family:'Sora',Inter,sans-serif;font-size:16.5px;font-weight:800;letter-spacing:-.3px;color:#F1F5F9;margin-top:5px;line-height:1.22">${esc2(feat.headline)}</div>
              <div style="font-size:11.5px;color:rgba(241,245,249,.84);margin-top:3px;line-height:1.45;max-width:68ch">${esc2(feat.copy)}</div>
            </div>
          </div>
          <a href="${feat.href}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:7px;padding:10px 18px;border-radius:100px;background:#F8FAFC;color:#0F172A;font-size:12px;font-weight:900;text-decoration:none;white-space:nowrap;box-shadow:0 10px 24px -10px rgba(0,0,0,.55)">${esc2(feat.cta)} →</a>
        </div>
        <div style="position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin-top:14px">
          ${ONE_ECOSYSTEM_ADS.map(ad => `<a href="${ad.href}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:14px;background:rgba(8,13,26,.38);border:1px solid rgba(255,255,255,.16);color:#E8EAED;text-decoration:none">
            <span style="width:30px;height:30px;border-radius:10px;background:${ad.grad};display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#fff">${ic(ad.iconName, 15, '#fff', 2.2)}</span>
            <span style="min-width:0"><b style="display:block;font-size:11.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#F1F5F9">${esc2(ad.name)}</b><small style="display:block;font-size:9.5px;color:rgba(241,245,249,.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc2(ad.tag)}</small></span>
          </a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  async function radioRender(el) {
    el = el || document.getElementById('C');
    liveTab = 'radio';
    const renderRoute = typeof cur !== 'undefined' ? cur : null;
    const chans = await tvLoad();
    if ((typeof cur !== 'undefined' && cur !== renderRoute) || liveTab !== 'radio') return;
    tvExtrasMergeBackground(el);
    const stations = chans.filter(c => c.kind === 'radio' || c.kind === 'music-od');
    const musicVideos = chans.filter(c => c.kind !== 'radio' && c.kind !== 'music-od' && c.category === 'music');
    // Restore last remembered session into Resume card when Auto-Resume is enabled
    if (!musicRecent.length && oneMusicAutoResumeMode() === 'resume') {
      try {
        const last = JSON.parse(ONE_STORE.getItem('one_music_last_session') || 'null');
        if (last && last.slug) {
          const found = chans.find(x => x.slug === last.slug) || last;
          if (found && found.url) musicRecent = [found];
        }
      } catch (e) {}
    }
    const st = radioState && radioState.station && radioState.station.kind !== undefined ? radioState.station : (radioState && radioState.station ? Object.assign({ kind: 'radio' }, radioState.station) : null);
    const playing = radioState && radioState.playing && st;
    const a = document.getElementById('oneGlobalAudio');
    const live = !!(a && !a.paused && playing);
    const currentStation = playing ? (chans.find(x => x.slug === st.slug) || st) : (musicRecent[0] || stations[0] || null);
    if (_musicViewMode === 'video' && !_musicVidNow && musicVideos.length) _musicVidNow = musicVideos[0];
    const onDemand = stations.filter(c => c.ondemand || c.kind === 'music-od');
    let liveStations = stations.filter(c => !c.ondemand && c.kind !== 'music-od');
    if (tvState.sort === 'ai' && tvState._aiRank) {
      liveStations = liveStations.slice().sort((x, y) => (tvState._aiRank[x.slug] || 9999) - (tvState._aiRank[y.slug] || 9999));
    }
    const rCats = {}; liveStations.forEach(x => { (rCats[x.category || 'music'] = rCats[x.category || 'music'] || []).push(x); });
    const catKeys = Object.keys(rCats).sort((p1, p2) => rCats[p2].length - rCats[p1].length);
    const gradMap = { music:['#DB2777','#4F46E5'],news:['#E50914','#7C1E12'],talk:['#0984E3','#084B8A'],sports:['#00B894','#006266'],jazz:['#D97706','#7C2D12'],rock:['#F0932B','#B3630B'],classical:['#6C5CE7','#341F97'],pop:['#EC4899','#6D28D9'],dance:['#06B6D4','#1D4ED8'],country:['#FD79A8','#B0447A'],hiphop:['#F43F5E','#7E22CE'],oldies:['#54A0FF','#2E5FA3'],lifestyle:['#10B981','#065F46'],culture:['#6366F1','#312E81'],radio:['#1DB954','#065F46'],chill:['#0EA5E9','#312E81'],afrobeats:['#F59E0B','#BE123C'] };
    const topObserved = oneObservedTopGenres(['afrobeats', 'pop', 'chill', 'jazz']);
    const resumeMode = oneMusicAutoResumeMode();
    const isVideoMode = _musicViewMode === 'video' && _musicVidNow;
    const heroPair = isVideoMode
      ? ['#0F172A', '#6D28D9']
      : (gradMap[(currentStation && currentStation.category) || 'music'] || ['#1DB954', '#0F172A']);
    const playlists = [
      { key: 'observed', title: 'Daily Mix 1 · For You', sub: 'Auto-built from ' + topObserved.slice(0, 3).join(', '), grad: 'linear-gradient(135deg,#1DB954 0%,#065F46 52%,#0F172A 100%)', badge: 'AI TASTE MIX', icon: 'sparkles' },
      { key: 'afro', title: 'Afrobeats & Global Heat', sub: 'Lagos, Joburg, Accra & diaspora pulse', grad: 'linear-gradient(135deg,#F59E0B 0%,#DC2626 55%,#4C1D95 100%)', badge: 'HIGH ENERGY', icon: 'globe' },
      { key: 'videos', title: '24/7 Music Video TV', sub: musicVideos.length + ' live HD music-video channels', grad: 'linear-gradient(135deg,#EC4899 0%,#7C3AED 55%,#1E1B4B 100%)', badge: 'VIDEO + AUDIO', icon: 'play' },
      { key: 'club', title: 'Club, Hip-Hop & Electronic', sub: 'Nonstop DJ sets, bass & chart anthems', grad: 'linear-gradient(135deg,#06B6D4 0%,#2563EB 55%,#1E1B4B 100%)', badge: 'LIVE DJs', icon: 'music' },
      { key: 'focus', title: 'Deep Focus, Jazz & Chill', sub: 'Ambient, acoustic, classical & late-night flow', grad: 'linear-gradient(135deg,#8B5CF6 0%,#3B82F6 55%,#0F172A 100%)', badge: 'FLOW STATE', icon: 'headset' }
    ];
    el.innerHTML = `
      <div class="onex-tv-bar" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap">
        <div style="display:flex;background:var(--bg3);border-radius:100px;padding:3px;gap:2px">
          <button onclick="ONE_FEATURES.tvSetMode('tv')" class="one-tv-pill">📺 Live TV</button>
          <button onclick="ONE_FEATURES.tvSetMode('radio')" class="one-tv-pill on">🎵 ONE Music</button>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <button type="button" onclick="window.oneAiCurateNow&&oneAiCurateNow('radio')" style="display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(29,185,84,.45);border-radius:100px;padding:7px 13px;font-size:11.5px;font-weight:800;cursor:pointer;background:rgba(29,185,84,.14);color:#34D399;font-family:inherit">${ic('sparkles',14,'currentColor',2.3)}<span>AI Auto-Organize</span></button>
          <button type="button" onclick="window.oneMusicToggleAutoResume&&oneMusicToggleAutoResume()" title="Choose whether reopening ONE Music resumes from your last stream or starts over from 0:00" style="display:inline-flex;align-items:center;gap:6px;border:1px solid var(--bg4);border-radius:100px;padding:7px 12px;font-size:11px;font-weight:800;cursor:pointer;background:var(--bg3);color:var(--text2);font-family:inherit">${ic('play',13,'currentColor',2.3)}<span>${resumeMode === 'resume' ? 'Auto-Resume: ON' : 'Start From 0:00'}</span></button>
          ${live ? `<button onclick="ONE_FEATURES.radioStop()" class="one-tv-pill" style="background:rgba(229,9,20,0.9);color:#fff;border:none">⏹ Stop</button>` : ''}
        </div>
      </div>
      <div class="one-music-hero" style="position:relative;overflow:hidden;border-radius:24px;padding:18px 20px;margin-bottom:16px;border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 56px -22px rgba(0,0,0,0.68);isolation:isolate">
        <div style="position:absolute;inset:0;background:linear-gradient(135deg,${heroPair[0]} 0%,${heroPair[1]} 58%,#090D1A 100%)"></div>
        <div style="position:absolute;top:-70px;right:-40px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(29,185,84,0.28),transparent 68%);pointer-events:none"></div>
        <div style="position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          <div role="group" aria-label="Audio or Music Video mode" style="display:inline-flex;background:rgba(6,10,20,.52);border:1px solid rgba(255,255,255,.2);border-radius:100px;padding:3px;gap:3px">
            <button type="button" onclick="window.oneMusicSetView&&oneMusicSetView('audio')" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:100px;border:none;cursor:pointer;font-family:inherit;font-size:11.5px;font-weight:800;background:${!isVideoMode ? '#1DB954' : 'transparent'};color:${!isVideoMode ? '#04150C' : '#E8EAED'}">${ic('headset',14,'currentColor',2.3)}<span>Audio</span></button>
            <button type="button" onclick="window.oneMusicSetView&&oneMusicSetView('video')" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:100px;border:none;cursor:pointer;font-family:inherit;font-size:11.5px;font-weight:800;background:${isVideoMode ? '#F43F5E' : 'transparent'};color:${isVideoMode ? '#fff' : '#E8EAED'}">${ic('play',14,'currentColor',2.3)}<span>Video (${musicVideos.length})</span></button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:10px;font-weight:800;letter-spacing:.6px;padding:4px 10px;border-radius:100px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2);color:#E8EAED">${liveStations.length} live audio · ${musicVideos.length} video TV</span>
            <button type="button" onclick="window.oneMusicSleepCycle&&oneMusicSleepCycle()" style="display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:100px;border:1px solid rgba(255,255,255,.22);background:rgba(0,0,0,.28);color:#E8EAED;font-size:10.5px;font-weight:800;cursor:pointer;font-family:inherit">${ic('sparkles',12,'currentColor',2.2)}<span>${_musicSleepMins ? 'Sleep ' + _musicSleepMins + 'm' : 'Sleep Timer'}</span></button>
          </div>
        </div>
        ${isVideoMode ? `
        <div style="position:relative;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(220px,1fr);gap:16px;align-items:center">
          <div style="position:relative;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:16/9;border:1px solid rgba(255,255,255,.2);box-shadow:0 18px 42px -18px rgba(0,0,0,.8)">
            <video id="oneMusicVid" width="640" height="360" controls autoplay playsinline style="width:100%;height:100%;object-fit:cover;display:block;background:#000"></video>
            <span style="position:absolute;top:10px;left:10px;background:rgba(244,63,94,.95);color:#fff;font-size:9px;font-weight:900;padding:3px 9px;border-radius:100px;letter-spacing:.8px">● MUSIC VIDEO LIVE</span>
          </div>
          <div style="color:#E8EAED;min-width:0">
            <div style="font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#FDA4AF;margin-bottom:4px">YOUTUBE MUSIC VIDEO STAGE</div>
            <div style="font-family:'Sora',Inter,sans-serif;font-size:21px;font-weight:800;letter-spacing:-0.4px;line-height:1.18;color:#F8FAFC">${esc2(_musicVidNow.name)}</div>
            <div style="font-size:11.5px;color:rgba(241,245,249,.8);margin-top:4px">${esc2((_musicVidNow.category || 'music').toUpperCase())}${chRegion(_musicVidNow)} · Verified live video stream</div>
            <div style="display:flex;gap:8px;margin-top:14px;align-items:center;flex-wrap:wrap">
              <button type="button" onclick="window.oneMusicStep&&oneMusicStep(-1)" aria-label="Previous music video channel" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-weight:900">‹</button>
              <button type="button" onclick="window.oneMusicStep&&oneMusicStep(1)" aria-label="Next music video channel" style="padding:10px 18px;border-radius:100px;border:none;background:#1DB954;color:#04150C;font-size:12px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:6px">${ic('play',16,'#04150C',2.4)}<span>Next Video Channel</span></button>
              <button type="button" onclick="ONE_FEATURES.tvFav('${esc2(_musicVidNow.slug)}')" aria-label="Favorite channel" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center">${tvState.fav.includes(_musicVidNow.slug) ? ic('starFill',18,'#FFD54A',2.2) : ic('star',18,'#fff',2.2)}</button>
            </div>
          </div>
        </div>` : currentStation ? `
        <div style="position:relative;display:flex;gap:18px;align-items:center;flex-wrap:wrap">
          <div style="width:98px;height:98px;border-radius:18px;background:rgba(0,0,0,0.38);border:1px solid rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 14px 34px rgba(0,0,0,0.45);overflow:hidden;color:#fff">${currentStation.logo ? `<img src="${esc2(currentStation.logo)}" alt="${esc2(currentStation.name)}" width="98" height="98" style="width:100%;height:100%;object-fit:contain;padding:8px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.55))" onerror="this.style.display='none'">` : ic('headset',40,'#fff',2.2)}</div>
          <div style="flex:1;min-width:190px;color:#E8EAED">
            <div style="font-size:9.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#86EFAC;margin-bottom:4px">${live ? 'NOW PLAYING · STUDIO STREAM' : (resumeMode === 'resume' ? 'RESUME LISTENING · SAVED SESSION' : 'READY FROM 0:00 · PICK OR PLAY')}</div>
            <div style="font-family:'Sora',Inter,sans-serif;font-size:22px;font-weight:800;letter-spacing:-0.4px;line-height:1.18;color:#F8FAFC">${esc2(currentStation.name)}</div>
            <div style="font-size:11.5px;color:rgba(241,245,249,.82);margin-top:3px">${esc2(currentStation.category || 'music')} · ${esc2(currentStation.language || 'Global')}${/^[A-Za-z]{2}$/.test(String(currentStation.country || '')) ? ' · ' + flag(currentStation.country) : ''}</div>
            <div id="radioNowLine" style="font-size:12.5px;color:#F1F5F9;margin-top:5px;min-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
            <div style="display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap">
              <button type="button" onclick="window.oneMusicStep&&oneMusicStep(-1)" title="Previous station" aria-label="Previous station" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900">‹</button>
              <button onclick="ONE_FEATURES.radioPlay('${esc2(currentStation.slug)}','${esc2(currentStation.name).replace(/'/g, '')}','${esc2(currentStation.url)}')" title="${live ? 'Pause' : 'Play'}" aria-label="${live ? 'Pause' : 'Play'}" style="width:50px;height:50px;border-radius:50%;border:none;background:#1DB954;color:#04150C;cursor:pointer;box-shadow:0 10px 26px -8px rgba(29,185,84,0.75);display:flex;align-items:center;justify-content:center">${live ? ic('pause',23,'#04150C',2.6) : ic('play',25,'#04150C',2.4)}</button>
              <button type="button" onclick="window.oneMusicStep&&oneMusicStep(1)" title="Next station" aria-label="Next station" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900">›</button>
              <button onclick="ONE_FEATURES.tvFav('${esc2(currentStation.slug)}')" title="Favorite" aria-label="Favorite" style="width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center">${tvState.fav.includes(currentStation.slug) ? ic('starFill',19,'#FFD54A',2.2) : ic('star',19,'#fff',2.2)}</button>
              <button type="button" onclick="show&&show('soundboost')" style="display:inline-flex;align-items:center;gap:5px;padding:9px 13px;border-radius:100px;border:1px solid rgba(255,255,255,.24);background:rgba(0,0,0,.28);color:#E8EAED;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit">${ic('music',13,'currentColor',2.2)}<span>Sound Boost EQ</span></button>
              ${live ? `<div style="display:flex;gap:2px;align-items:flex-end;height:22px;margin-left:4px">${[8,16,12,21,10,18,15,20,11].map((h,i)=>`<span style="width:3.5px;height:${h}px;background:#1DB954;border-radius:2px;transform-origin:bottom;animation:oneEq 1.${3+i}s ease-in-out ${i*0.08}s infinite alternate"></span>`).join('')}</div>` : ''}
            </div>
          </div>
        </div>` : `<div style="position:relative;padding:18px;text-align:center;color:#E8EAED"><div style="font-size:15px;font-weight:800">Pick a station or playlist below to start listening</div></div>`}
      </div>
      <section aria-label="Auto-organized playlists for your observed genres" style="margin-bottom:18px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          <div style="font-size:13px;font-weight:800;color:var(--text);letter-spacing:-.1px">✨ Made For You · Auto-Organized Playlists</div>
          <span style="font-size:10.5px;font-weight:700;color:var(--text3)">Observed taste: ${esc2(topObserved.slice(0, 4).join(' · '))}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:10px">
          ${playlists.map(p => `<button type="button" onclick="window.oneMusicPlayMix&&oneMusicPlayMix('${p.key}')" style="position:relative;overflow:hidden;text-align:left;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:${p.grad};color:#F1F5F9;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;justify-content:space-between;min-height:112px;box-shadow:0 14px 30px -18px rgba(0,0,0,.65)">
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:9px;font-weight:900;letter-spacing:1px;color:rgba(255,255,255,.9)">${ic(p.icon, 13, '#fff', 2.3)}<span>${esc2(p.badge)}</span></span>
            <span style="display:block;margin-top:10px"><b style="display:block;font-family:'Sora',Inter,sans-serif;font-size:14.5px;font-weight:800;letter-spacing:-.2px;color:#fff">${esc2(p.title)}</b><small style="display:block;font-size:10.5px;color:rgba(241,245,249,.82);margin-top:3px;line-height:1.35">${esc2(p.sub)}</small></span>
          </button>`).join('')}
        </div>
      </section>
      ${oneEcosystemAdShowcase()}
      ${(() => {
        const moods=[['✨ Focus',['jazz','classical','lounge','chill','chillout','ambient'],['Jazz, classical and ambient stations for deep work sessions']],
          ['🔥 Afrobeats & Global',['afrobeats','africa','world','reggae','pop'],['Vibrant African, Caribbean and international chart stations']],
          ['💪 Workout',['dance','electronic','hiphop','edm','house','rock'],['High-energy stations for training and movement']],
          ['🌙 Wind Down',['ambient','lounge','oldies','smooth','culture'],['Evening stations to slow the day down']],
          ['📰 Briefing',['news','talk','business','sports'],['Live world news, market updates and talk radio']]];
        const used=new Set();
        const pick=(tags,pool)=>{const set=tags.map(t=>String(t).toLowerCase());
          const out=pool.filter(x=>!used.has(x.slug)&&String((x.category||'')+' '+(x.name||'')).toLowerCase().split(/[,\s]+/).some(c=>set.includes(c.trim()))).slice(0,12);
          out.forEach(x=>used.add(x.slug));
          return out;};
        const rows=moods.map(([label,tags,desc])=>{const items=pick(tags,liveStations);if(!items.length)return '';return `<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-size:12px;font-weight:800;color:var(--text);text-transform:uppercase;letter-spacing:1px">${label}</div><div style="font-size:9.5px;color:var(--accent);font-weight:700;display:inline-flex;align-items:center;gap:4px">${ic('sparkles',12,'currentColor',2.5)} AI Genre Shelf</div></div><div style="font-size:10px;color:var(--text3);margin:-4px 0 8px">${desc}</div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${items.map(c => tvCardYT(c, true)).join('')}</div></div>`;}).join('');
        return rows;
      })()}
      ${musicVideos.length >= 3 ? `<div style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-size:12.5px;font-weight:800;color:var(--text);letter-spacing:.2px">🎬 Music Video Channels · Live 24/7</div><button type="button" onclick="window.oneMusicSetView&&oneMusicSetView('video')" style="border:none;background:none;color:var(--accent);font-size:11px;font-weight:800;cursor:pointer;font-family:inherit">Open Video Stage →</button></div><div style="font-size:10px;color:var(--text3);margin:-4px 0 8px">Hover any card for live video brief-play, or tap to watch inside ONE Music</div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${musicVideos.slice(0, 16).map(c => tvCardYT(c, false, false, true)).join('')}</div></div>` : ''}
      ${musicRecent.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:800;color:var(--text);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">🕒 Recently played</div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${musicRecent.slice(0,10).map(c => tvCardYT(c, c.kind === 'radio' || c.kind === 'music-od' || !c.kind, false, c.kind === 'tv')).join('')}</div></div>` : ''}
      ${tvState.fav.filter(sl => stations.some(x => x.slug === sl)).length ? `<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:800;color:var(--text);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">⭐ Your favorites</div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${stations.filter(x => tvState.fav.includes(x.slug)).slice(0,14).map(c => tvCardYT(c, true)).join('')}</div></div>` : ''}
      ${onDemand.length ? `<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:800;color:var(--text);margin-bottom:8px">🎙 Podcasts &amp; on-demand</div><div style="font-size:10px;color:var(--text3);margin-bottom:8px">Recorded sessions — play from ${resumeMode === 'resume' ? 'saved position' : 'the beginning'} whenever you like</div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${onDemand.map(c => tvCardYT(c, true)).join('')}</div></div>` : ''}
      <div style="font-size:12px;font-weight:800;color:var(--text);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">🌐 Browse all stations</div>
      ${catKeys.slice(0, 10).map(g2 => `<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-size:12px;font-weight:800;color:var(--text);text-transform:uppercase;letter-spacing:1px">${esc2(g2)}</div><div style="font-size:10px;color:var(--text3)">${rCats[g2].length}</div></div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${rCats[g2].slice(0,14).map(c => tvCardYT(c, true)).join('')}</div></div>`).join('')}
      <div style="font-size:10px;color:var(--text3);margin-top:8px">All streams are continuously verified every 5 minutes; unreachable feeds are automatically failed over or unlisted until operational.</div>`;
    if (isVideoMode) setTimeout(oneAttachMusicVideo, 20);
    radioNowPaint();
    if (window.__oneRadioNowTimer) clearInterval(window.__oneRadioNowTimer);
    window.__oneRadioNowTimer = setInterval(() => {
      if (liveTab !== 'radio' || !document.querySelector('.ch-card-radio')) { clearInterval(window.__oneRadioNowTimer); window.__oneRadioNowTimer = null; return; }
      radioNowPaint();
    }, 25000);
  }
  async function radioPlay(slug, name, url) {
    oneBriefStop();
    oneStopMusicVideo();
    _musicViewMode = 'audio';
    // On-demand sessions (archive.org): resolve a playable audio file first
    if (url && url.includes('archive.org/details/')) {
      const id = url.split('/details/')[1].split(/[?#]/)[0];
      toast('Loading the session…','ok');
      try {
        const r = await fetch('https://archive.org/metadata/' + encodeURIComponent(id), { signal: _tSig(7000) });
        if (r.ok) {
          const md = await r.json();
          const f = (md.files || []).find(x => /\.mp3$/i.test(x.name || '')) || (md.files || []).find(x => /\.m4a|\.ogg$/i.test(x.name || ''));
          if (f) { url = 'https://archive.org/download/' + id + '/' + encodeURIComponent(f.name); }
          else { toast('No playable audio in this session — try another', 'err'); return; }
        }
      } catch (e) { toast('Could not load the session — check your connection', 'err'); return; }
    }
    if (tvState.hls) { try { tvState.hls.destroy(); } catch (e) {} tvState.hls = null; }
    const v = document.getElementById('tvPlayer');
    if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
    tvState.now = null;
    const fullCh = (tvState.channels || []).find(c => c.slug === slug) || { slug, name, url, category: 'music', kind: 'radio' };
    radioState = { station: Object.assign({}, fullCh, { slug, name, url }), playing: true };
    try { musicRecent = [radioState.station].concat((musicRecent||[]).filter(x => x.slug !== slug)).slice(0, 12); } catch (e) {}
    oneRecordTaste(fullCh);
    oneUpdateMediaSession(name, (fullCh.category || 'ONE Music').toUpperCase(), fullCh.logo);
    play('connect');
    api2('/tv/play', { slug, quality: 'Audio' }).catch(() => {});
    // Dead-stream guard: if a stream errors, auto-skip to the next station
    // (never leave the user in silence on a stale external URL).
    tvState._stTry = (tvState._stTry && tvState._stTry.slug === slug) ? tvState._stTry : { slug, tries: 0 };
    // ── ONE Music persistent player (Spotify-style): the audio element lives
    // OUTSIDE the page container, so music keeps playing while you browse any
    // section, with a floating mini-player. CORS guard: if the purifier captured
    // this element and the NEW station forbids CORS, swap in a fresh element.
    // Element FIRST (never let a hung probe delay playback), then probe with its own timeout
    let a = oneGlobalAudio();
    renderMiniPlayer();
    const corsOk = await corsProbe(url).catch(() => false);
    if (a.__onePurifyApplied && !corsOk) {
      const nu = a.cloneNode(false); nu.removeAttribute('src');
      a.parentNode.replaceChild(nu, a); a = nu;
    }
    try {
      a.src = url;
      if (oneMusicAutoResumeMode() === 'beginning') { try { a.currentTime = 0; } catch (e2) {} }
      else {
        try {
          const saved = parseFloat(ONE_STORE.getItem('one_od_pos_' + slug) || '0');
          if (saved > 3 && fullCh.ondemand) a.currentTime = saved;
        } catch (e2) {}
      }
      a.ontimeupdate = () => {
        if (fullCh.ondemand && a.currentTime > 2 && Math.floor(a.currentTime) % 5 === 0) {
          try { ONE_STORE.setItem('one_od_pos_' + slug, String(Math.floor(a.currentTime))); } catch (e3) {}
        }
      };
      await a.play();
    } catch (e) {}
    if (corsOk && boost.isPurifyOn()) setTimeout(() => purifyAudioEl(a), 800);
    renderMiniPlayer();
    const C = document.getElementById('C');
    if (C && liveTab === 'radio') await radioRender(C);
  }
  /* ================= ONE MUSIC — persistent playback + mini-player ================= */
  function oneGlobalAudio() {
    let a = document.getElementById('oneGlobalAudio');
    if (!a) {
      a = document.createElement('audio');
      a.id = 'oneGlobalAudio'; a.preload = 'none'; a.playsInline = true;
      a.addEventListener('error', () => { try { ONE_FEATURES.radioStreamError(); } catch (e) {} });
      document.body.appendChild(a);
    }
    return a;
  }
  function oneMiniDismiss() { const m = document.getElementById('oneMini'); if (m) m.remove(); }
  function renderMiniPlayer() {
    oneMiniDismiss();
    const st = radioState && radioState.station; if (!st || !radioState.playing) return;
    const a = document.getElementById('oneGlobalAudio');
    const live = a && !a.paused;
    const bar = document.createElement('div');
    bar.id = 'oneMini';
    const mobile = window.matchMedia('(max-width: 820px)').matches;
    /* The mini player docks in WITHOUT a transform entry: oneDockIn used to
         slide it up 30px, and a transform animation on a fixed bar makes the
         bar the containing block for its own fixed children for the run — on
         low-end WebViews that reads as the bar (and its progress line) hopping.
         It now fades in place, like the sheets and the toast. */
    bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' + (mobile ? 'bottom:calc(88px + env(safe-area-inset-bottom));' : 'bottom:18px;') + 'z-index:980;display:flex;align-items:center;gap:12px;min-width:300px;max-width:92vw;padding:10px 14px;border-radius:100px;background:var(--card2);color:var(--text);box-shadow:var(--shadow2);border:1px solid var(--bg4);animation:oneFadeIn .22s ease-out';
    bar.innerHTML = `<div style="width:38px;height:38px;border-radius:50%;flex-shrink:0;background:repeating-radial-gradient(circle at center,#14142E 0 2px,#1E1E44 2px 4px);display:flex;align-items:center;justify-content:center;${live ? 'animation:oneSpin 4s linear infinite' : ''}"><div style="width:16px;height:16px;border-radius:50%;background:var(--grad1)"></div></div>
      <div style="flex:1;min-width:0;cursor:pointer" onclick="typeof show==='function'&&show('radio')">
        <div style="font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc2(st.name)}</div>
        <div style="font-size:9.5px;color:var(--text3);letter-spacing:1px">${live ? '◉ LIVE · ONE MUSIC' : '❚❚ PAUSED'}</div>
      </div>
      <button onclick="ONE_FEATURES.radioPauseToggle()" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font-size:12px;cursor:pointer;flex-shrink:0">${live ? '❚❚' : '▶'}</button>
      <button onclick="ONE_FEATURES.radioStop()" style="width:34px;height:34px;border-radius:50%;border:none;background:rgba(226,24,54,.85);color:#fff;font-size:12px;cursor:pointer;flex-shrink:0">✕</button>`;
    document.body.appendChild(bar);
  }
  async function radioPauseToggle() {
    const a = oneGlobalAudio();
    try { if (a.paused) { await a.play(); } else { a.pause(); } } catch (e) {}
    renderMiniPlayer();
  }
  // Auto-skip when the tuned station's stream fails (max 3 hops, then give up)
  function radioStreamError() {
    const cur = radioState && radioState.station;
    if (!cur) return;
    const all = (tvState.channels || []).filter(c => c.kind === 'radio');
    const i = all.findIndex(c => c.slug === cur.slug);
    if (all.length > 1 && tvState._stTry && tvState._stTry.tries < 3) {
      tvState._stTry.tries++;
      const next = all[(i + 1) % all.length];
      if (window.toast) toast('Station unavailable — tuning ' + next.name + '…');
      setTimeout(() => radioPlay(next.slug, next.name, next.url), 400);
    } else if (window.toast) toast('This station is unreachable right now', 'err');
  }
  function radioStop() {
    oneBriefStop();
    oneStopMusicVideo();
    const a = document.getElementById('oneGlobalAudio');
    if (a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
    radioState = { station: null, playing: false };
    oneMiniDismiss();
    const C = document.getElementById('C');
    if (C && liveTab === 'radio') radioRender(C);
  }
  /* Every guide control repaints the tab the reader is ON. These used to call
     renderTV() unconditionally, so a genre chip, a sort change or a favourite
     tapped inside ONE Music flipped the page back to Live TV under the hand. */
  function tvRepaintTab() {
    const C = document.getElementById('C');
    if (!C) return;
    /* A full tab repaint (a sort, a language or a region change) rebuilds the
       whole page. Restoring the rail here was a TRAP: renderLive() wipes the
       DOM synchronously and only paints the toolbar (and its chip rail) after
       an `await`, so this restore ran against a node that no longer existed and
       the rebuilt rail still snapped back to its left edge. renderLive() now
       captures and restores the rail and page position around its OWN final
       paint, so every full repaint keeps the reader's place — not just this
       caller. */
    renderLive(C, liveTab);
  }
  function tvSetLang(l) { tvState.lang = l; ONE_STORE.setItem('one_tv_lang', l); tvRepaintTab(); }
  function tvSetCountry(c) { tvState.country = c; tvRepaintTab(); }
  /* ---- Guide controls: search, sort, category & language/region ---------- */
  function tvSetQuery(v) { tvState.q = String(v || ''); tvRepaintListOnly(); }
  /* Sorting only reorders the shelves — the toolbar (and its chip rail) does
     not change with it, so repaint the rows in place rather than rebuilding
     the whole tab around the reader. */
  function tvSetSort(v) { tvState.sort = v; ONE_STORE.setItem('one_tv_sort', v); tvRepaintListOnly(); }
  /* THE SCROLL RULE: choosing a genre chip must not teleport the chip rail.
     A full tab repaint resets the rail to its first chip — tap "⚽ Sport" from
     the far right and the chips jump left under the finger. So the category
     change repaints ONLY the rows: the toolbar (chips included) stays in the
     DOM untouched, scroll position and all. */
  function tvSetCat(c) { tvState.cat = c; tvRepaintListOnly(); }
  /* Typing in the guide must not restart playback or steal the caret: repaint
     ONLY the shelves, in place, from the already-loaded channel list. */
  let _tvQTimer = null;
  function tvRepaintListOnly() {
    clearTimeout(_tvQTimer);
    _tvQTimer = setTimeout(() => {
      const host = document.getElementById('liveGuideHost');
      if (!host) { tvRepaintTab(); return; }
      /* While the rows repaint, the PAGE must not move under the reader:
         remember the guide's own scroll offset and put it back afterwards. */
      const keepTop = host.getBoundingClientRect().top;
      const list = (tvState.channels || []).filter(c => liveTab === 'radio' ? c.kind === 'radio' : (c.kind !== 'radio' && c.kind !== 'music-od'));
      const isRadio = liveTab === 'radio';
      const regional = list.filter(c => tvState.country === 'all' || !c.country || c.country === tvState.country);
      const items = tvFilterSort(regional, isRadio);
      const cats = {}; items.forEach(c => { (cats[c.category || 'live'] = cats[c.category || 'live'] || []).push(c); });
      const fav = items.filter(c => tvState.fav.includes(c.slug));
      host.innerHTML = (fav.length ? tvRow('⭐ Favorites', fav, isRadio) : '') +
        Object.keys(cats).sort().map(g => tvRow(TV_CAT_LABEL[g] || (g.charAt(0).toUpperCase() + g.slice(1)), cats[g], isRadio, g, { cap: tvState.cat === g ? cats[g].length : 14 })).join('') +
        (!items.length ? '<div style="text-align:center;padding:34px;color:var(--text3)">Nothing matches that search — try another word.</div>' : '');
      document.querySelectorAll('.tvCatRail button[onclick]').forEach(b => {
        const selected = b.getAttribute('onclick') === "ONE_FEATURES.tvSetCat('" + tvState.cat + "')";
        b.classList.toggle('on', selected);
        b.setAttribute('aria-pressed', String(selected));
        b.style.borderColor = selected ? 'var(--accent)' : 'var(--bg4)';
        b.style.background = selected ? 'rgba(10,80,180,.16)' : 'transparent';
        b.style.color = selected ? 'var(--accent)' : 'var(--text3)';
      });
      const after = host.getBoundingClientRect().top;
      if (Math.abs(after - keepTop) > 2) window.scrollBy(0, after - keepTop);
    }, 220);
  }
  /** Search + sort + category filter, shared by the guide and ONE Music. */
  function tvFilterSort(list, isRadio) {
    let out = (list || []).slice();
    const q = String(tvState.q || '').trim().toLowerCase();
    if (q) out = out.filter(c => ((c.name || '') + ' ' + (c.category || '') + ' ' + (c.country || '') + ' ' + (c.language || '') + ' ' + (c.now || '') + ' ' + ((c.nowMeta && c.nowMeta.title) || '')).toLowerCase().indexOf(q) >= 0);
    if (tvState.cat && tvState.cat !== 'all') out = out.filter(c => (c.category || 'live') === tvState.cat);
    const sort = tvState.sort || 'popular';
    if (sort === 'ai') {
      const rank = tvState._aiRank || {};
      const taste = oneMusicGetTaste();
      const scoreOf = c => {
        if (rank[c.slug]) return 10000 - rank[c.slug];
        let sc = (tvState.fav && tvState.fav.includes(c.slug) ? 500 : 0);
        const cat = String(c.category || '').toLowerCase();
        if (taste.genres && taste.genres[cat]) sc += taste.genres[cat] * 40;
        const cc = String(c.country || '').toUpperCase();
        if (taste.countries && taste.countries[cc]) sc += taste.countries[cc] * 35;
        if (/1080|720|hd/i.test(String(c.quality || ''))) sc += 15;
        return sc;
      };
      out.sort((a, b) => scoreOf(b) - scoreOf(a));
    }
    else if (sort === 'hd') out.sort((a, b) => (/1080/i.test(b.quality || '') ? 2 : /720|hd/i.test(b.quality || '') ? 1 : 0) - (/1080/i.test(a.quality || '') ? 2 : /720|hd/i.test(a.quality || '') ? 1 : 0));
    else if (sort === 'az') out.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    else if (sort === 'country') out.sort((a, b) => String(a.country || 'ZZ').localeCompare(String(b.country || 'ZZ')) || String(a.name || '').localeCompare(String(b.name || '')));
    else if (sort === 'live') out.sort((a, b) => ((b.now || b.nowMeta) ? 1 : 0) - ((a.now || a.nowMeta) ? 1 : 0));
    else if (sort === 'now') out.sort((a, b) => { const A = (a.nowMeta && a.nowMeta.start) || 0, B = (b.nowMeta && b.nowMeta.start) || 0; return B - A; });
    // 'popular' keeps the guide's own weight order (server-sorted)
    return out;
  }
  /* ---------------------------------------------------------------------- *
   * Regions. The old menu was seven hard-coded countries — US, UK, DE, FR,   *
   * IN, QA, KR — so a line-up carrying channels from 115 countries could not *
   * be filtered to any of them, and not one African country was offered even *
   * though the guide is Africa-heavy. The menu is built from what the guide   *
   * actually carries, grouped by continent, and the flag art is derived from  *
   * the country code itself so a new country in the pack needs no new art.    *
   * ---------------------------------------------------------------------- */
  const TV_CC_NAME = {
    US: 'United States', FR: 'France', IN: 'India', CA: 'Canada', RU: 'Russia', DE: 'Germany',
    NG: 'Nigeria', ES: 'Spain', IT: 'Italy', BR: 'Brazil', ZA: 'South Africa', CI: 'Côte d\u2019Ivoire',
    AU: 'Australia', CN: 'China', EG: 'Egypt', UG: 'Uganda', KR: 'South Korea', MX: 'Mexico',
    IE: 'Ireland', UA: 'Ukraine', CM: 'Cameroon', PL: 'Poland', SA: 'Saudi Arabia', CL: 'Chile',
    CD: 'DR Congo', RO: 'Romania', MA: 'Morocco', SE: 'Sweden', TR: 'Turkey', KE: 'Kenya',
    BJ: 'Benin', GH: 'Ghana', NL: 'Netherlands', IL: 'Israel', AR: 'Argentina', TG: 'Togo',
    SN: 'Senegal', PT: 'Portugal', VN: 'Vietnam', GB: 'United Kingdom', DZ: 'Algeria', TZ: 'Tanzania',
    SO: 'Somalia', AT: 'Austria', CO: 'Colombia', KZ: 'Kazakhstan', NO: 'Norway', DK: 'Denmark',
    BF: 'Burkina Faso', MZ: 'Mozambique', CG: 'Congo', RW: 'Rwanda', FI: 'Finland', BD: 'Bangladesh',
    PE: 'Peru', BO: 'Bolivia', TN: 'Tunisia', GN: 'Guinea', NE: 'Niger', BE: 'Belgium', GR: 'Greece',
    JP: 'Japan', TH: 'Thailand', AO: 'Angola', LY: 'Libya', SD: 'Sudan', ET: 'Ethiopia', CH: 'Switzerland',
    CZ: 'Czechia', AE: 'United Arab Emirates', KW: 'Kuwait', VE: 'Venezuela', IR: 'Iran', KH: 'Cambodia',
    ML: 'Mali', PK: 'Pakistan', IQ: 'Iraq', HR: 'Croatia', UZ: 'Uzbekistan', DO: 'Dominican Republic',
    HU: 'Hungary', HN: 'Honduras', SK: 'Slovakia', TW: 'Taiwan', NA: 'Namibia', MG: 'Madagascar',
    MR: 'Mauritania', CV: 'Cabo Verde', TD: 'Chad', ER: 'Eritrea', SL: 'Sierra Leone', LK: 'Sri Lanka',
    PH: 'Philippines', LT: 'Lithuania', MN: 'Mongolia', PY: 'Paraguay', CY: 'Cyprus', SG: 'Singapore',
    KG: 'Kyrgyzstan', LU: 'Luxembourg', AZ: 'Azerbaijan', OM: 'Oman', PR: 'Puerto Rico', EE: 'Estonia',
    MK: 'North Macedonia', UY: 'Uruguay', AW: 'Aruba', EC: 'Ecuador', MM: 'Myanmar', GE: 'Georgia',
    ZW: 'Zimbabwe', QA: 'Qatar', ID: 'Indonesia', MY: 'Malaysia', NZ: 'New Zealand', JM: 'Jamaica',
    TT: 'Trinidad & Tobago', BB: 'Barbados', HK: 'Hong Kong', RS: 'Serbia', BG: 'Bulgaria',
    SI: 'Slovenia', LV: 'Latvia', AL: 'Albania', MO: 'Macao', MU: 'Mauritius', SC: 'Seychelles',
    BW: 'Botswana', SZ: 'Eswatini', LS: 'Lesotho', MW: 'Malawi', ZM: 'Zambia', GM: 'Gambia',
    LR: 'Liberia', SS: 'South Sudan', DJ: 'Djibouti', GA: 'Gabon',
  };
  /* Africa first, then the region menus, then the world. Order only — never a
     filter: whatever the guide carries is what a user can pick. */
  const TV_AFRICA_CC = ['DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CM', 'CV', 'CF', 'TD', 'KM', 'CG', 'CD', 'CI', 'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG', 'RW', 'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW'];
  /* Shelf titles in words, the way a TV guide labels its rails — a bare
     category key ("religious") reads like a database field next to it. */
  const TV_CAT_LABEL = { news: '📰 News & current affairs', sports: '⚽ Sport', movies: '🎬 Movies & drama', adventure: '🗺 Adventure, action & western', history: '📜 History & heritage', entertainment: '🎭 Entertainment', kids: '🧸 Kids & family', music: '🎵 Music', documentary: '🎥 Documentary', culture: '🎭 Culture', business: '💼 Business', lifestyle: '🌿 Lifestyle', religious: '🕊 Faith', family: '👨‍👩‍👧 Family', science: '🔬 Science & tech', talk: '🎙 Talk', general: '📺 General' };
  const TV_MENA_CC = ['EG', 'MA', 'DZ', 'TN', 'LY', 'SD', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'JO', 'LB', 'IQ', 'IL', 'IR'];
  function tvFlag(cc) {
    try { return String.fromCodePoint.apply(null, cc.split('').map(c => 0x1F1E6 + c.charCodeAt(0) - 65)); }
    catch (e) { return '\uD83C\uDF10'; }
  }
  function tvRegionOptions(chans) {
    const have = {};
    (chans || []).forEach(c => {
      const cc = String(c.country || '').toUpperCase();
      if (!/^[A-Z]{2}$/.test(cc) || cc === 'UK') return;   // 'UK' folds into GB, 'U' means nowhere
      have[cc] = (have[cc] || 0) + 1;
    });
    const keys = Object.keys(have);
    const byCount = (a, b) => have[b] - have[a] || a.localeCompare(b);
    const africa = keys.filter(c => TV_AFRICA_CC.indexOf(c) >= 0).sort(byCount);
    const mena = keys.filter(c => TV_AFRICA_CC.indexOf(c) < 0 && TV_MENA_CC.indexOf(c) >= 0).sort(byCount);
    const rest = keys.filter(c => TV_AFRICA_CC.indexOf(c) < 0 && TV_MENA_CC.indexOf(c) < 0).sort(byCount);
    const opt = cc => '<option value="' + cc + '"' + (tvState.country === cc ? ' selected' : '') + '>' +
      tvFlag(cc) + ' ' + esc2(TV_CC_NAME[cc] || cc) + ' · ' + have[cc] + '</option>';
    const group = (label, list) => list.length ? '<optgroup label="' + label + ' (' + list.length + ')">' + list.map(opt).join('') + '</optgroup>' : '';
    return '<option value="all"' + (tvState.country === 'all' ? ' selected' : '') + '>\uD83C\uDF10 All ' + keys.length + ' regions</option>' +
      group('Africa', africa) + group('Middle East & North Africa', mena) + group('Rest of world', rest);
  }
  /** One control bar for the guide: search · sort · category · region. */
  function tvToolbar(isRadio, chans) {
    const cats = {};
    (chans || []).forEach(c => { const k = c.category || 'live'; cats[k] = (cats[k] || 0) + 1; });
    const catKeys = Object.keys(cats).sort((a, b) => cats[b] - cats[a]);
    const chip = (v, label) => '<button onclick="ONE_FEATURES.tvSetCat(\'' + v + '\')" style="white-space:nowrap;padding:7px 14px;border-radius:100px;border:1px solid ' + ((tvState.cat || 'all') === v ? 'var(--accent)' : 'var(--bg4)') + ';background:' + ((tvState.cat || 'all') === v ? 'rgba(10,80,180,.16)' : 'transparent') + ';color:' + ((tvState.cat || 'all') === v ? 'var(--accent)' : 'var(--text3)') + ';font-size:11.5px;font-weight:800;cursor:pointer;flex-shrink:0;font-family:inherit">' + esc2(label) + '</button>';
    return '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px">' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:210px;display:flex;align-items:center;gap:8px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;padding:9px 14px">' +
          '<span style="opacity:.6">' + ic('search', 16, 'currentColor', 2) + '</span>' +
          '<input value="' + esc2(tvState.q || '') + '" oninput="ONE_FEATURES.tvSetQuery(this.value)" placeholder="' + (isRadio ? 'Search stations, genres, countries' : 'Search channels, programmes, countries') + '" style="flex:1;border:none;background:transparent;outline:none;font-size:13.5px;color:var(--text);font-family:inherit">' +
          (tvState.q ? '<button onclick="ONE_FEATURES.tvSetQuery(\'\')" style="background:none;border:none;color:var(--text3);font-size:15px;cursor:pointer">✕</button>' : '') +
        '</div>' +
        '<select class="fi" style="border-radius:100px;padding:9px 12px;font-size:12px;width:auto" onchange="ONE_FEATURES.tvSetSort(this.value)">' +
          [['popular', '↓ Most popular'], ['ai', '✦ AI Recommended'], ['live', '● Live now first'], ['hd', 'HD 1080p first'], ['az', 'A → Z'], ['country', '🌍 By country'], ['now', '🕐 Just started']]
            .map(o => '<option value="' + o[0] + '"' + ((tvState.sort || 'popular') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
        '</select>' +
        '<button type="button" onclick="window.oneAiCurateNow&&oneAiCurateNow(\'' + (isRadio ? 'radio' : 'tv') + '\')" style="display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:100px;border:1px solid rgba(56,189,248,.4);background:rgba(14,165,233,.13);color:#38BDF8;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap">' + ic('sparkles', 14, 'currentColor', 2.3) + '<span>AI Organize</span></button>' +
        (!isRadio ? '<select class="fi" style="border-radius:100px;padding:9px 12px;font-size:12px;width:auto;max-width:210px" onchange="ONE_FEATURES.tvSetCountry(this.value)">' + tvRegionOptions(chans) + '</select>' : '') +
      '</div>' +
      '<div class="tvCatRail" style="display:flex;gap:7px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none">' +
        chip('all', '✦ All ' + (isRadio ? 'stations' : 'channels')) +
        catKeys.slice(0, 14).map(k => chip(k, k[0].toUpperCase() + k.slice(1) + ' · ' + cats[k])).join('') +
      '</div>' +
      tvHealthLine(chans) +
    '</div>';
  }
  /* The health line: every channel in the guide has been fetched and checked by
     the server, and failures are triaged before anything is retired — so the
     guide can say when it last looked instead of leaving a viewer to discover a
     dead channel themselves. Hidden until the server has actually told us
     something: an empty promise in the UI is worse than no line at all. */
  function tvHealthLine(chans) {
    const h = tvState.health;
    if (!h) return '';
    /* WHICH TIMESTAMP IS THE TRUTH?
       The line used to date itself from the pack's BUILD stamp (tv-pack.php's
       version), so a guide that had just been swept still read "last 8 h ago"
       and made the 5-minute heartbeat look broken while it was in fact running.
       The sweep's own clock — sweep_at, written by tvAutoProbe when it really
       probes — is the check that was actually made; the pack stamp is only the
       fallback for a server that has not swept since it was built. */
    const stamp = h.sweep_at || h.checked || '';
    const probed = !!h.sweep_at;
    const when = (() => {
      const t = Date.parse(stamp);
      if (!t) return 'recently';
      const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
      if (mins < 2) return 'just now';
      if (mins < 60) return mins + ' min ago';
      const hrs = Math.round(mins / 60);
      return hrs < 48 ? hrs + ' h ago' : Math.round(hrs / 24) + ' days ago';
    })();
    /* The count is the list the guide is SHOWING. The server's own active-row
       total counts rows the de-dup step drops (1692 rows, 1667 served), so the
       line disagreed with the guide it sat on — by exactly 25 streams nobody
       could find. */
    const served = (chans || []).length || (h.channels || 0);
    const n = served.toLocaleString('en-US');
    const busy = !!tvState._upd;
    const btn = '<button onclick="oneTvUpdateListing()"' + (busy ? ' disabled' : '') + ' title="Re-read the guide and ask the server for a fresh check of the stream list" style="display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:100px;border:1px solid rgba(34,211,238,.42);background:rgba(6,182,212,.14);color:var(--cyan-t,#22D3EE);font-size:10.5px;font-weight:800;cursor:' + (busy ? 'default' : 'pointer') + ';font-family:inherit">' + (busy ? '⏳ Updating…' : '↻ Update listing') + '</button>';
    return '<div style="display:flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text3);flex-wrap:wrap">' +
      '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;background:rgba(6,182,212,.10);border:1px solid rgba(6,182,212,.28);color:var(--cyan-t,#22D3EE);font-weight:800">' +
        '<span style="width:6px;height:6px;border-radius:50%;background:#22D3EE;box-shadow:0 0 8px #22D3EE;display:inline-block"></span>' +
        n + ' streams · ' + (probed ? 'checked every 5 minutes · last check ' : 'catalogue built ') + esc2(when) + '</span>' +
      btn +
      (h.triaged ? '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;background:rgba(108,92,231,.10);border:1px solid rgba(108,92,231,.28);color:var(--violet-t,#8B7CFF);font-weight:800">🤖 AI triaged' + (h.kept ? ' · ' + h.kept + ' kept' : '') + '</span>' : '') +
      (h.alts ? '<span style="padding:4px 10px;border-radius:100px;background:var(--bg3);border:1px solid var(--bg4);font-weight:700">' + h.alts + ' with backup sources</span>' : '') +
      ((h.sweep_healed | 0) > 0 ? '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;background:rgba(0,230,118,.10);border:1px solid rgba(0,230,118,.28);color:var(--green,#00E676);font-weight:800">🔧 ' + (h.sweep_healed | 0) + ' healed</span>' : '') +
      '</div>';
  }
  /* ONE CLICK, ONE TRUTH ----------------------------------------------------
     "Update listing" releases the server's sweep slot (so the next fetch really
     re-checks instead of quoting a claim) and then re-reads the guide, so the
     numbers and the timestamp on screen are the ones just served. It is bound
     to window, not to the ONE_FEATURES export, because this region runs before
     that object exists — and because the guide ships as an inlined copy inside
     dashboard.html, where the export is a different object entirely. */
  async function tvUpdateListing() {
    if (tvState._upd) return;
    tvState._upd = true; tvRepaintTab();
    let ok = false; let count = 0;
    try {
      try { await api2('/tv/refresh', {}); } catch (e) { /* the re-read below is still worth doing */ }
      try { ONE_STORE.cache.removeItem('one_tv_chans'); } catch (e) {}
      const r = await fetch(API + '/tv/channels?t=' + Date.now(), { signal: _tSig(14000) });
      const j = await r.json();
      const ch = (j && j.channels) || [];
      if (j && j.health) tvState.health = j.health;
      if (ch.length) {
        tvState.channels = ch; tvState._lastChannels = ch; count = ch.length; ok = true;
        try { ONE_STORE.cache.setItem('one_tv_chans', JSON.stringify({ t: Date.now(), ch, health: (j && j.health) || null })); } catch (e) {}
      }
    } catch (e) { ok = false; }
    tvState._upd = false; tvRepaintTab();
    try {
      if (typeof toast === 'function') {
        toast(ok ? '✅ Listing updated — ' + count.toLocaleString('en-US') + ' streams, checked just now' : 'Could not update the listing — try again in a moment', ok ? 'ok' : 'err');
      }
    } catch (e) {}
  }
  window.oneTvUpdateListing = tvUpdateListing;
  function tvFav(slug) {
    const i = tvState.fav.indexOf(slug);
    if (i >= 0) tvState.fav.splice(i, 1); else tvState.fav.push(slug);
    ONE_STORE.setItem('one_tv_fav', JSON.stringify(tvState.fav));
    tvRepaintTab();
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
  const rem = {
    async list() { try { const r = await window.apiFetch('/reminders'); return r.reminders || []; } catch (e) { return []; } },
    async add(title, at, repeat) { try { return await window.apiFetch('/reminders', { method: 'POST', body: JSON.stringify({ title, remind_at: at, repeat_mode: repeat || 'none' }) }); } catch (e) { return null; } },
    async done(id) { try { await window.apiFetch('/reminders/done', { method: 'POST', body: JSON.stringify({ id }) }); } catch (e) {} },
    async del(id) { try { await window.apiFetch('/reminders/delete', { method: 'POST', body: JSON.stringify({ id }) }); } catch (e) {} },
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
  async function renderTV(el) { return renderLive(el, 'tv'); }
  /* ================= ONE LIVE — unified TV + Radio hub (YouTube TV style) ================= */
  let liveTab = 'tv';
  /* ONE shelf — the YouTube-TV rail: a named, counted row of posters with a
     real "See all" when the shelf is cut short, and pointer arrows on a wide
     screen (touch scrolls far better than it clicks, so phones get none).
     catKey lets "See all" drive the guide's own category chip. */
  function tvRow(label, items, isRadio, catKey, opts) {
    // Cap per row: hundreds of animated cards jank the compositor (visible as
    // ONE TV flickering). The rest are one scroll away.
    const o = opts || {};
    const cap = items.slice(0, o.cap || 14);
    const more = items.length - cap.length;
    const arrow = (dir, glyph, lbl) => '<button class="ch-arrow" aria-label="' + lbl + '" onclick="event.stopPropagation();var r=this.closest(\'.ch-rail-wrap\').querySelector(\'.ch-rail\');if(r)r.scrollBy({left:' + dir + '*Math.round(r.clientWidth*0.8),behavior:\'smooth\'})" style="width:30px;height:30px;border-radius:50%;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);cursor:pointer;font-size:15px;line-height:1;padding:0">' + glyph + '</button>';
    const head = '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-bottom:9px">' +
        '<div style="min-width:0">' +
          '<div style="font-size:12.5px;font-weight:800;color:var(--text);letter-spacing:.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + label + '</div>' +
          (o.desc ? '<div style="font-size:10px;color:var(--text3);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + o.desc + '</div>' : '') +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
          '<span style="font-size:9.5px;font-weight:800;letter-spacing:.4px;color:var(--text3);background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;padding:3px 9px">' + items.length + '</span>' +
          (more > 0 && catKey ? '<button onclick="ONE_FEATURES.tvSetCat(\'' + esc2(catKey) + '\')" style="display:inline-flex;align-items:center;min-height:28px;border:none;background:none;color:var(--accent);font-size:10.5px;font-weight:800;cursor:pointer;padding:0 2px;white-space:nowrap">See all →</button>' : '') +
          '<span class="ch-arrows" style="display:none;gap:4px">' + arrow(-1, '‹', 'Scroll left') + arrow(1, '›', 'Scroll right') + '</span>' +
        '</div></div>';
    return '<div class="ch-rail-wrap" style="margin-bottom:18px">' + head +
      '<div class="ch-rail" data-rail="' + esc2(catKey || label) + '">' + cap.map(ch => tvCardYT(ch, isRadio, !!o.wide)).join('') + '</div></div>';
  }
  function eqBars(slug) { let h = ''; for (let i = 0; i < 14; i++) { h += `<div data-eq="${slug}" style="width:5px;height:26px;border-radius:3px;background:${i % 3 === 0 ? 'var(--accent2)' : 'var(--accent)'};transform-origin:bottom;animation:oneEq ${(0.5 + (i % 5) * 0.13).toFixed(2)}s ease-in-out ${(i * 0.07).toFixed(2)}s infinite alternate"></div>`; } return h; }
  /* The ONE place the mute preference is ever written: a deliberate press. */
  function tvSound() {
    const v = document.getElementById('tvPlayer'); if (!v || !tvState.now) return;
    v.muted = !v.muted;
    tvState.now.muted = v.muted;
    tvState.__policyMuted = false;
    try { ONE_STORE.setItem('one_tv_muted', v.muted ? '1' : '0'); } catch (e) {}
    if (!v.muted) { try { v.play().catch(() => {}); } catch (e) {} }
    tvUnmutePrompt(false);
    tvSoundLabel();
    if (window.toast) toast(v.muted ? '🔇 TV muted — tap Sound to hear it again' : '🔊 Sound on', 'ok');
  }
  function tvFull() { const s = document.getElementById('tvStage'); if (s && s.requestFullscreen) s.requestFullscreen().catch(() => {}); }
  let recState = { rec: null, chunks: [], slug: null, t0: 0 };
  function tvRecord() {
    const v = document.getElementById('tvPlayer');
    if (!v || !tvState.now) { toast('Start a channel first', 'err'); return; }
    const btn = document.getElementById('tvRecBtn');
    if (recState.rec) {
      try { recState.rec.stop(); } catch (e) {}
      return;
    }
    if (!v.captureStream && !v.mozCaptureStream) { toast('Recording not supported in this browser', 'err'); return; }
    try {
      const stream = (v.captureStream || v.mozCaptureStream).call(v);
      const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
      const mt = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined);
      recState = { rec, chunks: [], slug: tvState.now.slug, t0: Date.now() };
      rec.ondataavailable = e => { if (e.data && e.data.size) recState.chunks.push(e.data); };
      rec.onstop = () => {
        const dur = Math.round((Date.now() - recState.t0) / 1000);
        const ext = (rec.mimeType || '').includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(recState.chunks, { type: rec.mimeType || 'video/webm' });
        // Save into the offline library (IndexedDB) AND offer a device file copy
        if (typeof dlSaveBlob === 'function') {
          const name = (tvState.channels || []).find(c => c.slug === recState.slug);
          dlSaveBlob(blob, { kind: 'tv', title: (name && name.name ? name.name : recState.slug || 'TV recording') + ' — ' + Math.floor(dur / 60) + 'm', source: (name && name.country) || 'ONE', dur }).then(ok => {
            if (ok) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ONE-' + (recState.slug || 'recording') + '-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '') + '.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
          });
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'ONE-' + (recState.slug || 'recording') + '-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '') + '.' + ext;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        }
        recState.rec = null;
        if (btn) { btn.textContent = '⏺ Record'; btn.classList.remove('one-recording'); }
        toast('📼 Recording saved (' + Math.floor(dur / 60) + ':' + String(dur % 60).padStart(2, '0') + ')', 'ok');
      };
      rec.start(1000);
      if (btn) { btn.textContent = '⏹ Stop rec'; btn.classList.add('one-recording'); }
      toast('⏺ Recording — tap Stop to save', 'ok');
    } catch (e) { toast('Could not start recording: ' + (e.message || 'error'), 'err'); }
  }
  const CAT_COLORS = {news:['#E50914','#7C1E12'],sports:['#00B894','#006266'],movies:['#0A50B4','#341F97'],entertainment:['#E84393','#6C1747'],business:['#F0932B','#B3630B'],documentary:['#0984E3','#084B8A'],lifestyle:['#FD79A8','#B0447A'],music:['#E21836','#5B21B6'],science:['#00CEC9','#006B68'],kids:['#FDCB6E','#B7791F'],comedy:['#FF7675','#B74241'],learning:['#54A0FF','#2E5FA3'],radio:['#00B894','#0B6E4F'],drama:['#D63031','#7A1C1D']};  /* Hash → stable per-channel art seed, so every card has its own brand cover
     (identical between renders, no network needed) and real logos layer on top
     whenever the guide has one. */
  function tvSeedOf(s) { let h = 2166136261; s = String(s || 'x'); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h; }
  /* Radio stations carry free-form genres (ambient, lounge, dub, indie…) that no
     fixed category map covers, so the fallback painted the entire ONE Music grid
     the same green. A hashed palette keeps every station visually distinct.
     TV keeps its category colours, where the genre really is the identity. */
  const RADIO_GRADS = [
    ['#00B894', '#0B6E4F'], ['#E21836', '#5B21B6'], ['#0984E3', '#083A6E'],
    ['#E84393', '#6C1747'], ['#F0932B', '#B3630B'], ['#6C5CE7', '#2E1F7A'],
    ['#00CEC9', '#006B68'], ['#D63031', '#7A1C1D'], ['#54A0FF', '#1E3F8F'],
    ['#8E44AD', '#3B1E5C'], ['#16A085', '#08574A'], ['#FF6B6B', '#8E2020'],
    ['#2D98DA', '#12496B'], ['#C23616', '#611B0B'], ['#4CD137', '#1D6B10'],
    ['#8854D0', '#3A1F63'],
  ];
  /* Country codes in the seeded packs are sometimes a single 'U' (unknown) —
     never print that as if it were a real region. */
  function chRegion(ch) {
    const c = String((ch && ch.country) || '').trim();
    return /^[A-Za-z]{2}$/.test(c) ? ' · ' + c.toUpperCase() : '';
  }
  function tvMonogram(name, isRadio) {
    const words = String(name || '').split(/[^A-Za-z0-9]+/).filter(Boolean);
    let m = words.slice(0, 2).map(w => w[0]).join('').toUpperCase();
    if (m.length < 2) m = String(name || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
    return m || (isRadio ? 'FM' : 'TV');
  }
  function tvWatchLocal(ch, isRadio) {
    try {
      const list = (tvState.channels || []).filter(c => (isRadio ? c.kind === 'radio' : c.kind !== 'radio' && c.kind !== 'music-od'));
      tvState.watchOrder = list.map(c => ({ slug: c.slug, name: c.name, url: c.url }));
      tvState.watchIndex = Math.max(0, tvState.watchOrder.findIndex(x => x.slug === ch.slug));
    } catch (e) {}
  }
  function tvCardYT(ch, isRadio, wide, musicStage) {
    const active = isRadio
      ? (radioState.station && radioState.station.slug === ch.slug)
      : (musicStage ? (_musicVidNow && _musicVidNow.slug === ch.slug && _musicViewMode === 'video') : (tvState.now && tvState.now.slug === ch.slug));
    const safeName = esc2(ch.name).replace(/'/g, '');
    const oc = isRadio
      ? `ONE_FEATURES.radioPlay('${esc2(ch.slug)}','${safeName}','${esc2(ch.url)}')`
      : (musicStage
        ? `window.oneMusicPlayVideo&&oneMusicPlayVideo('${esc2(ch.slug)}','${safeName}','${esc2(ch.url)}')`
        : `ONE_FEATURES.tvPlay('${esc2(ch.slug)}','${safeName}','${esc2(ch.url)}')`);
    const seed = tvSeedOf(ch.slug || ch.name);
    // FNV-1a's LOW bits barely move between similar strings, so `seed % 16` put
    // half the music grid on the same colour. One avalanche mix (splitmix-ish)
    // spreads the palette evenly and still resolves identically on every render.
    const gi = Math.imul(seed ^ (seed >>> 16), 2246822507) >>> 0;
    const cc = isRadio ? RADIO_GRADS[gi % RADIO_GRADS.length]
                       : (CAT_COLORS[ch.category || 'tv'] || ['#0A50B4', '#341F97']);
    const hx = 18 + (seed % 60), hy = 10 + ((seed >> 7) % 45);
    const mono = tvMonogram(ch.name, isRadio);
    const meta = ch.nowMeta || null;
    const onDemand = ch.ondemand || ch.kind === 'music-od';
    const nowTitle = meta ? meta.title : (ch.now || '');
    const nowDesc = meta ? (meta.desc || '') : '';
    const prog = meta && meta.start && meta.end ? Math.max(2, Math.min(98, Math.round(((Date.now() / 1000) - (meta.start / 1000)) / (((meta.end - meta.start) / 1000) || 1) * 100))) : 0;
    const t2 = ts => { try { return new Date(ts).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
    const W = wide ? 300 : (isRadio ? 196 : 234);
    const H = wide ? 172 : (isRadio ? 196 : 132);
    const art = '<div style="position:absolute;inset:0;background:linear-gradient(135deg,' + cc[0] + ',' + cc[1] + ')"></div>' +
      '<div style="position:absolute;inset:0;background:radial-gradient(circle at ' + hx + '% ' + hy + '%,rgba(255,255,255,.32),transparent 58%)"></div>' +
      '<div style="position:absolute;inset:0;opacity:.08;background-image:repeating-linear-gradient(118deg,#fff 0 2px,transparent 2px 11px)"></div>' +
      '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,9,22,.08) 0%,rgba(4,9,22,.48) 100%)"></div>';
    const cover = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:10px;text-align:center">' +
      (ch.logo
        ? '<img class="ch-logo" src="' + esc2(ch.logo) + '" alt="' + esc2(ch.name || 'Channel') + ' logo" width="160" height="84" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="max-width:86%;max-height:56%;object-fit:contain;filter:drop-shadow(0 5px 14px rgba(0,0,0,.62));position:relative" onerror="this.style.display=\'none\';var m=this.parentNode.querySelector(\'.ch-mono\');if(m)m.style.display=\'block\'">'
        : '') +
      '<span class="ch-mono" style="display:' + (ch.logo ? 'none' : 'block') + ';font-size:' + (isRadio ? 30 : 26) + 'px;font-weight:900;letter-spacing:1px;color:rgba(255,255,255,.96);text-shadow:0 3px 12px rgba(0,0,0,.5);position:relative">' + esc2(mono) + '</span>' +
      '<span style="font-size:11px;font-weight:900;letter-spacing:-.1px;color:#F8FAFC;text-shadow:0 2px 10px rgba(0,0,0,.65);position:relative;max-width:94%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc2(ch.name || 'Channel') + '</span>' +
      (ch.genre || ch.language || ch.category ? '<span style="font-size:8.5px;font-weight:800;letter-spacing:.7px;color:rgba(241,245,249,.86);text-transform:uppercase;position:relative">' + esc2((ch.category || 'live') + chRegion(ch)) + '</span>' : '') +
      '</div>';
    const hover = '<div class="ch-hover-now" style="position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;padding:10px;color:#F8FAFC;text-align:left;background:linear-gradient(0deg,rgba(3,7,18,.95),rgba(3,7,18,.72) 56%,rgba(3,7,18,.24));opacity:' + (active ? 1 : 0) + ';transition:opacity .18s">' +
        '<b style="font-size:8.5px;letter-spacing:1.1px;color:#FF8A9D">' + (onDemand ? 'ON DEMAND' : (isRadio ? '◉ ON AIR' : '● ON NOW')) + '</b>' +
        '<div class="ch-now-title cn" style="font-size:' + (wide ? 14 : 12) + 'px;font-weight:900;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc2(nowTitle || (onDemand ? 'Recorded session' : 'Live stream')) + '</div>' +
        (nowDesc ? '<div class="ch-now-desc" style="font-size:9.5px;line-height:1.4;color:rgba(241,245,249,.86);max-height:' + (wide ? 40 : 28) + 'px;overflow:hidden">' + esc2(nowDesc) + '</div>' : '<div class="ch-now-desc" style="display:none"></div>') +
        '<div style="height:3px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden"><div class="ch-prog" style="height:100%;width:' + prog + '%;background:linear-gradient(90deg,#16C79A,#FF6B6B);border-radius:3px"></div></div>' +
        '<div style="display:flex;justify-content:space-between;gap:6px;font-size:8.5px;color:rgba(241,245,249,.78)"><span class="ch-start">' + esc2(meta && meta.start ? t2(meta.start) : '') + '</span><span class="ch-next" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc2(ch.nextTitle ? 'Next: ' + ch.nextTitle : '') + '</span></div>' +
        '<span style="margin-top:2px;align-self:flex-start;background:#F8FAFC;color:#0B1220;border-radius:100px;font-size:10px;font-weight:900;padding:5px 11px">▶ ' + (isRadio ? 'Listen' : 'Watch') + ' now</span>' +
      '</div>';
    return '<div role="button" tabindex="0" aria-label="' + esc2((isRadio ? 'Listen to ' : 'Watch ') + ch.name) + '" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();this.click()}" data-slug="' + esc2(ch.slug) + '" class="ch-card' + (isRadio ? ' ch-card-radio' : '') + (wide ? ' ch-card-wide' : '') + '" style="min-width:' + W + 'px;max-width:' + W + 'px;width:' + W + 'px;background:var(--bg3);border:1px solid ' + (active ? 'var(--accent)' : 'var(--bg4)') + ';border-radius:' + (isRadio ? 20 : 16) + 'px;overflow:hidden;cursor:pointer;flex-shrink:0;transition:transform .16s,box-shadow .16s;box-shadow:' + (active ? '0 0 0 2px var(--accent),0 14px 30px -14px rgba(0,0,0,.7)' : '0 6px 20px -12px rgba(0,0,0,.55)') + '" ' +
      'onpointerenter="window.oneTvBriefIn&&window.oneTvBriefIn(this)" ' +
      'onpointerleave="window.oneTvBriefOut&&window.oneTvBriefOut(this)" ' +
      'onfocus="window.oneTvBriefIn&&window.oneTvBriefIn(this)" ' +
      'onblur="window.oneTvBriefOut&&window.oneTvBriefOut(this)" ' +
      (active ? 'data-live="1"' : '') + ' onclick="' + oc + '">' +
      '<div style="position:relative;height:' + H + 'px;aspect-ratio:' + (isRadio ? '1/1' : '16/9') + ';overflow:hidden;border-radius:' + (isRadio ? '20px 20px 0 0' : '16px 16px 0 0') + '">' + art + cover + hover +
        '<span style="position:absolute;top:7px;left:7px;z-index:3;background:rgba(229,9,20,.94);color:#fff;font-size:8px;font-weight:900;padding:2px 7px;border-radius:100px;letter-spacing:.6px">' + (onDemand ? 'ON DEMAND' : (isRadio ? '◉ RADIO' : '● LIVE')) + '</span>' +
        '<button class="ch-fav" aria-label="' + esc2((tvState.fav.includes(ch.slug) ? 'Remove favorite: ' : 'Favorite: ') + ch.name) + '" onclick="event.stopPropagation();ONE_FEATURES.tvFav(\'' + esc2(ch.slug) + '\')" title="Favourite" style="position:absolute;top:4px;right:4px;z-index:4;background:rgba(0,0,0,.38);border:none;border-radius:50%;width:24px;height:24px;cursor:pointer;font-size:12px;line-height:1">' + (tvState.fav.includes(ch.slug) ? '⭐' : '☆') + '</button>' +
        (ch.quality && ch.quality !== 'auto' ? '<span style="position:absolute;bottom:7px;right:7px;z-index:3;background:rgba(0,0,0,.62);color:#fff;font-size:8px;font-weight:800;padding:2px 6px;border-radius:4px">' + esc2(ch.quality) + '</span>' : '') +
      '</div>' +
      '<div style="padding:9px 11px 10px">' +
        '<div class="ch-name" style="font-size:12.5px;font-weight:800;line-height:1.28;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc2(ch.name) + '</div>' +
        '<div class="ch-now-strip" style="font-size:10px;color:var(--text3);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (nowTitle ? '▶ ' + esc2(nowTitle) : esc2((ch.category || 'live') + chRegion(ch))) + '</div>' +
      '</div>' +
    '</div>';
  }
  async function renderLive(el, tab) {
    el = el || document.getElementById('C');
    const renderRoute = typeof cur !== 'undefined' ? cur : null;
    if (tab) liveTab = tab;
    const renderTab = liveTab;
    /* The genre chips are a scrolling rail, and this function rebuilds the
       whole page: the chip the reader is using used to snap back to the left
       edge on every full repaint (a sort, a language, a region change, a tab
       re-entry). Remember WHERE the rail and the page were BEFORE the DOM is
       wiped, then put both back at the very end of the paint below — after the
       toolbar has actually been rebuilt. Only when the rail already existed: a
       fresh entry into ONE TV must not inherit the scroll position of whatever
       screen we just came from. */
    const _priorRail = document.querySelector('.tvCatRail');
    const _keepRailX = _priorRail ? _priorRail.scrollLeft : 0;
    const _keepPageY = _priorRail ? (window.pageYOffset || 0) : 0;
    /* The app scrolls the #C content pane, NOT the window — so window.pageYOffset
       is always 0 and only the pane's own scrollTop can hold the reader's place. */
    const _keepCTop = _priorRail ? (el.scrollTop || 0) : 0;
    // The Radio tab renders the Spotify-style ONE Music layout (not the TV grid)
    if (liveTab === 'radio') return radioRender(el);
    // Instant restore: last channel from localStorage → video can start before the guide even lands
    if (liveTab === 'tv' && !tvState.now) { try { const l = JSON.parse(ONE_STORE.getItem('one_tv_last') || 'null'); if (l && l.slug && l.url) tvState.now = { slug: l.slug, name: l.name, url: l.url, muted: ONE_STORE.getItem('one_tv_muted') === '1' }; } catch (e) {} }
    // Continue-watching fetch starts in parallel NOW — it must never delay first paint.
    // (EPG deliberately waits until after auto-tune below: on a fresh session
    //  tvState.now is still null here, so an early fetch would fetch nothing.)
    const cwP = (liveTab === 'tv') ? window.apiFetch('/tv/continue').catch(() => null) : null; // radio never waits on it
    // PRESERVE live playback: compute BEFORE the Phase-1 shell (the shell wipes
    // the DOM) — if the same channel is already playing, keep the video element
    // (and its hls.js binding) across the re-render — recreating it restarts
    // playback and reads as flickering.
    const oldVidEl = document.getElementById('tvPlayer');
    const oldStageEl = document.getElementById('tvStage');
    const keepVid = !!(oldVidEl && oldStageEl && tvState.now && oldVidEl.__oneSlug === tvState.now.slug);
    // Phase 1 — instant shell: tabs + hero + loading rows (zero network wait)
    el.innerHTML = `<div class="onex-tv-bar" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;flex-wrap:wrap">
        <div style="display:flex;background:var(--bg3);border-radius:100px;padding:3px;gap:2px">
          <button onclick="ONE_FEATURES.tvSetMode('tv')" class="one-tv-pill${liveTab === 'tv' ? ' on' : ''}">📺 Live TV</button>
          <button onclick="ONE_FEATURES.tvSetMode('radio')" class="one-tv-pill${liveTab === 'radio' ? ' on' : ''}">🎵 ONE Music</button>
        </div></div>
      ${liveTab === 'tv' && tvState.now ? `<div id="tvStageSlot" style="margin-bottom:16px">${keepVid ? '' : `<div id="tvStage" style="background:#000;border-radius:16px;overflow:hidden;margin-bottom:16px;aspect-ratio:16/9;max-height:56vh;position:relative;display:flex;align-items:center;justify-content:center"><video id="tvPlayer" width="1280" height="720" controls autoplay ${tvState.now.muted ? 'muted' : ''} playsinline style="width:100%;height:100%;background:#000"></video><div style="position:absolute;top:10px;left:12px;background:rgba(229,9,20,0.92);color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;letter-spacing:1px">● LIVE</div></div>`}</div>` : `<div style="background:var(--bg3);border-radius:16px;padding:30px;text-align:center;color:var(--text3);margin-bottom:16px"><div style="font-size:34px;animation:pulse 1.2s ease infinite">${liveTab === 'tv' ? '📡' : '📻'}</div><div style="font-size:12px;margin-top:6px">${liveTab === 'tv' ? 'Tuning the live guide…' : 'Loading stations…'}</div></div>`}
      <div id="tvSbHost">${tvSbBar()}</div>
      <div style="text-align:center;padding:26px;color:var(--text3);font-size:12px">Loading channels…</div>`;
    if (keepVid && oldStageEl) { const slot = document.getElementById('tvStageSlot'); if (slot) { slot.textContent = ''; slot.appendChild(oldStageEl); } } // moved intact — playback never interrupts
    if (liveTab === 'tv' && tvState.now && !keepVid) tvAttach();
    const chans = (await tvLoad()).concat(liveTab === 'tv' ? tvExtrasFromCache() : []); // server guide + cached extras instantly
    // A dock tap can leave TV while its guide is loading. Never paint that
    // abandoned request over Home (or a different TV/Music tab).
    if ((renderRoute !== null && typeof cur !== 'undefined' && cur !== renderRoute) || liveTab !== renderTab) return;
    { // dedupe by name (curated guide wins over global extras)
      const seen = new Set();
      for (let i = chans.length - 1; i >= 0; i--) { const k = (chans[i].name || '').toLowerCase().trim(); if (k && seen.has(k)) chans.splice(i, 1); else seen.add(k); }
    }
    const tvs = tvFilterSort(chans.filter(c => c.kind !== 'radio' && c.kind !== 'music-od' && (tvState.country === 'all' || !c.country || c.country === tvState.country)), false);
    const stations = tvFilterSort(chans.filter(c => c.kind === 'radio'), true);
    if (!tvState.now && tvs.length) { const first = tvs.find(c => c.category === 'news') || tvs[0]; if (first) tvState.now = { slug: first.slug, name: first.name, url: first.url, muted: ONE_STORE.getItem('one_tv_muted') === '1' }; }
    // EPG: ONE fetch gets the CURRENT PROGRAM for EVERY channel (guide supports
    // no-slug = all). MUST timeout — a hanging fetch stalled the whole page
    // ("Loading channels…" forever). Non-blocking: applied after the cards paint.
    const guideP = (liveTab === 'tv') ? fetch(API + '/tv/epg?hours=2', { signal: _tSig(6000) }).then(r => r.json()).catch(() => null) : null;
    // EPG for the tuned channel — start the fetch only now that tvState.now is set
    const epgP = (liveTab === 'tv' && tvState.now && tvState.now.slug) ? fetch(API + '/tv/epg?slug=' + encodeURIComponent(tvState.now.slug) + '&hours=6').then(r => r.json()).catch(() => null) : null;
    // Real logos + "now" program for every card — APPLIED AFTER the cards paint
    // (fire-and-forget re-render once): a hanging fetch must never stall the guide.
    const applyGuideAndLogos = async () => {
      try {
        const extras = await tvClientExtras();
        const norm = n => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const logoMap = {};
        (extras || []).forEach(x => { if (x.logo && x.name) { const k = norm(x.name); if (k && !logoMap[k]) logoMap[k] = x.logo; } });
        if ((extras || []).length) chans.forEach(c => { if (!c.logo) { const k = norm(c.name); if (logoMap[k]) c.logo = logoMap[k]; } });
        // The guide gives the CURRENT programme (title, brief, exact window)
        // and the NEXT one — that is what fills the card's hover panel, along
        // with a real progress bar computed from the programme's own window.
        const nowMap = {}, nextMap = {};
        try {
          const g = await guideP;
          const rowsG = (g && g.guide) || [];
          const bySlug = {};
          rowsG.forEach(p => { (bySlug[p.slug] = bySlug[p.slug] || []).push(p); });
          Object.keys(bySlug).forEach(slug => {
            const rows = bySlug[slug].slice().sort((a, b) => new Date(a.start) - new Date(b.start));
            const cur = rows.find(p => p.now) || rows.find(p => new Date(p.end) > new Date()) || null;
            if (cur) nowMap[slug] = { title: cur.title, desc: cur.desc || '', start: cur.start ? new Date(cur.start).getTime() : 0, end: cur.end ? new Date(cur.end).getTime() : 0 };
            const nx = rows.find(p => new Date(p.start) > new Date());
            if (nx) nextMap[slug] = nx.title;
          });
          chans.forEach(c => {
            if (nowMap[c.slug]) { c.nowMeta = nowMap[c.slug]; if (!c.now) c.now = nowMap[c.slug].title; }
            if (nextMap[c.slug]) c.nextTitle = nextMap[c.slug];
          });
        } catch (e) {}
        // NEVER re-render the page here — the re-render re-attached the video
        // (new blob URL = new hls = the flicker). Update cards IN PLACE only.
        if (el && document.getElementById('C') === el && el.querySelector('[data-slug]')) {
          const set = (card, sel, txt) => { const n = card.querySelector(sel); if (n) { n.textContent = txt; if (txt) n.style.display = ''; } };
          const cards = el.querySelectorAll('[data-slug]');
          cards.forEach(card => {
            const slug = card.getAttribute('data-slug');
            const ch = chans.find(x => x.slug === slug);
            if (!ch) return;
            const m = ch.nowMeta;
            if (m) {
              set(card, '.ch-now-title', m.title);
              set(card, '.ch-now-desc', m.desc);
              set(card, '.ch-start', m.start ? new Date(m.start).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) : '');
              const bar = card.querySelector('.ch-prog');
              if (bar && m.start && m.end && m.end > m.start) {
                const pct = Math.max(2, Math.min(98, Math.round((Date.now() - m.start) / (m.end - m.start) * 100)));
                bar.style.width = pct + '%';
              }
            }
            if (ch.nextTitle) set(card, '.ch-next', 'Next: ' + ch.nextTitle);
            const st3 = card.querySelector('.ch-now-strip');
            if (st3 && (m || ch.now)) st3.textContent = '▶ ' + ((m && m.title) || ch.now);
          });
        }
      } catch (e) {}
    };
    setTimeout(applyGuideAndLogos, 60);
    /* Kids, culture, faith and family are real parts of the line-up now, so
       they get their own rails instead of being buried in "All channels". */
    const catOrder = ['news', 'sports', 'movies', 'adventure', 'history', 'entertainment', 'kids', 'music', 'documentary', 'culture', 'business', 'lifestyle', 'religious', 'family', 'science'];
    const cats = {}; tvs.forEach(c => { (cats[c.category] = cats[c.category] || []).push(c); });
    const favTv = tvs.filter(c => tvState.fav.includes(c.slug));
    const favRadio = stations.filter(c => tvState.fav.includes(c.slug));
    const rCats = {}; stations.forEach(s => { (rCats[s.category] = rCats[s.category] || []).push(s); });
    let cwHtml = '';
    try {
      // Continue-watching is a TV concept — radio must never wait on it (paint stations instantly)
      if (liveTab === 'tv') {
        const cw = await cwP;
        const items = (cw && cw.items) || [];
      if (items.length) cwHtml = `<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px">▶️ Continue watching</div></div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${items.map(ch => `
        <div style="min-width:210px;max-width:210px;background:var(--bg3);border:1px solid rgba(10,80,180,0.12);border-radius:12px;overflow:hidden;cursor:pointer;flex-shrink:0;position:relative" onclick="ONE_FEATURES.tvPlay('${esc2(ch.slug)}','${esc2(ch.name).replace(/'/g, '')}','${esc2(ch.url)}')">
          <div style="position:relative;height:104px;background:linear-gradient(135deg,rgba(10,80,180,0.3),rgba(168,85,247,0.25));display:flex;align-items:center;justify-content:center;font-size:30px">${ch.country ? flag(ch.country) : '📡'}
            <span style="position:absolute;top:6px;left:6px;background:rgba(0,0,0,0.55);color:#fff;font-size:8px;font-weight:700;padding:2px 6px;border-radius:3px">● LIVE</span>
            <div style="position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--raise-4)"><div style="height:100%;width:${Math.min(95, Math.max(6, ((ch.seconds || 0) % 1800) / 18))}%;background:var(--grad1)"></div></div>
          </div>
          <div style="padding:8px 10px"><div style="font-size:12.5px;font-weight:700;line-height:1.3;margin-bottom:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc2(ch.name)}</div><div style="font-size:9.5px;color:var(--text3)">${Math.floor((ch.seconds || 0) / 60)}m watched</div></div>
        </div>`).join('')}</div></div>`;
      }
    } catch (e) { /* optional */ }
    // EPG for tuned channel (TV tab)
    let epgHtml = '';
    if (liveTab === 'tv' && tvState.now && tvState.now.slug) {
      try {
        const g = await epgP;
        const rowsE = (g && g.guide) || [];
        if (rowsE.length) {
          const fmt = iso => { const d = new Date(iso); return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
          epgHtml = `<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">🗓 On now &amp; next — ${esc2(tvState.now.name)}</div><div style="background:var(--bg3);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;max-height:180px;overflow-y:auto">${rowsE.map(p => `
            <div style="display:flex;gap:10px;align-items:baseline;font-size:12px;${p.now ? 'color:var(--accent);font-weight:700' : 'color:var(--text2)'}"><span style="font-family:'JetBrains Mono',monospace;font-size:11px;min-width:84px">${fmt(p.start)} – ${fmt(p.end)}</span><span style="flex:1">${esc2(p.title)}${p.now ? ' <span style="font-size:9px;background:var(--grad1);color:#fff;padding:1px 6px;border-radius:3px">ON NOW</span>' : ''}</span></div>`).join('')}</div></div>`;
        }
      } catch (e) { /* optional */ }
    }
    const playing = radioState.station;
    // ONE Music — a Spotify-shaped now-playing hero: big cover art, the station
    // that is on air, live controls and a genre shelf underneath.
    const heroRadio = (() => {
      const cur = playing || null;
      const seed = tvSeedOf((cur && cur.slug) || 'one-music');
      const cc = CAT_COLORS[(cur && cur.category) || 'music'] || ['#E21836', '#5B21B6'];
      const hx = 20 + (seed % 55), hy = 12 + ((seed >> 5) % 50);
      const mono = tvMonogram((cur && cur.name) || 'ONE Music', true);
      return '<div style="position:relative;border-radius:22px;overflow:hidden;margin-bottom:16px;border:1px solid var(--bg4);box-shadow:0 18px 44px -26px rgba(0,0,0,.75)">' +
        '<div style="position:absolute;inset:0;background:linear-gradient(135deg,' + cc[0] + ',' + cc[1] + ')"></div>' +
        '<div style="position:absolute;inset:0;background:radial-gradient(circle at ' + hx + '% ' + hy + '%,rgba(255,255,255,.3),transparent 62%)"></div>' +
        '<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,10,20,.86),rgba(6,10,20,.25))"></div>' +
        '<div style="position:relative;display:flex;gap:18px;align-items:center;flex-wrap:wrap;padding:20px">' +
          '<div style="width:128px;height:128px;border-radius:20px;flex-shrink:0;position:relative;overflow:hidden;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;box-shadow:0 16px 40px -18px rgba(0,0,0,.8)">' +
            '<span style="font-size:40px;font-weight:900;color:#fff;letter-spacing:1px;text-shadow:0 3px 14px rgba(0,0,0,.5)">' + esc2(mono) + '</span>' +
          '</div>' +
          '<div style="flex:1;min-width:220px">' +
            '<span style="display:inline-flex;align-items:center;gap:6px;background:' + (cur ? 'rgba(229,9,20,.92)' : 'rgba(255,255,255,.18)') + ';color:#fff;font-size:9px;font-weight:900;letter-spacing:1.2px;padding:3px 9px;border-radius:100px">' + (cur ? '◉ ON AIR' : '◉ ONE MUSIC') + '</span>' +
            '<div style="font-size:26px;font-weight:900;letter-spacing:-.8px;color:#fff;margin-top:9px;line-height:1.1">' + esc2(cur ? cur.name : 'ONE Music') + '</div>' +
            '<div style="font-size:12.5px;color:rgba(255,255,255,.82);margin-top:5px">' + (cur ? esc2((cur.category || 'audio') + (cur.country ? ' · ' + cur.country : '') + ' · live audio') : stations.length + ' stations · genres, moods and world radio — keeps playing as you browse') + '</div>' +
            '<div style="display:flex;gap:4px;align-items:flex-end;height:30px;margin-top:14px">' + eqBars(cur ? cur.slug : 'idle') + '</div>' +
            '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:15px">' +
              '<button onclick="' + (cur ? "ONE_FEATURES.radioStop()" : "ONE_FEATURES.radioPlay('one-mus-groove-salad','Groove Salad','https://ice1.somafm.com/groovesalad-128-mp3')") + '" style="border:none;border-radius:100px;background:#fff;color:#0B1220;font-size:13px;font-weight:900;padding:11px 22px;cursor:pointer;font-family:inherit">' + (cur ? '⏹ Stop' : '▶ Play chill beats') + '</button>' +
              (cur ? '<button onclick="ONE_FEATURES.dlSaveFromUrl((radioState.station&&radioState.station.url)||\'\',{kind:\'radio\',title:(radioState.station&&radioState.station.name)||\'Radio session\',source:(radioState.station&&radioState.station.category)||\'ONE\'})" style="border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:100px;padding:10px 18px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit">💾 Save offline</button>' : '') +
              '<span style="font-size:11px;color:rgba(255,255,255,.7)">' + (stations.length ? stations.length + ' stations' : 'Loading stations…') + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    })();
    const hero = liveTab === 'tv' ? `
      <div id="tvStage" style="background:#000;border-radius:16px;overflow:hidden;margin-bottom:10px;aspect-ratio:16/9;max-height:56vh;position:relative;display:flex;align-items:center;justify-content:center">
        ${tvState.now ? `${keepVid ? '' : `<video id="tvPlayer" width="1280" height="720" controls autoplay ${tvState.now.muted ? 'muted' : ''} playsinline style="width:100%;height:100%;background:#000"></video>`}
          <div style="position:absolute;top:10px;left:12px;display:flex;gap:6px;align-items:center">
            <span style="background:rgba(229,9,20,0.92);color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;letter-spacing:1px">● LIVE</span>
            <span style="background:rgba(0,0,0,0.6);color:#fff;font-size:10px;padding:2px 8px;border-radius:4px">${esc2(tvState.now.name)}</span>
          </div>` : `<div style="text-align:center;color:#666;padding:30px"><div style="font-size:40px;margin-bottom:10px">📺</div><div style="font-size:13px">Pick a channel below — live in seconds</div></div>`}
      </div>
      ${tvState.now ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--bg3);border-radius:12px;padding:10px 14px;margin-bottom:16px;flex-wrap:wrap">
        <div style="font-size:13px;font-weight:700">${esc2(tvState.now.name)}</div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <button id="tvSoundBtn" onclick="ONE_FEATURES.tvSound()" class="one-tv-pill">${tvState.now.muted ? '🔇 Muted' : '🔊 Sound'}</button>
          <button onclick="ONE_FEATURES.tvFav('${esc2(tvState.now.slug)}')" class="one-tv-pill">${tvState.fav.includes(tvState.now.slug) ? '⭐ Favorited' : '☆ Favorite'}</button>
          <button id="tvRecBtn" onclick="ONE_FEATURES.tvRecord()" class="one-tv-pill">⏺ Record</button>
          <select class="fi" style="border-radius:100px;padding:6px 10px;font-size:11px;width:auto" onchange="ONE_FEATURES.tvState.quality=this.value;ONE_STORE.setItem('one_tv_q',this.value)">${tvQuals(tvState.now.url).map(q => `<option ${q === tvState.quality ? 'selected' : ''}>${q}</option>`).join('')}</select>
          <button onclick="ONE_FEATURES.tvFull()" class="one-tv-pill">⛶</button>
          <button onclick="ONE_FEATURES.dlSaveFromUrl(tvState.now.url,{kind:'tv',title:tvState.now.name+' — '+new Date().toLocaleDateString(),source:tvState.now.country||'ONE'})" class="one-tv-pill" title="Save this stream for offline play">💾 Save</button>
        </div>
      </div>` : ''}` : `
      <div id="radioStage" style="position:relative;background:radial-gradient(circle at 50% 40%, #1A1A3E 0%, #0A0A1A 75%);border-radius:16px;padding:22px 18px;margin-bottom:16px;display:flex;gap:20px;align-items:center;flex-wrap:wrap">
        <div style="width:110px;height:110px;border-radius:50%;flex-shrink:0;background:repeating-radial-gradient(circle at center, #14142E 0 2px, #1E1E44 2px 4px);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 40px rgba(0,0,0,0.6);${playing ? 'animation:oneSpin 4s linear infinite' : ''}">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--grad1);display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 0 18px rgba(10,80,180,0.6)">♫</div>
        </div>
        <div style="flex:1;min-width:200px">
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><span style="background:rgba(0,184,148,0.92);color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;letter-spacing:1px">${playing ? '◉ ON AIR' : '◉ LIVE RADIO'}</span></div>
          <div style="font-size:20px;font-weight:800;color:#fff">${playing ? esc2(playing.name) : 'ONE Music'}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.72);margin-top:2px">${playing ? 'Live ' + esc2(playing.category || 'audio') + ' · purified studio sound' : stations.length + ' stations · music, news, talk · keeps playing as you browse'}</div>
          <div style="display:flex;gap:4px;align-items:flex-end;height:28px;margin-top:14px">${eqBars(playing ? playing.slug : 'idle')}</div>
        </div>
        <button onclick="ONE_FEATURES.dlSaveFromUrl((radioState.station&&radioState.station.url)||'',{kind:'radio',title:(radioState.station&&radioState.station.name)||'Radio session',source:(radioState.station&&radioState.station.category)||'ONE'})" class="one-tv-pill" style="flex-basis:100%" title="Save this station's audio for offline play">💾 Save audio for offline</button>
      </div>`;
    /* The Africa shelf is the point of the one-guide design: the pack carries
       hundreds of African channels, and they must be visible WITHOUT the reader
       first discovering the region menu. Shown only on an unfiltered guide. */
    const africaTv = tvs.filter(c => TV_AFRICA_CC.indexOf(String(c.country || '').toUpperCase()) >= 0);
    const africaCountries = new Set(africaTv.map(c => c.country)).size;
    const catLabel = k => TV_CAT_LABEL[k] || (k.charAt(0).toUpperCase() + k.slice(1));
    const rows = liveTab === 'tv'
      ? `<div id="liveGuideHost">${favTv.length ? tvRow('⭐ Your favourites', favTv) : ''}${cwHtml}${tvState.country === 'all' && africaTv.length > 2 ? tvRow('🌍 Africa now', africaTv, false, null, { wide: true, cap: 18, desc: africaTv.length + ' live channels from ' + africaCountries + ' African countries' }) : ''}${catOrder.filter(k => cats[k]).map(k => tvRow(catLabel(k), cats[k], false, k)).join('')}${tvRow('✦ All channels', tvs, false, null, { desc: 'Everything in the guide right now' })}</div>`
      : `<div id="liveGuideHost">${favRadio.length ? tvRow('⭐ Your favourites', favRadio, true) : ''}${rCats['chill'] ? tvRow('🎧 Made for you — chill', rCats['chill'], true) : ''}${Object.keys(rCats).filter(k => k !== 'chill').sort().map(g => tvRow('🎵 ' + (g.charAt(0).toUpperCase() + g.slice(1)), rCats[g], true)).join('')}${!stations.length ? '<div style="text-align:center;padding:34px;color:var(--text3)">No stations match — clear the search or pick another genre.</div>' : ''}</div>`;
    el.innerHTML = `<style>@keyframes oneSpin{to{transform:rotate(360deg)}}@keyframes oneEq{0%,100%{transform:scaleY(0.25)}50%{transform:scaleY(1)}}@keyframes oneFadeIn{from{opacity:0}to{opacity:1}}
      .ch-rail{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory;touch-action:manipulation;scrollbar-width:none;-webkit-overflow-scrolling:touch}
      @media (prefers-reduced-motion:no-preference){.ch-rail{scroll-behavior:smooth}}
      .ch-rail::-webkit-scrollbar{display:none}
      .ch-rail .ch-card{scroll-snap-align:start}
      .ch-rail-wrap:hover .ch-arrows,.ch-rail-wrap:focus-within .ch-arrows{display:flex!important}
      @media (max-width:820px){.ch-arrows{display:none!important}}
    </style>
      <div class="onex-tv-bar" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;flex-wrap:wrap">
        <div style="display:flex;background:var(--bg3);border-radius:100px;padding:3px;gap:2px">
          <button onclick="ONE_FEATURES.tvSetMode('tv')" class="one-tv-pill${liveTab === 'tv' ? ' on' : ''}">📺 Live TV</button>
          <button onclick="ONE_FEATURES.tvSetMode('radio')" class="one-tv-pill${liveTab === 'radio' ? ' on' : ''}">🎵 ONE Music</button>
        </div>
        <div style="font-size:11px;color:var(--text3)">${liveTab === 'radio' ? 'Music · News · Talk · genre stations' : (tvs.length + ' channels live · hover or focus a card for live brief-play')}</div>
      </div>
      ${tvToolbar(liveTab === 'radio', liveTab === 'radio' ? stations : tvs)}
      <div id="tvSbHost">${tvSbBar()}</div>
      ${chans.some(c => c.extra) ? `<div style="display:flex;align-items:center;gap:8px;font-size:10.5px;color:var(--text3);margin-bottom:12px"><span style="width:7px;height:7px;border-radius:50%;background:var(--green);animation:pulse 1.4s ease infinite"></span>${chans.filter(c => c.extra).length} free global streams auto-loaded — always updating, straight from the worldwide directory</div>` : ''}
      ${liveTab === 'tv' ? hero : heroRadio}
      ${epgHtml}
      ${rows}
      ${!chans.length ? '<div style="text-align:center;padding:40px;color:var(--text3)">Guide unavailable — check back shortly</div>' : ''}`;
    if (liveTab === 'tv' && tvState.now) {
      // Preserve the bound video across this render (no stream restart/flicker):
      // re-insert the detached element, or attach a fresh one when switching.
      if (keepVid && (oldStageEl || oldVidEl)) {
        const slot = document.getElementById('tvStageSlot');
        const stg = document.getElementById('tvStage');
        if (slot && oldStageEl) { slot.textContent = ''; slot.appendChild(oldStageEl); }
        else if (stg && oldVidEl && !stg.querySelector('#tvPlayer')) { stg.insertBefore(oldVidEl, stg.firstChild); }
      }
      else tvAttach();
      setTimeout(() => purifyAuto('tv'), 1200);
    }
    else if (liveTab === 'radio' && playing) {
      renderMiniPlayer(); // music keeps playing across sections (Spotify-style)
      setTimeout(() => { const a = document.getElementById('oneGlobalAudio'); if (!a) return; if (!a.src || !a.src.includes('http')) a.src = playing.url; if (a.paused) a.play().catch(() => {}); setTimeout(() => purifyAuto('radio'), 900); }, 60);
    }
    /* THE PAINT IS DONE — put the genre rail and the page back where they were
       (see the capture at the top of this function). The full paint above has
       just rebuilt the toolbar, so the chips the reader was using would
       otherwise snap to the left edge. */
    if (_keepRailX > 0) {
      document.querySelectorAll('.tvCatRail').forEach(function (r) { try { r.scrollLeft = _keepRailX; } catch (e) {} });
    }
    if (_keepCTop > 0) { try { el.scrollTop = _keepCTop; } catch (e) {} }
    if (_keepPageY > 40) { try { window.scrollTo(0, _keepPageY); } catch (e) {} }
    // Global extras merge in the BACKGROUND — only when the cache is STALE
    // (fresh cache is already merged above; re-rendering on a fresh cache
    // would loop forever). The guide above renders instantly either way.
    if (liveTab === 'tv' && !tvExtrasCacheFresh()) tvExtrasMergeBackground(el);
  }
  function tvCard(ch, isFav) {
    const logo = ch.logo && /^https?:/i.test(ch.logo) ? ch.logo : '';
    const now = ch.now || null; // {title, genre} now-playing from the server EPG
    const initials = (ch.name || '?').split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();
    return `<div class="ch-card" style="min-width:158px;max-width:158px;background:var(--bg3);border-radius:14px;overflow:hidden;cursor:pointer;flex-shrink:0;transition:transform .15s ease" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='none'" onclick="ONE_FEATURES.tvPlay('${esc2(ch.slug)}','${esc2(ch.name).replace(/'/g, '')}','${esc2(ch.url)}')">
      <div style="position:relative;height:88px;background:linear-gradient(135deg,#141a38,#2d3a7a);display:flex;align-items:center;justify-content:center;overflow:hidden">
        ${logo ? `<img src="${esc2(logo)}" alt="" loading="lazy" style="max-width:74%;max-height:74%;object-fit:contain" onerror="this.remove()">` : `<div style="font-size:20px;font-weight:800;color:rgba(255,255,255,0.92);letter-spacing:1px">${esc2(initials)}</div>`}
        <span style="position:absolute;top:6px;left:6px;background:rgba(229,9,20,0.92);color:#fff;font-size:8px;font-weight:800;padding:2px 6px;border-radius:4px;letter-spacing:1px">● LIVE</span>
        ${now ? `<span style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,0.85));color:#fff;font-size:9.5px;font-weight:600;padding:14px 8px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">▶ ${esc2(now.title || 'Live now')}</span>` : ''}
      </div>
      <div style="padding:8px 10px 9px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
          <div style="font-size:12px;font-weight:700;line-height:1.25;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc2(ch.name)}</div>
          <button onclick="event.stopPropagation();ONE_FEATURES.tvFav('${esc2(ch.slug)}')" style="background:none;border:none;cursor:pointer;font-size:12px;opacity:0.85;padding:0 0 0 6px">${isFav || tvState.fav.includes(ch.slug) ? '⭐' : '☆'}</button>
        </div>
        <div style="font-size:9px;color:var(--text3)">${ch.country ? flag(ch.country) + ' ' : ''}${esc2(ch.quality || 'auto')} · live${now && now.genre ? ' · ' + esc2(now.genre) : ''}</div>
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
        <input id="pagerPin" class="fi" placeholder="ONE-XXXX-XXXX" style="border-radius:100px;font-size:13px;margin-bottom:8px">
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
    const [journal, habits, expenses, sum, rems] = await Promise.all([vault.list('journal'), vault.list('habit'), vault.list('expense'), vault.summary(), rem.list()]);
    window._lifeData = { journal, habits, expenses };
    const done = habits.filter(h => h.done).length;
    el.innerHTML = `
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">🌱 Life+</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:16px">Journal · Habits · Expenses · Focus · Reminders — your day, organized</div>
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
          <div style="margin-top:12px;max-height:200px;overflow-y:auto">${journal.map(j => `<div style="padding:8px 0;border-bottom:1px solid rgba(10,80,180,0.08)"><div style="font-size:12px;line-height:1.45">${esc2((j.body || '').substring(0, 140))}</div><div style="font-size:9px;color:var(--text3);margin-top:3px">${esc2(j.created_at || '')} ${j.mood ? '· ' + j.mood : ''}</div></div>`).join('') || '<div style="font-size:11px;color:var(--text3);padding:8px 0">No entries yet</div>'}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">✅ Habits</div>
          <div style="display:flex;gap:6px;margin-bottom:10px"><input id="lhName" class="fi" placeholder="New habit (e.g. Read 20 min)" style="border-radius:100px;font-size:12px"><input id="lhTime" class="fi" type="time" title="Daily push nudge time" style="border-radius:100px;font-size:12px;width:104px;flex-shrink:0"><button class="btn btn-sm" onclick="ONE_FEATURES.lifeSave('habit')">Add</button></div>
          <div>${habits.map(h => `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(10,80,180,0.08)"><button onclick="ONE_FEATURES.lifeToggle(${h.id})" style="width:20px;height:20px;border-radius:50%;border:2px solid ${h.done ? 'var(--green)' : 'var(--text3)'};background:${h.done ? 'var(--green)' : 'transparent'};cursor:pointer;flex-shrink:0"></button><div style="flex:1;font-size:12px;${h.done ? 'text-decoration:line-through;opacity:0.6' : ''}">${esc2(h.title || '')}</div>${h.remind_time ? `<div style="font-size:9px;color:var(--accent);border:1px solid rgba(10,80,180,0.3);border-radius:100px;padding:1px 7px;flex-shrink:0">⏰ ${esc2(h.remind_time)}</div>` : ''}<button onclick="ONE_FEATURES.lifeDel(${h.id},'habit')" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:11px">✕</button></div>`).join('') || '<div style="font-size:11px;color:var(--text3)">No habits yet — add a daily time to get a push nudge</div>'}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">💰 Quick expense</div>
          <div style="display:flex;gap:6px;margin-bottom:10px"><input id="leTitle" class="fi" placeholder="What?" style="border-radius:100px;font-size:12px"><input id="leAmt" class="fi" placeholder="$" type="number" step="0.01" style="border-radius:100px;font-size:12px;width:80px"><button class="btn btn-sm" onclick="ONE_FEATURES.lifeSave('expense')">Log</button></div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:6px">This week: $${(sum && sum.expenses ? sum.expenses.week : 0).toFixed(2)}</div>
          <div>${expenses.slice(0, 8).map(x => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(10,80,180,0.08);font-size:12px"><span>${esc2(x.title || x.category || 'Expense')}</span><span style="font-weight:700">$${(x.amount || 0).toFixed(2)}</span></div>`).join('')}</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">🎯 Focus timer</div>
          <div id="focusLeft" style="font-size:34px;font-weight:800;font-family:'JetBrains Mono',monospace;text-align:center;margin:12px 0;color:var(--accent)">25:00</div>
          <div style="display:flex;gap:6px;justify-content:center">${[15, 25, 45].map(m => `<button class="btn btn-sm btn-outline" onclick="ONE_FEATURES.focusStart(${m})" style="border-radius:100px">${m} min</button>`).join('')}</div>
          <div style="font-size:10px;color:var(--text3);text-align:center;margin-top:10px">Pomodoro-style deep work · pager tone on completion</div>
        </div>
        <div class="card">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px">⏰ Reminders <span style="font-size:9px;color:var(--text3);font-weight:400">· push alerts even with the app closed</span></div>
          <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap"><input id="rmTitle" class="fi" placeholder="e.g. Call mom" style="border-radius:100px;font-size:12px;flex:1;min-width:120px"><input id="rmAt" class="fi" type="datetime-local" style="border-radius:100px;font-size:12px;width:180px;flex-shrink:0"><select id="rmRep" class="fi" style="border-radius:100px;font-size:12px;width:86px;flex-shrink:0"><option value="none">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select><button class="btn btn-sm" onclick="ONE_FEATURES.remAdd()">Set</button></div>
          <div style="max-height:180px;overflow-y:auto">${rems.map(r => `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(10,80,180,0.08)"><div style="flex:1;font-size:12px">${esc2(r.title)}</div><div style="font-size:10px;color:var(--text3);flex-shrink:0">${(r.repeat_mode && r.repeat_mode !== 'none') ? esc2(r.repeat_mode) + ' · ' : ''}${esc2((r.remind_at || '').replace('T', ' ').substring(0, 16))}</div><button onclick="ONE_FEATURES.remDone(${r.id})" title="Mark done" style="background:none;border:1px solid var(--green);color:var(--green);border-radius:100px;font-size:10px;padding:2px 8px;cursor:pointer;flex-shrink:0">✓</button><button onclick="ONE_FEATURES.remDel(${r.id})" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:11px">✕</button></div>`).join('') || '<div style="font-size:11px;color:var(--text3)">Nothing scheduled — set your first nudge</div>'}</div>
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
      const rt = (document.getElementById('lhTime') || {}).value || null;
      await vault.save('habit', { title: t, remind_time: rt });
      if (document.getElementById('lhName')) document.getElementById('lhName').value = '';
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
  async function remAdd() {
    const t = (document.getElementById('rmTitle') || {}).value || '';
    const at = (document.getElementById('rmAt') || {}).value || '';
    const rep = (document.getElementById('rmRep') || {}).value || 'none';
    if (!t.trim() || !at) { if (window.toast) toast('Give it a title and a time', 'err'); return; }
    const res = await rem.add(t.trim(), at.replace('T', ' ') + ':00', rep);
    if (!res) { if (window.toast) toast('Could not set reminder', 'err'); return; }
    play('send');
    if (window.toast) toast('Reminder set ⏰');
    if (window.show) show('life');
  }
  async function remDone(id) { await rem.done(id); if (window.toast) toast('Reminder done ✓'); if (window.show) show('life'); }
  async function remDel(id) { await rem.del(id); if (window.show) show('life'); }
  /* ================= ONE STORE (Premium storefront) ================= */
  // PayPal SDK loads ONLY when the user taps Checkout — never on page render.
  let premPlans = null;
  const STORE_THEMES = {
    plus:      { grad: 'linear-gradient(135deg,#0A50B4,#E21836)', art: '👑', tag: 'MOST POPULAR', perks: ['Ad-free everywhere','HD media messages (10MB)','Premium profile themes','SoundBoost included'] },
    pro:       { grad: 'linear-gradient(135deg,#FFD700,#FF8A00)', art: '🏆', tag: 'BEST VALUE', perks: ['Everything in ONE+','50GB media vault','Priority 1080p TV streams','Family tree pro tools','Early features'] },
    family:    { grad: 'linear-gradient(135deg,#00B894,#0984E3)', art: '👨‍👩‍👧‍👦', tag: 'UP TO 5 MEMBERS', perks: ['5 member accounts','Shared vault & calendar','Parental controls','Family tree pro tools'] },
    soundboost:{ grad: 'linear-gradient(135deg,#E84393,#FD79A8)', art: '🎧', tag: 'AUDIO LOVERS', perks: ['SoundBoost Studio engine','12-band EQ + sub-bass','Voice Clarity AI','Night compression'] },
    vault1tb:  { grad: 'linear-gradient(135deg,#0984E3,#00CEC9)', art: '🗄️', tag: 'MAX STORAGE', perks: ['1TB encrypted vault','Full-media messages','Version history'] },
    voipplus:  { grad: 'linear-gradient(135deg,#00CEC9,#00B894)', art: '📞', tag: 'UNLIMITED CALLS', perks: ['Unlimited free ONE calls','Call recording notes','Voicemail transcripts'] },
  };
  let storeCkTier = null; // tier currently in checkout
  async function renderPremium(el) {
    /* Paid features are completely open — every account, every admin type,
       no limits of any kind. This page therefore sells nothing: no plan
       cards, no checkout, no payment method, no upgrade prompt anywhere. */
    const ps = premiumState();
    const tierLabel = (ps && ps.tier && ps.tier !== 'free') ? String(ps.tier).toUpperCase() : 'ONE PRO';
    el.innerHTML = `
      <div style="border-radius:20px;padding:26px 22px;margin-bottom:16px;background:linear-gradient(120deg,#1a1332,#241a4d 55%,#12203a);position:relative;overflow:hidden">
        <div style="position:absolute;top:-40px;right:-30px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(255,215,0,0.25),transparent 70%)"></div>
        <div style="position:absolute;bottom:-50px;left:-20px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(10,80,180,0.3),transparent 70%)"></div>
        <div style="position:relative">
          <div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#FFD700;text-transform:uppercase;margin-bottom:6px">✦ ONE Store ✦</div>
          <div style="font-size:24px;font-weight:800;color:#fff;line-height:1.2">Everything ONE,<br>already unlocked.</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.65);margin-top:8px">Every feature is open to every account — nothing to buy.</div>
        </div>
      </div>
      <div class="card" style="border-color:rgba(255,215,0,0.4);background:linear-gradient(135deg,rgba(255,215,0,0.10),rgba(255,107,157,0.06));margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
          <div style="width:56px;height:56px;border-radius:50%;background:conic-gradient(from 200deg,#FFD700,#FF8A00,#FFD700);display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 6px 18px rgba(255,183,0,0.35);flex-shrink:0">👑</div>
          <div style="flex:1;min-width:150px">
            <div style="font-weight:800;font-size:15px">${esc2(tierLabel)} is included for everyone</div>
            <div style="font-size:11.5px;color:var(--text2);margin-top:2px">Unlimited ∞ — there is no expiry and nothing to renew.</div>
          </div>
        </div>
      </div>
      <div class="card" style="text-align:center;padding:22px 18px">
        <div style="font-size:30px;margin-bottom:8px">🎁</div>
        <div style="font-size:14.5px;font-weight:800;color:var(--text)">All features. All accounts. No limits.</div>
        <div style="font-size:12px;color:var(--text3);line-height:1.8;margin-top:8px">Frame Store, AI calls, Life+, Academy, Sound Boost, every perk — open to you and to everyone you invite, with no purchase, no upgrade and no payment plan anywhere in the app.</div>
      </div>`;
  }
  function storeCancelCheckout() { storeCkTier = null; if (window.show) show('premium'); }
  // Pay for premium with the user's own balances — ONE Cash / crypto / bank (real, instant)
  async function payPremiumWithBalance(tier, method) {
    try {
      if (method === 'crypto') {
        const c = (window.D && D.crypto || []).filter(x => Number(x.amount) > 0);
        if (!c.length) { toast('No crypto balance to pay with — fund your wallet first', 'err'); return; }
        const sym = c[0].sym;
        if (!confirm('Pay for ONE Premium with ' + sym + ' from your wallet?')) return;
      }
      if (method === 'cash') {
        const cash = cashMoney();
        const bal = (cash && cash.wallet && cash.wallet.balance) || 0;
        if (bal < 3.99) { toast('ONE Cash balance too low — add money in Banking & Finance first', 'err'); return; }
      }
      const r = await apiFetch('/money/pay-premium', { method: 'POST', body: JSON.stringify({ method, tier, symbol: (window.D && D.crypto && D.crypto[0] && D.crypto[0].sym) || 'BTC' }) });
      closeM(); storeCkTier = null;
      toast('👑 ' + (r.tier || 'premium').toUpperCase() + ' active — paid with your ' + (method === 'cash' ? 'ONE Cash' : method) + ' balance', 'ok');
      if (typeof loadData === 'function') loadData();
      if (window.show) show('premium');
    } catch (e) { toast((e && e.message) || 'Payment failed', 'err'); }
  }
  function storeCheckout(tier) {
    storeCkTier = tier;
    try { if (window.ONE_FEATURES && ONE_FEATURES.play) ONE_FEATURES.play('send'); } catch (e) {}
    if (window.show) show('premium');
  }
  function mountStoreCheckout(tier) {
    const host = document.getElementById('pp-' + tier);
    if (!host || host.childElementCount) return;
    const p = ((premPlans || {}).plans || {})[tier];
    if (!p) return;
    loadPayPal(() => {
      if (!window.paypal) { host.innerHTML = '<div style="text-align:center;padding:10px;font-size:12px;color:var(--red)">PayPal is unreachable — try again shortly.</div>'; return; }
      try {
        paypal.Buttons({
          style: { layout: 'vertical', color: tier === 'pro' ? 'gold' : 'blue', shape: 'rect', label: 'pay', height: 42 },
          createOrder: (data, actions) => actions.order.create({
            purchase_units: [{ amount: { value: p.usd.toFixed(2), currency_code: 'USD' }, description: 'ONE ' + p.label + ' — 30 days', custom_id: 'PREMIUM-' + tier + '-' + (typeof SESSION_USER !== 'undefined' && SESSION_USER.id || '') }],
            application_context: { brand_name: 'ONE', user_action: 'PAY_NOW' }
          }),
          onApprove: async (data, actions) => {
            const order = await actions.order.capture();
            try {
              const r = await window.apiFetch('/premium/activate', { method: 'POST', body: JSON.stringify({ orderID: order.id || data.orderID, tier }) });
              if (window.toast) toast(r && r.active ? '👑 ' + p.label + ' activated — welcome aboard!' : 'Payment captured — activation pending review', r && r.active ? 'ok' : 'err');
            } catch (e) { if (window.toast) toast('Activation issue: ' + (e.message || 'contact support'), 'err'); }
            storeCkTier = null;
            renderPremium(host.closest('#C') || document.getElementById('C'));
          },
          onError: () => { if (window.toast) toast('PayPal error — try again', 'err'); },
        }).render('#pp-' + tier);
      } catch (e) { /* paypal not ready */ }
    });
  }
  function pay(tier) {
    // Store entry point: go to the storefront; SDK loads when the user hits Checkout
    storeCheckout(tier || 'plus');
  }
  async function maybeActivate(orderID, tier) {
    try { return await window.apiFetch('/premium/activate', { method: 'POST', body: JSON.stringify({ orderID, tier }) }); } catch (e) { return null; }
  }
  /* ================= MEDIA BUBBLES (chat rendering helpers) ================= */
  function bubbleMedia(m) {
    if (!m || !m.msgType || m.msgType === 'text') return esc2(m && m.text || '');
    // A locally staged data URL (just sent, or a sticker created in the picker)
    // renders on the very next paint — no round trip, no placeholder.
    const local = m._localUrl || (m.mediaData && String(m.mediaData).length > 40 ? String(m.mediaData) : '');
    if (m.msgType === 'voice') {
      const dur = m.mediaDur ? m.mediaDur + 's' : '';
      const local2 = m._localUrl || '';
      if (local2) return `<button onclick="ONE_FEATURES.playUrl('${local2}')" style="display:inline-flex;align-items:center;gap:9px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:9px 16px;cursor:pointer;font-size:13px;font-weight:700"><span style="font-size:15px">▶</span> 🎙️ Voice ${dur}</button>`;
      return `<button onclick="ONE_FEATURES.playVoice(${m.id || 0})" style="display:inline-flex;align-items:center;gap:9px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:9px 16px;cursor:pointer;font-size:13px;font-weight:700"><span style="font-size:15px">▶</span> 🎙️ Voice ${dur}</button>`;
    }
    if (m.msgType === 'image') {
      const cached = local || (m.id && mediaCache.get(m.id)) || '';
      if (cached) return `<img src="${cached}" data-mid="${m.id || ''}" style="max-width:232px;max-height:330px;border-radius:14px;display:block;cursor:zoom-in;box-shadow:0 4px 16px -8px rgba(0,0,0,.5);object-fit:cover" onclick="oneMediaLightbox(this.src)" alt="photo">`;
      if (m.id) { try { ONE_MEDIA.want(m.id); } catch (e) {} }
      // Frame + shimmer paint instantly; the hydrator swaps the real photo in.
      return `<div data-skel="${m.id || 0}" style="width:225px;height:168px;border-radius:14px;overflow:hidden;position:relative;background:linear-gradient(100deg,var(--raise-4) 28%,var(--raise-6) 50%,var(--raise-4) 72%);background-size:220% 100%;animation:oneShimmer 1.15s linear infinite;display:flex;align-items:center;justify-content:center"><img data-mid="${m.id || ''}" src="" alt="photo" style="width:100%;height:100%;object-fit:cover;display:none"><span data-spin style="position:absolute;font-size:22px;opacity:.5">🖼️</span></div>`;
    }
    return `<button onclick="ONE_FEATURES.dlFile(${m.id || 0},'${esc2(m.mediaName || 'file').replace(/'/g, '')}')" style="display:inline-flex;align-items:center;gap:9px;background:var(--raise-5);border:none;color:inherit;border-radius:100px;padding:9px 16px;cursor:pointer;font-size:13px;font-weight:700">📎 ${esc2(m.mediaName || 'Attachment')}</button>`;
  }
  async function playVoice(id) {
    // Cache-first: the background hydrator already pulled this attachment, so
    // playback starts immediately instead of waiting for a round trip.
    try {
      const hit = mediaCache.get(Number(id));
      if (hit) { playUrl(hit); return; }
      if (window.toast) toast('Loading voice note…');
      const r = await mediaFetch(id);
      if (!r) { toast('Could not load audio', 'err'); return; }
      const url = dataUrlOf(r);
      mediaCache.set(Number(id), url);
      mediaPatch(Number(id), url);
      playUrl(url);
    } catch (e) { toast('Playback failed', 'err'); }
  }
  /* ================= ONE SOUNDBOOST (EQ · Bass · 3D Spatial) ================= */
  /* ── ONE studio graph, built in exactly one place ─────────────────────────
     sbBuildGraph wires the whole chain — rumble strip → sub-bass → 10-band EQ →
     stereo widener → spatialiser → compressor → clarity lift → limiter → gain —
     for ANY AudioContext, from a plain spec. The live player calls it, and
     verify-soundboost.cjs renders the SAME function in an OfflineAudioContext and
     measures what comes out, so the proof cannot drift from the shipped chain. */
  /* The FIXED stages — the ones that are the same for every preset, so what a
     preset changes is tone and nothing else. They are what the purifier means
     by "purified": junk the ear never asked for, taken out of the signal before
     the listener's own tone choice has an opinion about it.

       · 30 Hz high-pass + 17.5 kHz low-pass: the rumble under a TV mix and the
         hiss above it. Neither carries programme material; both muddy or hiss.
       · 260 Hz −1.6 dB: the boxy region that makes speech sound like it is in
         a cardboard box on a phone speaker.
       · 6.6 kHz −3 dB (Q 2.2): sibilance — the hard "ss" and "tss" that reads
         as a CRACK on small drivers at volume. A narrow cut here is the single
         biggest "why does this sound cheap" fix for film and speech.
       · A slow 1.6:1 leveller before the fast compressor: it is what stops a
         quiet dialogue scene and a loud action scene arriving 20 dB apart — the
         "interruption" in volume between programmes, channels and ads. */
  function sbBuildGraph(ctx, spec) {
    const sp = spec || {};
    const bands = boost.bands;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 30; hp.Q.value = 0.7;
    const sub = ctx.createBiquadFilter(); sub.type = 'lowshelf'; sub.frequency.value = 55; sub.gain.value = sp.sub || 0;
    const mud = ctx.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 260; mud.Q.value = 0.9; mud.gain.value = -1.6;
    const deEss = ctx.createBiquadFilter(); deEss.type = 'peaking'; deEss.frequency.value = 6600; deEss.Q.value = 2.2; deEss.gain.value = -3;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9500; air.gain.value = 1.4;
    const lowpass = ctx.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 17500; lowpass.Q.value = 0.7;
    const leveller = ctx.createDynamicsCompressor();
    leveller.threshold.value = -18; leveller.knee.value = 18; leveller.ratio.value = 1.6;
    leveller.attack.value = 0.05; leveller.release.value = 0.6;
    const eq = bands.map((f, i) => {
      const b = ctx.createBiquadFilter();
      if (i === 0) { b.type = 'lowshelf'; b.frequency.value = f; }
      else if (i === bands.length - 1) { b.type = 'highshelf'; b.frequency.value = f; }
      else { b.type = 'peaking'; b.frequency.value = f; b.Q.value = 1.1; }
      b.gain.value = (sp.gains || [])[i] || 0;
      return b;
    });
    /* Mid/Side widener: outL = mid + side*w, outR = mid - side*w */
    const splitter = ctx.createChannelSplitter(2);
    const midGain = ctx.createGain(); midGain.gain.value = 1;
    const sideGain = ctx.createGain(); sideGain.gain.value = 1;
    const mL = ctx.createGain(); mL.gain.value = 0.5;
    const mR = ctx.createGain(); mR.gain.value = 0.5;
    const sL = ctx.createGain(); sL.gain.value = 0.5;
    const sR = ctx.createGain(); sR.gain.value = -0.5;
    const wL = ctx.createGain(); wL.gain.value = 0;
    const wR = ctx.createGain(); wR.gain.value = 0;
    const merger = ctx.createChannelMerger(2);
    splitter.connect(mL, 0); splitter.connect(mR, 1);
    mL.connect(midGain); mR.connect(midGain);
    splitter.connect(sL, 0); splitter.connect(sR, 1);
    sL.connect(sideGain); sR.connect(sideGain);
    const sumL = ctx.createGain(), sumR = ctx.createGain();
    midGain.connect(sumL); midGain.connect(sumR);
    sideGain.connect(wL); wL.connect(sumL);
    sideGain.connect(wR); wR.connect(sumR);
    sumL.connect(merger, 0, 0); sumR.connect(merger, 0, 1);
    const panner = ctx.createPanner ? ctx.createPanner() : null;
    if (panner) { panner.panningModel = 'HRTF'; if (panner.positionX) { panner.positionX.value = 0; panner.positionZ.value = 1; } else panner.setPosition(0, 0, 1); }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24; comp.knee.value = 30; comp.ratio.value = 3;
    const clarity = ctx.createBiquadFilter(); clarity.type = 'peaking'; clarity.frequency.value = 2800; clarity.Q.value = 0.8; clarity.gain.value = 2.5;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = 0.002; limiter.release.value = 0.12;
    const gain = ctx.createGain(); gain.gain.value = 1.0;
    let last = hp;
    hp.connect(sub); last = sub;
    eq.forEach(b => { last.connect(b); last = b; });
    last.connect(mud); last = mud;              // de-box the mids
    last.connect(deEss); last = deEss;          // the crack / hardness
    last.connect(splitter); last = merger;
    if (panner) { last.connect(panner); last = panner; }
    last.connect(leveller); last = leveller;    // programme levels, not jumps
    last.connect(comp); last = comp;
    last.connect(clarity); last = clarity;      // speech intelligibility
    last.connect(air); last = air;              // openness, not brightness
    last.connect(lowpass); last = lowpass;      // hiss above 17.5 kHz
    last.connect(limiter); last = limiter;
    last.connect(gain); gain.connect(ctx.destination);
    const G = { input: hp, output: gain, hp: hp, sub: sub, eq: eq, panner: panner,
                mud: mud, deEss: deEss, air: air, lowpass: lowpass, leveller: leveller,
                widener: { input: splitter, midGain: midGain, sideGain: sideGain, wL: wL, wR: wR, output: merger },
                comp: comp, clarity: clarity, limiter: limiter, gain: gain };
    sbApplySpec(G, sp);
    return G;
  }
  /* Push a spec into a built graph — the ONE place preset values reach audio. */
  function sbApplySpec(G, spec) {
    if (!G) return;
    const sp = spec || {};
    const g = sp.gains || [];
    G.eq.forEach((b, i) => { b.gain.value = g[i] || 0; });
    G.sub.gain.value = sp.sub || 0;
    const rad = ((sp.depth || 40) / 100) * 0.9;
    if (G.panner) { if (G.panner.positionX) { G.panner.positionZ.value = 1 - rad; G.panner.positionX.value = rad * 0.3; } else G.panner.setPosition(rad * 0.3, 0, 1 - rad); }
    const w = (sp.width || 0) / 100;
    if (G.widener) { G.widener.wL.gain.value = w; G.widener.wR.gain.value = -w; }
  }
  /* The preset names live in ONE map, so the picker on ONE TV / ONE Music, the
     studio page and the quick chips can never disagree about what a preset is
     called. */
  const SB_LABEL = { flat: '♩ Flat', bass: '🔊 Bass', rock: '🎸 Rock', pop: '🌟 Pop', vocal: '🎙 Vocal', treble: '✨ Treble', electronic: '🎹 Electro', hiphop: '🎤 Hip-Hop', jazz: '🎷 Jazz', classical: '🎻 Classical', rnb: '💜 R&B', party: '🎉 Party', cinema: '🎬 Cinema', night: '🌙 Night', podcast: '🎧 Podcast' };
  const sbName = p => SB_LABEL[p] || (String(p || '').charAt(0).toUpperCase() + String(p || '').slice(1));
  /* Honest purifier status. A cross-origin stream that refuses CORS cannot be
     read by Web Audio at all — routing it through the chain would output
     SILENCE, so the player keeps the native path. The old UI said "purified"
     regardless, which is exactly how a working feature reads as a broken one:
     the user was told the sound was processed while hearing the raw stream. */
  function sbStatus(){
    if (!boost.isPurifyOn()) return '🔇 Purifier OFF';
    try {
      const el = document.getElementById('tvPlayer') || document.getElementById('oneGlobalAudio');
      if (el && el.__onePurifyDirect === '1') return '🔈 Direct sound — this stream blocks processing';
    } catch (e) {}
    return '🔊 Purifier ON';
  }
  /* ONE SoundBoost, right on the TV and music page: a dropdown instead of
     fifteen chips, with the viewer's favourites lifted to the top of it and a
     star to add the current preset. Tuning the sound must not mean leaving what
     you are watching. */
  function tvSbBar() {
    try {
      const saved = JSON.parse(ONE_STORE.getItem('one_sb') || '{}');
      if (saved && saved.preset && boost.presets[saved.preset]) boost.preset = saved.preset;
    } catch (e) {}
    const cur = boost.preset || 'flat';
    const favs = boost.favList();
    const rest = Object.keys(boost.presets).filter(p => favs.indexOf(p) < 0);
    const opt = p => '<option value="' + p + '"' + (p === cur ? ' selected' : '') + '>' + sbName(p) + '</option>';
    const isFav = favs.indexOf(cur) >= 0;
    return '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;padding:9px 12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px">' +
      '<span style="font-size:9.5px;font-weight:800;letter-spacing:1.2px;color:var(--text3);text-transform:uppercase">🎛 ONE SoundBoost</span>' +
      '<select onchange="ONE_FEATURES.sbSet(this.value)" title="SoundBoost preset — applies to TV, radio and music instantly" style="flex:1;min-width:150px;max-width:280px;border-radius:100px;padding:7px 12px;font-size:12px;font-weight:700;font-family:inherit;background:var(--bg2);color:var(--text);border:1px solid rgba(10,80,180,.35);cursor:pointer">' +
        (favs.length ? '<optgroup label="⭐ Your favourites">' + favs.map(opt).join('') + '</optgroup>' : '') +
        '<optgroup label="All presets">' + rest.map(opt).join('') + '</optgroup>' +
      '</select>' +
      '<button onclick="ONE_FEATURES.sbFavToggle()" title="' + (isFav ? 'Remove this preset from favourites' : 'Add this preset to favourites') + '" style="border:1px solid ' + (isFav ? 'rgba(250,204,21,.55)' : 'var(--bg4)') + ';background:' + (isFav ? 'rgba(250,204,21,.14)' : 'transparent') + ';color:' + (isFav ? '#FACC15' : 'var(--text2)') + ';border-radius:100px;padding:7px 12px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit">' + (isFav ? '⭐ Favourited' : '☆ Add to favourites') + '</button>' +
      (favs.filter(p => p !== cur).length ? '<span style="display:flex;gap:5px;flex-wrap:wrap">' + favs.filter(p => p !== cur).slice(0, 5).map(p => '<button onclick="ONE_FEATURES.sbSet(\'' + p + '\')" title="Your favourite preset" style="border:1px solid var(--bg4);background:transparent;color:var(--text3);border-radius:100px;padding:5px 10px;font-size:10.5px;font-weight:700;cursor:pointer;font-family:inherit">' + sbName(p) + '</button>').join('') + '</span>' : '') +
      '<span style="font-size:10px;color:var(--text3);margin-left:auto">' + sbStatus() + '</span>' +
      '</div>';
  }
  const boost = {
    ctx: null, src: null, chain: null, attached: null,
    eq: [], sub: null, panner: null, comp: null, gain: null,
    hp: null, limiter: null, clarity: null,
    widener: null, on: false, preset: 'flat', depth: 40, strength: 1,
    bands: [31,62,125,250,500,1000,2000,4000,8000,16000],
    gains: null, width: 0, spatial: 'room', mode: 'off', /* off | purify | direct */
    /* The presets the viewer starred, stored by key so a renamed preset cannot
       leave a favourite pointing at nothing. */
    fav: (function () { try { const v = JSON.parse(ONE_STORE.getItem('one_sb_fav') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } })(),
    presets: {
      flat:       { gains:[0,0,0,0,0,0,0,0,0,0],       depth:40, width:0,  sub:0 },
      bass:       { gains:[8,7,5,2,0,0,0,0,0,0],        depth:55, width:15, sub:4 },
      rock:       { gains:[6,5,3,0,-1,1,3,5,5,4],       depth:60, width:55, sub:3 },
      pop:        { gains:[-1,1,3,4,3,0,-1,-1,1,2],     depth:45, width:35, sub:1 },
      vocal:      { gains:[-3,-2,0,2,4,5,4,2,0,-1],     depth:35, width:10, sub:0 },
      treble:     { gains:[0,0,0,0,0,1,3,6,7,7],        depth:40, width:30, sub:0 },
      electronic: { gains:[7,6,2,0,-2,1,1,3,5,5],       depth:75, width:65, sub:5 },
      hiphop:     { gains:[9,8,4,1,0,0,1,2,2,1],        depth:55, width:25, sub:6 },
      jazz:       { gains:[3,2,0,1,1,1,2,3,4,3],        depth:50, width:50, sub:1 },
      classical:  { gains:[3,2,0,0,0,0,-1,-1,0,2],      depth:85, width:75, sub:1 },
      rnb:        { gains:[7,6,3,1,0,1,1,2,2,0],        depth:50, width:30, sub:4 },
      party:      { gains:[7,6,3,1,0,0,1,3,4,3],        depth:70, width:45, sub:4 },
      cinema:     { gains:[6,5,2,0,0,1,2,3,4,4],        depth:90, width:80, sub:4 },
      night:      { gains:[-4,-2,0,1,2,3,2,0,-2,-4],    depth:20, width:0,  sub:0 },
      podcast:    { gains:[-6,-4,0,3,5,5,4,2,0,-1],     depth:15, width:0,  sub:0 },
    },
    ensure() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.graph = sbBuildGraph(this.ctx, this.spec());
      this.eq = this.graph.eq; this.sub = this.graph.sub; this.panner = this.graph.panner;
      this.widener = this.graph.widener; this.comp = this.graph.comp; this.clarity = this.graph.clarity;
      this.limiter = this.graph.limiter; this.gain = this.graph.gain; this.hp = this.graph.hp;
      this.mud = this.graph.mud; this.deEss = this.graph.deEss; this.air = this.graph.air;
      this.lowpass = this.graph.lowpass; this.leveller = this.graph.leveller;
      this.apply();
    },
    attach(el) {
      /* already riding this exact element: nothing to re-wire (a second
         createMediaElementSource on the same node throws, and the sound stops) */
      if (!el || (this.attached === el && this.on)) return this.on === true;
      this.ensure();
      try { if (this.src) { try { this.src.disconnect(); } catch (e) {} this.src = null; } } catch (e) {}
      try {
        this.ctx.resume && this.ctx.resume();
        this.src = this.ctx.createMediaElementSource(el);
        // the shared chain, already wired and terminated at the destination
        this.src.connect(this.graph.input);
        this.attached = el; this.on = true; this.mode = 'purify';
        this.apply();
        return true;
      } catch (e) { return false; }
    },
    /* What the engine should be playing right now: the preset's band gains,
       the reader's own EQ override, depth scaled by the strength dial, width. */
    spec() {
      const p = this.presets[this.preset] || this.presets.flat;
      return { gains: this.gains || p.gains,
               sub: p.sub || 0,
               depth: (p.depth || 40) * (this.strength == null ? 1 : this.strength),
               width: this.width != null ? this.width : (p.width || 0) };
    },
    apply() {
      if (!this.ctx || !this.graph) return;
      sbApplySpec(this.graph, this.spec());
    },
    setPreset(name, strength) {
      this.preset = name; this.strength = (strength == null ? 1 : strength);
      this.gains = null; // follow the preset again
      const p = this.presets[name] || this.presets.flat;
      this.width = p.width || 0;
      ONE_STORE.setItem('one_sb', JSON.stringify({ preset: name, strength: this.strength, width: this.width }));
      this.apply();
    },
    /* The viewer's own shortlist. Favourites lead the picker on ONE TV and ONE
       Music, so the tuning they actually watch with is one tap from the stage. */
    favList() { return (this.fav || []).filter(p => !!this.presets[p]); },
    favToggle(name) {
      const p = name || this.preset;
      if (!this.presets[p]) return false;
      const i = (this.fav || []).indexOf(p);
      if (i >= 0) this.fav.splice(i, 1); else this.fav.push(p);
      try { ONE_STORE.setItem('one_sb_fav', JSON.stringify(this.fav)); } catch (e) {}
      return i < 0;                       // true = it was added
    },
    detach() {
      try { if (this.src) { try { this.src.disconnect(); } catch (e) {} this.src = null; } } catch (e) {}
      this.attached = null; this.on = false; this.mode = 'off';
    },
    isPurifyOn() { try { return ONE_STORE.getItem('one_purify_v2') !== '0'; } catch (e) { return true; } },
    setPurify(v) { try { ONE_STORE.setItem('one_purify_v2', v ? '1' : '0'); } catch (e) {} if (!v) this.detach(); toast(v ? '🔊 Sound Purifier ON — every stream it can read is tuned' : '🔇 Purifier OFF', v ? 'ok' : 'err'); },
  };
  function sbRender(el) {
    const saved = JSON.parse(ONE_STORE.getItem('one_sb') || '{}');
    boost.preset = saved.preset || 'flat'; boost.strength = saved.strength == null ? 1 : saved.strength;
    const cur = boost.preset;
    const trialLeft = 0; // every account is fully unlocked — nothing here is metered
    el.innerHTML = `
      <h3 id="sbStudio" style="font-size:18px;font-weight:700;margin-bottom:4px">${ic('music',18,'url(#dgB)',1.9)} ONE SoundBoost</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:16px">True 3D spatial engine · 10-band studio EQ · sub-bass · stereo widening — tunes TV, radio, calls & voice notes</div>
      <div class="card" style="margin-bottom:14px;background:linear-gradient(135deg,rgba(10,80,180,0.10),rgba(226,24,54,0.06));border-color:rgba(10,80,180,0.35)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="flex:1;min-width:200px">
            <div style="font-size:13.5px;font-weight:800">✨ ONE Sound Purifier <span style="font-size:9px;font-weight:800;background:var(--grad1);color:#fff;padding:2px 8px;border-radius:100px;letter-spacing:1px">AUTO · ON</span></div>
            <div style="font-size:11px;color:var(--text2);margin-top:3px">Strips the rumble under 30 Hz and the hiss above 17.5 kHz, takes out the boxy 260 Hz mud, notches the 6.6 kHz hardness that reads as a crack on phone speakers, smoothes the level jump between a quiet scene and a loud one, lifts voice clarity, then studio-limits the peaks. Auto-engages on TV &amp; Music.</div>
            <div style="font-size:10px;color:var(--text3);margin-top:5px">Status: ${sbStatus()}${boost.isPurifyOn() ? ' — a station that blocks cross-origin playback keeps its own sound; ONE says so rather than pretending.' : ''}</div>
          </div>
          <button class="btn btn-sm ${boost.isPurifyOn() ? '' : 'btn-outline'}" onclick="ONE_FEATURES.purifyToggle()">${boost.isPurifyOn() ? '🔊 Purifier ON' : '🔇 Purifier OFF'}</button>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <div style="font-size:13px;font-weight:700;margin-bottom:10px">🎛 Tuning presets <span style="font-weight:400;color:var(--text3)">— studio-tuned, 3D-widened</span></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-bottom:10px">
          ${Object.keys(boost.presets).map(p => `<button class="btn btn-sm ${cur === p ? '' : 'btn-outline'}" onclick="ONE_FEATURES.sbSet('${p}')" style="border-radius:12px;font-size:12px;${cur === p ? 'background:var(--grad1);border:none;color:#fff' : ''}">${sbName(p)}${boost.favList().indexOf(p) >= 0 ? ' ⭐' : ''}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
          <button class="btn btn-sm ${boost.favList().indexOf(cur) >= 0 ? '' : 'btn-outline'}" onclick="ONE_FEATURES.sbFavToggle()">${boost.favList().indexOf(cur) >= 0 ? '⭐ Favourited' : '☆ Add to favourites'}</button>
          <span style="font-size:11px;color:var(--text3)">${boost.favList().length ? 'Your favourites: ' + boost.favList().map(sbName).join(' · ') : 'Star the presets you use — they lead the picker on ONE TV &amp; ONE Music.'}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <div style="font-size:12px;font-weight:600">🎚 10-band EQ</div>
          <button class="btn btn-sm btn-outline" style="font-size:10px;padding:3px 10px" onclick="ONE_FEATURES.sbResetEq()">Reset</button>
        </div>
        <div style="display:flex;gap:6px;justify-content:space-between;align-items:flex-end;margin-bottom:4px">
          ${boost.bands.map((f, i) => `<div style="flex:1;text-align:center"><input type="range" min="-12" max="12" step="1" value="${((boost.gains || boost.presets[boost.preset].gains)[i]) || 0}" style="width:100%;accent-color:var(--accent);writing-mode:vertical-lr;direction:rtl" oninput="ONE_FEATURES.sbEq(${i},this.value)"><div style="font-size:8px;color:var(--text3)">${f >= 1000 ? (f/1000)+'k' : f}</div></div>`).join('')}
        </div>
        <div style="font-size:12px;font-weight:600;margin:10px 0 6px">3D Depth <span style="color:var(--text3);font-weight:400">— HRTF room size</span></div>
        <input type="range" min="0" max="100" value="${Math.round((boost.presets[cur].depth) * (boost.strength ?? 1))}" style="width:100%;accent-color:var(--accent)" oninput="ONE_FEATURES.sbDepth(this.value)">
        <div style="font-size:12px;font-weight:600;margin:10px 0 6px"> ↔ Stereo Width <span style="color:var(--text3);font-weight:400">— outside-the-headstage widener</span></div>
        <input type="range" min="0" max="100" value="${boost.width || 0}" style="width:100%;accent-color:var(--accent3)" oninput="ONE_FEATURES.sbWidth(this.value)">
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <button class="btn btn-sm" onclick="ONE_FEATURES.sbAttachRadio()">📻 Boost Radio</button>
          <button class="btn btn-sm btn-outline" onclick="ONE_FEATURES.sbAttachTv()">📺 Boost TV</button>
        </div>
        <div style="font-size:10px;color:var(--text3);margin-top:8px">Tap Boost while something plays — the engine wires itself into the player in real time.</div>
      </div>
      <div class="card" style="margin-bottom:14px">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px">👑 SoundBoost Pro</div>
        ${trialLeft ? `<div style="font-size:12px;color:var(--green);font-weight:600;margin-bottom:8px">✓ Trial active — ${trialLeft} day${trialLeft === 1 ? '' : 's'} left</div>` : ''}
        <ul style="margin:0 0 12px 16px;padding:0;font-size:12px;color:var(--text2);line-height:1.9">
          <li>12-band studio EQ + sub-bass extension below 60Hz</li>
          <li>Per-channel sound profiles saved automatically</li>
          <li>Night-compression boost — whispers loud, bangs soft</li>
          <li>Voice Clarity AI for calls and voice notes</li>
        </ul>
        ${trialLeft
          ? '<div style="font-size:11px;color:var(--text3)">Included in ONE+ and Pro plans — manage them in ONE Premium.</div>'
          : '<div style="font-size:11px;color:var(--text3)">Included for every account — there is no trial, plan or upgrade anywhere in ONE.</div>'}
      </div>`;
  }
  // Force-attach the studio chain to whatever is playing RIGHT NOW so preset
  // and EQ changes take effect immediately (fixes "EQ doesn't affect TV/Music").
  function sbAutoBoost() {
    const el = document.getElementById('tvPlayer') || document.getElementById('oneGlobalAudio');
    if (!el || !document.body.contains(el)) return;
    const url = el.currentSrc || el.src || '';
    if (!url) return;
    if (url.startsWith('blob:')) { boost.attach(el); return; } // MSE/hls.js — always safe
    corsProbe(url).then(ok => { if (ok && boost.isPurifyOn() && document.body.contains(el)) boost.attach(el); }).catch(() => {});
  }
  function sbSet(p) {
    boost.setPreset(p, boost.strength ?? 1);
    play('send');
    sbAutoBoost();
    sbRepaint();
  }
  /* Repaint whichever SoundBoost surface is actually on screen. The studio page
     carries the #sbStudio marker, and the TV / music page carries #tvSbHost; a
     preset change must never repaint the OTHER one (it used to: picking an EQ
     chip on ONE TV replaced the guide with the studio panel), and it must never
     re-render the guide itself, which would re-attach the video and restart the
     stream because the sound changed. */
  function sbRepaint() {
    const host = document.getElementById('tvSbHost');
    if (host) host.innerHTML = tvSbBar();
    if (document.getElementById('sbStudio')) sbRender(document.getElementById('C'));
  }
  function sbFavToggle() {
    const added = boost.favToggle(boost.preset);
    if (window.toast) toast(added ? '⭐ ' + sbName(boost.preset) + ' saved to your favourites' : '☆ ' + sbName(boost.preset) + ' removed from favourites', 'ok');
    sbRepaint();
  }
  function sbDepth(v) { boost.strength = Math.max(0, Math.min(1.5, v / (boost.presets[boost.preset].depth || 40))); boost.setPreset(boost.preset, boost.strength); sbAutoBoost(); }
  function sbEq(i, v) { if (!boost.gains) boost.gains = [...(boost.presets[boost.preset].gains)]; boost.gains[i] = +v; if (boost.ctx) boost.apply(); else sbAutoBoost(); }
  function sbResetEq() { boost.gains = null; if (boost.ctx) boost.apply(); else sbAutoBoost(); sbRender(document.getElementById('C')); }
  function sbWidth(v) { boost.width = +v; if (boost.ctx) boost.apply(); else sbAutoBoost(); ONE_STORE.setItem('one_sb', JSON.stringify({ preset: boost.preset, strength: boost.strength, width: boost.width })); }
  function purifyToggle() {
    const v = !boost.isPurifyOn();
    boost.setPurify(v);
    toast(v ? '✨ Sound Purifier ON — rumble, hiss and hardness filtered out' : 'Sound Purifier off', v ? 'ok' : '');
    sbRender(document.getElementById('C'));
  }
  function sbAttachRadio() {
    const el = document.getElementById('oneGlobalAudio');
    if (!el) { toast('Start a station first — it now plays everywhere', 'err'); return; }
    const ok = boost.attach(el);
    toast(ok ? 'SoundBoost ON 🎧' : 'Could not attach — play a station first', ok ? 'ok' : 'err');
  }
  function sbAttachTv() {
    const el = document.getElementById('tvPlayer');
    if (!el) { toast('Start a TV channel first', 'err'); return; }
    const ok = boost.attach(el);
    toast(ok ? 'SoundBoost ON 🎧' : 'Could not attach — start playback first', ok ? 'ok' : 'err');
  }
  /* ================= SOUND PURIFIER — always-on, every device =================
     Auto-attaches the studio chain (rumble strip → EQ → widener → limiter) to
     TV & radio playback. CORS-safe: a media element whose stream lacks CORS
     headers outputs SILENCE through Web Audio, so we probe first and keep the
     native path when a station forbids processing. hls.js feeds MSE (blob:
     source) which is always same-origin, so TV via hls.js is always safe. */
  async function corsProbe(url) {
    try { const r = await fetch(url, { mode: 'cors', method: 'GET', headers: { Range: 'bytes=0-1' }, signal: _tSig(4000) }); return r.type === 'cors' && (r.ok || r.status === 206 || r.status === 416); } catch (e) { return false; }
  }
  async function purifyAudioEl(el) {
    try {
      if (!boost.isPurifyOn() || !el || el.__onePurifyApplied) return;
      const url = el.currentSrc || el.src || '';
      if (!url) return;
      const viaMse = url.startsWith('blob:'); // hls.js / MSE — same-origin, always safe
      let safe = viaMse || (await corsProbe(url));
      if (!safe) { el.__onePurifyDirect = '1'; return; } // keep native audio path
      el.__onePurifyApplied = '1';
      const tryAttach = () => {
        if (!document.body.contains(el)) return;              // element replaced
        if (el.readyState < 2 || el.paused) { setTimeout(tryAttach, 600); return; }
        boost.attach(el);
      };
      tryAttach();
    } catch (e) {}
  }
  async function purifyAuto(kind) {
    try {
      const el = document.getElementById(kind === 'tv' ? 'tvPlayer' : 'oneGlobalAudio');
      if (el) purifyAudioEl(el);
    } catch (e) {}
  }
  function sbStartTrial() {
    ONE_STORE.setItem('one_sb_trial', String(Date.now()));
    toast('SoundBoost Pro trial started — 30 days free 👑', 'ok');
    play('connect');
    sbRender(document.getElementById('C'));
  }
  /* The studio chain, exposed for its proof harness: verify-soundboost.cjs
     renders THESE nodes offline and measures the output of every preset. */
  window.ONE_SB = { build: sbBuildGraph, apply: sbApplySpec, presets: boost.presets, bands: boost.bands, boost: boost };
  /* ================= OFFLINE DOWNLOADS (IndexedDB device library) ================= */
  const DL_DB = 'one-offline';
  function dlDb() {
    return new Promise((res, rej) => {
      const rq = indexedDB.open(DL_DB, 1);
      rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('media')) { const os = db.createObjectStore('media', { keyPath: 'id' }); os.createIndex('savedAt', 'savedAt'); } };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
  }
  async function dlPut(item) {
    const db = await dlDb();
    return new Promise((res, rej) => { const tx = db.transaction('media', 'readwrite'); tx.objectStore('media').put(item); tx.oncomplete = () => { db.close(); res(true); }; tx.onerror = () => { db.close(); rej(tx.error); }; });
  }
  async function dlAll() {
    try {
      const db = await dlDb();
      return await new Promise((res, rej) => { const rq = db.transaction('media').objectStore('media').getAll(); rq.onsuccess = () => { db.close(); res((rq.result || []).sort((a, b) => b.savedAt - a.savedAt)); }; rq.onerror = () => { db.close(); rej(rq.error); }; });
    } catch (e) { return []; }
  }
  async function dlGet(id) {
    const db = await dlDb();
    return new Promise((res, rej) => { const rq = db.transaction('media').objectStore('media').get(id); rq.onsuccess = () => { db.close(); res(rq.result || null); }; rq.onerror = () => { db.close(); rej(rq.error); }; });
  }
  async function dlDelete(id) {
    const db = await dlDb();
    return new Promise((res, rej) => { const tx = db.transaction('media', 'readwrite'); tx.objectStore('media').delete(id); tx.oncomplete = () => { db.close(); res(true); }; tx.onerror = () => { db.close(); rej(tx.error); }; });
  }
  let dlSeq = 0;
  async function dlSaveBlob(blob, meta) {
    try {
      const id = 'dl' + Date.now() + (dlSeq++);
      const item = Object.assign({ id, blob, savedAt: Date.now(), kind: 'tv', title: 'Saved media', source: 'ONE', size: blob.size, dur: null }, meta || {});
      await dlPut(item);
      if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
      toast('💾 Saved to Offline Downloads — plays anytime, no internet', 'ok');
      play('send');
      return id;
    } catch (e) { toast('Could not save offline: ' + ((e && e.name) || 'storage error'), 'err'); return null; }
  }
  async function dlSaveFromUrl(url, meta) {
    try {
      toast('Downloading for offline…');
      const r = await fetch(url, { mode: 'cors' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const blob = await r.blob();
      return await dlSaveBlob(blob, meta);
    } catch (e) {
      toast("This stream blocks direct saving — use Record instead", 'err');
      return null;
    }
  }
  function dlBytes(n) { if (n == null) return ''; if (n > 1073741824) return (n / 1073741824).toFixed(1) + ' GB'; if (n > 1048576) return Math.round(n / 1048576) + ' MB'; return Math.max(1, Math.round(n / 1024)) + ' KB'; }
  async function dlPlay(id) {
    const it = await dlGet(id);
    if (!it || !it.blob) { toast('Saved item missing', 'err'); return; }
    const url = URL.createObjectURL(it.blob);
    if (window.show) window.show('tv');
    if (it.kind === 'radio') { try { tvSetMode('radio'); } catch (e) {} }
    setTimeout(() => {
      let el = null;
      if (it.kind === 'radio') { el = oneGlobalAudio(); radioState = { station: { slug: 'offline', name: it.title || 'Saved audio', url: '' }, playing: true }; renderMiniPlayer(); }
      else el = document.getElementById('tvPlayer');
      if (el) { try { el.pause(); } catch (e) {} el.src = url; el.play().catch(() => {}); toast('▶ ' + it.title + ' (offline)', 'ok'); }
      else playUrl(url);
    }, 700);
  }
  async function dlExport(id) {
    const it = await dlGet(id);
    if (!it) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(it.blob);
    a.download = 'ONE-' + (it.title || 'media').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.' + ((it.blob.type || '').includes('mp4') ? 'mp4' : 'webm');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function dlWipe() {
    if (!confirm('Delete every saved download on this device?')) return;
    const items = await dlAll();
    for (const i of items) await dlDelete(i.id);
    toast('Library cleared', 'ok');
    dlRender();
  }
  async function dlRender(el) {
    el = el || document.getElementById('C');
    el.innerHTML = '<div class="loader"><div class="spin"></div></div>';
    const items = await dlAll();
    let est = null;
    try { est = await navigator.storage.estimate(); } catch (e) {}
    let persisted = false;
    try { persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false; } catch (e) {}
    const tvs = items.filter(i => i.kind !== 'radio'), mus = items.filter(i => i.kind === 'radio');
    const row = (i) => `<div class="card" style="margin-bottom:8px;display:flex;align-items:center;gap:12px">
      <div style="width:44px;height:44px;border-radius:12px;background:${i.kind === 'radio' ? 'var(--grad2)' : 'var(--grad1)'};display:flex;align-items:center;justify-content:center;font-size:19px;flex-shrink:0">${i.kind === 'radio' ? '🎵' : '📺'}</div>
      <div class="li-info"><div class="li-name">${esc(i.title || 'Saved media')}</div><div style="font-size:11px;color:var(--text3)">${esc(i.source || 'ONE')}${i.dur ? ' · ' + Math.floor(i.dur / 60) + ':' + String(i.dur % 60).padStart(2, '0') : ''} · ${dlBytes(i.size)} · ${new Date(i.savedAt).toLocaleDateString()}</div></div>
      <button class="btn btn-sm" onclick="ONE_FEATURES.dlPlay('${i.id}')">▶ Play</button>
      <button class="btn btn-sm btn-outline" onclick="ONE_FEATURES.dlExport('${i.id}')" title="Save to device file">⬇</button>
      <button class="btn btn-sm btn-red" onclick="ONE_FEATURES.dlDelete('${i.id}')">🗑</button>
    </div>`;
    const grp = (label, arr, empty) => `<div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin:14px 0 8px">${label}</div>` + (arr.length ? arr.map(row).join('') : `<div style="font-size:12px;color:var(--text3);padding:8px 0 14px">${empty}</div>`);
    el.innerHTML = `
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">${ic('downloads', 18, 'url(#dgA)', 1.9)} Offline Downloads</h3>
      <div style="font-size:11px;color:var(--text3);margin-bottom:14px">Your device library — saved TV recordings and music play instantly with zero internet${persisted ? ' · protected from auto-cleanup ✓' : ''}</div>
      <div class="card" style="margin-bottom:6px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-size:12.5px;font-weight:700">📦 Device storage</div>
          <div style="font-size:11.5px;color:var(--text3)">${est && est.usage != null ? dlBytes(est.usage) + ' used' + (est.quota ? ' of ~' + dlBytes(est.quota) + ' available' : '') : 'not reported'}</div>
        </div>
        ${est && est.quota ? `<div style="height:6px;border-radius:3px;background:var(--bg4);margin-top:10px;overflow:hidden"><div style="height:100%;width:${Math.max(1, Math.min(100, (est.usage / est.quota) * 100)).toFixed(1)}%;background:var(--grad1);border-radius:3px"></div></div>` : ''}
        <div style="font-size:10.5px;color:var(--text3);margin-top:8px">Tip: tap ⏺ Record on ONE TV to capture live moments, or 💾 Save on a radio station to keep the audio for offline play.</div>
      </div>
      ${grp('📺 TV recordings', tvs, 'No saved TV yet — open ONE TV and tap ⏺ Record while watching.')}
      ${grp('🎵 Music & radio', mus, 'No saved audio yet — tune a station in ONE Live → Radio and tap 💾 Save.')}
      ${items.length ? `<button class="btn btn-red" onclick="ONE_FEATURES.dlWipe()">🗑 Clear entire library</button>` : ''}`;
  }
  /* ================= REPLY & FORWARD (double-click / right-click a bubble) ================= */
  let replyCtx = null;   // { convId, msgId, author, snippet } shown in the composer quote bar
  let fwdCtx = null;     // { convId, msg } being forwarded
  function msgById(convId, msgId) {
    const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
    const conv = convs.find(c => String(c.id) === String(convId) || String(c.pin) === String(convId));
    if (!conv) return null;
    const m = (conv.messages || []).find(x => String(x.id) === String(msgId));
    return m ? { conv, m } : null;
  }
  function snippetOf(m) {
    if (m.deleted) return '🚫 This message was deleted';
    let s = (m.text || '').trim();
    if (m.msgType === 'voice') s = '🎙️ Voice note';
    else if (m.msgType === 'image') s = '🖼️ Photo' + (m.mediaName ? ': ' + m.mediaName : '');
    else if (m.msgType === 'file') s = '📎 ' + (m.mediaName || 'File');
    return (s || 'Message').slice(0, 120);
  }
  function replyStart(convId, msgId) {
    const hit = msgById(convId, msgId); if (!hit) return;
    const bar = document.getElementById('rxBar'); if (bar) bar.remove();
    replyCtx = { convId: String(hit.conv.id), msgId: hit.m.id, author: hit.m.from === 'me' ? 'You' : hit.conv.name, snippet: snippetOf(hit.m) };
    if (window.show) show('pinping');
    setTimeout(() => { const i = document.getElementById('pinInput'); if (i) i.focus(); }, 60);
  }
  function replyCancel() {
    replyCtx = null;
    const bar = document.getElementById('replyBar'); if (bar) bar.remove();
    if (window.show) show('pinping');
  }
  // one-shot consume for sendPinMsg (dashboard scope cannot see replyCtx)
  function replyTake() {
    const r = replyCtx; replyCtx = null;
    const bar = document.getElementById('replyBar'); if (bar) bar.remove();
    return r;
  }
  function replyBarHtml() {
    if (!replyCtx) return '';
    return `<div id="replyBar" style="display:flex;align-items:center;gap:8px;background:rgba(10,80,180,0.10);border:1px solid rgba(10,80,180,0.25);border-radius:10px;padding:6px 10px;margin-bottom:6px">
      <div style="flex:1;min-width:0"><div style="font-size:10px;font-weight:700;color:var(--accent)">${esc(replyCtx.author)} ↩</div><div style="font-size:11px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(replyCtx.snippet)}</div></div>
      <button onclick="ONE_FEATURES.replyCancel()" style="background:none;border:none;color:var(--text3);cursor:pointer;font-size:14px">✕</button>
    </div>`;
  }
  function replyCurrent(convId, msgId) { const hit = msgById(convId, msgId); if (hit && window.selectedConv !== undefined) window.selectedConv = hit.conv.id; if (window.show) show('pinping'); }
  function forwardCurrent(convId, msgId) { const hit = msgById(convId, msgId); if (hit) { window.selectedConv = hit.conv.id; forwardOpen(convId, msgId); } }
  async function copyMsg(convId, msgId) {
    const bar = document.getElementById('rxBar'); if (bar) bar.remove();
    const hit = msgById(convId, msgId); if (!hit) return;
    const t = (hit.m.text || '').trim();
    try { await navigator.clipboard.writeText(t); if (window.toast) toast('Copied to clipboard 📋'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); if (window.toast) toast('Copied to clipboard 📋'); } catch (e2) { if (window.toast) toast('Copy failed', 'err'); }
      ta.remove();
    }
  }
  async function deleteMsg(convId, msgId, scope) {
    const hit = msgById(convId, msgId); if (!hit) return;
    const bar = document.getElementById('rxBar'); if (bar) bar.remove();
    if (scope === 'purge' && window.openM) {
      const mine = !!(hit.m && hit.m.from === 'me');
      openM(`<div class="modal" style="max-width:330px;width:90%;text-align:center"><h3 style="margin-bottom:8px">Remove this message?</h3><p style="font-size:12.5px;color:var(--text3);margin-bottom:16px;line-height:1.6">${mine?'The “🚫 This message was deleted” placeholder is removed from BOTH sides for good.':'It disappears from YOUR chat — the other person keeps their own copy.'}</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn btn-outline" onclick="closeM()">Cancel</button><button class="btn btn-red" onclick="closeM();ONE_FEATURES.deleteMsgApply('${esc(String(convId))}',${msgId},'purge')">Remove</button></div></div>`);
    } else if (scope === 'all' && window.openM) {
      openM(`<div class="modal" style="max-width:320px;width:90%;text-align:center"><h3 style="margin-bottom:8px">Delete for everyone?</h3><p style="font-size:12px;color:var(--text3);margin-bottom:16px">Everyone in this chat will see “🚫 This message was deleted”.</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn btn-outline" onclick="closeM()">Cancel</button><button class="btn btn-red" onclick="closeM();ONE_FEATURES.deleteMsgApply('${esc(String(convId))}',${msgId},'all')">Delete</button></div></div>`);
    } else { await deleteMsgApply(convId, msgId, scope); }
  }
  async function deleteMsgApply(convId, msgId, scope) {
    const hit = msgById(convId, msgId); if (!hit) return;
    if (scope === 'purge') {
      const convs0 = (typeof D !== 'undefined' && D && D.pinMessages) || [];
      const cv0 = convs0.find(c => String(c.id) === String(hit.conv.id));
      let goneForAll = false;
      try {
        const res = await window.apiFetch('/pin-messages/delete', { method: 'POST', body: JSON.stringify({ id: hit.m.id, scope: 'purge' }) });
        goneForAll = !!(res && res.purged);
      } catch (e) {}
      if (!goneForAll) { if (window.toast) toast('Could not remove it — try again', 'err'); return; }
      if (cv0) {
        cv0.messages = (cv0.messages || []).filter(x => String(x.id) !== String(msgId));
        const lastReal = (cv0.messages || []).slice().reverse().find(x => x && x.text);
        cv0.lastMsg = lastReal ? lastReal.text : 'Say hello 👋';
      }
      if (window.toast) toast('Deleted message removed 🗑');
      if (window.show) show('pinping');
      return;
    }
    let okAll = false;
    try { const res = await window.apiFetch('/pin-messages/delete', { method: 'POST', body: JSON.stringify({ id: hit.m.id, scope: scope === 'all' ? 'all' : 'me' }) }); okAll = scope === 'me' || (res && res.deleted === true); } catch (e) {}
    if (scope === 'all' && !okAll) { if (window.toast) toast('Could not delete for everyone', 'err'); return; }
    const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
    if (scope === 'all') { hit.m.deleted = true; hit.m.text = '🚫 This message was deleted'; }
    else {
      const cv = convs.find(c => String(c.id) === String(hit.conv.id));
      if (cv) cv.messages = (cv.messages || []).filter(x => String(x.id) !== String(msgId));
    }
    if (window.toast) toast(scope === 'all' ? 'Deleted for everyone 🚫' : 'Deleted for you');
    if (window.show) show('pinping');
  }
  // ---- EDIT: edit a sent message within 6 hours (WhatsApp-style) ----
  function editMsg(pin, msgId) {
    const hit = msgById(pin, msgId) || {};
    if (!hit.m) return;
    const cur = hit.m.text || '';
    if (window.openM) {
      openM(`<div><h3 style="margin-bottom:6px">&#9999; Edit message</h3>
        <div style="font-size:11px;color:var(--text3);margin-bottom:10px">You can edit a message within 6 hours of sending.</div>
        <textarea id="editMsgInput" style="width:100%;min-height:84px;background:var(--bg3);border:1px solid var(--bg4);border-radius:12px;padding:10px 12px;color:var(--text);font-size:13.5px;font-weight:600;font-family:inherit;resize:vertical">${esc(cur)}</textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
          <button class="btn btn-outline" onclick="closeM()">Cancel</button>
          <button class="btn" onclick="ONE_FEATURES.editMsgSave('${esc(pin)}',${msgId})">Save</button>
        </div></div>`);
      setTimeout(() => { const i = document.getElementById('editMsgInput'); if (i) i.focus(); }, 60);
    }
  }
  async function editMsgSave(pin, msgId) {
    const inp = document.getElementById('editMsgInput');
    const nv = ((inp && inp.value) || '').trim();
    if (!nv) return;
    try {
      await window.apiFetch('/pin-messages/edit', { method: 'POST', body: JSON.stringify({ id: msgId, content: nv }) });
      const hit = msgById(pin, msgId);
      if (hit && hit.m) { hit.m.text = nv; hit.m.edited = true; }
      closeM();
      if (window.toast) toast('Message edited ✓');
      if (window.show) show('pinping');
    } catch (e) { if (window.toast) toast((e && e.message) || 'Could not edit — messages lock after 6 hours', 'err'); }
  }
  function forwardOpen(convId, msgId) {
    const hit = msgById(convId, msgId); if (!hit) return;
    fwdCtx = { convId: String(hit.conv.id), msg: hit.m };
    const bar = document.getElementById('rxBar'); if (bar) bar.remove();
    const convs = ((typeof D !== 'undefined' && D && D.pinMessages) || []).filter(c => String(c.id) !== String(hit.conv.id));
    if (window.openM) openM(`<div class="modal" onclick="event.stopPropagation()" style="max-width:400px;width:95%">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3 style="font-size:17px;font-weight:700">↪ Forward message</h3><button onclick="closeM()" style="background:none;border:none;color:var(--text);font-size:20px;cursor:pointer">✕</button></div>
      <div style="font-size:11px;color:var(--text3);background:var(--bg3);border-radius:8px;padding:8px 10px;margin-bottom:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(snippetOf(hit.m))}</div>
      <div style="max-height:300px;overflow-y:auto;margin-bottom:14px">
        ${convs.length ? convs.map(c => `<div class="li" style="cursor:pointer;border-radius:10px;margin-bottom:4px"onclick="ONE_FEATURES.forwardPick('${esc(String(c.pin || c.id))}'" >${window.chatAvatar ? chatAvatar(c, 36, false) : ''}<div class="li-info" style="padding-left:10px"><div class="li-name" style="font-size:14px">${esc(c.name)}</div><div class="li-sub">${esc(c.pin || '')}</div></div><div style="font-size:16px;color:var(--accent)">↪</div></div>`).join('') : '<div style="text-align:center;padding:24px;color:var(--text3);font-size:12px">No other conversations yet</div>'}
      </div>
      <button class="btn btn-outline" style="width:100%" onclick="closeM()">Cancel</button>
    </div>`);
  }
  async function forwardPick(toPin) {
    if (!fwdCtx) { closeM(); return; }
    const { msg } = fwdCtx; fwdCtx = null; closeM();
    const convs = ((typeof D !== 'undefined' && D && D.pinMessages) || []);
    const target = convs.find(c => String(c.pin) === String(toPin) || String(c.id) === String(toPin));
    if (!target) { if (window.toast) toast('Conversation not found', 'err'); return; }
    const label = snippetOf(msg);
    const local = { from: 'me', text: label, msgType: msg.msgType || 'text', mediaName: msg.mediaName || null, mediaSize: msg.mediaSize || 0, mediaDur: msg.mediaDur || 0, time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'sending' };
    target.messages.push(local); target.lastMsg = label; target.time = 'Just now';
    if (window.selectedConv !== undefined && String(window.selectedConv) === String(target.id) && window.show) show('pinping');
    if (window.toast) toast('Forwarded to ' + target.name + ' ↪');
    if (window.play) play('send');
    try {
      const body = { toPin: target.pin || target.id, content: msg.text || label, msgType: msg.msgType || 'text', forwarded: true };
      if ((msg.msgType === 'voice' || msg.msgType === 'image' || msg.msgType === 'file') && msg.id) {
        try { const r = await window.apiFetch('/pin-messages/media?id=' + msg.id); if (r && r.mediaData) { body.mediaData = r.mediaData.startsWith('data:') ? r.mediaData : ('data:application/octet-stream;base64,' + r.mediaData); body.mediaName = msg.mediaName || 'attachment'; body.mediaSize = msg.mediaSize || 0; body.mediaDur = msg.mediaDur || 0; } } catch (e) {}
      }
      const res = await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify(body) });
      local.status = 'sent'; local.id = res && res.id ? res.id : undefined;
    } catch (e) { local.status = 'sent'; }
    if (window.show) show('pinping');
  }
  /* ================= REACTIONS (double-click / long-press) ================= */
  let reactCtx = null;
  function reactOpen(pin, msgId) {
    if (!msgId) return;
    reactCtx = { pin, msgId };
    let bar = document.getElementById('rxBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'rxBar'; document.body.appendChild(bar); }
    // WhatsApp-style bottom action sheet — full-width glass sheet that slides up
    // with the quoted message preview on top, action rows and an emoji strip.
    const hit = (() => { try { return msgById(pin, msgId) || {}; } catch (e) { return {}; } })();
    const mine = !!(hit && hit.m && hit.m.from === 'me');
    // A tombstone ("🚫 This message was deleted") can be cleared for good —
    // the row disappears instead of sitting in the chat forever.
    const isDel = !!(hit && hit.m && hit.m.deleted);
    // Editable within 6 hours of sending (WhatsApp-style rule) — text only, not deleted
    const canEditMsg = (() => {
      try {
        if (!mine || !hit.m || hit.m.deleted) return false;
        if (hit.m.msgType && hit.m.msgType !== 'text') return false;
        const at = hit.m.created_at ? Date.parse(String(hit.m.created_at).replace(' ', 'T')) : 0;
        return at > 0 && (Date.now() - at) < 6 * 3600e3;
      } catch (e) { return false; }
    })();
    const prevTx = (hit && hit.m && (hit.m.text || hit.m.mediaName || '')) || '';
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:calc(74px + env(safe-area-inset-bottom));z-index:99998;transform:translateY(112%);transition:transform .3s cubic-bezier(.32,1.1,.64,1)';
    try { if (navigator.vibrate) navigator.vibrate(24); } catch (e) {}
    bar.innerHTML = `<div style="max-width:560px;margin:0 auto;background:var(--card,#0F1830);border:1px solid var(--bg4);border-radius:24px 26px 0 0;box-shadow:0 -20px 60px -16px rgba(0,0,0,0.6);padding:10px 14px calc(14px + env(safe-area-inset-bottom));backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%)">
      <div style="width:40px;height:4px;border-radius:100px;background:var(--bg4);margin:0 auto 10px"></div>
      <div style="display:flex;align-items:center;gap:10px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:9px 12px;margin-bottom:12px">
        <div style="font-size:10.5px;font-weight:800;color:#16C79A;flex-shrink:0">&#8592; ${mine?'You':'Message'}</div>
        <div style="flex:1;min-width:0;font-size:11.5px;color:var(--text2,#AAB4C8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(String(prevTx).substring(0,80))}</div>
      </div>
      <div style="display:flex;gap:4px;justify-content:space-between;margin-bottom:10px;padding:0 2px">
        ${['👍','❤️','😂','🔥','😮','😢'].map(r => `<button onclick="ONE_FEATURES.reactSend('${r}')" style="background:none;border:none;font-size:25px;cursor:pointer;transition:transform .18s cubic-bezier(.34,1.56,.64,1)" onmouseover="this.style.transform='scale(1.35)'" onmouseout="this.style.transform=''">${r}</button>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${isDel?`<button onclick="ONE_FEATURES.deleteMsg('${esc(pin)}',${msgId},'purge')" style="grid-column:1 / -1;display:flex;align-items:center;justify-content:center;gap:10px;background:rgba(226,24,54,0.12);border:1px solid rgba(226,24,54,0.4);border-radius:14px;padding:15px;cursor:pointer;color:#FF8A9D"><span style="font-size:18px">🗑</span><span style="font-size:13.5px;font-weight:800">Remove this deleted message</span></button>`:''}
        <button onclick="ONE_FEATURES.replyStart('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">&#8592;</span><span style="font-size:12.5px;font-weight:700">Reply</span></button>
        <button onclick="ONE_FEATURES.forwardOpen('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">&#8594;</span><span style="font-size:12.5px;font-weight:700">Forward</span></button>
        ${canEditMsg?`<button onclick="ONE_FEATURES.editMsg('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">&#9999;</span><span style="font-size:12.5px;font-weight:700">Edit</span></button>`:''}
        <button onclick="ONE_FEATURES.copyMsg('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">&#10697;</span><span style="font-size:12.5px;font-weight:700">Copy</span></button>
        <button onclick="pinStarMsg('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">⭐</span><span style="font-size:12.5px;font-weight:700">Star</span></button>
        <button onclick="pinInfoMsg('${esc(pin)}',${msgId})" style="display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 14px;cursor:pointer;color:var(--text,#F5F7FC)"><span style="font-size:17px">ℹ</span><span style="font-size:12.5px;font-weight:700">Info</span></button>
        <button onclick="ONE_FEATURES.deleteMsg('${esc(pin)}',${msgId},'${mine?'all':'me'}')" style="display:flex;align-items:center;gap:9px;background:rgba(226,24,54,0.10);border:1px solid rgba(226,24,54,0.35);border-radius:14px;padding:12px 14px;cursor:pointer;color:#FF8A9D"><span style="font-size:17px">&#128465;</span><span style="font-size:12.5px;font-weight:700">${mine?'Delete':'Delete for me'}</span></button>
      </div>
      <button onclick="ONE_FEATURES.selectStart('${esc(pin)}',${msgId})" style="width:100%;margin-top:10px;background:rgba(10,80,180,0.08);border:1px solid rgba(10,80,180,0.25);border-radius:12px;color:var(--accent,#5AA2FF);font-size:11.5px;font-weight:700;cursor:pointer;padding:10px">☑ Select multiple messages</button>
      <button onclick="ONE_FEATURES.reactSend('')" style="width:100%;margin-top:6px;background:none;border:none;color:var(--text3,#8892A6);font-size:11px;font-weight:700;cursor:pointer;padding:6px">Close</button>
    </div>`;
    clearTimeout(reactCtx.t);
    requestAnimationFrame(()=>{ bar.style.transform='translateY(0)'; });
  }
  // ---- Multi-select delete: pick several messages, delete them at once ----
  /* Multi-select delete belongs to the always-loaded core now: the chat UI is
     rendered there, so its handlers must be too. These four are kept only as a
     FALLBACK for the case where this module ever loads on its own — the guard
     stops this file from clobbering the core's working handlers the moment ONE
     Life is opened. */
  if (!window.ONE_UP_selectStart) window.ONE_UP_selectStart = function (pin, msgId) {
    const bar = document.getElementById('rxBar'); if (bar) { bar.style.transform='translateY(102%)'; setTimeout(()=>{ if(bar.parentNode) bar.remove(); },300); }
    window.__selMode = { pin, ids: new Set([String(msgId)]) };
    if (window.show) show('pinping');
  };
  if (!window.ONE_UP_selectToggle) window.ONE_UP_selectToggle = function (msgId) {
    const sm = window.__selMode; if (!sm) return;
    if (sm.ids.has(String(msgId))) sm.ids.delete(String(msgId)); else sm.ids.add(String(msgId));
    // Update the checkbox + counter IN PLACE — a full re-render made the page jump
    const btn = (typeof event !== 'undefined' && event.target) ? event.target.closest('button') : null;
    if (btn) {
      const on = sm.ids.has(String(msgId));
      btn.style.borderColor = on ? 'var(--accent)' : 'var(--bg4)';
      btn.style.background = on ? 'var(--accent)' : 'transparent';
      btn.textContent = on ? '✓' : '';
    }
    // refresh the selection counter bar without re-rendering the messages
    const bars = document.querySelectorAll('b');
    bars.forEach(b2 => { if (b2.textContent && /^\d+ selected$/.test(b2.textContent.trim())) b2.textContent = sm.ids.size + ' selected'; });
  };
  if (!window.ONE_UP_selectCancel) window.ONE_UP_selectCancel = function () { window.__selMode = null; if (window.show) show('pinping'); };
  if (!window.ONE_UP_selectDelete) window.ONE_UP_selectDelete = async function () {
    const sm = window.__selMode; if (!sm || !sm.ids.size) return;
    const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
    const conv = convs.find(c => String(c.pin) === String(sm.pin) || String(c.id) === String(sm.pin));
    let n = 0;
    for (const id of sm.ids) {
      try { await window.apiFetch('/pin-messages/delete', { method: 'POST', body: JSON.stringify({ id: +id, scope: 'me' }) }); n++; } catch (e) {}
    }
    if (conv) {
      conv.messages = (conv.messages || []).filter(m => !sm.ids.has(String(m.id)));
      const lastReal = conv.messages[conv.messages.length - 1];
      conv.lastMsg = lastReal ? (lastReal.text || '📎 Attachment') : 'Say hello 👋';
    }
    window.__selMode = null;
    toast(n + ' message' + (n === 1 ? '' : 's') + ' deleted');
    if (window.show) show('pinping');
  };
  async function reactSend(r) {
    const bar = document.getElementById('rxBar'); if (bar) { bar.style.transform='translateY(102%)'; setTimeout(()=>{ if(bar.parentNode) bar.remove(); },300); }
    if (!reactCtx) return;
    const { pin, msgId } = reactCtx;
    reactCtx = null;
    const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
    const conv = convs.find(c => String(c.pin) === String(pin) || String(c.id) === String(pin));
    if (!conv) return;
    const m = (conv.messages || []).find(x => String(x.id) === String(msgId));
    if (!m) return;
    try { await window.apiFetch('/pin-messages/react', { method: 'POST', body: JSON.stringify({ id: msgId, reaction: r }) }); } catch (e) {}
    m.reactions = m.reactions || {};
    if (r) m.reactions['me'] = r; else delete m.reactions['me'];
    play('send');
    if (window.show) show('pinping');
  }
  const mediaCache = new Map();
  const mediaPending = new Set();
  /* ---- INSTANT MEDIA ----------------------------------------------------
     Photos, voice notes and stickers must APPEAR, never sit behind a
     "loading…" pill the user has to tap. The old code called a bare
     fetchMedia() that does not exist in this scope (it lives on
     ONE_FEATURES.media), so every auto-load threw a silent ReferenceError
     and the placeholder never resolved. All media now goes through one
     background hydrator that: fetches each attachment ONCE, caches it by
     message id, and patches the already-rendered bubbles in place — so a
     re-render is instant and a first view fills itself a moment later. */
  function mediaFetch(id) {
    try {
      if (window.ONE_FEATURES && ONE_FEATURES.media && ONE_FEATURES.media.fetchMedia) return ONE_FEATURES.media.fetchMedia(id);
    } catch (e) {}
    try { return window.apiFetch('/pin-messages/media?id=' + id); } catch (e) { return Promise.resolve(null); }
  }
  /* Full-screen photo viewer — tap any photo in a chat. Flat, dark, dismissible. */
  function oneMediaLightbox(src) {
    if (!src) return;
    let lb = document.getElementById('oneLightbox');
    if (lb) lb.remove();
    lb = document.createElement('div');
    lb.id = 'oneLightbox';
    lb.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(6,10,20,.94);display:flex;align-items:center;justify-content:center;padding:18px;cursor:zoom-out;animation:oneFade .18s ease';
    lb.innerHTML = '<img src="' + src + '" style="max-width:100%;max-height:100%;border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.6)">' +
      '<button aria-label="Close" style="position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.12);color:#fff;font-size:17px;cursor:pointer">✕</button>';
    lb.onclick = function () { lb.remove(); };
    document.body.appendChild(lb);
  }
  window.oneMediaLightbox = oneMediaLightbox;
  function mediaPatch(id, url) {
    try {
      document.querySelectorAll('img[data-mid="' + id + '"]').forEach(function (el) {
        el.src = url; el.style.display = 'block';
        const box = el.closest ? el.closest('[data-skel]') : null;
        if (box) {
          const spin = box.querySelector('[data-spin]'); if (spin) spin.remove();
          box.style.animation = 'none';
          box.style.background = 'var(--raise-4)';
          box.style.width = 'auto'; box.style.height = 'auto';
        }
      });
      document.querySelectorAll('button[data-mid="' + id + '"]').forEach(function (b) { b.style.display = 'none'; });
    } catch (e) {}
  }
  const ONE_MEDIA = {
    inflight: new Set(),
    want: function (id) {
      id = Number(id) || 0;
      if (!id || mediaCache.has(id) || this.inflight.has(id) || mediaPending.has(id)) return;
      mediaPending.add(id);
      mediaFetch(id).then(function (r) {
        const raw = r && (r.mediaData || r.data || r.base64);
        if (!raw) return;
        const url = String(raw).indexOf('data:') === 0 ? raw : ('data:' + (r.mime || 'image/jpeg') + ';base64,' + raw);
        mediaCache.set(id, url);
        mediaPatch(id, url);
        ONE_MEDIA.next();
      }).catch(function () {}).then(function () { mediaPending.delete(id); ONE_MEDIA.inflight.delete(id); });
    },
    next: function () {
      // One at a time per conversation burst — keeps the first photo instant
      // and stops 20 parallel 1MB downloads from starving the UI.
      try {
        const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
        const conv = convs.find(function (c) { return String(c.id) === String(selectedConv); });
        if (!conv) return;
        const need = (conv.messages || []).filter(function (m) {
          return m && m.id && m.msgType && m.msgType !== 'text' && !m._localUrl && !m.mediaData && !mediaCache.has(m.id) && !mediaPending.has(m.id);
        });
        if (need.length) this.want(need[0].id);
      } catch (e) {}
    },
    hydrate: function () {
      try {
        const convs = (typeof D !== 'undefined' && D && D.pinMessages) || [];
        const conv = convs.find(function (c) { return String(c.id) === String(selectedConv); });
        if (!conv) return;
        const need = (conv.messages || []).filter(function (m) {
          return m && m.id && m.msgType && m.msgType !== 'text' && !m._localUrl && !m.mediaData && !mediaCache.has(m.id) && !mediaPending.has(m.id);
        });
        need.slice(0, 3).forEach(function (m) { ONE_MEDIA.want(m.id); });
      } catch (e) {}
    },
    cache: mediaCache,
  };
  window.ONE_MEDIA = ONE_MEDIA;
  window.oneMediaCache = mediaCache;
  function hydrateChatMedia() { ONE_MEDIA.hydrate(); }
  window.hydrateChatMedia = hydrateChatMedia;
  async function showImage(id) {
    if (!id) return;
    try {
      const r = await mediaFetch(id);
      if (!r) { mediaPending.delete(id); return; }
      const url = dataUrlOf(r);
      mediaCache.set(id, url);
      mediaPending.delete(id);
      mediaPatch(id, url);
      const el = document.getElementById('mimg-' + id);
      if (el) { el.src = url; el.style.display = 'block'; }
    } catch (e) { mediaPending.delete(id); }
  }
  async function dlFile(id, name) {
    try { if (window.toast) toast('Downloading…'); const r = await mediaFetch(id); if (!r) return; const a = document.createElement('a'); a.href = dataUrlOf(r); a.download = name || 'one-attachment'; a.click(); } catch (e) { toast('Download failed', 'err'); }
  }
  function dataUrlOf(r) {
    let d = r.mediaData || '';
    if (d && !d.startsWith('data:')) d = 'data:application/octet-stream;base64,' + d;
    return d;
  }
  function playUrl(url) { try { const a = new Audio(url); a.play().catch(() => {}); } catch (e) {} }
  /* ================= INTEGRATION HOOKS ================= */
  function installHooks() {
    // 1) New-message sound + wake alert (hook the notify path) — never while
    // the user is actively using the app: only when hidden (background).
    const origNotify = window.notifyNewPinMsg;
    window.notifyNewPinMsg = function (from, text) {
      try { if (document.hidden) { playFor(from, 'receive'); solidAlert(from, text); } } catch (e) {}
      return origNotify.apply(this, arguments);
    };
    // 2) Incoming call ringtone + connect/end sounds (calls engine emits ONE.calls.incoming)
    if (window.ONE && window.ONE.calls) {
      const origIncoming = window.ONE.calls.incoming;
      // Incoming-call ringing is now handled inside the calls engine itself
      // (wakeAndRing loops the selected premium ringtone) — no extra chime here.
    }
    // 3) Tabbar highlight on section change
    const origShow = window.show;
    window.show = function (s) { updateTabbar(s); return origShow.apply(this, arguments); };
    // 4) chat buttons fixed directly in renderChat template
  }
  /* ================= BOOTSTRAP ================= */
  const ONE_FEATURES = {
    play, playFor, solidAlert, ringback, oneTones, media, flag, geoBadge, detectGeo, saveGeo, geoToggleVisible, peerCrown, premiumState, premBadgeHtml, renewalCheck, setOfflineMode, offlineMode, presenceStart,
    tvState, tvLoad, tvPlay, tvAttach, tvFav, renderTV, tvSetMode, tvSetLang, tvSetCountry, tvSetQuery, tvSetSort, tvSetCat, tvFilterSort, tvToolbar, tvRadioPlay, tvStopRadio, radioPlay, radioStop, radioPauseToggle, radioStreamError, pagerSend, pagerSendPin, renderPager, bubbleMedia, playVoice, showImage, dlFile, playUrl, oneMediaLightbox,
    vault, renderLife, lifeSave, lifeToggle, lifeDel, focusStart, renderPremium, pay, maybeActivate,
    renderLive, tvSound, tvFull, tvRecord,
    rem, remAdd, remDone, remDel, reactOpen, reactSend, selectStart: window.ONE_UP_selectStart, selectToggle: window.ONE_UP_selectToggle, selectCancel: window.ONE_UP_selectCancel, selectDelete: window.ONE_UP_selectDelete, replyStart, replyCancel, replyTake, replyBarHtml, replyCurrent, forwardOpen, forwardPick, forwardCurrent, copyMsg, deleteMsg, deleteMsgApply, editMsg, editMsgSave, sbRender, sbSet, sbDepth, sbEq, sbResetEq, sbWidth, sbAttachRadio, sbAttachTv, sbStartTrial, boost, purifyToggle, radioRender, radioPlay, radioStop, sbFavToggle, tvSbBar,
    mobileShell, isMobile, installHooks,
    pushEnable, pushTest,
    dlRender, dlPlay, dlExport, dlDelete, dlSaveBlob, dlSaveFromUrl, dlWipe,
  };
  /* ================= WEB PUSH — alerts with the app closed ================= */
  function b64ToUint8(b64) {
    const pad = '='.repeat((4 - (b64.length % 4)) % 4);
    const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  let pushTried = false;
  async function pushEnable(silent) {
    if (pushTried && silent) return;
    pushTried = true;
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
      if (typeof Notification === 'undefined') return;
      let perm = Notification.permission;
      if (perm === 'denied') return;
      if (perm === 'default' && !silent) { try { await Notification.requestPermission(); } catch (e) {} }
      perm = Notification.permission;
      if (perm !== 'granted') { pushTried = false; return; } // allow a later retry
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const keyRes = await fetch(API + '/push/key').then(r => r.json());
        const pubKey = keyRes && keyRes.publicKey;
        if (!pubKey) return;
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToUint8(pubKey) });
      }
      const j = sub.toJSON();
      const res = await window.apiFetch('/push/subscribe', { method: 'POST', body: JSON.stringify({ subscription: j }) });
      // No green toast on success — the feature is quietly on.
      if (!res || !(res.subscribed || res.success)) pushTried = false;
    } catch (e) { pushTried = false; /* push optional — never blocks the app */ }
  }
  async function pushTest() {
    try {
      await pushEnable(false);
      const r = await window.apiFetch('/push/test', { method: 'POST', body: '{}' });
      if (window.toast) toast(r && r.sent ? 'Test push sent — check your notifications' : (r && r.error) || 'No subscription found — enable first', r && r.sent ? 'ok' : 'err');
    } catch (e) { if (window.toast) toast('Push test failed', 'err'); }
  }
  window.ONE_FEATURES = ONE_FEATURES;
  function boot() {
    installHooks();
    mobileShell();
    // Warm hls.js after boot so Live TV starts instantly on first visit
    setTimeout(function(){ if (window.loadHls) window.loadHls(); }, 3000);
    // Auto-detect geo once per device (silent, respects privacy toggle)
    if (!ONE_STORE.getItem('one_geo_done')) {
      detectGeo(true).then(() => ONE_STORE.setItem('one_geo_done', '1')).catch(() => {});
    }
    // Silent push re-subscribe for users who already granted permission
    setTimeout(() => { pushEnable(true); }, 5000);
    // Presence: start heartbeats (auto-online) after first successful boot
    setTimeout(() => { try { presenceStart(); } catch (e) {} }, 8000);
    // Premium renewal nudge: when welcome/plan premium is within 7 days of
    // expiry, surface a dismissable (per-day) renewal prompt.
    setTimeout(() => { try { renewalCheck(); } catch (e) {} }, 15000);
    // One-time device-contacts sync nudge: after 12s, if this account has no
    // contacts yet and the browser supports Contact Picker, offer to pull the
    // phone's address book in (user-gesture gated — we never touch contacts
    // without an explicit tap; asked only once per device).
    setTimeout(() => {
      try {
        const hasPicker = typeof ContactPicker !== 'undefined' && navigator.contacts;
        const asked = ONE_STORE.getItem('one_contacts_asked');
        const count = (D && D.contacts || []).length;
        if (hasPicker && !asked && count === 0 && !document.getElementById('ctSyncBar')) {
          const bar = document.createElement('div');
          bar.id = 'ctSyncBar';
          bar.style.cssText = 'position:fixed;top:calc(60px + env(safe-area-inset-top));left:12px;right:12px;z-index:99997;transform:translateY(-16px);opacity:0;transition:transform .3s cubic-bezier(.34,1.3,.64,1),opacity .3s;background:linear-gradient(135deg,#0A50B4,#E21836);color:#fff;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,0.35)';
          bar.innerHTML = '<span style="font-size:18px">📇</span><div style="flex:1;font-size:12px;line-height:1.4"><b>Sync your phone contacts</b><br>See who\'s on ONE, call anyone, invite the rest.</div><button id="ctSyncYes" style="background:#fff;color:#0A50B4;border:none;border-radius:100px;padding:8px 14px;font-weight:700;font-size:12px;cursor:pointer">Sync</button><button id="ctSyncNo" style="background:none;border:none;color:rgba(255,255,255,0.8);font-size:16px;cursor:pointer">✕</button>';
          document.body.appendChild(bar);
          requestAnimationFrame(()=>{ bar.style.transform='translateY(0)'; bar.style.opacity='1'; });
          const hide = () => { bar.style.transform='translateY(-16px)'; bar.style.opacity='0'; setTimeout(()=>bar.remove(),320); };
          const done = () => { ONE_STORE.setItem('one_contacts_asked','1'); hide(); };
          bar.querySelector('#ctSyncYes').onclick = () => { done(); pickDeviceContacts(); };
          bar.querySelector('#ctSyncNo').onclick = done;
          setTimeout(() => { if (document.body.contains(bar)) { ONE_STORE.setItem('one_contacts_asked','1'); hide(); } }, 8000);
        }
      } catch (e) {}
    }, 12000);
    // Friendly alert opt-in (real user gesture — required on iOS; asked once).
    // Slides in from the TOP (below the app header) so it can never overlap the
    // liquid nav dock in any orientation, and auto-dismisses after 8s — it
    // shows once, then disappears.
    if (!ONE_STORE.getItem('one_push_asked') && 'Notification' in window && Notification.permission === 'default') {
      setTimeout(() => {
        const bar = document.createElement('div');
        bar.id = 'onePushBar';
        bar.style.cssText = 'position:fixed;top:calc(60px + env(safe-area-inset-top));left:12px;right:12px;z-index:99998;transform:translateY(-16px);opacity:0;transition:transform .3s cubic-bezier(.34,1.3,.64,1),opacity .3s;background:linear-gradient(135deg,#4f46e5,#E21836);color:#fff;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,0.35)';
        bar.innerHTML = '<span style="font-size:18px">🔔</span><div style="flex:1;font-size:12px;line-height:1.4"><b>Never miss a message or call</b><br>Turn on background alerts — even when ONE is closed.</div><button id="pushYes" style="background:#fff;color:#4f46e5;border:none;border-radius:100px;padding:8px 14px;font-weight:700;font-size:12px;cursor:pointer">Turn on</button><button id="pushNo" style="background:none;border:none;color:rgba(255,255,255,0.8);font-size:16px;cursor:pointer">✕</button>';
        document.body.appendChild(bar);
        requestAnimationFrame(()=>{ bar.style.transform='translateY(0)'; bar.style.opacity='1'; });
        const hide = () => { bar.style.transform='translateY(-16px)'; bar.style.opacity='0'; setTimeout(()=>bar.remove(),320); };
        const close = () => { ONE_STORE.setItem('one_push_asked', '1'); hide(); };
        bar.querySelector('#pushYes').onclick = () => { close(); pushEnable(false); };
        bar.querySelector('#pushNo').onclick = close;
        setTimeout(() => { if (document.body.contains(bar)) { ONE_STORE.setItem('one_push_asked', '1'); hide(); } }, 8000);
      }, 2500);
    }
    // SW push-receipt hook (used by in-app dedupe + verification)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data && e.data.type === 'one-push-received') { window.__onePushSeen = true; wakeOnPush(e.data.data); }
        if (e.data && e.data.type === 'one-call-ring') {
          // Full-screen incoming call from a Web Push (app closed or backgrounded)
          try {
            if (window.ONE && ONE.calls) {
              const cd = e.data.data || {};
              ONE.calls.incoming({ callId: (cd.callId && !isNaN(+cd.callId)) ? +cd.callId : 0, from: cd.from || 'ONE User', fromPin: cd.fromPin || '', kind: cd.kind || 'audio' });
            }
          } catch (err) {}
        }
        // SW saw a push while the app was hidden (not visible → SW stays quiet and
        // hands the wake here): fire the solid Blackberry-style alert + count.
        if (e.data && e.data.type === 'one-push-wake') { wakeOnPush(e.data.data); }
        // User tapped a message notification while the app was already open:
        // the SW focused us and posted the sender's pin — open that thread now.
        if (e.data && e.data.type === 'one-push-open') {
          try {
            const pin = e.data.data && e.data.data.pin;
            if (pin) { if (!oneOpenChatByPin(pin)) { pollNewPinMessages().then(()=>oneOpenChatByPin(pin)).catch(()=>{}); } }
          } catch (err) {}
        }
      });
    }
    // Register new sections if nav is present
    if (typeof SIDEBAR !== 'undefined' && typeof titles !== 'undefined') {
      SIDEBAR[0].items.splice(3, 0, { id: 'tv', icon: 'tv', label: 'ONE TV', sub: 'Live world TV' });
      SIDEBAR[5].items.unshift({ id: 'life', icon: 'journal', label: 'Life+', sub: 'Journal·Habits·Money' });
      SIDEBAR[5].items.push({ id: 'premium', icon: 'passport', label: 'ONE Premium', sub: 'Everything included' });
      SIDEBAR[5].items.push({ id: 'pager', icon: 'pinping', label: 'Pager', sub: 'Quick pings' });
      SIDEBAR[5].items.push({ id: 'soundboost', icon: 'music', label: 'SoundBoost', sub: '3D audio & EQ' });
      SIDEBAR[5].items.push({ id: 'radio', icon: 'music', label: 'ONE Music', sub: 'Music & radio, Spotify-style' });
      Object.assign(titles, { tv: 'ONE TV', life: 'Life+', premium: 'ONE Premium', pager: 'ONE Pager', soundboost: 'ONE SoundBoost', radio: 'ONE Music' });
      if (window.buildNav) window.buildNav();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  // Boot watchdog: if the FIRST render never happened within 10s of load (slow
  // network, stale service worker without fetch timeout, any boot stall), reload
  // ONCE — sessionStorage-guarded so it can never loop. Scoped to the initial
  // boot only: __oneRendered stays true after that, so normal tab re-renders
  // (which briefly show a loader) can never trigger a false reload.
  setTimeout(function(){
    try{
      var C=document.getElementById('C');
      if(!window.__oneRendered && C && C.querySelector('.loader') && !ONE_STORE.session.getItem('one_boot_rescue')){
        ONE_STORE.session.setItem('one_boot_rescue','1');
        location.reload();
      } else if (window.__oneRendered) {
        ONE_STORE.session.removeItem('one_boot_rescue');
      }
    }catch(e){}
  }, 10000);
})();

/**
 * ONE Calls — free user-to-user WebRTC calling over PIN identity.
 *
 * Architecture: media flows DIRECTLY between the two users (DTLS-SRTP
 * encrypted, peer-to-peer). The ONE server only relays signaling
 * (offer/answer/ICE) through the database — no third-party media server,
 * nothing extra to host. Works across NATs via public STUN; both users
 * must be online and grant mic/camera access.
 *
 * Public API:
 *   ONE.calls.start(toPin, kind)   — place a call ('audio' | 'video')
 *   ONE.calls.hangup()             — end the active call
 *   ONE.calls.accept()             — accept the incoming call
 *   ONE.calls.decline()            — decline the incoming call
 * Incoming-call polling piggybacks on the dashboard's PIN poll loop.
 */
(function () {
  'use strict';
  const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  const S = {
    pc: null, local: null, remote: null, callId: 0, role: null,
    kind: 'audio', afterSig: 0, peerName: '', peerPin: '', pollT: null,
    state: 'idle', startedAt: 0, timerT: null, pendingOffer: null,
  };
  const $ = (id) => document.getElementById(id);

  function overlay() {
    if ($('callOverlay')) return;
    const d = document.createElement('div');
    d.id = 'callOverlay';
    d.innerHTML =
      '<div id="callRemoteWrap" style="display:none;position:absolute;inset:0;background:#000;z-index:0">' +
      '<video id="callRemoteVid" autoplay playsinline style="width:100%;height:100%;object-fit:cover"></video></div>' +
      '<video id="callLocalVid" autoplay playsinline muted style="display:none;position:absolute;top:18px;right:18px;width:110px;height:150px;object-fit:cover;border-radius:14px;border:2px solid rgba(255,255,255,.35);z-index:2;transform:scaleX(-1)"></video>' +
      '<div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px">' +
      '<div id="callAvatar" style="width:104px;height:104px;border-radius:50%;background:linear-gradient(135deg,#6C5CE7,#a29bfe);display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;color:#fff;box-shadow:0 0 60px rgba(108,92,231,.5)"></div>' +
      '<div id="callName" style="font-size:22px;font-weight:800;color:#fff"></div>' +
      '<div id="callStatus" style="font-size:13px;color:rgba(255,255,255,.75)">Connecting…</div>' +
      '<div id="callTimer" style="font-size:13px;color:rgba(255,255,255,.55);font-variant-numeric:tabular-nums"></div>' +
      '<div style="display:flex;gap:18px;margin-top:26px">' +
      '<button id="callAccept" style="display:none;width:64px;height:64px;border-radius:50%;border:none;background:#2ED573;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 0 30px rgba(46,213,115,.5)">✆</button>' +
      '<button id="callDecline" style="width:64px;height:64px;border-radius:50%;border:none;background:#FF5252;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 0 30px rgba(255,82,82,.45)">✕</button>' +
      '</div></div>';
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:radial-gradient(1200px 700px at 50% 20%,#1a1f3d,#0b0e1e);display:none';
    document.body.appendChild(d);
  }

  function show(state, text) {
    overlay();
    const o = $('callOverlay');
    S.state = state;
    o.style.display = 'block';
    $('callName').textContent = S.peerName || 'ONE User';
    $('callAvatar').textContent = (S.peerName || 'O').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    $('callStatus').textContent = text;
    $('callAccept').style.display = state === 'incoming' ? 'block' : 'none';
    $('callDecline').style.display = state === 'ended' ? 'none' : 'block';
    const video = S.kind === 'video';
    $('callRemoteWrap').style.display = 'none';
    $('callLocalVid').style.display = 'none';
    $('callAvatar').style.visibility = 'visible';
  }
  function hide() {
    const o = $('callOverlay'); if (o) o.style.display = 'none';
    stopTimer(); S.state = 'idle';
  }
  function startTimer() {
    S.startedAt = Date.now();
    stopTimer();
    S.timerT = setInterval(() => {
      const s = Math.floor((Date.now() - S.startedAt) / 1000);
      const el = $('callTimer');
      if (el) el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }
  function stopTimer() { if (S.timerT) { clearInterval(S.timerT); S.timerT = null; } }

  function api(ep, body) {
    return fetch('/server/api.php' + ep, {
      method: body ? 'POST' : 'GET', credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    }).then(r => r.json());
  }

  async function getMedia() {
    return navigator.mediaDevices.getUserMedia({ audio: true, video: S.kind === 'video' ? { width: 640, height: 480 } : false });
  }

  function wirePc() {
    const pc = new RTCPeerConnection({ iceServers: STUN });
    S.local.getTracks().forEach(t => pc.addTrack(t, S.local));
    pc.onicecandidate = (e) => {
      if (e.candidate) api('/calls/signal', { callId: S.callId, data: { t: 'ice', c: e.candidate.toJSON() } });
    };
    pc.ontrack = (e) => {
      S.remote = e.streams[0];
      const rv = $('callRemoteVid');
      if (rv) { rv.srcObject = S.remote; }
      if (S.kind === 'video') {
        $('callRemoteWrap').style.display = 'block';
        $('callAvatar').style.visibility = 'hidden';
        const lv = $('callLocalVid');
        lv.srcObject = S.local; lv.style.display = 'block';
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected' && S.state !== 'idle' && !S.startedAt) { show('active', 'Connected'); startTimer(); }
      if (pc.connectionState === 'failed') end('failed');
    };
    return pc;
  }

  async function pumpSignals() {
    S.polls = (S.polls || 0) + 1;
    try {
      const r = await api('/calls/poll?callId=' + S.callId + '&after=' + S.afterSig);
      S.pollOk = (S.pollOk || 0) + 1;
      S.lastPoll = JSON.stringify(r).slice(0, 200);
      if (r.state && ['ended', 'declined', 'missed', 'failed'].includes(r.state.status)) {
        const st = r.state.status;
        cleanup();
        show('ended', st === 'declined' ? 'Call declined' : st === 'missed' ? 'No answer' : 'Call ended');
        setTimeout(hide, 1600);
        return;
      }
      if (r.state && r.state.status === 'active' && S.role === 'caller' && S.state === 'outgoing') { show('active', 'Ringing accepted — connecting…'); }
      for (const sig of (r.signals || [])) {
        S.afterSig = Math.max(S.afterSig, sig.id);
        const d = sig.data || {};
        if (d.t === 'answer' && S.pc && S.pc.signalingState === 'have-local-offer') {
          await S.pc.setRemoteDescription(d.sdp);
        } else if (d.t === 'offer' && S.role === 'callee') {
          S.pendingOffer = d.sdp;
          await maybeAcceptSdp();
        } else if (d.t === 'ice' && S.pc && d.c) {
          try { await S.pc.addIceCandidate(d.c); } catch (e) { /* late candidate */ }
        }
      }
    } catch (e) { S.pollErr = (e && e.message) || String(e); /* transient */ }
  }

  async function maybeAcceptSdp() {
    if (!S.pendingOffer || !S.answered) return;
    const pc = S.pc;
    // pendingOffer may be an {type,sdp} init object or a raw SDP string — accept both
    await pc.setRemoteDescription(typeof S.pendingOffer === 'string' ? { type: 'offer', sdp: S.pendingOffer } : S.pendingOffer);
    S.pendingOffer = null;
    const ans = await pc.createAnswer();
    await pc.setLocalDescription(ans);
    await api('/calls/signal', { callId: S.callId, data: { t: 'answer', sdp: { type: ans.type, sdp: ans.sdp } } });
  }

  function startPolling() {
    stopPolling();
    S.pollT = setInterval(pumpSignals, 1500);
  }
  function stopPolling() { if (S.pollT) { clearInterval(S.pollT); S.pollT = null; } }

  function cleanup() {
    stopPolling();
    if (S.pc) { try { S.pc.close(); } catch (e) {} S.pc = null; }
    if (S.local) { S.local.getTracks().forEach(t => t.stop()); S.local = null; }
    S.afterSig = 0; S.pendingOffer = null; S.answered = false; S.startedAt = null;
  }

  async function end(reason) {
    const id = S.callId;
    cleanup();
    show('ended', reason || 'Call ended');
    setTimeout(hide, 1400);
    if (id) { try { await api('/calls/end', { callId: id }); } catch (e) {} }
  }

  async function start(toPin, kind) {
    if (S.state !== 'idle') { if (window.toast) toast('Already in a call', 'err'); return; }
    S.kind = kind === 'video' ? 'video' : 'audio';
    try { S.local = await getMedia(); } catch (e) {
      if (window.toast) toast('Microphone/camera access is required to call', 'err');
      return;
    }
    const r = await api('/calls/start', { toPin, kind: S.kind });
    if (!r || !r.callId) { cleanup(); if (window.toast) toast(r.error || 'Unable to start the call', 'err'); return; }
    S.callId = r.callId; S.role = 'caller'; S.peerName = (r.peer && r.peer.name) || toPin; S.peerPin = toPin;
    show('outgoing', 'Calling…');
    S.pc = wirePc();
    const offer = await S.pc.createOffer();
    await S.pc.setLocalDescription(offer);
    await api('/calls/signal', { callId: S.callId, data: { t: 'offer', sdp: { type: offer.type, sdp: offer.sdp } } });
    startPolling();
  }

  async function incoming(evt) {
    if (S.state !== 'idle') { try { await api('/calls/decline', { callId: evt.callId }); } catch (e) {} return; }
    S.callId = evt.callId; S.role = 'callee'; S.kind = evt.kind || 'audio';
    S.peerName = evt.from || 'ONE User'; S.peerPin = evt.fromPin || '';
    show('incoming', 'Incoming ' + S.kind + ' call…');
  }

  async function accept() {
    if (S.role !== 'callee') return;
    try { S.local = await getMedia(); } catch (e) {
      if (window.toast) toast('Microphone/camera access is required', 'err');
      decline(); return;
    }
    await api('/calls/answer', { callId: S.callId });
    S.answered = true;
    show('active', 'Connecting…');
    S.pc = wirePc();
    await maybeAcceptSdp();
    startPolling();
  }

  async function decline() {
    const id = S.callId;
    hide();
    if (id) { try { await api('/calls/decline', { callId: id }); } catch (e) {} }
    S.role = null; S.callId = 0;
  }

  function hangup() { end('Call ended'); }

  function wireButtons() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.id === 'callAccept') accept();
      else if (t.id === 'callDecline') { if (S.state === 'incoming') decline(); else hangup(); }
    });
  }
  wireButtons();

  window.ONE = window.ONE || {};
  window.ONE.calls = { start, hangup, accept, decline, incoming, get inCall() { return S.state !== 'idle'; }, get status() { const el = $('callStatus'); return el ? el.textContent : ''; },
    get _pc() { return S.pc; }, get _pcState() { return S.pc ? S.pc.connectionState : ''; },
    _dbg() { return { state: S.state, role: S.role, callId: S.callId, afterSig: S.afterSig, answered: !!S.answered, hasOffer: !!S.pendingOffer, polls: S.polls || 0, pollOk: S.pollOk || 0, pollErr: S.pollErr || '', lastPoll: S.lastPoll || '' }; } };
})();

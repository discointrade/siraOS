/* ONE Calls engine — extracted from dashboard.html (was inlined for CDN-cache
   reasons that the ?v= content-hash stamping now handles better: an external
   file is edge-cached AND parallel-fetchable, and 85 KB leaves the HTML). */
/* ONE Calls engine (inlined — Cloudflare caches external JS for 4h; HTML is never cached) */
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
  // TURN relay: short-lived HMAC credentials from /calls/turn (fetched once per
  // session and cached). Empty iceServers = relay not provisioned → STUN-only
  // peer-to-peer calls, which still work on most networks.
  let turnP = null;
  function getIceServers() {
    if (!turnP) {
      turnP = api('/calls/turn')
        .then(r => (r && Array.isArray(r.iceServers) && r.iceServers.length) ? r.iceServers : STUN)
        .catch(() => STUN);
    }
    return turnP;
  }
  const S = {
    pc: null, local: null, remote: null, callId: 0, role: null,
    kind: 'audio', afterSig: 0, peerName: '', peerPin: '', pollT: null,
    state: 'idle', startedAt: 0, timerT: null, pendingOffer: null,
    camFacing: 'user', filter: 'none', missT: null,
  };
  const $ = (id) => document.getElementById(id);
  function overlay() {
    if ($('callOverlay')) return;
    const W = '#FFFFFF'; // icon stroke color for the call overlay controls
    const glyph = (path) => '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
    const d = document.createElement('div');
    d.id = 'callOverlay';
    d.innerHTML =
      '<div id="callStage" style="position:relative;flex:1;min-height:0;width:100%;overflow:hidden;background:radial-gradient(900px 560px at 50% 18%,#1a1f3d,#0b0e1e)">' +
      '<div id="callRemoteWrap" style="display:none;position:absolute;inset:0;background:#000;z-index:0">' +
      '<video id="callRemoteVid" autoplay playsinline style="width:100%;height:100%;object-fit:cover"></video></div>' +
      '<div id="callEffect" style="position:absolute;inset:0;overflow:hidden;z-index:1;pointer-events:none"></div>' +
      '<div id="callLensFx" style="position:absolute;inset:0;overflow:hidden;z-index:3;pointer-events:none"></div>' +
      '<video id="callLocalVid" onclick="ONE.calls.maximizeVid()" autoplay playsinline muted style="display:none;position:absolute;top:14px;right:14px;width:110px;height:150px;object-fit:cover;border-radius:14px;border:2px solid rgba(255,255,255,.35);z-index:3;transform:scaleX(-1);cursor:pointer;transition:all .25s cubic-bezier(.32,1.1,.64,1)"></video>' +
      '<div id="callStageInfo" style="position:absolute;top:0;left:0;right:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:100%;padding:calc(12px + env(safe-area-inset-top)) 16px 16px;pointer-events:none">' +
      '<div id="callAvatar" style="width:132px;height:132px;border-radius:50%;background:linear-gradient(135deg,#0A50B4,#2E7BE6);display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:800;color:#fff;box-shadow:0 0 70px rgba(10,80,180,.55);position:relative;z-index:1;border:3px solid rgba(255,255,255,0.16)">' +
      '<span id="callAvatarTxt"></span><span id="callPulse" style="position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(10,80,180,.55);animation:onePulse 1.6s ease-out infinite"></span>' +
      '<span id="callNetBadge" style="position:absolute;bottom:-4px;right:-4px;width:30px;height:30px;border-radius:50%;background:#0b0e1e;border:2px solid rgba(255,255,255,.25);display:none;align-items:center;justify-content:center;font-size:14px">🔐</span></div>' +
      '<div id="callName" style="font-size:24px;font-weight:800;color:#fff;z-index:1"></div>' +
      '<div id="callPinLine" style="font-size:11.5px;font-family:\'JetBrains Mono\',monospace;color:rgba(255,255,255,.55);letter-spacing:1px;z-index:1"></div>' +
      '<div id="callWelcome" style="background:linear-gradient(135deg,rgba(10,80,180,0.32),rgba(0,184,148,0.20));border:1px solid rgba(255,255,255,0.22);border-radius:18px;padding:14px 22px;max-width:92%;text-align:center;box-shadow:0 4px 18px rgba(10,80,180,0.35);text-shadow:0 1px 3px rgba(0,0,0,0.4);z-index:1"><div style="font-size:17px;font-weight:800;letter-spacing:0.3px;color:#fff;line-height:1.35">Welcome to ONE Passport</div><div style="font-size:12.5px;font-weight:600;color:rgba(255,255,255,0.88);margin-top:3px">by (Sir A. Nosa U.)</div></div>' +
      '<div id="callStatus" style="font-size:13px;color:rgba(255,255,255,.75);z-index:1">Connecting…</div>' +
      '<div id="callTimer" style="font-size:15px;color:#fff;font-variant-numeric:tabular-nums;font-weight:700;letter-spacing:1px;z-index:1"></div>' +
      '</div></div>' +
      '<div id="callDock" style="position:relative;z-index:5;flex-shrink:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;background:rgba(6,8,20,0.94);border-top:1px solid var(--line-1);backdrop-filter:blur(14px);padding:12px 14px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box">' +
      '<div style="display:flex;gap:6px;justify-content:center;z-index:1">' +
      '<div id="callTabs" style="display:flex;gap:4px;background:var(--raise-3);border:1px solid var(--line-2);border-radius:100px;padding:4px">' +
      '<button class="oneCallTabBtn on" data-t="call" onclick="ONE.calls.tab(\'call\')" style="padding:6px 14px;border:none;border-radius:100px;background:linear-gradient(135deg,#0A50B4,#2E7BE6);color:#fff;font-size:11px;font-weight:800;cursor:pointer">Call</button>' +
      '<button class="oneCallTabBtn" data-t="media" onclick="ONE.calls.tab(\'media\')" style="padding:6px 14px;border:none;border-radius:100px;background:transparent;color:rgba(255,255,255,0.65);font-size:11px;font-weight:800;cursor:pointer">Video</button>' +
      '<button class="oneCallTabBtn" data-t="fun" onclick="ONE.calls.tab(\'fun\')" style="padding:6px 14px;border:none;border-radius:100px;background:transparent;color:rgba(255,255,255,0.65);font-size:11px;font-weight:800;cursor:pointer">Fun</button>' +
      '<button class="oneCallTabBtn" data-t="ai" onclick="ONE.calls.tab(\'ai\')" style="padding:6px 14px;border:none;border-radius:100px;background:transparent;color:rgba(255,255,255,0.65);font-size:11px;font-weight:800;cursor:pointer">AI</button>' +
      '<button class="oneCallTabBtn" data-t="pad" onclick="ONE.calls.tab(\'pad\')" style="padding:6px 14px;border:none;border-radius:100px;background:transparent;color:rgba(255,255,255,0.65);font-size:11px;font-weight:800;cursor:pointer">Dialpad</button>' +
      '</div>' +
      '<button id="callMin" onclick="ONE.calls.pip()" title="Multitask — keep the call while you browse" style="width:38px;height:38px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg></button>' +
      '</div>' +
      '<div id="callTabCall" class="callTabPage" style="display:flex;gap:14px;margin-top:2px;flex-wrap:wrap;justify-content:center;z-index:1">' +
      '<button id="callMute" onclick="ONE.calls.mute()" title="Mute mic" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="' + W + '" stroke="none"/><path d="M5 11.5a7 7 0 0 0 14 0"/><path d="M12 18.5v3"/><path d="M8.5 21.5h7"/></svg></button>' +
      '<button id="callSpeaker" onclick="ONE.calls.speaker()" title="Speaker" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 4.5 6.5 8.5H3.5v7h3l8 5.5v-16z" fill="' + W + '" stroke="none"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M18 7a7 7 0 0 1 0 10"/></svg></button>' +
      '<button id="callConference" onclick="ONE.calls.conference()" title="Conference availability" class="oneCallControl">' + glyph('<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0M17 8v6M14 11h6"/>') + '<span>Conference</span></button>' +
      '</div>' +
      '<div id="callTabMedia" class="callTabPage" style="display:none;gap:14px;margin-top:2px;flex-wrap:wrap;justify-content:center;z-index:1">' +
      '<button id="callCamSw" onclick="ONE.calls.camToggle()" title="Video on/off" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6.5" width="13" height="11" rx="3"/><path d="m15.5 10.5 5-3v9l-5-3"/></svg></button>' +
      '<button id="callFlip" onclick="ONE.calls.flipCam()" title="Switch camera (front/back)" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 3v4h-4"/><path d="M17.01 17.35A8 8 0 0 1 4 12"/><path d="M4 21v-4h4"/></svg></button>' +
      '</div>' +
      '<div id="callTabFun" class="callTabPage" style="display:none;gap:14px;margin-top:2px;flex-wrap:wrap;justify-content:center;z-index:1">' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><button id="callFilter" onclick="ONE.calls.filter()" title="Fun video filters — tap to cycle" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="' + W + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 14.5 9.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L8 24" transform="translate(0 -3)"/><path d="M18 3v4M16 5h4M20 11v2M19 12h2"/></svg></button><span style="font-size:9px;font-weight:800;color:rgba(255,255,255,0.65)">Filters</span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><button id="callLens" onclick="ONE.calls.lens()" title="Snapchat-style lenses — tap to cycle" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center">👻</button><span style="font-size:9px;font-weight:800;color:rgba(255,255,255,0.65)">Lenses</span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><button id="callSticker" onclick="ONE.calls.sticker()" title="Sticker burst" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center">😄</button><span style="font-size:9px;font-weight:800;color:rgba(255,255,255,0.65)">Stickers</span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><button id="callMirrorFx" onclick="ONE.calls.mirrorFx()" title="Mirror view" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center">🪞</button><span style="font-size:9px;font-weight:800;color:rgba(255,255,255,0.65)">Mirror</span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><button id="callSurprise" onclick="ONE.calls.surprise()" title="Surprise me — random filter + lens + stickers" style="width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,123,162,0.35);background:linear-gradient(135deg,rgba(251,123,162,0.22),rgba(255,255,255,.09));color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center">🎲</button><span style="font-size:9px;font-weight:800;color:#FB7BA2">Surprise</span></div>' +
      '</div>' +
      '<div id="callTabPad" class="callTabPage" style="display:none;gap:14px;margin-top:2px;flex-wrap:wrap;justify-content:center;z-index:1">' +
      '<button id="callPadBtn" onclick="ONE.calls.pad()" title="Dialpad" style="width:56px;height:56px;border-radius:50%;border:1px solid var(--line-3);background:var(--raise-3);color:#fff;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center"><svg width="24" height="24" viewBox="0 0 24 24" fill="' + W + '" stroke="none"><circle cx="6" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="18" cy="5" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="18" cy="19" r="1.7"/></svg></button>' +
      '</div>' +
      '<div id="callTabAi" class="callTabPage" style="display:none;margin-top:2px;z-index:1;max-width:92%">' +
      '<div style="background:var(--raise-3);border:1px solid var(--line-2);border-radius:18px;padding:14px;backdrop-filter:blur(10px);max-height:300px;overflow-y:auto">' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="font-size:17px">🤖</span><div style="flex:1"><div style="font-size:13px;font-weight:800;color:#fff">ONE AI Call Assistant</div><div style="font-size:10.5px;color:rgba(255,255,255,0.65)">Live AI representative for video calls · voice changer for voice calls</div></div><span id="aiCallState" style="font-size:9px;font-weight:800;letter-spacing:1px;color:rgba(255,255,255,0.5)">OFF</span></div>' +
      '<div style="margin-bottom:12px">' +
      '<div style="font-size:10px;font-weight:800;letter-spacing:1.2px;color:rgba(255,255,255,0.65);text-transform:uppercase;margin-bottom:8px">👤 Your live representative — upload any real photo</div>' +
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<div id="aiRepPreview" style="width:64px;height:64px;border-radius:50%;background:var(--raise-3);border:1px solid var(--line-3);display:flex;align-items:center;justify-content:center;font-size:22px;overflow:hidden">📷</div>' +
      '<div style="flex:1;min-width:150px"><div id="aiRepName" style="font-size:11.5px;font-weight:700;color:#fff">No photo yet</div><div style="font-size:9.5px;color:rgba(255,255,255,0.5)">The photo comes alive on the call — human motions, reactions, presence.</div></div>' +
      '<input type="file" id="aiRepPick" accept="image/*" style="display:none" onchange="ONE.calls.aiPhotoPick(this.files[0])">' +
      '<button onclick="document.getElementById(\'aiRepPick\').click()" style="padding:9px 14px;border-radius:100px;border:1px solid var(--line-3);background:var(--raise-2);color:#fff;font-size:10.5px;font-weight:800;cursor:pointer">Upload photo</button>' +
      '</div></div>' +
      '<div style="font-size:10px;font-weight:800;letter-spacing:1.2px;color:rgba(255,255,255,0.65);text-transform:uppercase;margin-bottom:8px">🎙 Voice changer (your outgoing voice)</div>' +
      '<div id="aiCallVoices" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px;margin-bottom:12px"></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<button id="aiSpeakBtn" onclick="ONE.calls.aiSpeakToggle()" style="padding:9px 14px;border-radius:100px;border:1px solid rgba(46,213,115,0.4);background:rgba(46,213,115,0.12);color:#7CF3B0;font-size:10.5px;font-weight:800;cursor:pointer">🤖 AI does the talking — tap to switch</button>' +
      '<span id="aiVoiceNote" style="font-size:9.5px;color:rgba(255,255,255,0.5)"></span></div>' +
      '<button id="aiGoLiveBtn" onclick="ONE.calls.aiGoLive()" style="width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(135deg,#6C5CE7,#0A50B4);color:#fff;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 10px 28px -8px rgba(108,92,231,0.6)">🪄 Go live with my representative</button>' +
      '<button id="aiAutoJoinSw" onclick="ONE.calls.aiAutoToggle()" style="width:100%;margin-top:8px;padding:11px 13px;border-radius:14px;border:1px solid rgba(46,213,115,0.4);background:rgba(46,213,115,0.1);color:#7CF3B0;font-size:11.5px;font-weight:800;cursor:pointer;text-align:left">✅ Every video call joins automatically</button>' +
      '<div id="aiMemRow" style="display:none;margin-top:9px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);font-size:10.5px;color:rgba(255,255,255,0.72);align-items:center;gap:8px;flex-wrap:wrap">' +
        '<span id="aiMemTxt" style="flex:1;min-width:130px;line-height:1.5"></span>' +
        '<button onclick="ONE.calls.aiMemoryForget()" style="border:none;border-radius:100px;background:rgba(255,255,255,0.08);color:#fff;font-size:10px;font-weight:800;padding:6px 11px;cursor:pointer">Forget</button>' +
      '</div>' +
      '<div style="font-size:9.5px;color:rgba(255,255,255,0.45);margin-top:10px">The assistant greets and then follows the conversation. The other party is shown that an AI representative is on the call — a notice, never an announcement in your name.</div>' +
      '</div>' +
      '</div>' +
      '<div id="callPad" style="display:none;grid-template-columns:repeat(3,minmax(48px,64px));gap:12px;justify-content:center;z-index:1">' +
      [1,2,3,4,5,6,7,8,9,'*',0,'#'].map(k=>'<button class="oneDialKey" data-k="'+k+'" style="width:64px;height:52px;border-radius:14px;border:1px solid var(--line-2);background:var(--raise-3);color:#fff;font-size:20px;font-weight:700;cursor:pointer;backdrop-filter:blur(6px)">'+k+'</button>').join('') +
      '</div>' +
      '<div style="display:flex;gap:18px;margin-top:2px;z-index:1">' +
      '<button id="callAccept" aria-label="Answer call" title="Answer call" style="display:none;width:76px;height:76px;border-radius:50%;border:none;background:linear-gradient(135deg,#2ED573,#7CF3B0);color:#fff;font-size:30px;cursor:pointer;box-shadow:0 0 0 0 rgba(46,213,115,.55);animation:oneRingWave 1.5s ease-out infinite">✆</button>' +
      '<button id="callDecline" aria-label="End call" title="End call" style="width:76px;height:76px;border-radius:50%;border:none;background:linear-gradient(135deg,#FF5252,#FF8A8A);color:#fff;font-size:28px;cursor:pointer;box-shadow:0 0 30px rgba(255,82,82,.45)">✕</button>' +
      '</div></div>';
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:radial-gradient(1200px 700px at 50% 20%,#1a1f3d,#0b0e1e);display:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box';
    // Multitask: tap the mini call card (not a button) to restore full-screen
    d.addEventListener('click', (e) => { if (d.classList.contains('onepip') && !e.target.closest('button')) pip(); });
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'ONE call');
    document.body.appendChild(d);
    $('callAccept').innerHTML = glyph('<path d="M5 4h4l2 5-3 2a14 14 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2C9 20 4 15 3 6a2 2 0 0 1 2-2Z"/>');
    $('callDecline').innerHTML = glyph('<path d="M3 15v-4c5-5 13-5 18 0v4l-5-1v-3a12 12 0 0 0-8 0v3Z"/>');
    $('callWelcome').innerHTML = '<span>ONE · Private call</span>';
    syncControls();
  }
  // Go live: the uploaded photo becomes the live presence on the video call
  async function aiGoLive() {
    // PERSISTED REPRESENTATIVE: if no photo is loaded yet, restore the last
    // one used (account config / localStorage) FIRST — never re-upload.
    if (!aiRepPhoto) {
      try { await restoreReplica(); } catch (e) {}
    }
    if (!aiRepImg && !aiRepPhoto) { toast('Upload a photo first — then go live', 'err'); return; }
    if (S.kind !== 'video') {
      // AUTO-UPGRADE: an audio call switches itself to video so the
      // representative is on camera IMMEDIATELY when Go live is tapped.
      try { await camToggle(); } catch (e) {}
      if (S.kind !== 'video') { toast('Camera unavailable — allow camera access and try again', 'err'); return; }
    }
    // GO LIVE IMMEDIATELY — the representative is on camera now; the motion
    // mirror upgrades it in the background (the tracker load must never hang
    // the button).
    aiActive = true;
    rememberAiContact(); // this contact now uses the AI representative
    const st = document.getElementById('aiCallState');
    if (st) { st.textContent = 'LIVE · going live…'; st.style.color = '#2ED573'; }
    aiStartLoop();
    // The LIVE CONVERSATION drives the representative immediately: the user's
    // real voice moves the mouth/body, and the gesture engine fires natural
    // nods, tilts and smiles while they talk.
    try { await ensureVoiceAmplitude(); } catch (e) {}
    try { startGestureEngine(); } catch (e) {}
    // Smooth facial mirroring: the real camera's landmarks (mouth, smiles,
    // head shake, blinks) drive the photo — rhymes with the user's face.
    let mirrored = false;
    try {
      mirrored = await Promise.race([
        startMotionMirror(),
        new Promise(res => setTimeout(() => res(false), 18000)),
      ]);
    } catch (e) { mirrored = false; }
    if (st) { st.textContent = mirrored ? 'LIVE · mirroring your face' : 'LIVE · your representative'; st.style.color = '#2ED573'; }
    toast('Your representative is live 🪄', 'ok');
    // Pre-call disclosure to the other party (full transparency)
    try { await api('/ai-call/start', { callId: S.callId, avatarId: 'user-photo', disclose: true }); } catch (e) {}
    // The AI greets (TTS) with the mouth synced. A plain "hi" — the
    // representative never announces itself, never says it is standing in for
    // anyone, and then it WAITS: the other party opens the conversation, or the
    // user does. It does not talk over anyone.
    try {
      if (window.speechSynthesis && aiSpeakMode === 'ai') {
        aiSaid = ['Hi.'];
        const u = new SpeechSynthesisUtterance('Hi.');
        u.rate = 1; u.volume = 0.9;
        u.onstart = () => { aiSpeaking = true; };
        u.onboundary = () => { aiMouthOpen = 0.85; setTimeout(() => { aiMouthOpen = 0.25; }, 90); };
        u.onend = () => { aiSpeaking = false; aiMouthOpen = 0; };
        u.onerror = () => { aiSpeaking = false; aiMouthOpen = 0; };
        speechSynthesis.speak(u);
      }
    } catch (e) {}
  }
  /* ── AUTO-JOIN — the representative IS the camera on every video call ──────
     Once a photo is uploaded, EVERY video call — placed or answered — opens
     with the representative on camera and the motion mirror driving it, with
     no tap. A voice-only call is left alone (a face on a voice call is a
     different product). The AI tab's switch (one_ai_auto = '0') turns it off
     everywhere, and it is asked at most once per call (S.aiAutoAsked). */
  function aiAutoOn() { try { return ONE_STORE.getItem('one_ai_auto') !== '0'; } catch (e) { return true; } }
  function aiAutoWanted() {
    try {
      if (S.kind !== 'video') return false;         // video calls only
      if (S.aiAutoAsked || aiActive) return false;  // once per call
      return aiAutoOn();
    } catch (e) { return false; }
  }
  async function aiAutoTry() {
    if (!aiAutoWanted()) return false;
    // The last representative photo restores from the account — never re-upload
    if (!aiRepImg && !aiRepPhoto) { try { await restoreReplica(); } catch (e) {} }
    if (!aiRepImg && !aiRepPhoto) return false;     // no photo yet: nothing to show
    if (!aiAutoWanted()) return false;
    S.aiAutoAsked = true;                          // latch: one join per call
    try { toast('Your representative joined this video call 🪄', 'ok'); } catch (e) {}
    try { await aiGoLive(); } catch (e) { S.aiAutoAsked = false; return false; }
    return true;
  }
  /* ── CONVERSATION MEMORY — what was said, so the next call continues ───────
     Kept per contact, on the account (ONE_STORE → user_prefs), so it follows
     the user to every device. It is written ONLY for calls the representative
     handled: when the user is on the line themselves, nothing about the
     conversation is kept — that is their own private talk, not the assistant's
     to remember. "Forgot" is one tap in the AI tab. */
  const AI_MEM_KEY = 'one_ai_memory';
  let aiSaid = [];                      // what the representative said on THIS call
  function aiMemAll() { try { return JSON.parse(ONE_STORE.getItem(AI_MEM_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function aiMemOf(pin) { if (!pin) return []; const a = aiMemAll(); return Array.isArray(a[String(pin)]) ? a[String(pin)] : []; }
  function aiMemAdd(pin, rec) {
    if (!pin || !rec) return false;
    try {
      const a = aiMemAll();
      const k = String(pin);
      const list = Array.isArray(a[k]) ? a[k] : [];
      list.push(rec);
      while (list.length > 12) list.shift();       // the last dozen calls is plenty
      a[k] = list;
      const keys = Object.keys(a);
      if (keys.length > 60) { keys.slice(0, keys.length - 60).forEach(function (x) { delete a[x]; }); }
      ONE_STORE.setItem(AI_MEM_KEY, JSON.stringify(a));
      return true;
    } catch (e) { return false; }
  }
  function aiMemForget(pin) {
    const p = pin || S.peerPin || '';
    if (!p) { toast('Open a call to forget its memory', 'err'); return; }
    try { const a = aiMemAll(); delete a[String(p)]; ONE_STORE.setItem(AI_MEM_KEY, JSON.stringify(a)); } catch (e) {}
    toast('Forgotten — the next call starts fresh', 'ok');
    aiTabOpen();
  }
  function aiMemLine(pin) {
    const l = aiMemOf(pin);
    if (!l.length) return '';
    const last = l[l.length - 1] || {};
    let when = '';
    try { when = new Date(last.at || Date.now()).toLocaleDateString(); } catch (e) {}
    return (l.length === 1 ? '1 past conversation' : l.length + ' past conversations') +
      ' kept' + (when ? ' · last ' + when : '') + (last.secs ? ' · ' + Math.max(1, Math.round(last.secs / 60)) + ' min' : '');
  }
  window.ONE_AI_MEMORY = { of: aiMemOf, add: aiMemAdd, forget: aiMemForget, line: aiMemLine };
  function aiAutoToggle() {
    const on = !aiAutoOn();
    try { ONE_STORE.setItem('one_ai_auto', on ? '1' : '0'); } catch (e) {}
    toast(on ? 'Your representative joins every video call 🪄' : 'Auto-join off — tap Go live when you want it', 'ok');
    aiTabOpen();
  }
  // Toggle: does the AI human do the real talking (TTS) or does the user talk
  // in their own voice while the avatar still appears?
  function aiSpeakToggle() {
    aiSpeakMode = aiSpeakMode === 'ai' ? 'user' : 'ai';
    try { if (window.speechSynthesis) { if (aiSpeakMode === 'user') speechSynthesis.cancel(); } } catch (e) {}
    toast(aiSpeakMode === 'ai' ? 'AI human does the talking 🤖' : 'You talk — the AI still appears 🎙', 'ok');
    aiTabOpen();
  }
  // ---- ONE AI Call Assistant: live AI representative (video) + voice changer (voice) ----
  let aiCatalog = null, aiActive = false, aiAvatar = null, aiSpeakMode = 'ai';
  let voiceFx = null; // {ctx, nodes, stream, dest, sender}
  async function aiTabOpen() {
    // Restore the saved representative photo (DB / localStorage) on first open
    if (aiRepPhoto === null) { try { await restoreReplica(); } catch (e) {} }
    // The auto-join switch always reads the truth (it is set on every open,
    // not only when the tab markup is first built).
    const autoSw = document.getElementById('aiAutoJoinSw');
    if (autoSw) {
      const on = aiAutoOn();
      autoSw.textContent = (on ? '✅' : '⭕') + ' Every video call joins automatically';
      autoSw.style.color = on ? '#7CF3B0' : 'rgba(255,255,255,0.75)';
      autoSw.style.borderColor = on ? 'rgba(46,213,115,0.4)' : 'rgba(255,255,255,0.18)';
      autoSw.style.background = on ? 'rgba(46,213,115,0.1)' : 'rgba(255,255,255,0.05)';
    }
    // The memory of this contact's past conversations (AI-handled calls only).
    const memRow = document.getElementById('aiMemRow');
    const memTxt = document.getElementById('aiMemTxt');
    if (memRow && memTxt) {
      const line = aiMemLine(S.peerPin);
      memRow.style.display = line ? 'flex' : 'none';
      memTxt.textContent = line ? '🧠 ' + line + ' with ' + (S.peerName || 'this contact') + '.' : '';
    }
    const vcs = document.getElementById('aiCallVoices');
    if (vcs) {
      const opts = [['none','Natural',0],['deep','Deep',-6],['bright','Bright',4],['robot','Robot','ringmod'],['chipmunk','Chipmunk','shiftp'],['echo','Echo','echo']];
      vcs.innerHTML = opts.map(([id,label,param]) => {
        const cur = (window.__voiceFxMode||'none')===id;
        return `<button onclick="ONE.calls.voiceSet('${id}')" style="padding:9px 6px;border-radius:14px;border:1.5px solid ${cur?'var(--accent,#0A50B4)':'rgba(255,255,255,0.12)'};background:${cur?'rgba(10,80,180,0.2)':'rgba(255,255,255,0.05)'};cursor:pointer;font-size:10px;font-weight:800;color:#fff">${label}</button>`;
      }).join('');
      const sb2 = document.getElementById('aiSpeakBtn');
      if (sb2) { const aiT = (typeof aiSpeakMode!=='undefined'?aiSpeakMode:'ai')==='ai'; sb2.textContent = aiT ? '🤖 AI does the talking — tap to switch' : '🎙 You talk — tap for the AI voice'; sb2.style.borderColor = aiT ? 'rgba(46,213,115,0.4)' : 'rgba(255,255,255,0.2)'; sb2.style.background = aiT ? 'rgba(46,213,115,0.12)' : 'rgba(255,255,255,0.06)'; sb2.style.color = aiT ? '#7CF3B0' : 'rgba(255,255,255,0.75)'; }
    }
  }
  async function aiPick(id) {
    aiAvatar = id;
    const a = ((aiCatalog && aiCatalog.avatars) || []).find(x => x.id === id);
    aiActive = !aiActive || aiAvatar !== null;
    rememberAiContact(); // this contact now uses the AI representative
    const st = document.getElementById('aiCallState');
    if (st) { st.textContent = 'ON · ' + (a ? a.name : 'AI'); st.style.color = '#2ED573'; }
    // Your outgoing voice takes the selected human race's voice character —
    // the voice FX auto-matches the avatar's accent/depth.
    try {
      const a3 = a;
      const raceVoice = { Japanese: 'bright', Chinese: 'natural', American: 'natural', British: 'bright', European: 'natural', African: 'deep', Indian: 'natural', Latino: 'natural', Arab: 'deep' };
      const vr = raceVoice[(a3 && a3.race) || 'European'];
      window.__voiceFxMode = vr === 'natural' ? 'none' : vr;
      applyVoiceFx();
      const vn = document.getElementById('aiVoiceNote');
      if (vn) vn.textContent = 'Your voice: ' + ((a3 && a3.race) || 'European') + ' character' + (vr !== 'natural' ? ' (' + vr + ')' : '');
    } catch (e) {}
    // Pre-call disclosure: the other party is always told when an AI joins
    try { await api('/ai-call/start', { callId: S.callId, avatarId: id, disclose: true }); } catch (e) {}
    // Video calls: the AI human APPEARS INSTEAD of the user's camera — animated,
    // blinking, mouth-synced. Voice calls keep the voice changer.
    if (S.kind === 'video') {
      aiStartLoop();
      // The LIVE conversation drives the representative: voice amplitude +
      // gesture engine start immediately (mouth, nods, smiles, body movement).
      try { await ensureVoiceAmplitude(); } catch (e) {}
      try { startGestureEngine(); } catch (e) {}
    }
    // AI speaks toggle: default ON (the AI human does the talking); the user can
    // switch to their own voice — the avatar still appears and moves.
    aiSpeakMode = 'ai';
    const st2 = document.getElementById('aiCallState');
    if (st2) { st2.textContent = 'ON · ' + (a ? a.name : 'AI'); st2.style.color = '#2ED573'; }
    // The AI speaks with the call (device TTS, aligned to the conversation) —
    // greets on join and responds as the conversation flows.
    try {
      const a2 = a;
      if (window.speechSynthesis && aiSpeakMode === 'ai') {
        /* A plain greeting and then silence — see the note in aiGoLive(). */
        const greet = 'Hi.';
        aiSaid = [greet];
        const u = new SpeechSynthesisUtterance(greet);
        const vs=(aiCatalog&&aiCatalog.voices)||[];
        const wantVoice=vs.find(v=>v.id===(a2&&a2.defaultVoiceId));
        const allV=speechSynthesis.getVoices();
        if(wantVoice){ const match=allV.find(v=>v.name.toLowerCase().includes(wantVoice.accent.toLowerCase()))||allV.find(v=>v.lang.toLowerCase().startsWith(wantVoice.accent.toLowerCase().slice(0,2))); if(match)u.voice=match; }
        u.rate=1; u.pitch=1; u.volume=0.9;
        // Mouth-sync: the avatar's mouth moves while the AI speaks
        u.onstart=()=>{ aiSpeaking=true; };
        u.onboundary=()=>{ aiMouthOpen=0.85; setTimeout(()=>{ aiMouthOpen=0.25; },90); };
        u.onend=()=>{ aiSpeaking=false; aiMouthOpen=0; };
        u.onerror=()=>{ aiSpeaking=false; aiMouthOpen=0; };
        speechSynthesis.speak(u);
      }
    } catch (e) {}
    aiTabOpen();
    // Video call: overlay the AI representative badge on the local video
    if (S.kind === 'video') {
      const lv = $('callLocalVid');
      if (lv && !document.getElementById('aiRepTag')) {
        const tag = document.createElement('div');
        tag.id = 'aiRepTag';
        tag.style.cssText = 'position:absolute;bottom:8px;left:8px;z-index:3;background:linear-gradient(135deg,rgba(108,92,231,0.9),rgba(10,80,180,0.9));color:#fff;font-size:9px;font-weight:800;letter-spacing:1px;border-radius:100px;padding:3px 9px;box-shadow:0 4px 14px rgba(0,0,0,0.4)';
        tag.textContent = '🤖 AI · ' + (a ? a.name : 'Assistant');
        lv.parentNode && lv.parentNode.appendChild(tag);
      }
    }
    toast('AI Assistant live — the other party was notified 🤖', 'ok');
    aiTabOpen();
  }
  // ---- The user's uploaded photo IS the AI representative: loaded, stored on
  // the account, and animated as an alive human presence on video calls. ----
  let aiRepPhoto = null, aiRepImg = null;
  // ── PERSISTENT REPRESENTATIVE — the last photo used stays on the account
  // and restores automatically on every call/session. The user NEVER has to
  // re-upload until they choose to change it. ──
  function replicaStoredUrl() {
    try { return ONE_STORE.getItem('one_ai_replica_photo') || null; } catch (e) { return null; }
  }
  function paintReplicaPreview(url) {
    const pv = document.getElementById('aiRepPreview');
    if (pv) pv.innerHTML = '<img src="' + url + '" style="width:100%;height:100%;object-fit:cover">';
    const nm = document.getElementById('aiRepName');
    if (nm) nm.textContent = 'Your representative — ready to go live';
  }
  async function restoreReplica() {
    // 1) Server config (the upload persists the photoUrl on the account)
    let ph = null;
    try {
      const cfg = await api('/ai-call/config');
      ph = (cfg && (cfg.photoUrl || (cfg.config && cfg.config.photoUrl))) ||
           ((cfg && cfg.config && cfg.config.customAvatar && cfg.config.customAvatar.photoUrl) || null);
    } catch (e) {}
    // 2) localStorage fallback (survives offline / fast restore)
    if (!ph) ph = replicaStoredUrl();
    if (!ph || aiRepImg) return false;
    try { try { ONE_STORE.setItem('one_ai_replica_photo', ph); } catch (e) {} } catch (e) {}
    aiRepPhoto = ph;
    paintReplicaPreview(ph);
    const img = new Image();
    await new Promise(res => { img.onload = res; img.onerror = res; img.src = ph; });
    aiRepImg = img;
    return true;
  }
  // ── AUTO-SWITCH — the contact last used with the AI representative is
  // remembered (per device). When they call again, the SAME representative
  // (last photo + motion) joins automatically the moment the call answers. ──
  function rememberAiContact() {
    try {
      if (S.peerPin) ONE_STORE.setItem('one_ai_last_contact', JSON.stringify({ pin: S.peerPin, name: S.peerName || '' }));
    } catch (e) {}
  }
  function isRememberedAiContact(pin) {
    try {
      const raw = ONE_STORE.getItem('one_ai_last_contact');
      if (!raw || !pin) return false;
      const c = JSON.parse(raw);
      return !!c && String(c.pin || '') === String(pin);
    } catch (e) { return false; }
  }
  async function aiPhotoPick(file) {
    if (!file) return;
    const dataUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(file); });
    aiRepPhoto = dataUrl;
    const img = new Image();
    await new Promise(res => { img.onload = res; img.onerror = res; img.src = dataUrl; });
    aiRepImg = img;
    paintReplicaPreview(dataUrl);
    const nm = document.getElementById('aiRepName');
    if (nm) nm.textContent = 'Your representative is ready — tap "Go live" on a video call';
    // Store on the account (DB-driven, persists until changed) + locally
    try {
      const r = await api('/ai-call/upload-avatar', { data: dataUrl });
      if (r && r.photoUrl) { try { ONE_STORE.setItem('one_ai_replica_photo', r.photoUrl); } catch (e) {} }
    } catch (e) {
      try { ONE_STORE.setItem('one_ai_replica_photo', dataUrl); } catch (e2) {}
    }
    if (S.kind === 'video' && aiActive) aiStartLoop(); // live already? start now
  }
  // ---- MOTION MIRROR: the user's REAL camera is analyzed (MediaPipe face
  // landmarks) and the UPLOADED PHOTO reproduces every motion — mouth open,
  // nods, head shake, smiles, blinks — so the photo IS the on-camera
  // appearance while the real user behaves naturally off-camera. ----
  let faceCam = null, faceLandmarker = null, faceLoop = null, faceTrack = null;
  let liveMotion = { mouthOpen: 0, smile: 0, nodY: 0, shakeX: 0, blink: 0 };
  let aiMouthSmooth = null;
  async function ensureFaceLandmarker() {
    if (faceLandmarker) return faceLandmarker;
    // The tasks-vision export is FilesetResolver (NOT Fileset) — using the
    // wrong name is why the tracker silently never initialized.
    if (!window.FilesetResolver || !window.FaceLandmarker) {
      try {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
        window.FilesetResolver = vision.FilesetResolver; window.FaceLandmarker = vision.FaceLandmarker;
      } catch (e) { throw new Error('tracker unavailable'); }
    }
    if (!window.FilesetResolver || !window.FaceLandmarker) throw new Error('tracker unavailable');
    // The wasm + model loads race a 15s timeout — a slow CDN never hangs the mirror
    const files = await Promise.race([
      window.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'),
      new Promise((res, rej) => setTimeout(() => rej(new Error('wasm timeout')), 15000)),
    ]);
    faceLandmarker = await Promise.race([
      window.FaceLandmarker.createFromFiles(files, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
        runningMode: 'VIDEO', numFaces: 1,
      }),
      new Promise((res, rej) => setTimeout(() => rej(new Error('model timeout')), 15000)),
    ]);
    return faceLandmarker;
  }
  async function startMotionMirror() {
    // The user's REAL face drives the photo's live motions. Reuse the call's
    // own camera track when available — a second camera grab fails on phones
    // (camera busy) and is unnecessary on desktop.
    try {
      let vt = S.local && S.local.getVideoTracks && S.local.getVideoTracks()[0];
      if (vt && vt.readyState === 'live') {
        faceCam = null; // we do NOT own it — never stop the call's camera
      } else {
        faceCam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } } });
        vt = faceCam.getVideoTracks()[0];
      }
      faceTrack = vt;
      const v = document.createElement('video');
      v.id = 'faceCamVid'; v.autoplay = true; v.playsInline = true; v.muted = true;
      v.style.cssText = 'position:fixed;width:2px;height:2px;opacity:0.01;pointer-events:none;bottom:0;left:0';
      document.body.appendChild(v);
      v.srcObject = new MediaStream([vt]);
      const lm = await ensureFaceLandmarker();
      const tick = () => {
        try {
          if (v.readyState >= 2) {
            const res = lm.detectForVideo(v, performance.now());
            const lms = res && res.faceLandmarks && res.faceLandmarks[0];
            if (lms && lms.length > 400) {
              /* Raw geometry of the REAL face, in units of face height so it is
                 independent of distance from the camera. Normalising against a
                 slowly-moving personal baseline (below) is what makes this
                 SENSITIVE: a 2mm lip parting or a half-closed lid is measured
                 against THIS user's resting face, not against an average one. */
              const faceH = Math.abs(lms[10].y - lms[152].y) || 0.2;
              aiCalibrate({
                mouth: Math.abs(lms[14].y - lms[13].y) / faceH,
                eye: (Math.abs(lms[145].y - lms[159].y) + Math.abs(lms[374].y - lms[386].y)) / (2 * faceH),
                smile: (lms[291].x - lms[61].x) / faceH,
                corner: (((lms[61].y + lms[291].y) / 2) - lms[13].y) / faceH,
                nod: (lms[1].y - (lms[10].y + lms[152].y) / 2) / faceH,
                yaw: (lms[1].x - (lms[33].x + lms[263].x) / 2) / faceH,
                roll: Math.atan2(lms[263].y - lms[33].y, lms[263].x - lms[33].x),
              });
            }
          }
        } catch (e) {}
        faceLoop = requestAnimationFrame(tick);
      };
      if (!faceLoop) tick();
      // AUDIO AMPLITUDE: the real voice's loudness drives the mouth too — the
      // mouth moves smoothly and accurately with the actual spoken words.
      try { await ensureVoiceAmplitude(); } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  // ---- VOICE AMPLITUDE — the LIVE conversation drives the representative's
  // mouth: the user's actual voice loudness (mic) is measured 16x/second and
  // the photo's mouth, smiles and gestures flow with it in real time. Starts
  // the moment the AI goes live — the face tracker is NOT required. ----
  const voiceAmplitude = { stream: null, ownStream: null, tick: null, level: 0 };
  async function ensureVoiceAmplitude() {
    if (voiceAmplitude.tick) return true;
    try {
      // Reuse the call's own mic track when available (no extra permission prompt)
      let stream = null;
      if (S.local && S.local.getAudioTracks && S.local.getAudioTracks().length) {
        stream = new MediaStream(S.local.getAudioTracks());
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        voiceAmplitude.ownStream = stream; // we own it → stop it on cleanup
      }
      const ac = window._oneDialAC || (window._oneDialAC = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state === 'suspended') ac.resume();
      const srcN = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser(); an.fftSize = 512;
      srcN.connect(an);
      const buf = new Float32Array(an.fftSize);
      voiceAmplitude.tick = setInterval(() => {
        try {
          an.getFloatTimeDomainData(buf);
          let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          const rms = Math.sqrt(sum / buf.length);
          voiceAmplitude.level = Math.min(1, rms * 6); // normalized 0..1
        } catch (e) {}
      }, 60);
      return true;
    } catch (e) { return false; }
  }
  // ---- GESTURE ENGINE — full human behavior while the conversation flows:
  // natural nods, head tilts and smiles that auto-fire while the voice is
  // active (and soft idle motion when silent), so the uploaded photo behaves
  // exactly like the user personally sitting on the video call. ----
  let aiGestureT = null;
  let aiGesture = { nodUntil: 0, nodDur: 900, nodAmp: 0, smileUntil: 0 };
  function startGestureEngine() {
    stopGestureEngine();
    aiGestureT = setInterval(() => {
      try {
        const speaking = aiSpeaking || (voiceAmplitude.level || 0) > 0.06;
        const now = performance.now();
        if (speaking && now > aiGesture.nodUntil && Math.random() < 0.4) {
          aiGesture.nodUntil = now + 850 + Math.random() * 750;
          aiGesture.nodDur = 850 + Math.random() * 400;
          aiGesture.nodAmp = 6 + Math.random() * 10;
        }
        if (speaking && now > aiGesture.smileUntil && Math.random() < 0.32) {
          aiGesture.smileUntil = now + 1400 + Math.random() * 1800;
        }
      } catch (e) {}
    }, 1100);
  }
  function stopGestureEngine() {
    try { if (aiGestureT) { clearInterval(aiGestureT); aiGestureT = null; } } catch (e) {}
    aiGesture = { nodUntil: 0, nodDur: 900, nodAmp: 0, smileUntil: 0 };
  }
  function stopMotionMirror() {
    try { if (faceLoop) { cancelAnimationFrame(faceLoop); faceLoop = null; } } catch (e) {}
    try {
      if (voiceAmplitude.tick) { clearInterval(voiceAmplitude.tick); voiceAmplitude.tick = null; }
      // Only stop streams WE own — never the call's own mic track
      if (voiceAmplitude.ownStream) { voiceAmplitude.ownStream.getTracks().forEach(t2 => t2.stop()); voiceAmplitude.ownStream = null; }
      voiceAmplitude.stream = null; voiceAmplitude.level = 0; aiMouthSmooth = null;
    } catch (e) {}
    try { stopGestureEngine(); } catch (e) {}
    try { if (faceCam) { faceCam.getTracks().forEach(t => t.stop()); faceCam = null; } } catch (e) {}
    faceTrack = null;
    const v = document.getElementById('faceCamVid'); if (v) v.remove();
    liveMotion = { mouthOpen: 0, smile: 0, nodY: 0, shakeX: 0, blink: 0 };
  }
  // ---- AI human avatar: an animated face rendered on a canvas — blinks, moves
  // with speech (mouth synced to the TTS boundary events) and is SENT AS THE
  // USER'S CAMERA via canvas.captureStream + replaceTrack, so the other party
  // sees the AI human doing the talking while the real user talks. ----
  let aiCanvasStream = null, aiRafId = null, aiBlinkT = null, aiSpeaking = false, aiMouthOpen = 0;
  const AI_SKIN = { Japanese:'#F5D9C8', Chinese:'#F2D3B8', American:'#F0C8A8', British:'#F5D3C0', European:'#F2D0B5', African:'#8D5A3B', Indian:'#C68B59', Latino:'#C99A6B', Arab:'#D9A876' };
  function aiSkinTone() {
    const a = ((aiCatalog && aiCatalog.avatars) || []).find(x => x.id === aiAvatar);
    return AI_SKIN[(a && a.race) || 'European'] || '#F2D0B5';
  }
  /* ══ THE MIRROR'S NERVES ═══════════════════════════════════════════════
     Calibrate → normalise → smooth. The old mirror compared every face to a
     fixed constant, so a user whose resting mouth was already open never moved
     and a blink needed to be almost half-closed to register at all. A slow
     baseline per signal gives the RESTING value of THIS face, the live
     deviation from it is the motion, and an EMA on the way out removes the
     landmark jitter that made the photo twitch instead of move. */
  let aiCal = null, aiMotionSmooth = null;
  function aiCalibrate(r) {
    const A = 0.02; // baseline creeps at ~2%/frame: it tracks the face, not the motion
    if (!aiCal) {
      aiCal = { n: 0, base: { mouth: r.mouth, eye: r.eye, smile: r.smile, corner: r.corner, nod: r.nod, yaw: r.yaw, roll: r.roll } };
      return;
    }
    const b = aiCal.base;
    aiCal.n = Math.min(180, aiCal.n + 1);
    /* The eye baseline is asymmetric on purpose: eyes are closed for ~100ms at
       a time, so a plain baseline would swallow a blink. Opening is tracked
       fast, closing slowly — the resting value therefore stays the OPEN eye. */
    const k = (name, a) => { b[name] = b[name] + (r[name] - b[name]) * a; };
    k('mouth', A); k('smile', A); k('corner', A); k('nod', A); k('yaw', A); k('roll', 0.05);
    b.eye = (r.eye > b.eye) ? b.eye + (r.eye - b.eye) * 0.25 : b.eye + (r.eye - b.eye) * 0.004;
    const cl = (v) => Math.max(0, Math.min(1, v));
    const gain = Math.min(1, aiCal.n / 24); // no jolt in the first half second
    const tgt = {
      mouthOpen: cl((r.mouth - b.mouth) / 0.085) * gain,
      smile: cl((r.smile - b.smile) / 0.10) * gain,
      cornerLift: cl((r.corner - b.corner) / 0.022) * gain,
      blink: cl((b.eye - r.eye) / 0.030) * gain,
      nodY: Math.max(-1, Math.min(1, (r.nod - b.nod) / 0.045)) * gain,
      shakeX: Math.max(-1, Math.min(1, (r.yaw - b.yaw) / 0.045)) * gain,
      roll: (r.roll - b.roll) * gain,
    };
    const S = aiMotionSmooth || (aiMotionSmooth = Object.assign({}, tgt));
    /* 0.30 keeps it instant enough to look alive at a 30 fps landmark rate
       while killing the single-frame spikes that read as a glitch. */
    Object.keys(tgt).forEach(key => { S[key] = S[key] + (tgt[key] - S[key]) * 0.30; });
    liveMotion.mouthOpen = S.mouthOpen;
    liveMotion.smile = S.smile;
    liveMotion.cornerLift = S.cornerLift;
    liveMotion.blink = S.blink;
    liveMotion.nodY = S.nodY;
    liveMotion.shakeX = S.shakeX;
    liveMotion.roll = S.roll;
  }
  /* ══ THE PHOTO'S OWN GEOMETRY ══════════════════════════════════════════
     To warp the uploaded photo, the photo needs a face of its own: the
     landmarker is run ONCE over it, and the same indices the live face uses
     are recorded as fractions of the image, so every live motion lands on the
     right part of THIS picture (a portrait off-centre, a wide shot, a tilted
     selfie) instead of on a guessed rectangle. */
  let aiPhotoFace = null, aiPhotoFaceTried = false;
  function aiReadPhotoFace(img) {
    if (aiPhotoFace || aiPhotoFaceTried || !faceLandmarker || !img) return aiPhotoFace;
    aiPhotoFaceTried = true;
    try {
      const res = faceLandmarker.detect(img);
      const lms = res && res.faceLandmarks && res.faceLandmarks[0];
      if (!lms || lms.length < 400) return null;
      const top = lms[10].y, chin = lms[152].y;
      const fh = Math.max(0.0001, chin - top);
      const eyeY = (lms[159].y + lms[386].y) / 2;
      aiPhotoFace = {
        fh, top, chin, eyeY,
        eyeX: (lms[33].x + lms[263].x) / 2,
        eyeSpan: Math.max(0.02, lms[263].x - lms[33].x),
        eyeLidY: (lms[145].y + lms[374].y) / 2,
        browY: (lms[105].y + lms[334].y) / 2,
        mouthX: (lms[61].x + lms[291].x) / 2,
        mouthY: (lms[13].y + lms[14].y) / 2,
        mouthW: Math.max(0.03, lms[291].x - lms[61].x),
        lowerLipY: lms[17].y,
      };
    } catch (e) {}
    return aiPhotoFace;
  }
  /* Draw the photo's mouth band again, stretched open by the real lip parting
     and widened by the real smile — the picture's OWN lips, not paint. */
  function aiWarpMouth(ctx2, img, dw, dh, f, open, smile, cornerLift) {
    const mx = (f.mouthX - 0.5) * dw, my = (f.mouthY - 0.5) * dh;
    const bandTop = (f.mouthY - f.fh * 0.055 - 0.5) * dh;
    const bandBot = (f.lowerLipY + f.fh * 0.045 - 0.5) * dh;
    const bandH = Math.max(6, bandBot - bandTop);
    const bandW = Math.max(10, f.mouthW * 1.35 * dw);
    const grow = 1 + open * 1.55;
    const wide = 1 + smile * 0.16;
    ctx2.save();
    ctx2.beginPath();
    const rr = Math.min(bandW, bandH * grow) * 0.34;
    const x0 = mx - bandW / 2, y0 = my - bandH / 2 - cornerLift * dh * 0.012;
    const w0 = bandW, h0 = bandH * grow;
    ctx2.moveTo(x0 + rr, y0);
    ctx2.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, rr);
    ctx2.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, rr);
    ctx2.arcTo(x0, y0 + h0, x0, y0, rr);
    ctx2.arcTo(x0, y0, x0 + w0, y0, rr);
    ctx2.closePath();
    ctx2.clip();
    /* The band, lifted from the photo and re-drawn taller (jaw drop) and a
       touch wider (smile) about its own centre. */
    ctx2.translate(x0 + w0 / 2, y0 + h0 / 2);
    ctx2.scale(wide, grow);
    ctx2.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx2.restore();
    if (open > 0.05) {
      ctx2.save();
      const ig = ctx2.createLinearGradient(0, my - bandH / 2, 0, my + bandH * grow * 0.5);
      ig.addColorStop(0, 'rgba(24,10,12,' + Math.min(0.42, open * 0.5).toFixed(3) + ')');
      ig.addColorStop(1, 'rgba(24,10,12,0)');
      ctx2.fillStyle = ig;
      ctx2.beginPath();
      ctx2.ellipse(mx, my + bandH * grow * 0.10, bandW * 0.42, bandH * grow * 0.40, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.restore();
    }
  }
  /* A blink, done the way an eyelid does it: the skin ABOVE the eye is drawn
     down over it, so the photo's own eyelid closes its own eye. */
  function aiWarpBlink(ctx2, img, dw, dh, f, amt) {
    if (amt <= 0.04) return;
    const eyeW = Math.max(14, f.eyeSpan * 0.46 * dw);
    const eyeH = Math.max(8, f.fh * 0.10 * dh);
    const lidH = Math.max(6, (f.eyeLidY - f.browY) * dh);
    const cy = (f.eyeLidY - 0.5) * dh;
    [-1, 1].forEach(side => {
      const cx = ((f.eyeX + side * f.eyeSpan * 0.5) - 0.5) * dw;
      ctx2.save();
      ctx2.beginPath();
      ctx2.ellipse(cx, cy + eyeH * 0.12, eyeW * 0.55, eyeH * (0.55 + 0.45 * amt), 0, 0, Math.PI * 2);
      ctx2.clip();
      const srcTop = (f.eyeLidY - f.fh * 0.085 - 0.5) * dh;
      const srcH = Math.max(4, lidH + eyeH * 0.7);
      ctx2.drawImage(img, -dw / 2, -dh / 2 + srcTop, dw, srcH * (1 + amt * 0.55));
      ctx2.restore();
      ctx2.save();
      ctx2.globalAlpha = Math.min(0.5, amt);
      ctx2.fillStyle = 'rgba(0,0,0,0.35)';
      ctx2.beginPath();
      ctx2.ellipse(cx, cy - eyeH * 0.30 * amt, eyeW * 0.5, eyeH * 0.10, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.restore();
    });
  }
  function aiDrawFrame() {
    const cv = document.getElementById('aiAvatarCanvas');
    if (!cv) return;
    const ctx2 = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const t = Date.now();
    // background: soft studio gradient
    const g = ctx2.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1a1f3d'); g.addColorStop(1, '#0b0e1e');
    ctx2.fillStyle = g; ctx2.fillRect(0, 0, w, h);
    // ── The uploaded photo, ALIVE: breathing (scale), head sway (translate+tilt),
    // micro-expressions (subtle brightness), and a speaking pulse that animates
    // the lower face region — the photo behaves like a live human on camera. ──
    if (aiRepImg) {
      // LIVE MOTION MIRROR: when the user's camera is tracked, the photo
      // performs THEIR motions — nods, shakes, mouth, smiles, blinks — so the
      // on-camera appearance is the photo behaving as the real user does.
      // WITHOUT the tracker, the LIVE CONVERSATION drives everything: the
      // user's real voice amplitude moves the mouth and body, and the gesture
      // engine fires natural nods, tilts and smiles while they talk — full
      // human behavior, exactly as if they were personally on the call.
      const mirroring = !!(faceTrack && faceLoop);
      const m = liveMotion || {};
      const voiceLvl = voiceAmplitude.level || 0;
      const voiceActive = !mirroring && voiceLvl > 0.06;
      const now = performance.now();
      const gesturing = !mirroring && now < aiGesture.nodUntil;
      const nodPhase = Math.sin(((aiGesture.nodUntil - now) / (aiGesture.nodDur || 900)) * Math.PI);
      const breathe = mirroring ? (1 + Math.sin(t / 2100) * 0.006) : (1 + Math.sin(t / 2100) * 0.008 + (voiceActive ? voiceLvl * 0.004 : 0));
      const sway = mirroring ? (m.shakeX || 0) * 14 + Math.sin(t / 1500) * 1.5
        : Math.sin(t / 1500) * 4 + (voiceActive ? Math.sin(t / 240) * 2.5 + voiceLvl * 4 : (aiSpeaking ? Math.sin(t / 240) * 2.5 : 0));
      // nods: face-tracker pitch, or gesture-engine nod bursts while talking
      const nodY = mirroring ? (m.nodY || 0) * 16
        : (gesturing ? nodPhase * (aiGesture.nodAmp || 6)
        : (voiceActive ? Math.sin(t / 850) * 2.2 : 0));
      const tilt = mirroring ? (m.shakeX || 0) * 0.05 + ((m.nodY || 0)) * 0.03
        : (gesturing ? nodPhase * 0.028
        : Math.sin(t / 2600) * 0.012 + (voiceActive || aiSpeaking ? Math.sin(t / 500) * 0.008 : 0));
      const iw = aiRepImg.naturalWidth || w, ih = aiRepImg.naturalHeight || h;
      const scale = Math.max(w / iw, h / ih) * breathe * 1.04;
      const dw = iw * scale, dh = ih * scale;
      ctx2.save();
      ctx2.translate(w / 2 + sway, h / 2 + nodY + (mirroring ? 0 : Math.sin(t / 2400) * 2.4));
      ctx2.rotate(tilt);
      // micro-expression: a gentle brightness lift on the face while speaking
      if (aiSpeaking || voiceActive) { ctx2.filter = 'brightness(1.05) saturate(1.04)'; }
      ctx2.drawImage(aiRepImg, -dw / 2, -dh / 2, dw, dh);
      ctx2.filter = 'none';
      // ── MOUTH: smooth + accurate — the face tracker's mouth value blends
      // with the real voice's amplitude (lerp-smoothed), so the photo's mouth
      // moves precisely with the actual spoken words, never jumpy. Without the
      // tracker the LIVE conversation (mic amplitude + AI TTS) drives it. ──
      const rawMouth = mirroring ? Math.max(m.mouthOpen || 0, (voiceAmplitude.level || 0) * 0.85)
        : Math.max(
            aiSpeaking ? (aiMouthOpen || (Math.sin(t / 180) * 0.5 + 0.5) * 0.7) : 0,
            voiceLvl * 0.9
          );
      aiMouthSmooth = aiMouthSmooth == null ? rawMouth : aiMouthSmooth + (rawMouth - aiMouthSmooth) * 0.28;
      const mouthAmt = Math.max(0, Math.min(1, aiMouthSmooth));
      /* Smile: the real mouth-corner width from the face, plus how far the
         corners have RISEN above the top lip (cornerLift) — a smile is corners
         going up, not only the mouth getting wider. */
      const smileAmt = mirroring ? Math.max(0, (m.smile || 0))
        : Math.min(0.45, (voiceActive ? 0.16 + voiceLvl * 0.35 : (aiSpeaking ? 0.2 : 0)) + (now < aiGesture.smileUntil ? 0.16 : 0));
      const cornerAmt = mirroring ? (m.cornerLift || 0) : smileAmt;
      /* Blink: the live eyelid distance while mirroring; a smooth close/open
         curve when the conversation alone is driving the face. */
      let blinkAmt;
      if (mirroring) blinkAmt = Math.max(0, Math.min(1, m.blink || 0));
      else { const ph = Date.now() % 3800; blinkAmt = ph < 170 ? Math.sin((ph / 170) * Math.PI) : 0; }
      /* Warp the PHOTO — its own lips, its own eyelids — whenever the picture's
         face geometry could be read. Falls back to the old band approximation
         only for a photo the tracker cannot find a face in. */
      const pf = aiReadPhotoFace(aiRepImg);
      if (pf) {
        if (smileAmt > 0.02 || cornerAmt > 0.02) {
          ctx2.save();
          ctx2.globalAlpha = Math.min(0.85, 0.35 + Math.max(smileAmt, cornerAmt) * 0.5);
          ctx2.strokeStyle = 'rgba(96,44,44,0.5)';
          ctx2.lineWidth = Math.max(1, w * 0.005); ctx2.lineCap = 'round';
          const cxm = (pf.mouthX - 0.5) * w, cym = (pf.mouthY - 0.5) * h;
          const halfW = pf.mouthW * 0.5 * w;
          ctx2.beginPath();
          ctx2.moveTo(cxm - halfW, cym + h * 0.004);
          ctx2.quadraticCurveTo(cxm, cym + h * (0.010 + Math.max(smileAmt, cornerAmt) * 0.026), cxm + halfW, cym + h * 0.004);
          ctx2.stroke();
          ctx2.restore();
        }
        aiWarpMouth(ctx2, aiRepImg, dw, dh, pf, Math.max(mouthAmt, mirroring ? 0 : voiceLvl * 0.9), Math.max(smileAmt, cornerAmt), cornerAmt);
        aiWarpBlink(ctx2, aiRepImg, dw, dh, pf, blinkAmt);
      } else if (mouthAmt > 0.04) {
        const mw2 = w * 0.30, mh2 = h * 0.14;
        const mx = -mw2 / 2, my = h * 0.085;
        const shift = mouthAmt * h * 0.045;
        ctx2.save();
        ctx2.beginPath();
        const rr = mw2 * 0.32;
        ctx2.moveTo(mx + rr, my); ctx2.arcTo(mx + mw2, my, mx + mw2, my + mh2, rr);
        ctx2.arcTo(mx + mw2, my + mh2, mx, my + mh2, rr);
        ctx2.arcTo(mx, my + mh2, mx, my, rr);
        ctx2.arcTo(mx, my, mx + mw2, my, rr);
        ctx2.clip();
        ctx2.drawImage(aiRepImg, -dw / 2, -dh / 2 - shift * 0.35, dw, dh + shift);
        ctx2.restore();
      }
      ctx2.restore();
      // Speaking pulse (non-mirroring fallback): a soft highlight on the lower
      // face while the AI speaks or the live conversation flows
      if (!mirroring && (aiSpeaking || aiMouthOpen > 0 || voiceLvl > 0.05)) {
        const pulse = Math.max(aiMouthOpen || 0, voiceLvl, (Math.sin(t / 180) * 0.5 + 0.5)) * 0.16;
        const jg = ctx2.createRadialGradient(w / 2, h * 0.68, 0, w / 2, h * 0.68, w * 0.22);
        jg.addColorStop(0, 'rgba(255,255,255,' + pulse.toFixed(3) + ')');
        jg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx2.fillStyle = jg;
        ctx2.fillRect(0, h * 0.5, w, h * 0.5);
      }
      // Presence watermark
      ctx2.fillStyle = 'rgba(255,255,255,0.3)';
      ctx2.font = '600 ' + Math.round(w * 0.032) + 'px Inter, sans-serif';
      ctx2.fillText('AI PRESENCE', w * 0.05, h * 0.94);
    } else {
      // No photo yet: a friendly placeholder with a prompt
      ctx2.fillStyle = 'rgba(255,255,255,0.75)';
      ctx2.font = '800 ' + Math.round(w * 0.05) + 'px Sora, Inter, sans-serif';
      ctx2.textAlign = 'center';
      ctx2.fillText('Upload a photo', w / 2, h / 2 - 10);
      ctx2.font = '500 ' + Math.round(w * 0.033) + 'px Inter, sans-serif';
      ctx2.fillStyle = 'rgba(255,255,255,0.45)';
      ctx2.fillText('Your representative goes live here', w / 2, h / 2 + 26);
      ctx2.textAlign = 'left';
    }
  }
  function aiBlinking() { return (Date.now() % 3800) < 160; } // natural blink every ~3.8s
  function aiStartLoop() {
    let cv = document.getElementById('aiAvatarCanvas');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'aiAvatarCanvas';
      cv.width = 360; cv.height = 480; // lighter = smoother stream on any device
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;z-index:2';
      const stage = $('callStage');
      if (stage) stage.appendChild(cv); // live INSIDE the video stage (dock stays below)
    }
    cv.style.display = 'block';
    try { applyFilter(); } catch (e) {} // keep any active filter/lens on the representative view
    const draw = () => { aiDrawFrame(); aiRafId = requestAnimationFrame(draw); };
    if (!aiRafId) draw();
    // capture at 24fps — smooth like a normal video call
    // send the avatar AS THE CAMERA (the other party sees the AI human)
    try {
      const stream = cv.captureStream(24);
      aiCanvasStream = stream;
      const outTrack = stream.getVideoTracks()[0];
      if (S.pc && S.pc.getSenders && outTrack) {
        const sender = S.pc.getSenders().find(x => x.track && x.track.kind === 'video');
        if (sender) { sender.replaceTrack(outTrack); toast('AI human is on camera — the other party sees it 🤖', 'ok'); }
      }
      // hide the local camera thumbnail (the AI replaces the user's appearance)
      const lv = $('callLocalVid'); if (lv) lv.style.display = 'none';
    } catch (e) { toast('Could not put the AI on camera', 'err'); }
  }
  function aiStopLoop() {
    try { if (aiRafId) { cancelAnimationFrame(aiRafId); aiRafId = null; } } catch (e) {}
    aiActive = false;
    const cv = document.getElementById('aiAvatarCanvas'); if (cv) cv.style.display = 'none';
    try {
      if (aiCanvasStream) { aiCanvasStream.getTracks().forEach(t => t.stop()); aiCanvasStream = null; }
      if (S.pc && S.pc.getSenders) {
        const sender = S.pc.getSenders().find(x => x.track && x.track.kind === 'video');
        const camTrack = S.local && S.local.getVideoTracks()[0];
        if (sender && camTrack) sender.replaceTrack(camTrack); // restore the real camera
      }
      const lv = $('callLocalVid'); if (lv) lv.style.display = 'block';
    } catch (e) {}
  }
  // ---- Voice changer: process the outgoing audio via Web Audio (sender track swap) ----
  function voiceSet(mode) {
    window.__voiceFxMode = mode;
    applyVoiceFx();
    toast(mode === 'none' ? 'Voice: Natural' : 'Voice changer: ' + mode.charAt(0).toUpperCase() + mode.slice(1) + ' 🎙', 'ok');
    aiTabOpen();
  }
  function applyVoiceFx() {
    const mode = window.__voiceFxMode || 'none';
    // Tear down any previous chain
    try {
      if (voiceFx && voiceFx.sender) { try { voiceFx.sender.replaceTrack(voiceFx.origTrack); } catch (e) {} }
      if (voiceFx && voiceFx.stream) { voiceFx.stream.getTracks().forEach(t => t.stop()); }
      voiceFx = null;
    } catch (e) {}
    if (mode === 'none' || !S.local) return;
    try {
      const ac = window._oneDialAC || (window._oneDialAC = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state === 'suspended') ac.resume();
      const src = ac.createMediaStreamSource(new MediaStream(S.local.getAudioTracks()));
      const dest = ac.createMediaStreamDestination();
      let last = src;
      if (mode === 'deep') { const f = ac.createBiquadFilter(); f.type = 'lowshelf'; f.frequency.value = 320; f.gain.value = 8; const hp = ac.createBiquadFilter(); hp.type = 'lowpass'; hp.frequency.value = 3400; last.connect(hp); hp.connect(f); last = f; }
      else if (mode === 'bright') { const f = ac.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 2600; f.gain.value = 7; const lp = ac.createBiquadFilter(); lp.type = 'highpass'; lp.frequency.value = 180; last.connect(lp); lp.connect(f); last = f; }
      else if (mode === 'echo') { const d = ac.createDelay(0.6); d.delayTime.value = 0.28; const g = ac.createGain(); g.gain.value = 0.34; last.connect(d); d.connect(g); g.connect(dest); const wet = ac.createGain(); wet.gain.value = 0.7; d.connect(wet); last = wet; }
      else if (mode === 'robot') { const o = ac.createOscillator(); o.frequency.value = 42; const rg = ac.createGain(); rg.gain.value = 0.5; const ring = ac.createGain(); ring.gain.value = 0; o.connect(rg); rg.connect(ring.gain); last.connect(ring); ring.connect(dest); o.start(); last = null; }
      else if (mode === 'chipmunk' || mode === 'shiftp') {
        // Classic dual-delay pitch shifter (crossfading taps, +3 semitones feel)
        const d1 = ac.createDelay(0.1), d2 = ac.createDelay(0.1);
        d1.delayTime.value = 0.02; d2.delayTime.value = 0.05;
        const lfo = ac.createOscillator(); lfo.frequency.value = 6.5;
        const lfoG = ac.createGain(); lfoG.gain.value = 0.015;
        lfo.connect(lfoG); lfoG.connect(d1.delayTime); lfoG.connect(d2.delayTime);
        const g1 = ac.createGain(); g1.gain.value = 0.6; const g2 = ac.createGain(); g2.gain.value = 0.6;
        const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 300;
        last.connect(f); f.connect(d1); f.connect(d2); d1.connect(g1); d2.connect(g2); g1.connect(dest); g2.connect(dest);
        lfo.start(); last = null;
      }
      if (last) last.connect(dest);
      const outTrack = dest.stream.getAudioTracks()[0];
      if (outTrack) outTrack.enabled = micOn;
      if (S.pc && S.pc.getSenders) {
        const sender = S.pc.getSenders().find(x => x.track && x.track.kind === 'audio');
        if (sender && outTrack) { voiceFx = { ctx: ac, origTrack: sender.track, stream: dest.stream, sender }; sender.replaceTrack(outTrack); }
      }
    } catch (e) { toast('Voice changer unavailable on this device', 'err'); }
  }
  // ---- Tap-to-maximize (WhatsApp): tap the small video -> it fills the
  // screen; tap again to shrink back. Works on both local and remote views. ----
  let vidMax = false;
  function maximizeVid() {
    const lv = $('callLocalVid'), rw = $('callRemoteWrap');
    vidMax = !vidMax;
    if (lv) {
      if (vidMax) {
        lv.style.inset = '0'; lv.style.top = '0'; lv.style.right = '0';
        lv.style.width = '100%'; lv.style.height = '100%';
        lv.style.borderRadius = '0'; lv.style.border = 'none'; lv.style.zIndex = '4'; lv.style.objectFit = 'contain';
      } else {
        lv.style.inset = 'auto'; lv.style.top = '18px'; lv.style.right = '18px';
        lv.style.width = '110px'; lv.style.height = '150px';
        lv.style.borderRadius = '14px'; lv.style.border = '2px solid rgba(255,255,255,.35)'; lv.style.zIndex = '2'; lv.style.objectFit = 'cover';
      }
    }
    toast(vidMax ? 'Video maximized — tap again to shrink' : 'Video back to thumbnail', 'ok');
  }
  // ---- WhatsApp-style control tabs: Call | Video | Fun | AI | Dialpad ----
  function tab(t) {
    if (t === 'ai') aiTabOpen();
    ['call','media','fun','ai','pad'].forEach(x => {
      const page = $('callTab' + x.charAt(0).toUpperCase() + x.slice(1));
      if (page) page.style.display = x === t ? 'flex' : 'none';
    });
    document.querySelectorAll('.oneCallTabBtn').forEach(b => {
      const on = b.dataset.t === t;
      b.classList.toggle('on', on);
      b.style.background = on ? 'linear-gradient(135deg,#0A50B4,#2E7BE6)' : 'transparent';
      b.style.color = on ? '#fff' : 'rgba(255,255,255,0.65)';
    });
  }
  // ---- PiP multitask: shrink the call to a floating top-right card so the
  // user keeps browsing the app (and the phone) during video/voice calls ----
  function pip() {
    const o = $('callOverlay'); if (!o || o.style.display === 'none') return;
    o.classList.toggle('onepip');
    const on = o.classList.contains('onepip');
    try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {}
    toast(on ? 'Multitasking — your call stays in the corner 📱' : 'Back to full-screen call', 'ok');
  }
  function hide() {
    const o = $('callOverlay'); if (o) o.style.display = 'none';
    // Clear any leftover fun state (lens overlay, mirror flip, stickers)
    try { S.lens = 'none'; S.mirrorRemote = false; applyFilter(); } catch (e) {}
    try { const rv = $('callRemoteVid'); if (rv) rv.style.transform = 'none'; } catch (e) {}
    try { stopGestureEngine(); } catch (e) {}
    stopTimer(); S.state = 'idle';
  }
  // DTMF-style tones for the in-call dialpad (classic phone frequencies)
  function playRingKey(k){
    const F={ '1':[697,1209],'2':[697,1336],'3':[697,1477],'4':[770,1209],'5':[770,1336],'6':[770,1477],'7':[852,1209],'8':[852,1336],'9':[852,1477],'*':[941,1209],'0':[941,1336],'#':[941,1477] };
    const f=F[k]; if(!f) return;
    try{
      const ac=window._oneDialAC||(window._oneDialAC=new (window.AudioContext||window.webkitAudioContext)());
      if(ac.state==='suspended') ac.resume();
      const g=ac.createGain(); g.gain.value=0.06; g.connect(ac.destination);
      const o1=ac.createOscillator(),o2=ac.createOscillator();
      o1.frequency.value=f[0]; o2.frequency.value=f[1];
      o1.connect(g); o2.connect(g);
      o1.start(); o2.start(); o1.stop(ac.currentTime+0.12); o2.stop(ac.currentTime+0.12);
    }catch(e){}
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
  // ---- Connection-route badge: STUN-direct (P2P) vs TURN-relayed ----
  function setNetBadge(turn) {
    const nb = $('callNetBadge'); if (!nb) return;
    nb.innerHTML = turn ? '🛡' : '⚡';
    nb.title = turn ? 'Relayed via TURN — works on any network' : 'Direct peer-to-peer via STUN';
    try { if (S.state === 'active' && window.toast) toast(turn ? '🛡 Relayed connection (TURN)' : '⚡ Direct connection (P2P)', turn ? undefined : 'ok'); } catch (e) {}
  }
  async function updateNetBadge(pc) {
    try {
      const st = await pc.getStats();
      const cands = {};
      let pair = null;
      st.forEach(r => {
        if (r.type === 'local-candidate' || r.type === 'remote-candidate') cands[r.id] = r;
        if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.selected === true || r.nominated === true)) pair = r;
      });
      if (!pair) { st.forEach(r => { if (!pair && r.type === 'candidate-pair' && r.state === 'succeeded') pair = r; }); }
      if (!pair) return;
      const l = cands[pair.localCandidateId], rm = cands[pair.remoteCandidateId];
      setNetBadge((l && l.candidateType === 'relay') || (rm && rm.candidateType === 'relay'));
    } catch (e) { /* badge is cosmetic — never break the call over it */ }
  }
  async function wirePc() {
    const ice = await getIceServers();
    const pc = new RTCPeerConnection({ iceServers: ice });
    S.local.getTracks().forEach(t => pc.addTrack(t, S.local));
    pc.onicecandidate = (e) => {
      if (e.candidate) api('/calls/signal', { callId: S.callId, data: { t: 'ice', c: e.candidate.toJSON() } });
    };
    pc.ontrack = (e) => {
      // Collect the remote stream across BOTH transceivers (audio + any video
      // added later by a mid-call upgrade) and show video the moment frames flow.
      S.remote = e.streams[0] || S.remote;
      const rv = $('callRemoteVid');
      if (rv) { rv.srcObject = S.remote; try { rv.play().catch(() => {}); } catch (e) {} }
      if (S.remote && S.remote.getVideoTracks().length > 0) {
        const vt = S.remote.getVideoTracks()[0];
        // Hide the avatar as soon as the remote camera is live
        const paint = () => {
          if (vt.readyState === 'live' && !vt.muted) {
            $('callRemoteWrap').style.display = 'block';
            $('callAvatar').style.visibility = 'hidden';
            const lv = $('callLocalVid');
            if (lv && S.local) { lv.srcObject = S.local; lv.style.display = 'block'; }
            const sw = $('callCamSw'); if (sw) sw.style.display = 'inline-flex';
          }
        };
        paint();
        try { vt.onunmute = paint; } catch (e) {}
        setTimeout(paint, 800);
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected' && S.state !== 'idle' && !S.startedAt) { show('active', 'Connected'); startTimer(); }
      if (pc.connectionState === 'connected') updateNetBadge(pc);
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
        } else if (d.t === 'offer' && S.role === 'caller' && S.pc && S.pc.signalingState !== 'closed') {
          // Mid-call renegotiation from the far side (e.g. they switched their
          // video on during an audio call): answer it so their new media flows.
          try {
            await S.pc.setRemoteDescription(typeof d.sdp === 'string' ? { type: 'offer', sdp: d.sdp } : d.sdp);
            const ans = await S.pc.createAnswer();
            await S.pc.setLocalDescription(ans);
            await api('/calls/signal', { callId: S.callId, data: { t: 'answer', sdp: { type: ans.type, sdp: ans.sdp } } });
            setTimeout(() => { try { if (S.state === 'active') show('active', $('callStatus').textContent || 'Connected'); } catch (e) {} }, 600);
          } catch (e) { /* transient renegotiation race */ }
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
    stopRingback();
    stopRing();
    if (S.pc) { try { S.pc.close(); } catch (e) {} S.pc = null; }
    if (S.local) { S.local.getTracks().forEach(t => t.stop()); S.local = null; }
    try { aiStopLoop(); stopMotionMirror(); stopGestureEngine(); } catch (e) {}
    if (voiceFx && voiceFx.stream) voiceFx.stream.getTracks().forEach(t => t.stop());
    voiceFx = null;
    micOn = true; spkOn = false; camOn = false; padOpen = false; outputDevice = null;
    S.remote = null;
    clearTimeout(S.missT); stopTimer();
    const rv = $('callRemoteVid');
    if (rv) { rv.srcObject = null; if (typeof rv.setSinkId === 'function') rv.setSinkId('').catch(() => {}); }
    const lv = $('callLocalVid'); if (lv) lv.srcObject = null;
    const padEl = $('callPad'); if (padEl) padEl.style.display = 'none';
    const ov = $('callOverlay'); if (ov) ov.classList.remove('onepip');
    const sheet = $('callAudioSheet'); if (sheet && sheet.close) sheet.close();
    S.callId = 0; S.role = null;
    S.afterSig = 0; S.pendingOffer = null; S.answered = false; S.startedAt = null;
    // Per-CALL, not per-session: the representative must be able to join the
    // NEXT video call too, so the live flags die with this one (they used to
    // survive the call and would have blocked every call after the first).
    aiActive = false; S.aiAutoAsked = false; S.aiAutoPending = false;
    // The AI tab's chip and the 🤖 badge on the local video describe THIS call;
    // left behind they claimed the representative was still live on the next
    // one (and on a call it never joined).
    try {
      const chip = document.getElementById('aiCallState');
      if (chip) { chip.textContent = 'OFF'; chip.style.color = ''; }
      const tag = document.getElementById('aiRepTag');
      if (tag && tag.parentNode) tag.parentNode.removeChild(tag);
    } catch (e) {}
  }
  async function end(reason) {
    const id = S.callId;
    /* Remember the conversation BEFORE the call state is torn down. AI-handled
       calls only: a call the user took themselves is not recorded anywhere. */
    try {
      if (aiActive && S.peerPin) {
        aiMemAdd(S.peerPin, {
          at: Date.now(),
          secs: Math.round((Date.now() - (S.startedAt || Date.now())) / 1000),
          kind: S.kind, mode: 'ai', name: S.peerName || '',
          said: aiSaid.slice(0, 8),
        });
      }
    } catch (e) {}
    cleanup();
    show('ended', reason || 'Call ended');
    setTimeout(hide, 1400);
    if (id) { try { await api('/calls/end', { callId: id }); } catch (e) {} }
  }
  async function start(toPin, kind) {
    if (S.state !== 'idle') { if (window.toast) toast('Already in a call', 'err'); return; }
    if (window.ONE_FEATURES && (ONE_FEATURES.media.rec || ONE_FEATURES.media.starting)) { toast('Stop your voice recording before calling', 'err'); return; }
    S.state = 'preparing';
    S.kind = kind === 'video' ? 'video' : 'audio';
    try { S.local = await getMedia(); } catch (e) {
      S.state = 'idle';
      if (window.toast) toast('Microphone/camera access is required to call', 'err');
      return;
    }
    if (S.state !== 'preparing') { cleanup(); return; }
    let r;
    try { r = await api('/calls/start', { toPin, kind: S.kind }); }
    catch (e) { cleanup(); S.state = 'idle'; toast('Could not reach calling service', 'err'); return; }
    if (!r || !r.callId) { cleanup(); S.state = 'idle'; if (window.toast) toast((r && r.error) || 'Unable to start the call', 'err'); return; }
    S.callId = r.callId; S.role = 'caller'; S.peerName = (r.peer && r.peer.name) || toPin; S.peerPin = toPin;
    S.camFacing = 'user'; S.filter = 'none'; S.lens = 'none'; S.mirrorRemote = false;
    try { const rv = $('callRemoteVid'); if (rv) rv.style.transform = 'none'; } catch (e) {}
    try { applyFilter(); } catch (e) {}
    S.aiAutoAsked = false; // a fresh call: the representative may join again
    show('outgoing', 'Calling…');
    // Caller ringback: classic "doo… doo…" ring-out loops until the callee
    // answers, declines, or the media connects (BB-style caller tone).
    startRingback();
    try {
      S.pc = await wirePc();
      const offer = await S.pc.createOffer();
      await S.pc.setLocalDescription(offer);
      await api('/calls/signal', { callId: S.callId, data: { t: 'offer', sdp: { type: offer.type, sdp: offer.sdp } } });
      startPolling();
    } catch (e) { await end('Could not connect the call'); return; }
    // AUTO-JOIN: a video call we PLACED opens with the representative on
    // camera — exactly the same rule as one we answered.
    setTimeout(() => { try { aiAutoTry(); } catch (e) {} }, 900);
  }
  async function incoming(evt) {
    // Duplicate delivery of the SAME call (an idle poll that was already in
    // flight when we accepted) must be ignored — declining it here would
    // cancel the call we just answered.
    if (S.callId && evt.callId === S.callId) return;
    if (S.state !== 'idle') { try { await api('/calls/decline', { callId: evt.callId }); } catch (e) {} return; }
    S.callId = evt.callId; S.role = 'callee'; S.kind = evt.kind || 'audio';
    S.peerName = evt.from || 'ONE User'; S.peerPin = evt.fromPin || '';
    S.camFacing = 'user'; S.filter = 'none'; S.lens = 'none'; S.mirrorRemote = false;
    // AUTO-SWITCH: the caller is the contact last used with the AI
    // representative → the same representative (last photo + motion) goes
    // live automatically the moment the call is answered.
    S.aiAutoPending = isRememberedAiContact(evt.fromPin);
    S.aiAutoAsked = false; // this call may auto-join the representative too
    try { const rv2 = $('callRemoteVid'); if (rv2) rv2.style.transform = 'none'; } catch (e) {}
    try { applyFilter(); } catch (e) {} // clear any stale filter (Noir caused black/white video)
    show('incoming', 'Incoming ' + S.kind + ' call…');
    try { unlockAudioForRing(); } catch(e) {} // pre-arm audio so the ring is loud from burst one
    wakeAndRing();
    // Real-dialer behaviour: unanswered ringing becomes a missed call after 45s
    clearTimeout(S.missT);
    S.missT = setTimeout(() => { if (S.state === 'incoming') { decline(); try { if (window.notifyMissedCall) notifyMissedCall(S.peerName || 'ONE user', S.kind); } catch (e) {} } }, 45000);
  }
  // Audio may start suspended when the page was restored from the background
  // (push wake). Resume it + play a sub-audible tick to unlock playback on
  // mobile browsers so the incoming ring is audible immediately.
  function unlockAudioForRing() {
    try {
      const c = ctx();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
      if (c) { const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0.0001; o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.03); }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(80); } catch (e) {}
  }
  // Wake the device + loop the selected premium ringtone for the whole ring
  // window (like a real dialer, not a one-shot chime).
  function wakeAndRing() {
    try { if (window.ONE_FEATURES && ONE_FEATURES.wakeScreen) ONE_FEATURES.wakeScreen(); } catch (e) {}
    try { if (window.oneTones) { oneTones.startRing(); return; } } catch (e) {}
    try { play('ring'); } catch (e) {} // legacy fallback
  }
  function stopRing() { try { if (window.oneTones) oneTones.stopRing(); } catch (e) {} }
  async function accept() {
    if (S.role !== 'callee' || S.state !== 'incoming') return;
    const id = S.callId;
    S.state = 'answering';
    $('callAccept').disabled = true;
    clearTimeout(S.missT);
    stopRing();
    try { S.local = await getMedia(); } catch (e) {
      if (window.toast) toast('Microphone/camera access is required', 'err');
      decline(); return;
    }
    if (S.callId !== id || S.state !== 'answering') { if (S.local) S.local.getTracks().forEach(t => t.stop()); S.local = null; return; }
    try {
      const response = await api('/calls/answer', { callId: id });
      if (response && response.error) throw Error(response.error);
      if (S.callId !== id || S.state !== 'answering') { if (S.local) S.local.getTracks().forEach(t => t.stop()); S.local = null; return; }
      S.answered = true;
      show('active', 'Connecting…');
      S.pc = await wirePc();
      await maybeAcceptSdp();
      startPolling();
    } catch (e) { await end('Could not answer the call'); return; }
    // AUTO-SWITCH: this caller is the contact last used with the AI
    // representative — the same representative goes live automatically with
    // the last uploaded photo and motion (no taps needed).
    if (S.aiAutoPending) S.aiAutoPending = false;
    // AUTO-JOIN: the representative is on camera for every video call we
    // answer; a voice call stays a voice call.
    setTimeout(() => { try { aiAutoTry(); } catch (e) {} }, 1200);
  }
  async function decline() {
    const id = S.callId;
    clearTimeout(S.missT);
    stopRing();
    try { stopMotionMirror(); } catch (e) {}
    cleanup();
    hide();
    if (id) { try { await api('/calls/decline', { callId: id }); } catch (e) {} }
    S.role = null; S.callId = 0;
  }
  function hangup() { stopRing(); try { aiStopLoop(); stopMotionMirror(); } catch (e) {} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} end('Call ended'); }
  function wireButtons() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      const button = t.closest && t.closest('button');
      if (button && button.id === 'callAccept') accept();
      else if (button && button.id === 'callDecline') { if (S.state === 'incoming') decline(); else hangup(); }
      else if (button && button.classList.contains('oneDialKey')) { try { playRingKey(button.dataset.k); } catch (err) {} }
    });
  }
  wireButtons();
  // ---- Enhanced in-call controls (WhatsApp-style) ----
  let micOn = true, spkOn = false, camOn = false, padOpen = false;
  let outputBusy = false, outputDevice = null;
  const ctlIcon = (path) => '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  function syncControls() {
    const mic = $('callMute'), speakerBtn = $('callSpeaker');
    if (mic) {
      mic.classList.add('oneCallControl');
      mic.innerHTML = ctlIcon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>' + (!micOn ? '<path d="m3 3 18 18"/>' : '')) + '<span>' + (micOn ? 'Mute' : 'Unmute') + '</span>';
      mic.setAttribute('aria-label', micOn ? 'Mute microphone' : 'Unmute microphone');
      mic.setAttribute('aria-pressed', String(!micOn));
      mic.title = micOn ? 'Mute microphone' : 'Unmute microphone';
      mic.disabled = !S.local || !S.local.getAudioTracks().some(t => t.readyState !== 'ended');
      refreshCtl('callMute', !micOn);
    }
    if (speakerBtn) {
      speakerBtn.classList.add('oneCallControl');
      speakerBtn.innerHTML = ctlIcon(spkOn ? '<path d="m11 4-5 4H3v8h3l5 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>' : '<rect x="8" y="3" width="8" height="18" rx="3"/><path d="M10 6h4M11 18h2"/>') + '<span>' + (spkOn ? 'Output' : 'Audio') + '</span>';
      speakerBtn.title = spkOn ? 'Return to system default audio' : 'Choose audio output';
      speakerBtn.setAttribute('aria-label', speakerBtn.title);
      speakerBtn.setAttribute('aria-pressed', String(spkOn));
      speakerBtn.disabled = outputBusy;
      refreshCtl('callSpeaker', spkOn);
    }
  }
  function callSheet(title, content) {
    const old = $('callAudioSheet'); if (old && old.close) old.close();
    const wrap = document.createElement('div'); wrap.id = 'callAudioSheet';
    const focus = document.activeElement;
    wrap.style.cssText = 'position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,12,24,.8)';
    wrap.innerHTML = '<section role="dialog" aria-modal="true" aria-label="' + title + '" style="width:min(100%,420px);max-height:80dvh;overflow:auto;padding:24px;border-radius:28px;background:#192c40;color:#fff;line-height:1.6"><h3 style="margin:0 0 14px;font-size:22px">' + title + '</h3>' + content + '<button type="button" style="margin-top:20px;border:0;padding:12px 20px;border-radius:16px;background:#dff5f5;color:#133544;font-weight:700;cursor:pointer">Done</button></section>';
    const done = wrap.querySelector('button');
    function close() { wrap.remove(); document.removeEventListener('keydown', key); if (focus && focus.isConnected) focus.focus(); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
      if (e.key === 'Tab') { const range = wrap.querySelector('input'); const first = range || done; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); done.focus(); } else if (!e.shiftKey && document.activeElement === done) { e.preventDefault(); first.focus(); } }
    }
    done.onclick = close;
    wrap.onclick = e => { if (e.target === wrap) close(); };
    document.addEventListener('keydown', key);
    $('callOverlay').appendChild(wrap); done.focus();
    wrap.close = close;
  }
  function conference() {
    if (S.state !== 'active') return;
    callSheet('Conference calls', '<p>ONE currently supports two-person calls. Adding or merging participants requires a group-call service that is not connected yet. Your current call stays connected.</p>');
  }
  function audioHelp() {
    callSheet('Call audio', '<p>This browser cannot select the phone earpiece or loudspeaker. Use your device’s audio controls for speaker, headphones or Bluetooth. ONE will not claim a route it cannot set.</p><label style="display:block;margin-top:16px">Call playback volume <input aria-label="Call playback volume" type="range" min="0" max="1" step="0.05" value="' + ($('callRemoteVid') ? $('callRemoteVid').volume : 1) + '" oninput="document.getElementById(\'callRemoteVid\').volume=Number(this.value)" style="display:block;width:100%;margin-top:12px"></label>');
  }
  function refreshCtl(id, on) { const b = $(id); if (!b) return; b.style.background = on ? 'rgba(46,213,115,.35)' : 'rgba(255,255,255,.09)'; b.style.borderColor = on ? 'rgba(46,213,115,.6)' : 'rgba(255,255,255,.18)'; }
  function mute() {
    if (!S.local) return;
    micOn = !micOn;
    S.local.getAudioTracks().forEach(t => { t.enabled = micOn; });
    if (S.pc) S.pc.getSenders().forEach(s => { if (s.track && s.track.kind === 'audio') s.track.enabled = micOn; });
    syncControls();
    toast(micOn ? 'Microphone on' : 'Muted');
  }
  async function speaker() {
    if (outputBusy) return;
    const rv = $('callRemoteVid'), devices = navigator.mediaDevices;
    if (!rv || typeof rv.setSinkId !== 'function' || !devices || typeof devices.selectAudioOutput !== 'function') { audioHelp(); return; }
    outputBusy = true; syncControls();
    const callId = S.callId;
    try {
      const device = spkOn ? null : await devices.selectAudioOutput();
      if (callId !== S.callId || S.state === 'idle' || S.state === 'ended') return;
      await rv.setSinkId(device ? device.deviceId : '');
      if (callId !== S.callId || S.state === 'idle' || S.state === 'ended') { await rv.setSinkId(''); return; }
      outputDevice = device;
      spkOn = !!device;
      toast(device ? 'Audio output: ' + (device.label || 'Selected device') : 'System default audio restored', 'ok');
    } catch (e) {
      if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') toast('Could not change audio output — use device audio controls', 'err');
    } finally { outputBusy = false; syncControls(); }
  }
  async function camToggle() {
    if (S.kind !== 'video') {
      // Audio call → video upgrade: add a camera track and RENEGOTIATE so the
      // other party actually receives it (plain addTrack() is silently dropped
      // by the far peer without a new offer/answer exchange).
      try {
        const cam = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        cam.getVideoTracks().forEach(t => { S.local.addTrack(t); if (S.pc) S.pc.addTrack(t, S.local); });
        S.kind = 'video'; camOn = true;
        S.aiAutoAsked = false; // the call only became a video call just now
        const lv = $('callLocalVid'); if (lv) { lv.srcObject = S.local; lv.style.display = 'block'; }
        refreshCtl('callCamSw', true); toast('Camera on — sharing video…');
        // Call-type tab now reads "Video" (the audio call became a video call)
        try { const ct = document.querySelector('.oneCallTabBtn[data-t="call"]'); if (ct) ct.textContent = 'Video'; } catch (e) {}
        if (S.pc && S.pc.signalingState !== 'closed') {
          const offer = await S.pc.createOffer();
          await S.pc.setLocalDescription(offer);
          await api('/calls/signal', { callId: S.callId, data: { t: 'offer', sdp: { type: offer.type, sdp: offer.sdp } } });
        }
        // Both sides now have a live video track — reveal the video stage
        setTimeout(() => { try { show('active', $('callStatus').textContent || 'Connected'); } catch (e) {} }, 600);
        // …and the representative joins, because this IS a video call now.
        setTimeout(() => { try { aiAutoTry(); } catch (e) {} }, 900);
      } catch (e) { toast('Camera unavailable', 'err'); }
      return;
    }
    camOn = !camOn;
    if (S.local) S.local.getVideoTracks().forEach(t => { t.enabled = camOn; });
    const lv = $('callLocalVid'); if (lv) lv.style.display = camOn ? 'block' : 'none';
    refreshCtl('callCamSw', camOn);
  }
  function pad() {
    padOpen = !padOpen;
    const p = $('callPad'); if (p) p.style.display = padOpen ? 'grid' : 'none';
  }
  // ---- Camera flip (front/back) with live track replacement ----
  async function flipCam() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) { toast('Camera switching unavailable', 'err'); return; }
      const vids = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
      if (vids.length < 2) { toast('Only one camera found', 'err'); return; }
      S.camFacing = S.camFacing === 'user' ? 'environment' : 'user';
      const target = (S.camFacing === 'user') ? vids[0] : vids[vids.length - 1];
      const nv = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: target.deviceId }, width: 640, height: 480 }, audio: false });
      const nt = nv.getVideoTracks()[0];
      const old = S.local ? S.local.getVideoTracks()[0] : null;
      if (old) {
        const sender = S.pc ? S.pc.getSenders().find(s => s.track && s.track.kind === 'video') : null;
        if (sender) { await sender.replaceTrack(nt); old.stop(); S.local.removeTrack(old); }
        S.local.addTrack(nt);
      } else { S.local.addTrack(nt); }
      const lv = $('callLocalVid'); if (lv) { lv.srcObject = S.local; lv.style.display = 'block'; }
      applyFilter();
      toast('Camera: ' + (S.camFacing === 'user' ? 'Front' : 'Back'), 'ok');
    } catch (e) { toast('Camera switch failed', 'err'); }
  }
  // ---- Fun video filters (cycled, applied to both local + remote) ----
  const FILTERS = [
    { id: 'none',    css: 'none',                                            label: 'Natural' },
    { id: 'warm',    css: 'saturate(1.35) sepia(0.22) hue-rotate(-8deg)',     label: 'Golden' },
    { id: 'cool',    css: 'saturate(1.2) hue-rotate(12deg) brightness(1.05)', label: 'Arctic' },
    { id: 'mono',    css: 'grayscale(1) contrast(1.12)',                      label: 'Noir' },
    { id: 'vivid',   css: 'saturate(1.8) contrast(1.08)',                     label: 'Vivid' },
    { id: 'beauty',  css: 'brightness(1.08) saturate(1.12) blur(0.6px)',      label: 'Beauty' },
    { id: 'dreamy',  css: 'brightness(1.06) saturate(1.15) hue-rotate(-14deg) blur(0.8px)', label: 'Dreamy' },
  ];
  // ---- Snapchat-style lenses: emoji face gear + a matching filter tint ----
  const LENSES = [
    { id: 'none',   label: 'No lens',        emoji: '',   css: '' },
    { id: 'dog',    label: 'Dog',            emoji: '🐶', css: 'saturate(1.15) brightness(1.06)' },
    { id: 'hearts', label: 'Heart eyes',     emoji: '😍', css: 'saturate(1.3) hue-rotate(-10deg)' },
    { id: 'shades', label: 'Shades',         emoji: '🕶️', css: 'contrast(1.15) saturate(1.1)' },
    { id: 'crown',  label: 'Crown',          emoji: '👑', css: 'sepia(0.18) saturate(1.2)' },
    { id: 'alien',  label: 'Alien',          emoji: '👽', css: 'hue-rotate(70deg) saturate(1.25)' },
    { id: 'party',  label: 'Party',          emoji: '🥳', css: 'saturate(1.5) contrast(1.05)' },
  ];
  function applyFilter() {
    const f = FILTERS.find(x => x.id === S.filter) || FILTERS[0];
    const l = LENSES.find(x => x.id === S.lens) || LENSES[0];
    const css = [f.css, l.css].filter(c => c && c !== 'none').join(' ') || 'none';
    try {
      const rv = $('callRemoteVid'); if (rv) rv.style.filter = css;
      const lv = $('callLocalVid'); if (lv) lv.style.filter = css;
      const ac = $('aiAvatarCanvas'); if (ac) ac.style.filter = css; // filters apply to the AI representative view too
    } catch (e) {}
    // Lens overlay: a big floating emoji at face height over the video stage
    try {
      const fx = $('callLensFx');
      if (fx) {
        if (S.lens === 'none' || !l.emoji) { fx.innerHTML = ''; }
        else {
          fx.innerHTML = '<div style="position:absolute;top:16%;left:50%;transform:translateX(-50%);font-size:15vh;line-height:1;filter:drop-shadow(0 6px 16px rgba(0,0,0,0.45));animation:oneLensFloat 2.6s ease-in-out infinite">' + l.emoji + '</div>' +
            '<style>@keyframes oneLensFloat{0%,100%{transform:translateX(-50%) translateY(0) rotate(-3deg)}50%{transform:translateX(-50%) translateY(-10px) rotate(3deg)}}</style>';
        }
      }
    } catch (e) {}
  }
  function filter() {
    const i = FILTERS.findIndex(f => f.id === S.filter);
    const next = FILTERS[(i + 1) % FILTERS.length];
    S.filter = next.id;
    applyFilter();
    toast('✨ Filter: ' + next.label, 'ok');
  }
  function lens() {
    const i = LENSES.findIndex(f => f.id === S.lens);
    const next = LENSES[(i + 1) % LENSES.length];
    S.lens = next.id;
    applyFilter();
    toast(next.id === 'none' ? 'Lens off' : '👻 Lens: ' + next.label, 'ok');
  }
  // ---- Sticker burst: a shower of fun emoji over the video stage ----
  const STICKERS = ['😂', '❤️', '🔥', '👍', '😮', '🎉', '💀', '🥳', '💜', '👏'];
  function sticker() {
    try {
      const st = $('callStage'); if (!st) return;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('div');
        s.textContent = STICKERS[Math.floor(Math.random() * STICKERS.length)];
        const top0 = 12 + Math.random() * 64;
        s.style.cssText = 'position:absolute;z-index:6;pointer-events:none;font-size:' + Math.round(26 + Math.random() * 30) + 'px;line-height:1;left:' + (8 + Math.random() * 78).toFixed(1) + '%;top:' + top0.toFixed(1) + '%;opacity:0;transform:scale(0.4) rotate(' + Math.round(Math.random() * 40 - 20) + 'deg);transition:all .5s cubic-bezier(.34,1.4,.64,1);filter:drop-shadow(0 4px 10px rgba(0,0,0,0.4))';
        st.appendChild(s);
        setTimeout(() => { s.style.opacity = '1'; s.style.transform = 'scale(1) rotate(0deg)'; }, 30 + i * 60);
        setTimeout(() => { s.style.opacity = '0'; s.style.transform = 'scale(1.25)'; s.style.top = (top0 - 8).toFixed(1) + '%'; }, 1100 + i * 60);
        setTimeout(() => { s.remove(); }, 1700 + i * 60);
      }
    } catch (e) {}
  }
  // ---- Mirror view: flip the far-side video horizontally ----
  function mirrorFx() {
    S.mirrorRemote = !S.mirrorRemote;
    try { const rv = $('callRemoteVid'); if (rv) rv.style.transform = S.mirrorRemote ? 'scaleX(-1)' : 'none'; } catch (e) {}
    toast(S.mirrorRemote ? 'Mirror view on 🪞' : 'Mirror view off', 'ok');
  }
  // ---- Surprise me: random filter + random lens + a sticker burst ----
  function surprise() {
    const f = FILTERS[Math.floor(Math.random() * FILTERS.length)];
    const l = LENSES[1 + Math.floor(Math.random() * (LENSES.length - 1))];
    S.filter = f.id; S.lens = l.id;
    applyFilter(); sticker();
    toast('🎲 Surprise: ' + f.label + ' + ' + l.label, 'ok');
  }
  function show(state, text) {
    overlay();
    const o = $('callOverlay');
    o.dataset.state = state;
    const isVideo = S.kind === 'video' || !!(S.remote && S.remote.getVideoTracks().length);
    o.classList.toggle('onevideo', isVideo);
    S.state = state;
    o.style.display = 'flex';
    // Active call → clean full-screen video (welcome card hidden, slim top scrim)
    o.classList.toggle('oneactive', state === 'active');
    // Caller identity + premium crown (chat headers, call screens)
    const _peer = (typeof D!=='undefined' && D && (D.pinMessages||[]).find(x => x.pin === S.peerPin)) || null;
    const _crown = (typeof peerCrown==='function') ? peerCrown(_peer) : '';
    $('callName').innerHTML = esc(S.peerName || 'ONE User') + ' ' + _crown;
    // WhatsApp-style caller photo: big, bold, with a soft glow ring when present
    const _photo = _peer && _peer.photoUrl ? _peer.photoUrl : '';
    const av = $('callAvatar');
    if (_photo) {
      av.style.background = 'url(' + _photo + ') center/cover no-repeat, linear-gradient(135deg,#0A50B4,#2E7BE6)';
      av.style.fontSize = '0';
      $('callAvatarTxt').style.display = 'none';
    } else {
      av.style.background = 'linear-gradient(135deg,#0A50B4,#2E7BE6)';
      av.style.fontSize = '';
      $('callAvatarTxt').style.display = '';
      $('callAvatarTxt').textContent = (S.peerName || 'O').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    }
    const pl = $('callPinLine'); if (pl) pl.textContent = S.peerPin ? 'ONE ' + S.peerPin : '';
    $('callStatus').textContent = text;
    $('callAccept').disabled = false;
    $('callAccept').style.display = state === 'incoming' ? 'block' : 'none';
    $('callDecline').style.display = state === 'ended' ? 'none' : 'block';
    const video = S.kind === 'video' || !!(S.remote && S.remote.getVideoTracks && S.remote.getVideoTracks().length);
    // Call-type tab label: "Video" on a video call, "Call" on an audio call
    const ctTab = document.querySelector('.oneCallTabBtn[data-t="call"]');
    if (ctTab) ctTab.textContent = video ? 'Video' : 'Call';
    // Show the remote video whenever one exists (native video call OR a live
    // audio→video upgrade) — never blank out an active video mid-call.
    $('callRemoteWrap').style.display = (video && S.remote && state !== 'incoming') ? 'block' : 'none';
    $('callLocalVid').style.display = (video && S.local && state === 'active') ? 'block' : 'none';
    if (video && S.local) { const lv = $('callLocalVid'); if (lv) lv.srcObject = S.local; }
    $('callAvatar').style.visibility = (video && state !== 'incoming') ? 'hidden' : 'visible';
    camOn = !!(S.local && S.local.getVideoTracks().some(t => t.enabled && t.readyState !== 'ended'));
    const sw = $('callCamSw'); if (sw) { sw.style.display = state === 'active' ? 'inline-flex' : 'none'; sw.setAttribute('aria-pressed', String(camOn)); }
    const fl = $('callFlip'); if (fl) fl.style.display = (state === 'active' && S.kind === 'video') ? 'inline-flex' : 'none';
    const ft = $('callFilter'); if (ft) ft.style.display = (state === 'active' && S.kind === 'video') ? 'inline-flex' : 'none';
    const nb = $('callNetBadge'); if (nb) { nb.style.display = 'flex'; nb.innerHTML = '🔐'; nb.title = 'Checking connection route…'; }
    const eff = $('callEffect');
    if (eff) {
      if (state === 'incoming' || state === 'outgoing') { eff.innerHTML = '<div style="position:absolute;inset:-40%;background:radial-gradient(circle at 50% 50%,rgba(10,80,180,.25),transparent 60%);animation:oneBreathe 2.4s ease-in-out infinite"></div>'; }
      else if (state === 'active') { eff.innerHTML = '<div style="position:absolute;inset:0;background:radial-gradient(900px 500px at 50% -10%,rgba(46,213,115,.14),transparent 60%)"></div>'; }
      else { eff.innerHTML = ''; }
    }
    $('callDecline').setAttribute('aria-label', state === 'incoming' ? 'Decline call' : 'End call');
    $('callConference').disabled = state !== 'active';
    syncControls();
    if (state === 'active') { refreshCtl('callCamSw', camOn); stopRingback(); }
  }
  // ---- Caller ring-out tone (loops while the far side rings) ----
  let ringT = null;
  function startRingback() {
    stopRingback();
    try { if (window.ONE_FEATURES && ONE_FEATURES.ringback) { ONE_FEATURES.ringback.start(); return; } } catch (e) {}
    // fallback: double-buzz every 2s until stopped
    try {
      const buzz = () => { try { if (navigator.vibrate) navigator.vibrate([320, 220, 320]); } catch (e) {} };
      buzz();
      ringT = setInterval(buzz, 2000);
    } catch (e) {}
  }
  function stopRingback() { if (ringT) { clearInterval(ringT); ringT = null; } try { if (window.ONE_FEATURES && ONE_FEATURES.ringback) ONE_FEATURES.ringback.stop(); } catch (e) {} }
  window.ONE = window.ONE || {};
  window.ONE.calls = { start, hangup, accept, decline, incoming, mute, speaker, conference, pip, camToggle, pad, flipCam, filter, lens, sticker, mirrorFx, surprise, tab, aiPick, voiceSet, aiSpeakToggle, aiGoLive, aiAutoToggle, aiPhotoPick, aiMemory: aiMemOf, aiMemoryForget: aiMemForget, aiMemoryLine: aiMemLine, maximizeVid, aiStartLoop, aiStopLoop, get inCall() { return S.state !== 'idle'; }, get status() { const el = $('callStatus'); return el ? el.textContent : ''; },
    get audioState() { return { micOn, selectedOutput: spkOn, outputLabel: outputDevice ? outputDevice.label : 'System default', outputBusy }; },
    get _pc() { return S.pc; }, get _pcState() { return S.pc ? S.pc.connectionState : ''; },
    _dbg() { return { state: S.state, role: S.role, callId: S.callId, afterSig: S.afterSig, answered: !!S.answered, hasOffer: !!S.pendingOffer, polls: S.polls || 0, pollOk: S.pollOk || 0, pollErr: S.pollErr || '', lastPoll: S.lastPoll || '' }; } };
})();

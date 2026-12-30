// Plays the recorded sounds in assets/sounds.js (made by tools/sounds.js) and a few made-up bells and clicks.
// Every call is safe when audio is unavailable. Volumes are in B.SOUND in balance.js.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Audio = (function () {
  'use strict';
  var S = MM.BAL.SOUND, ac = null, out, noise, bufs = {}, loops = {}, last = {}, took = {}, muted = false, held = {};
  var SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];
  function quiet() { return held.ad || held.away; }
  function level() { return muted || quiet() ? 0 : S.VOLUME; }
  function setOut() { if (out) out.gain.setTargetAtTime(level(), ac.currentTime, 0.01); }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); var lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; out = ac.createGain(); out.gain.value = level(); out.connect(lim); lim.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Object.keys(MM.SND || {}).forEach(function (k) { bufs[k] = []; MM.SND[k].forEach(function (d) { load(k, d); }); });
    } catch (e) { ac = null; }
  }
  function load(k, d) { // the files are text inside a script, so nothing is fetched
    var s = atob(d), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    ac.decodeAudioData(a.buffer, function (b) { bufs[k].push(b); if (S.LOOPS[k]) loop(k, b); }, function () {});
  }
  function loop(k, b) { // the file holds a bit more than one turn, so the padding an mp3 adds is never heard
    var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = S.LOOP_PAD / 2; s.loopEnd = s.loopStart + MM.SND_LEN[k];
    g.gain.value = 0; s.connect(g); g.connect(out); s.start(0, s.loopStart); loops[k] = { s: s, g: g }; if (k === 'music') g.gain.setTargetAtTime(S.LOOPS.music, ac.currentTime, 0.8);
  }
  function recorded(k) {
    var c = S.ONE[k], b = bufs[k], now = performance.now(); if (!c || !b || !b.length || last[k] && now - last[k] < c[2]) return; last[k] = now;
    var i = Math.floor(Math.random() * b.length); if (b.length > 1 && i === took[k]) i = (i + 1) % b.length; took[k] = i; // never the same take twice in a row
    var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b[i]; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * c[1]; g.gain.value = c[0] * (1 - Math.random() * S.SOFTER); s.connect(g); g.connect(out); s.start();
  }
  function tone(f0, f1, len, vol, type, wait) { if (!ac) return; var t = ac.currentTime + (wait || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
  function puff(f, len, vol) { if (!ac) return; var t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len); }
  var ONE = {
    step: function () { tone(95, 48, 0.16, 0.6); puff(300, 0.09, 0.3); }, pop: function () { var f = 600 + Math.random() * 900; tone(f, f * 1.7, 0.06, 0.13); }, snip: function () { puff(3200 + Math.random() * 1500, 0.05, 0.4); },
    area: function (n) { var f = SCALE[Math.min(n, SCALE.length - 1)]; tone(f, f, 0.5, 0.3); tone(f * 2, f * 2, 0.35, 0.12); },
    tool: function () { [0, 2, 4, 7].forEach(function (i, k) { tone(SCALE[i], SCALE[i], 0.35, 0.22, 'triangle', k * 0.07); }); }, pick: function () { tone(420, 760, 0.12, 0.3, 'triangle'); puff(900, 0.12, 0.25); }, dye: function () { tone(260, 900, 0.5, 0.2); puff(700, 0.4, 0.3); },
    hop: function () { tone(300, 560, 0.09, 0.07, 'triangle'); },
    junk: function (k) { if (k === 'duck') { tone(620, 1500, 0.1, 0.3, 'square'); tone(1500, 700, 0.14, 0.22, 'square', 0.11); } if (k === 'can') { tone(1250, 1230, 0.35, 0.22, 'triangle'); tone(2310, 2290, 0.25, 0.12, 'sine', 0.05); } if (k === 'fish') tone(900, 1300, 0.07, 0.2, 'triangle'); }, // the duck squeaks, the can rings
    gasp: function () { tone(330, 980, 0.2, 0.28, 'triangle'); puff(1700, 0.16, 0.25); }, ouch: function () { tone(760, 420, 0.2, 0.22, 'triangle'); }, bling: function () { [7, 9, 11].forEach(function (i, k) { tone(SCALE[i], SCALE[i], 0.5, 0.2, 'sine', k * 0.06); }); },
    chill: function () { for (var i = 0; i < 9; i++) tone(270 + i % 2 * 60, 250, 0.07, 0.17, 'triangle', i * 0.1); }, breathe: function () { tone(300, 620, 0.65, 0.12, 'triangle'); }, achoo: function () { puff(1300, 0.4, 0.9); tone(640, 170, 0.3, 0.32, 'triangle'); },
    // one for each temper, and one for the wrong treatment
    snore: function () { for (var i = 0; i < 7; i++) tone(88 + i * 5, 80 + i * 6, 0.12, 0.3, 'triangle', i * 0.1); tone(520, 900, 0.5, 0.08, 'sine', 1.1); }, splat: function () { puff(420, 0.35, 1); tone(230, 50, 0.22, 0.6); }, steal: function () { tone(260, 520, 0.1, 0.3, 'triangle'); tone(400, 860, 0.14, 0.3, 'triangle', 0.13); },
    whimper: function () { for (var i = 0; i < 4; i++) tone(760 - i * 60, 560 - i * 50, 0.16, 0.22, 'triangle', i * 0.17); }, purr: function () { for (var i = 0; i < 6; i++) tone(120, 105, 0.05, 0.3, 'triangle', i * 0.055); }, nope: function () { tone(190, 130, 0.13, 0.3, 'triangle'); tone(170, 110, 0.15, 0.3, 'triangle', 0.15); },
    photo: function () { puff(5000, 0.07, 0.7); setTimeout(function () { puff(2600, 0.09, 0.5); }, 90); }, star: function (n) { var f = SCALE[n * 2 + 2]; tone(f, f, 0.6, 0.35, 'triangle'); tone(f * 1.5, f * 1.5, 0.6, 0.16); }, miss: function () { tone(210, 150, 0.25, 0.25, 'triangle'); }
  };
  return { init: init, play: function (k, v) { if (!ac || muted || quiet()) return; if (ONE[k]) ONE[k](v); else recorded(k); }, has: function (k) { return !!ONE[k] || !!S.ONE[k] && !!(MM.SND || {})[k]; },
    work: function (tool, v) { for (var k in loops) { if (k === 'music') continue; var on = k === tool ? v : 0, l = loops[k]; l.g.gain.setTargetAtTime(on * S.LOOPS[k], ac.currentTime, S.GLIDE); if (on) l.s.playbackRate.setTargetAtTime(k === 'slime' ? 0.75 + v * 0.75 : 0.85 + v * 0.3, ac.currentTime, S.GLIDE); } },
    hold: function (on, why) { held[why || 'ad'] = !!on; setOut(); }, level: level, // silence for 'ad' and for 'away', the player clicked outside the game; the player's own mute is not touched
    sleep: function (on) { if (ac) { if (on) ac.suspend(); else ac.resume(); } }, state: function () { return ac && ac.state; }, // another tab or app is in front
    mute: function () { muted = !muted; setOut(); return muted; }, muted: function () { return muted; } };
})();

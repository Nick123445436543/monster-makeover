// Synthesised sound. Every call is safe when audio is unavailable.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Audio = (function () {
  'use strict';
  var S = MM.BAL.SOUND, ac = null, out, noise, loops = {}, muted = false, held = false;
  var SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];
  function level() { return muted || held ? 0 : S.VOLUME; }
  function setOut() { if (out) out.gain.setTargetAtTime(level(), ac.currentTime, 0.01); }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); var lim = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = level(); out.connect(lim); lim.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      loops.sponge = hiss('bandpass', 900, 0.8); loops.shower = hiss('highpass', 1900, 0.3); loops.clipper = buzz();
    } catch (e) { ac = null; }
  }
  function hiss(type, f, q) { var s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); return { g: g, f: b.frequency, base: f }; }
  function buzz() { var o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 95; b.type = 'lowpass'; b.frequency.value = 1300; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(out); o.start(); return { g: g, f: o.frequency, base: 95 }; }
  function tone(f0, f1, len, vol, type, wait) { if (!ac) return; var t = ac.currentTime + (wait || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
  function puff(f, len, vol) { if (!ac) return; var t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len); }
  function voice(f0, f1, len, vol) { // a furry throat: buzz through two resonances
    if (!ac) return; var t = ac.currentTime, o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + len); v.frequency.value = 17; vg.gain.value = f0 * 0.09; v.connect(vg); vg.connect(o.frequency);
    [[480, 5], [1050, 7]].forEach(function (p) { var b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = p[0]; b.Q.value = p[1]; o.connect(b); b.connect(g); }); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out); o.start(t); v.start(t); o.stop(t + len); v.stop(t + len); }
  var ONE = {
    grumble: function () { voice(92, 66, 0.6, 1.3); }, giggle: function () { voice(210, 270, 0.13, 0.7); setTimeout(function () { voice(230, 300, 0.15, 0.7); }, 150); }, happy: function () { voice(150, 290, 0.45, 1.1); },
    step: function () { tone(95, 48, 0.16, 0.6); puff(300, 0.09, 0.3); }, pop: function () { var f = 600 + Math.random() * 900; tone(f, f * 1.7, 0.06, 0.13); }, snip: function () { puff(3200 + Math.random() * 1500, 0.05, 0.4); },
    area: function (n) { var f = SCALE[Math.min(n, SCALE.length - 1)]; tone(f, f, 0.5, 0.3); tone(f * 2, f * 2, 0.35, 0.12); },
    tool: function () { [0, 2, 4, 7].forEach(function (i, k) { tone(SCALE[i], SCALE[i], 0.35, 0.22, 'triangle', k * 0.07); }); }, pick: function () { tone(420, 760, 0.12, 0.3, 'triangle'); puff(900, 0.12, 0.25); }, dye: function () { tone(260, 900, 0.5, 0.2); puff(700, 0.4, 0.3); },
    flip: function () { puff(1500, 0.14, 0.45); tone(330, 220, 0.12, 0.15, 'triangle'); },
    photo: function () { puff(5000, 0.07, 0.7); setTimeout(function () { puff(2600, 0.09, 0.5); }, 90); }, star: function (n) { var f = SCALE[n * 2 + 2]; tone(f, f, 0.6, 0.35, 'triangle'); tone(f * 1.5, f * 1.5, 0.6, 0.16); }, miss: function () { tone(210, 150, 0.25, 0.25, 'triangle'); }
  };
  return { init: init, play: function (k, v) { if (ac && !muted && !held && ONE[k]) ONE[k](v); },
    work: function (tool, v) { if (!ac) return; var V = { sponge: S.SCRUB, shower: S.WATER, clipper: S.BUZZ }; for (var k in loops) { var on = k === tool ? v : 0; loops[k].g.gain.setTargetAtTime(on * V[k], ac.currentTime, 0.03); if (on) loops[k].f.setTargetAtTime(loops[k].base * (0.75 + v * 0.6), ac.currentTime, 0.03); } },
    hold: function (on) { held = !!on; setOut(); }, level: level, // silence for ads; the player's own mute is not touched
    mute: function () { muted = !muted; setOut(); return muted; }, muted: function () { return muted; } };
})();

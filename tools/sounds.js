// Packs recorded sounds into assets/sounds.js: node tools/sounds.js <folder with name-1.mp3, name-2.mp3 ...>   (needs ffmpeg)
// Trims silence, evens out loudness and makes the loops seamless. Volumes are set in balance.js, not here.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'); require('../balance.js');
// MUSIC: seconds of music before it starts over, 12 bars at 100 beats a minute
const S = globalThis.MM.BAL.SOUND, RATE = 44100, FADE = 0.25, QUIET = 0.02, LOUD = 0.22, MUSIC = 28.8, dir = process.argv[2], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snd-'));
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 28 });
const read = f => { const b = ff(['-i', f, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const loud = (x, w) => { let m = 0, s = 0; for (let k = 0; k < x.length; k++) { s += x[k] * x[k]; if (k >= w) s -= x[k - w] * x[k - w]; m = Math.max(m, s); } return Math.sqrt(m / w); }; // the loudest w samples
const snd = {}, len = {}; let total = 0;
for (const f of fs.readdirSync(dir).filter(f => /\.(mp3|wav)$/.test(f)).sort()) {
  const k = f.replace(/(-\d+)?\.\w+$/, ''), loop = S.LOOPS[k], one = S.ONE[k]; if (!loop && !one) { console.log('skipped, not in balance.js: ' + f); continue; }
  let a = read(path.join(dir, f)), i;
  if (loop) { // drop quiet ends, blend the end into the start, then add a bit more than one turn
    const w = RATE / 10, full = loud(a, w), n = Math.round(FADE * RATE);
    if (k === 'music') a = a.slice(0, Math.round(MUSIC * RATE) + n); else { while (a.length > w * 10 && loud(a.subarray(0, w), w) < full * 0.3) a = a.subarray(w); while (a.length > w * 10 && loud(a.subarray(-w), w) < full * 0.3) a = a.subarray(0, a.length - w); a = Float32Array.from(a); }
    const L = a.length - n, o = new Float32Array(L + Math.round(S.LOOP_PAD * RATE)); for (i = 0; i < n; i++) { const w = i / n; a[i] = a[i] * Math.sqrt(w) + a[L + i] * Math.sqrt(1 - w); }
    for (i = 0; i < o.length; i++) o[i] = a[i % L]; a = o; len[k] = L / RATE;
  } else {
    const peak = a.reduce((m, v) => Math.max(m, Math.abs(v)), 0); let s = 0, e = a.length - 1; while (s < e && Math.abs(a[s]) < peak * 0.04) s++; while (e > s && Math.abs(a[e]) < peak * QUIET) e--;
    s = Math.max(0, s - 90); a = a.slice(s, Math.min(e + 1, s + Math.round(one[3] * RATE))); const n = Math.min(a.length, Math.round(RATE * Math.min(0.25, a.length / RATE / 3)));
    for (i = 0; i < n; i++) a[a.length - 1 - i] *= i / n;
  }
  const g = LOUD / loud(a, Math.min(a.length, RATE / 10)); a = a.map(v => { v *= g; const m = Math.abs(v); return m < 0.6 ? v : Math.sign(v) * (0.6 + 0.35 * Math.tanh((m - 0.6) / 0.35)); }); // same loudness for all, peaks rounded off
  const raw = path.join(tmp, 'a.f32'), mp3 = path.join(tmp, 'a.mp3'); fs.writeFileSync(raw, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
  ff(['-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', raw, '-codec:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1', mp3]);
  const d = fs.readFileSync(mp3); total += d.length; (snd[k] = snd[k] || []).push(d.toString('base64')); console.log(f.padEnd(18), (a.length / RATE).toFixed(2) + ' s', Math.round(d.length / 1024) + ' KB');
}
fs.rmSync(tmp, { recursive: true });
const missing = Object.keys({ ...S.LOOPS, ...S.ONE }).filter(k => !snd[k]); if (missing.length) console.log('NO FILE FOR: ' + missing.join(', '));
fs.mkdirSync(path.join(__dirname, '../assets'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '../assets/sounds.js'), '// Made by tools/sounds.js. Do not edit.\nvar MM = globalThis.MM || (globalThis.MM = {});\nMM.SND = ' + JSON.stringify(snd) + ';\nMM.SND_LEN = ' + JSON.stringify(len) + ';\n');
console.log(Math.round(total / 1024) + ' KB of sound');

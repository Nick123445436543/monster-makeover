// Store media for the Y8 page, taken from the real game (needs Playwright and ffmpeg):
//   node tools/media.js <out folder> stills | promo | video | sound | join   [name]
// A small player uses the mouse like a person would. Time only moves frame by frame and chance is fixed, so the same run comes out every time.
// Only here: the parts of the screen can be hidden for promo images, and a mouse arrow is drawn in the video. The game files are not changed. Never part of the zip.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || 'dist/media'), what = process.argv[3] || 'stills', only = process.argv[4], FPS = 60, VIDEO = { w: 1280, h: 720, dpr: 1.5, seconds: 52 };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(q.url === '/' ? '/index.html' : q.url)); fs.readFile(f, (e, d) => {
  if (!e && f.endsWith('render.js')) { const a = '    wanted(); steps();'; d = String(d); if (!d.includes(a)) throw new Error('render.js changed: the line that draws the buttons is gone'); d = d.replace(a, '    if (window.clean) { tool(); return; }' + a).replace('  function draw() {\n', '  function draw() {\n    if (window.fast && window.fast++ % 6) return;\n'); }
  r.writeHead(e ? 404 : 200, { 'content-type': /js$/.test(f) ? 'text/javascript' : /html$/.test(f) ? 'text/html' : 'font/woff2' }); r.end(d); }); });

function clock() { // runs before the game
  let n = 11, now = 0, cb = null; Math.random = () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  performance.now = () => now; window.requestAnimationFrame = f => { cb = f; return 1; }; window.tick = ms => { now += ms; const f = cb; cb = null; if (f) f(now); };
}
function player() { // inside the page
  const G = MM.Game, s = G.s, R = MM.Render, V = R.view, B = MM.BAL, cv = document.getElementById('game'); let x = innerWidth * 0.62, y = innerHeight * 0.75, down = false, gen = null;
  const ev = k => cv.dispatchEvent(new PointerEvent(k, { pointerId: 1, pointerType: 'mouse', clientX: x, clientY: y, bubbles: true, cancelable: true }));
  const at = (a, b) => [V.mx + a * V.z, V.my + b * V.z], press = () => { down = true; ev('pointerdown'); }, lift = () => { down = false; ev('pointerup'); };
  function* to(a, b, speed) { const X = x, Y = y, n = Math.max(1, Math.round(Math.hypot(a - X, b - Y) / speed * 60 / V.z)); for (let i = 1; i <= n; i++) { const q = i / n, e = down ? q : q * q * (3 - 2 * q); x = X + (a - X) * e; y = Y + (b - Y) * e + (down ? Math.sin(q * 3.14) * 9 * V.z : 0); ev('pointermove'); yield; } }
  function* rest(n) { for (let i = 0; i < n; i++) yield; }
  function* rub(k) { const quick = k === 'teeth' ? 900 : 1500, far = k === 'teeth' ? 200 : 235, rows = k === 'teeth' ? [-125, -90, 15, 50] : k === 'shower' ? [-250, -150, -50, 50, 150, 250] : [-20, 60, 140, 220, 280, -90, -160, -230, -290]; const tool = s.tool; let d = 1; yield* to(...at(-far, rows[0]), 1500); press();
    for (const r of rows) { if (s.wait || s.tool !== tool) break; const top = s.M.line[0][1]; if (r < top - 20) continue; yield* to(...at(d * far, r), quick); yield* to(...at(d * far, r + 24), quick); d = -d; }
    for (let g = 0; g < 60 && s.tool === tool && !s.wait; g++) { const p = left(k); if (!p) break; for (const [a, b] of [[-60, 0], [60, 12], [-60, 28], [60, 40]]) if (!s.wait) yield* to(...at(p[0] + a, p[1] + b - 20), quick); } lift(); }
  function left(k) { // the nearest thing still dirty, like a person would look for it
    const o = [], near = p => Math.hypot(at(...p)[0] - x, at(...p)[1] - y), area = (a, b) => Math.min(B.COLS - 1, Math.max(0, Math.floor((a - B.BOX.x) / B.BOX.w * B.COLS))) + B.COLS * Math.min(B.ROWS - 1, Math.max(0, Math.floor((b - B.BOX.y) / B.BOX.h * B.ROWS))), W = Math.ceil(B.BOX.w / B.CELL);
    if (k === 'teeth') s.things.teeth.forEach(q => o.push([q.x, q.y])); else if (k === 'clipper') s.hair.forEach(h => o.push([h.x + Math.cos(h.a) * h.len / 2, h.y + Math.sin(h.a) * h.len / 2])); else s.cell[k].forEach((v, i) => { const a = B.BOX.x + (i % W + 0.5) * B.CELL, b = B.BOX.y + (Math.floor(i / W) + 0.5) * B.CELL; if (v > 0.35 && !s.areas[area(a, b)].done) o.push([a, b]); });
    return o.sort((a, b) => near(a) - near(b))[0]; }
  function* stuck(k) { const tool = s.tool; while (s.tool === tool && s.things[k].length) { const p = s.things[k].slice().sort((a, b) => b.hits - a.hits || Math.hypot(...at(a.x, a.y).map((v, i) => v - [x, y][i])) - Math.hypot(...at(b.x, b.y).map((v, i) => v - [x, y][i])))[0]; if (k === 'bugs') { while (p.air < 1) yield; }
      yield* to(...at(p.x, p.y), 1500); yield* rest(3); if (k === 'bugs' && p.air < 1) continue; press(); if (k === 'pull' || k === 'slime') { const n = G.need(p) * 1.12, a = p.x < 0 ? -1 : 1; yield* to(x + a * n * V.z, y - 0.25 * n * V.z, k === 'slime' ? 430 : 520); } lift(); yield* rest(k === 'crack' ? 9 : k === 'bugs' ? 14 : 24); } }
  const box = (a, k, v) => R.boxes().find(b => b[4] === a && (!k || b[5] === k && b[6] === v)); function* click(a, k, v) { let b; while (!(b = box(a, k, v))) yield; yield* to(b[0] + b[2] / 2, b[1] + b[3] / 2, 1000); yield* rest(8); press(); yield* rest(4); lift(); yield* rest(26); }
  function* life() { for (;;) { while (s.mode !== 'work') yield; yield* rest(12);
    while (s.order[s.tool] !== 'style') { const t = s.order[s.tool]; if (s.wait) { yield; continue; } yield* (s.things[t] && t !== 'teeth' ? stuck(t) : rub(t)); }
    yield* rest(30); if (G.hidden()) { yield* click('peek'); yield* rest(40); } for (const k of ['color', 'horns', 'outfit']) yield* click('pick', k, s.wish[k]); yield* rest(40); yield* click('finish'); while (s.starsShown < 3) yield; yield* rest(110); yield* click('next'); } }
  window.begin = n => { if (n) { s.save.n = n; s.save.got = Math.min(12, n); s.save.album = {}; s.n = n - 1; s.mode = 'done'; s.t = 99; G.next(); } gen = life(); };
  window.frame = () => { gen && gen.next(); tick(1000 / 60); };
  window.until = (q, max) => { window.fast = 1; const ok = eval('(()=>{const act=s.act[0]?s.act[0].k:"",p=s.act[0]?s.act[0].t/s.act[0].len:0,job=s.order[s.tool];return ' + q + '})'); for (let i = 0; i < (max || 5000); i++) { frame(); if (ok()) { window.fast = 0; tick(0); return i; } } window.fast = 0; tick(0); return -1; }; // on the way there only every sixth picture is drawn
  window.arrow = () => { if (cv.style.cursor === 'none') return; const g = cv.getContext('2d'), k = V.u * 1.25; g.save(); g.setTransform(V.r, 0, 0, V.r, 0, 0); g.translate(x, y); g.scale(k * (down ? 0.88 : 1), k * (down ? 0.88 : 1)); g.beginPath(); [[0, 0], [0, 25], [6, 19.5], [10.5, 29], [15, 27], [10.8, 17.8], [18.5, 17.8]].forEach(p => g.lineTo(...p)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = '#3a2438'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); };
  window.info = () => [s.n, s.order[s.tool], s.mode, s.act.map(a => a.k).join('+'), +s.clock.toFixed(1)].join(' ');
}
// where: customer, and the moment, checked after every frame
const SHOTS = {
  '1-gasp': [0, 'act==="gasp"&&job==="sponge"&&p>.45'], '2-slime': [7, 'job==="slime"&&s.grab&&Math.hypot(s.grab.dx,s.grab.dy)>G.need(s.grab)*.86&&s.things.slime.length===3'], '3-crust': [4, 'job==="crack"&&act==="gasp"&&p>.35&&s.things.crack.length===4'],
  '4-teeth': [1, 'job==="teeth"&&s.things.teeth.length===4'], '5-dress': [10, 'job==="style"&&G.ready()&&s.dye===1&&s.idle>.4'], '6-photos': [2, 's.mode==="done"&&s.extraShown===1&&s.t>4.5']
};
// promo images: the monster fills the picture, words beside or above it. at: middle, floor and size of the monster, in parts of the picture
const PROMO = {
  'landscape-1': { w: 1920, h: 1080, at: [0.73, 0.97, 0.98], shot: SHOTS['1-gasp'], words: [0.27, 0.46, 0.108] },
  'landscape-2': { w: 1920, h: 1080, at: [0.5, 0.97, 0.72], shot: SHOTS['1-gasp'], words: [0.5, 0.165, 0.056], cast: [[0.1, 9, 'gold', 'bunny', 'cape'], [0.28, 1, 'violet', 'unicorn', 'tutu'], [0.72, 6, 'pink', 'crown', 'sweater'], [0.9, 2, 'blue', 'bopper', 'scarf']] },
  'portrait-1': { w: 1080, h: 1920, at: [0.5, 0.96, 1.02], shot: SHOTS['1-gasp'], words: [0.5, 0.19, 0.185] },
  'card-1': { w: 760, h: 570, at: [0.5, 1.17, 1.2], shot: SHOTS['1-gasp'] },
  'card-2': { w: 760, h: 570, at: [0.5, 1.0, 0.94], shot: SHOTS['2-slime'] }
};
function stagePromo(q) { // after begin(): a bigger monster, no buttons
  const V = MM.Render.view, s = MM.Game.s; window.clean = true; V.z = q.h * q.at[2] * (q.h > q.w ? 0.62 : 1) / 700; V.mx = q.w * q.at[0]; V.floor = q.h * q.at[1]; V.my = V.floor - 325 * V.z; V.u = Math.min(q.w, q.h) / 720; V.roomNo = -1;
}
async function words(q) { (q.cast || []).forEach(c => { // finished monsters from the album, beside the dirty one
    const g = document.getElementById('game').getContext('2d'), V = MM.Render.view, z = V.z * 0.8, x = q.w * c[0], y = V.floor; g.setTransform(V.r, 0, 0, V.r, 0, 0); g.fillStyle = 'rgba(90,30,50,.25)'; g.beginPath(); g.ellipse(x, y + 4, 210 * z, 24 * z, 0, 0, 7); g.fill(); g.translate(x, y - 325 * z); g.scale(z, z); MM.Art.whole(g, MM.Art.WHO[c[1]], { color: c[2], horns: c[3], outfit: c[4] }, 1); });
  if (!q.words) return; const f = new FontFace('Title', 'url(/tools/font/title.woff2)'); await f.load(); document.fonts.add(f);
  const cv = document.getElementById('game'), g = cv.getContext('2d'), V = MM.Render.view, size = q.words[2] * Math.min(q.w, q.h * 1.6), rows = [['GRUMPY', '#c7f06a', '#5fae2c', 1.1], ['MONSTER', '#ffb3d6', '#f0438c', 1], ['MAKEOVER', '#ffe88a', '#ffab1f', 0.9]]; g.setTransform(V.r, 0, 0, V.r, 0, 0); g.translate(q.w * q.words[0], q.h * q.words[1]); g.rotate(-0.045); g.textBaseline = 'middle'; g.lineJoin = 'round';
  rows.forEach((r, i) => { const z = size * r[3], y = (i - 1) * size * 0.98; g.font = z + 'px Title'; const w = [...r[0]].map(c => g.measureText(c).width + z * 0.03), all = w.reduce((a, b) => a + b, 0); for (const pass of [0, 1, 2]) { let x = -all / 2; [...r[0]].forEach((c, j) => { g.save(); g.translate(x + w[j] / 2, y + (j % 2 ? 1 : -1) * z * 0.035); g.rotate((j % 2 ? 1 : -1) * 0.05); g.textAlign = 'center';
    if (!pass) { g.lineWidth = z * 0.34; g.strokeStyle = '#3a2438'; g.strokeText(c, 0, z * 0.05); } else if (pass === 1) { g.lineWidth = z * 0.17; g.strokeStyle = '#fffaf0'; g.strokeText(c, 0, 0); } else { const f = g.createLinearGradient(0, -z * 0.4, 0, z * 0.4); f.addColorStop(0, r[1]); f.addColorStop(1, r[2]); g.fillStyle = f; g.fillText(c, 0, 0); } g.restore(); x += w[j]; }); } }); }
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  const open = async (w, h, dpr) => { const pg = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })).newPage(); pg.on('pageerror', e => { console.log('ERROR ' + e); process.exitCode = 1; }); await pg.route(u => !u.href.startsWith(base), r => r.abort()); await pg.addInitScript(clock); await pg.goto(base, { waitUntil: 'load' }); await pg.evaluate(player); return pg; };
  const grab = async (pg, type, q) => Buffer.from((await pg.evaluate(([t, q]) => document.getElementById('game').toDataURL(t, q), [type, q])).split(',')[1], 'base64');
  const save = (buf, w, h, name) => { const f = path.join(OUT, name + '.png'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-vf', `scale=${w}:${h}:flags=lanczos,format=rgb24`, '-frames:v', '1', f], { input: buf }); return path.basename(f) + ' ' + Math.round(fs.statSync(f).size / 1024) + ' KB'; };
  const pool = async (list, n, job) => { const q = list.slice(); await Promise.all(Array.from({ length: n }, async () => { while (q.length) await job(q.shift()); })); }, pick = o => Object.keys(o).filter(k => !only || only.split(",").some(o => k.startsWith(o)));
  if (what === 'stills') await pool(pick(SHOTS).flatMap(k => [[k, 'wide', 1280, 720], [k, 'std', 760, 570]]), 4, async ([k, kind, w, h]) => { const pg = await open(w, h, 2), q = SHOTS[k], n = await pg.evaluate(q => { MM.Stats.toast = () => null; begin(q[0]); return until(q[1]); }, q); await pg.evaluate(() => arrow()); console.log(save(await grab(pg, 'image/png'), w, h, kind + '-' + k), n < 0 ? 'NEVER HAPPENED ' + await pg.evaluate(() => info()) : 'frame ' + n); if (n < 0) process.exitCode = 1; await pg.close(); });
  if (what === 'promo') await pool(pick(PROMO), 4, async k => { const q = PROMO[k], pg = await open(q.w, q.h, q.w < 1000 ? 2 : 1), n = await pg.evaluate(([q, f]) => { begin(q.shot[0]); eval('(' + f + ')')(q); return until(q.shot[1]); }, [q, String(stagePromo)]); await pg.evaluate(([q, f]) => eval('(' + f + ')')(q), [q, String(words)]); console.log(save(await grab(pg, 'image/png'), q.w, q.h, k), 'frame ' + n); if (n < 0) process.exitCode = 1; await pg.close(); });
  if (what === 'video') { // four windows draw a quarter each; the run is the same in all of them
    const q = VIDEO, N = q.seconds * FPS, W = 4, parts = [];
    await Promise.all(Array.from({ length: W }, async (_, w) => { const a = Math.round(N * w / W), b = Math.round(N * (w + 1) / W), f = path.join(OUT, `part-${w}.mp4`), pg = await open(q.w, q.h, q.dpr); parts[w] = f;
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise(r => ff.on('close', r));
      await pg.evaluate(a => { begin(0); until('s.mode==="work"'); for (let i = 0; i < a; i++) frame(); }, a); for (let i = a; i < b; i++) { ff.stdin.write(Buffer.from((await pg.evaluate(() => { arrow(); const d = document.getElementById('game').toDataURL('image/jpeg', 0.93); frame(); return d; })).split(',')[1], 'base64')); if (i === b - 1 || i === a) console.log('part', w, await pg.evaluate(() => info())); } ff.stdin.end(); await end; }));
    fs.writeFileSync(path.join(OUT, 'parts.txt'), parts.map(f => `file '${f}'`).join('\n'));
  }
  if (what === 'sound') { // the same run: the game's own sound code plays into a file instead of the speakers
    const q = VIDEO, pg = await open(q.w, q.h, 1); await pg.evaluate(async N => { const ac = new OfflineAudioContext(2, 48000 * N, 48000); Object.defineProperty(ac, 'state', { get: () => 'running' }); window.ac = ac; window.AudioContext = function () { return ac; }; const late = []; window.setTimeout = (f, ms) => { late.push([performance.now() + ms, f]); return 0; }; const fr = window.frame; window.frame = () => { fr(); for (let i = late.length; i--;) if (late[i][0] <= performance.now()) late.splice(i, 1)[0][1](); };
      begin(0); until('s.mode==="work"'); const real = ac.decodeAudioData.bind(ac), all = []; ac.decodeAudioData = (b, ok, no) => { const p = real(b).then(ok, no); all.push(p); return p; }; MM.Audio.init(); await Promise.all(all); }, q.seconds);
    const wav = await pg.evaluate(async N => { for (let i = 0; i < N * 60; i++) OfflineAudioContext.prototype.suspend.call(ac, i / 60).then(() => { frame(); return OfflineAudioContext.prototype.resume.call(ac); }); const b = await ac.startRendering(), L = b.getChannelData(0), Q = b.getChannelData(1), o = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, Q[i])) * 32767; } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(0, u.subarray(i, i + 32768)); return btoa(s); }, q.seconds);
    fs.writeFileSync(path.join(OUT, 'sound.pcm'), Buffer.from(wav, 'base64')); console.log('sound', await pg.evaluate(() => info()));
  }
  if (what === 'join') { // after 'video' and 'sound'. Y8 wants under 50 MB
    const f = path.join(OUT, 'gameplay.mp4'), q = VIDEO; execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt'), '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', path.join(OUT, 'sound.pcm'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', `afade=in:d=0.15,afade=out:st=${q.seconds - 0.5}:d=0.5`, '-t', String(q.seconds), '-movflags', '+faststart', f]);
    for (const n of fs.readdirSync(OUT)) if (/^part-\d\.mp4$|^parts\.txt$|^sound\.pcm$/.test(n)) fs.unlinkSync(path.join(OUT, n)); console.log('gameplay.mp4', Math.round(fs.statSync(f).size / 1048576 * 10) / 10 + ' MB');
  }
  await br.close(); srv.close();
})();

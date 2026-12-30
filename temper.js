// Tempers: what makes this game its own (Nico's pick, 30 Dec 2026). Now and then a monster stops the cleaning in its own way, and only the right treatment helps.
// tickle: crosses its arms over the dirt, tickle its feet. thief: bites the tool, pull it back. sleep: nods off, pop the nose bubble.
// mud: throws a handful at the glass, wipe it (or tap the handful first and it lands on its own face). scared: hides from the water, pat its head.
// The rules and the drawing of all five are here. game.js calls plan, step, move, down, up; render.js calls draw and glass. Numbers: TEMPER in balance.js.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Temper = (function () {
  'use strict';
  var B = MM.BAL, T = B.TEMPER, A = MM.Art, au = MM.Audio, TAU = Math.PI * 2, rnd = Math.random, INK = '#3a2438', KINDS = ['tickle', 'thief', 'sleep', 'mud', 'scared'], G = null, bare = null, made = null, tint = '';
  function setup(api) { G = api; }
  function plan(who, order) { return T.WHO[who].filter(function (q) { return order.indexOf(q[1]) >= 0; }).map(function (q) { return { k: q[0], job: q[1], at: q[2] }; }); }
  // ---- places on the monster
  function feet(M) { var x = A.half(M, 200) * 0.55; return [[-x, 298], [x, 298]]; }
  function head(M) { return [0, M.line[0][1] + 34]; }
  function lips(M) { return [0, M.mouth[0] + 10]; }
  function nose(M) { return [M.mouth[1] * 0.75, M.mouth[0] - 4]; }
  function ball(M) { return [M.arm[0] + 70, M.arm[1] - 205]; }
  function size(e) { return T.BUBBLE[0] + (T.BUBBLE[1] - T.BUBBLE[0]) * (0.5 - 0.5 * Math.cos(e.t * 1.9)) * Math.min(1, e.t) * (e.v ? 1.15 : 1); }

  function start(s, k) {
    s.ep = { k: k, n: KINDS.indexOf(k) + 1, t: 0, v: 0, over: 0, pose: 0, still: 0, rub: 0, no: 0, first: !(s.save.knows || {})[k], dx: 0, dy: 0, loose: 0, held: false, thrown: false, back: false, tool: s.order[s.tool] };
    s.grab = null; s.act = []; s.idle = 0; if (k === 'sleep') { au.play('snore'); return; } au.play({ tickle: 'gasp', thief: 'steal', mud: 'steal', scared: 'whimper' }[k]);
    if (made !== s.M || tint !== G.fur().join()) prepare(s); s.bare = bare; copy(s); sleeve(s);
  }
  function prepare(s) { // everything about the arms that does not depend on the dirt, made while the monster walks in, so that a temper starts without a hitch
    bare = bare || [G.layer(), G.layer(B.SOFT), G.layer(B.SOFT), G.layer(B.SOFT), G.layer(), G.layer(), G.layer(B.SOFT), G.layer()]; made = s.M; tint = G.fur().join();
    G.wipe(bare[0]); A.body(bare[0].g, s.M, G.fur(), null, true); G.wipe(bare[7]); A.arms(bare[7].g, s.M, G.fur(), null); zone(s); shape(s); // the monster without its arms, and the arms alone
  }
  // The arms move, and everything on them moves along: fur, mud and soap are cut from the picture the player just saw and laid along the new pose. Nothing may appear or vanish (Nico, 30 Dec 2026).
  function hang(M, d) { var x = M.arm[0] * d * 0.93, y = M.arm[1]; return [x, y, x + d * 46, y + 48, d * (M.arm[0] + 32), y + 142]; } // the hanging arm as a curve, as in monster.js
  function spine(q, t) { // a point on the arm and its direction; before 0 and after 1 it goes straight on
    var u = Math.max(0, Math.min(1, t)), v = 1 - u, dx = 2 * v * (q[2] - q[0]) + 2 * u * (q[4] - q[2]), dy = 2 * v * (q[3] - q[1]) + 2 * u * (q[5] - q[3]), l = Math.hypot(dx, dy) || 1, o = (t - u) * T.ARM.LONG; return [v * v * q[0] + 2 * v * u * q[2] + u * u * q[4] + dx / l * o, v * v * q[1] + 2 * v * u * q[3] + u * u * q[5] + dy / l * o, Math.atan2(dy, dx)];
  }
  function whole(g, c, how) { g.save(); g.globalCompositeOperation = how || 'source-over'; g.drawImage(c, B.BOX.x, B.BOX.y, B.BOX.w, B.BOX.h); g.restore(); }
  function zone(s) { // what leaves with the arms: a wide band around them, except where the body is behind it
    var l = bare[3], g = l.g, i, a; G.wipe(l); g.strokeStyle = '#000'; g.lineWidth = T.ARM.WIDE; g.lineCap = 'round'; [-1, 1].forEach(function (d) { var h = hang(s.M, d), e = spine(h, 1.3); g.beginPath(); g.moveTo(h[0], h[1]); g.quadraticCurveTo(h[2], h[3], h[4], h[5]); g.lineTo(e[0], e[1]); g.stroke(); });
    for (i = 0; i < 12; i++) { a = i / 12 * TAU; g.save(); g.translate(Math.cos(a) * T.ARM.EDGE, Math.sin(a) * T.ARM.EDGE); whole(g, bare[0].c, 'destination-out'); g.restore(); }
  }
  function layers(s) { return [s.mud, s.foam].map(function (l, i) { return G.pending(i ? 'shower' : 'sponge') ? l : null; }); }
  function copy(s) { // the dirt as it is now, without what is on the arms
    layers(s).forEach(function (l, i) { if (!l) return; var b = bare[i + 1]; whole(b.g, l.c, 'copy'); sides(s, function (x, y, w, h) { part(b.g, bare[3], x, y, w, h, 'destination-out'); }); });
  }
  function shape(s) { // the outline of the arms, wider at the shoulder where the long fur is
    var R = T.ARM, m = bare[6].g; G.wipe(bare[6]); m.lineCap = 'round'; m.strokeStyle = '#000';
    [-1, 1].forEach(function (d) { var q = hang(s.M, d); m.lineWidth = R.DIRT; m.beginPath(); m.moveTo(q[0], q[1]); m.quadraticCurveTo(q[2], q[3], q[4], q[5]); m.stroke(); m.lineWidth = R.WIDE + 20; m.beginPath(); m.moveTo(q[0], q[1] - 14); m.lineTo(q[0], q[1] - 13); m.stroke(); });
  }
  function part(g, l, x, y, w, h, how) { // a piece of a layer, on its own place
    var k = l.c.width / B.BOX.w; x = Math.max(B.BOX.x, x); y = Math.max(B.BOX.y, y); w = Math.min(w, B.BOX.x + B.BOX.w - x); h = Math.min(h, B.BOX.y + B.BOX.h - y); g.globalCompositeOperation = how || 'source-over'; g.drawImage(l.c, (x - B.BOX.x) * k, (y - B.BOX.y) * k, w * k, h * k, x, y, w, h); g.globalCompositeOperation = 'source-over';
  }
  function sides(s, f) { var M = s.M; [-1, 1].forEach(function (d) { f(d * (M.arm[0] + 20) - 110, M.arm[1] - 100, 220, 330); }); } // the box around each hanging arm
  function sleeve(s) { // the arms with their dirt, straightened out, so that they can be laid along any pose
    var R = T.ARM, n = R.PARTS, h = R.WIDE / 2, r = R.WIDE * 0.62, l = bare[4], o = bare[5], g = o.g; G.wipe(l); sides(s, function (x, y, w, z) { layers(s).forEach(function (q) { if (q) part(l.g, q, x, y, w, z); }); });
    whole(l.g, bare[6].c, 'destination-in'); sides(s, function (x, y, w, z) { part(l.g, bare[7], x, y, w, z, 'destination-over'); }); G.wipe(o);
    [-1, 1].forEach(function (d, a) { var q = hang(s.M, d); for (var i = 0; i < n; i++) { var p = spine(q, R.FROM + (R.TO - R.FROM) * (i + 0.5) / n); g.save(); g.beginPath(); g.rect(B.BOX.x + i * R.STEP, B.BOX.y + a * R.WIDE, R.STEP + 1, R.WIDE); g.clip(); g.translate(B.BOX.x + (i + 0.5) * R.STEP, B.BOX.y + a * R.WIDE + h); g.rotate(-p[2]); g.translate(-p[0], -p[1]); part(g, l, p[0] - r, p[1] - r, r * 2, r * 2); g.restore(); } });
  }
  function fresh(s) { if (s.ep.over && (s.ptr.down || s.areas.some(function (a) { return a.fade > 0; }) || s.ep.old)) { s.ep.old = s.ptr.down || s.areas.some(function (a) { return a.fade > 0; }); s.ep.rubbed = true; copy(s); } } // the tools work again as soon as it is happy, so the picture must follow every stroke
  function solved(s) { // the right treatment: it is happy, and some of the dirt goes by itself
    var e = s.ep, h = head(s.M), i; e.over = 0.001; e.held = false; s.boon = T.HELP; s.idle = 0; s.touched = true; s.squashV += 3; s.save.knows = s.save.knows || {}; s.save.knows[e.k] = 1; G.store(); au.play(e.k === 'sleep' ? 'gasp' : 'happy'); au.play('bling');
    for (i = 0; i < 9; i++) G.part({ k: 'heart', x: (rnd() - 0.5) * 330, y: h[1] + 60 + rnd() * 120, vx: (rnd() - 0.5) * 90, vy: -120 - rnd() * 120, g: 40, life: 1.2, s: 13 + rnd() * 14 });
    for (i = 0; i < 16; i++) G.part({ k: s.order[s.tool] === 'shower' ? 'fling' : 'crumb', x: (rnd() - 0.5) * 300, y: rnd() * 200 - 100, vx: (rnd() - 0.5) * 900, vy: -200 - rnd() * 260, g: 1000, life: 0.9, s: 6 + rnd() * 10 });
  }
  function nope(s) { var e = s.ep; if (e.no > 0) return; e.no = 0.6; s.leanV += (rnd() < 0.5 ? -1 : 1) * 70; au.play('nope'); } // the wrong treatment

  function step(s, dt) {
    var e = s.ep, q, i; if (!e) {
      q = s.eps[0]; if (!q || s.mode !== 'work' || s.free || s.wait || s.shake) return; i = s.order.indexOf(q.job); if (i > s.tool || i === s.tool && (G.progress() < q.at || q.at && !s.touched)) return;
      s.eps.shift(); if (i === s.tool && G.progress() < T.LATE) start(s, q.k); return;
    }
    e.t += dt; e.still += dt; e.rub = Math.max(0, e.rub - dt); e.no = Math.max(0, e.no - dt); var to = e.over > T.AFTER * 0.55 ? 0 : 1; e.pose += Math.max(-dt / T.POSE, Math.min(dt / T.POSE, to - e.pose));
    if (e.over) { e.over += dt; if (e.k === 'sleep') s.hop = Math.max(0, Math.sin(Math.min(1, e.over / 0.5) * Math.PI)) * T.JUMP; else s.leanV += Math.sin(s.clock * 30) * 24; if (e.over > T.AFTER) s.ep = s.bare = null; else if (e.rubbed && to === 0 && !e.last) { e.last = true; sleeve(s); } return; }
    if (e.k === 'tickle' && e.rub) s.leanV += Math.sin(s.clock * 32) * 40;
    if (e.k === 'scared') s.leanV += Math.sin(s.clock * B.CHILL.SPEED) * B.CHILL.LEAN * 40 * (1 - e.v);
    if (e.k === 'sleep') { s.squashV += Math.cos(e.t * 1.9) * 2.2 * dt; s.leanV += 34 * dt * Math.sin(e.t * 0.95); if (Math.floor(e.t / 3.3) !== Math.floor((e.t - dt) / 3.3)) { au.play('snore'); } if (rnd() < dt * 1.3) { q = nose(s.M); G.part({ k: 'zzz', x: q[0] + 60, y: q[1] - 60, vx: 26 + rnd() * 20, vy: -70, g: 0, life: 1.9, s: 34 + rnd() * 26 }); } }
    if (e.k === 'thief' && !e.held) { q = Math.exp(-B.TUG.BACK * dt); e.dx *= q; e.dy *= q; } if (e.k === 'thief' && e.held) s.leanV += Math.max(-B.TUG.MAX, Math.min(B.TUG.MAX, e.dx)) * B.TUG.LEAN * dt * 9;
    if (e.k === 'mud' && !e.thrown && e.t > T.WIND) { e.thrown = true; e.still = 0; s.squashV -= 1.5; splat(s); au.play('splat'); }
  }
  // ---- the pointer
  function near(p, x, y, r) { return Math.hypot(p[0] - x, p[1] - y) < r; }
  function rub(s, x, y, d) {
    var e = s.ep, M = s.M, h = head(M), on = e.k === 'tickle' ? feet(M).some(function (p) { return near(p, x, y, T.REACH); }) : Math.abs(x) < A.half(M, h[1] + 30) + T.HEAD[1] && y > h[1] - T.HEAD[0] && y < Math.max(h[1] + 105, M.mouth[0] - 24); // down to the mouth: its hands are over its eyes, so that is where people pat
    if (!on) { if (d > 6 && Math.abs(x) < A.half(M, Math.max(h[1], Math.min(270, y)))) nope(s); return; }
    if (!e.rub) au.play(e.k === 'tickle' ? 'giggle' : 'purr'); e.rub = 0.3; e.still = 0; e.v += d / T[e.k === 'tickle' ? 'FEET' : 'PAT']; if (rnd() < d / 260) G.part({ k: 'heart', x: x + (rnd() - 0.5) * 60, y: y - 30, vx: (rnd() - 0.5) * 60, vy: -110, g: 30, life: 0.9, s: 10 + rnd() * 9 }); if (e.v >= 1) solved(s);
  }
  function move(s, x, y, d) {
    var e = s.ep, i, n; if (e.over || !s.ptr.down) return; if (e.k === 'tickle' || e.k === 'scared') rub(s, x, y, d);
    if (e.k === 'mud' && e.thrown) for (n = Math.max(1, Math.ceil(d / 30)), i = 1; i <= n; i++) wipe(s, s.ptr.x + (x - s.ptr.x) * i / n, s.ptr.y + (y - s.ptr.y) * i / n);
    if (e.held) { e.dx = x - e.gx; e.dy = y - e.gy; e.still = 0; if (Math.hypot(e.dx, e.dy) > T.SNAP * (1 - e.loose)) { au.play('snap'); s.leanV -= e.dx * 0.8; solved(s); } }
    if (e.k === 'sleep' && e.miss && d > 6) nope(s); // a finger that slips while it pops the bubble did nothing wrong
  }
  function down(s, x, y) {
    var e = s.ep, M = s.M, p, i; if (e.over) return; e.miss = false;
    if (e.k === 'tickle' || e.k === 'scared') { i = e.v; rub(s, x, y, T.TAP); if (e.v > i) { s.squashV -= 1.4; e.rub = 0.3; } return; } // a tap counts as well as a stroke
    if (e.k === 'sleep') { p = nose(M); i = size(e); if (!near([p[0] + i * 0.7, p[1] - i * 0.5], x, y, i + 34)) { e.miss = true; nope(s); return; } au.play('pop'); au.play('pluck'); for (var j = 0; j < 10; j++) G.part({ k: 'bubble', x: x, y: y, vx: (rnd() - 0.5) * 320, vy: -60 - rnd() * 200, g: 300, life: 0.6, s: 5 + rnd() * 9 }); e.v++; e.t = 0; e.still = 0; s.squashV += 2; if (e.v >= T.POPS) solved(s); return; }
    if (e.k === 'thief') { p = lips(M); if (near([p[0] + e.dx, p[1] + e.dy], x, y, 92)) { e.held = true; e.gx = x - e.dx; e.gy = y - e.dy; } else nope(s); return; }
    if (e.k === 'mud') { if (!e.thrown) { if (near(ball(M), x, y, 88)) { e.back = true; e.thrown = true; au.play('splat'); for (i = 0; i < 26; i++) G.part({ k: 'crumb', x: (rnd() - 0.5) * 90, y: M.mouth[0] - 30, vx: (rnd() - 0.5) * 700, vy: -80 - rnd() * 320, g: 1000, life: 0.9, s: 6 + rnd() * 13 }); solved(s); } } else wipe(s, x, y); }
  }
  function up(s) { var e = s.ep; if (e && e.held) { e.held = false; e.loose = Math.min(0.8, e.loose + T.LOOSE); } }

  // ---- mud on the glass
  var W = { x: -330, y: -340, w: 660, h: 600, c: 30 }, glassC = null, cells = [], full = 0;
  function splat(s) {
    var foam = s.order[s.tool] === 'shower', g, i, k, o = [], c, d; glassC = glassC || document.createElement('canvas'); glassC.width = W.w; glassC.height = W.h; g = glassC.getContext('2d'); g.translate(-W.x, -W.y);
    for (i = 0; i < 15; i++) { var a = i * 2.4, r = i ? 60 + 42 * Math.sqrt(i) + rnd() * 30 : 0; o.push([Math.cos(a) * r, -40 + Math.sin(a) * r * 0.8, i ? 34 + rnd() * 46 : 128]); }
    (foam ? [['#a9cbe6', 1.08], ['#f4faff', 1], ['#ffffff', 0.7]] : [['#4f3826', 1.07], ['#6f4e31', 1], ['#7f5b39', 0.8]]).forEach(function (q) { g.fillStyle = g.strokeStyle = q[0]; g.lineCap = 'round'; o.forEach(function (p, n) { g.beginPath(); for (k = 0; k < 60; k++) { var a = k / 60 * TAU, r = p[2] * q[1] * (0.86 + 0.13 * Math.sin(a * 5 + n) + 0.08 * Math.sin(a * 3 + n * 2)); g.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); } g.fill(); if (n % 3 === 1 && q[1] >= 1) { g.lineWidth = 20 * q[1] * q[1]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], Math.min(W.y + W.h - 20, p[1] + p[2] + 60)); g.stroke(); } }); });
    d = document.createElement('canvas'); var nx = W.w / W.c, ny = W.h / W.c; d.width = nx; d.height = ny; c = d.getContext('2d', { willReadFrequently: true }); c.drawImage(glassC, 0, 0, nx, ny); d = c.getImageData(0, 0, nx, ny).data; cells = []; full = 0; for (i = 0; i < nx * ny; i++) { cells[i] = d[i * 4 + 3] > 90 ? 1 : 0; full += cells[i]; }
  }
  function wipe(s, x, y) {
    var e = s.ep, g = glassC.getContext('2d'), n = W.w / W.c, left = 0, r = T.WIPE_R; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; e.still = 0; e.rub = 0.2;
    cells.forEach(function (v, i) { if (v && Math.hypot(W.x + (i % n + 0.5) * W.c - x, W.y + (Math.floor(i / n) + 0.5) * W.c - y) < r) cells[i] = 0; left += cells[i]; }); if (rnd() < 0.2) au.play('pop'); s.ptr.speed = (s.ptr.speed || 0) + 8; if (left <= full * T.LEFT) solved(s);
  }

  // ---- what it looks like
  function face(s) { // eyes and mouth while the temper lasts
    var e = s.ep, w = Math.sin(s.clock * 34); if (e.over) return e.k === 'sleep' && e.over < 0.5 ? { wide: 1.3, mouth: 'o', size: 1.3 } : { shut: 1, joy: 1, open: 0.7 + 0.3 * w };
    if (e.k === 'tickle') return e.rub ? { shut: 1, joy: 1, open: 0.65 + 0.35 * w } : { wide: 1.05, mouth: 'grit', wobble: 2 * w };
    if (e.k === 'thief') return e.held ? { shut: 1, squeeze: 1, joy: 1 } : { wide: 1.02, joy: 1 };
    if (e.k === 'sleep') return { shut: 1, squeeze: 1, mouth: 'o', size: 0.55 + 0.25 * Math.sin(e.t * 1.9) };
    if (e.k === 'mud') return e.thrown ? { shut: 1, joy: 1, open: 0.7 + 0.3 * w } : { wide: 1.04, joy: 1, open: 0.8 };
    return { wide: 1.16, mouth: e.v > 0.6 ? 'o' : 'grit', size: 0.5, wobble: 6 * w, tear: 0.1 + e.t * 0.5 % 1 };
  }
  function mix(a, b, k) { return a + (b - a) * k; }
  function arms(g, s) { // the arms in a new pose, over everything else
    var e = s.ep, M = s.M, k = e.pose * e.pose * (3 - 2 * e.pose), b = M.belly, eye = Math.max(46, Math.abs(M.eyes[0][0]) * 0.85), ey = M.eyes[0][1], shake = e.no ? Math.sin(s.clock * 50) * 9 : 0, laugh = Math.sin(s.clock * 26) * 14;
    [-1, 1].forEach(function (d) {
      var sx = M.arm[0] * d * 0.93, sy = M.arm[1], hx = d * (M.arm[0] + 32), hy = sy + 142, px = hx, py = hy, out = 46, low = 48;
      if (e.over && e.k !== 'thief') { px = d * (M.arm[0] + 78); py = sy - 185 + laugh * d; out = 80; low = 10; }
      else if (e.k === 'tickle') { px = -d * 62 + shake; py = b[1] + (d > 0 ? -34 : 26); out = 84; low = 84; }
      else if (e.k === 'scared') { px = d * mix(eye, M.arm[0] * 0.9, e.v * 0.7) + shake; py = mix(ey, M.mouth[0] + 60, e.v); out = 90; low = 40; }
      else if (e.k === 'thief') { px = d * 92 + shake; py = M.mouth[0] + 46; out = 70; low = 70; }
      else if (e.k === 'mud' && !e.thrown) { if (d > 0) { px = ball(M)[0] - 8 + Math.sin(s.clock * 9) * 9; py = ball(M)[1] + 44; out = 90; low = 0; } }
      else if (e.k === 'mud') { px = d * 74; py = b[1] - 20 + laugh * 0.4; out = 80; low = 76; }
      var to = [px, py, out, low], was = (e.arm = e.arm || {})[d] || to; to = e.arm[d] = to.map(function (v, i) { return mix(was[i], v, T.EASE); }); px = to[0]; py = to[1]; out = to[2]; low = to[3]; // no jump from one pose to the next
      var h = hang(M, d), x1 = mix(hx, px, k), y1 = mix(hy, py, k), q = [sx, sy, mix(h[2], (sx + x1) / 2 + d * out, k), mix(h[3], (sy + y1) / 2 + low, k), x1, y1], R = T.ARM, z = G.K, i, p, a = d > 0 ? 1 : 0;
      g.strokeStyle = 'rgba(50,28,55,' + 0.3 * k + ')'; g.lineCap = 'round'; g.lineWidth = R.DIRT + 12; g.beginPath(); g.moveTo(q[0], q[1] + 5); g.quadraticCurveTo(q[2], q[3] + 5, q[4], q[5] + 5); g.stroke(); // a shadow, so that a soapy arm shows in front of a soapy belly
      for (var fill = 1; fill >= 0; fill--) for (i = fill ? 3 : 0; i < (fill ? R.PARTS * 0.6 : R.PARTS); i += fill ? 2 : 1) { p = spine(q, R.FROM + (R.TO - R.FROM) * (i + 0.5) / R.PARTS); var n = spine(q, R.FROM + (R.TO - R.FROM) * (i + 1.5) / R.PARTS), len = Math.max(R.STEP, Math.hypot(n[0] - p[0], n[1] - p[1])) * (fill ? 3 : 1.4); // first long slices, so that a sharp elbow has no gaps
        g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); g.drawImage(bare[5].c, i * R.STEP * z, a * R.WIDE * z, R.STEP * 2 * z, R.WIDE * z, -len / 3, -R.WIDE / 2, len * 4 / 3, R.WIDE); g.restore(); }
      p = spine(q, 1); g.save(); g.globalAlpha = k; g.fillStyle = '#fff0cf'; g.strokeStyle = '#c99a62'; g.lineWidth = 3; for (i = -1; i < 2; i++) { g.save(); g.translate(p[0], p[1]); g.rotate(p[2] + i * 0.5); g.beginPath(); g.ellipse(R.DIRT / 2 - 4, 0, 14, 8, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } g.restore(); // the claws come out of the mud
    });
  }
  function draw(g, s, c, icon) { // over the monster, moving along with it
    var e = s.ep, M = s.M, p, r; if (e.k === 'thief' && !e.over) { // the stolen tool, held in its teeth; the lips stretch along
      p = lips(M); if (Math.hypot(e.dx, e.dy) > 8) { g.strokeStyle = INK; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + e.dx * 0.62, p[1] + e.dy * 0.62); g.stroke(); g.strokeStyle = '#ff7d92'; g.lineWidth = 22; g.stroke(); }
      g.save(); g.translate(p[0] + e.dx, p[1] + e.dy); g.rotate(Math.sin(s.clock * 7) * 0.1); icon(g, e.tool === 'sponge' && s.used.super ? 'super' : e.tool, 0, 0, 1.35); g.restore();
      if (!e.held) { g.fillStyle = '#fffdf0'; g.strokeStyle = INK; g.lineWidth = 4; [-0.42, 0.42].forEach(function (d) { var x = d * M.mouth[1] * 1.2; g.beginPath(); g.moveTo(x - 15, p[1] - 34); g.lineTo(x + 15, p[1] - 34); g.lineTo(x, p[1] - 4); g.closePath(); g.fill(); g.stroke(); }); }
    }
    if (e.k !== 'sleep' && s.bare) arms(g, s);
    if (e.k === 'sleep' && !e.over) { p = nose(M); r = size(e); var x = p[0] + r * 0.7, y = p[1] - r * 0.5; g.fillStyle = 'rgba(160,225,250,.62)'; g.strokeStyle = '#4aa6d6'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.38, r * 0.24, r * 0.15, -0.7, 0, TAU); g.fill(); }
    if (e.k === 'mud' && !e.thrown) { p = ball(M); x = p[0] + Math.sin(s.clock * 9) * 9; r = 44 * Math.min(1, e.t * 3); g.fillStyle = s.order[s.tool] === 'shower' ? '#f4faff' : '#6f4e31'; g.strokeStyle = s.order[s.tool] === 'shower' ? '#8fbfe2' : '#4f3826'; g.lineWidth = 7; g.beginPath(); for (var i = 0; i < 20; i++) { var a = i / 20 * TAU, q = r * (0.92 + 0.12 * Math.sin(a * 4 + s.clock * 3)); g.lineTo(x + Math.cos(a) * q, p[1] + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
    if (e.back && e.over) { p = [0, M.mouth[0] - 50]; g.globalAlpha = Math.max(0, 1 - e.over / T.AFTER); g.fillStyle = '#6f4e31'; g.strokeStyle = '#4f3826'; g.lineWidth = 6; [[0, 0, 62], [-66, 26, 30], [60, 32, 34], [28, -52, 26]].forEach(function (q) { g.beginPath(); g.arc(p[0] + q[0], p[1] + q[1], q[2], 0, TAU); g.fill(); g.stroke(); }); g.globalAlpha = 1; }
  }
  function glass(g, s) { var e = s.ep; if (!e || e.k !== 'mud' || !e.thrown || e.back) return; var k = Math.min(1, (e.t - T.WIND) * 9); g.save(); g.globalAlpha = e.over ? Math.max(0, 1 - e.over * 4) : 1; g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.drawImage(glassC, W.x, W.y); g.restore(); }

  function hint(s) { // where the hand points: at once the first time, later only when the player is stuck
    var e = s.ep, M = s.M, p, n, i, best = null; if (e.over || e.still < T.HINT[e.first && !e.v ? 0 : 1] || s.ptr.down && e.k !== 'sleep') return null;
    if (e.k === 'tickle') { p = feet(M)[1]; return { x: p[0], y: p[1] - 6 }; } if (e.k === 'scared') { p = head(M); return { x: 0, y: p[1] - 10 }; }
    if (e.k === 'sleep') { p = nose(M); n = size(e); return { x: p[0] + n * 0.7, y: p[1] - n * 0.5, tap: true }; } if (e.k === 'thief') { p = lips(M); n = T.SNAP * (1 - e.loose) * 1.05; return { x: p[0], y: p[1], far: n, dx: n * 0.35, dy: n * 0.94 }; }
    if (!e.thrown) return null; n = W.w / W.c; for (i = 0; i < cells.length; i++) if (cells[i]) { p = [W.x + (i % n + 0.5) * W.c, W.y + (Math.floor(i / n) + 0.5) * W.c]; if (!best || Math.hypot(p[0], p[1] + 40) < Math.hypot(best[0], best[1] + 40)) best = p; } return best && { x: best[0], y: best[1] };
  }
  function say(s) { var e = s.ep, w = T.SAY[e.k]; return e.over ? w[3] : e.k === 'mud' && !e.thrown ? w[2] : e.first ? e.t < 1.1 ? w[0] : w[1] : e.still > T.HINT[1] ? w[1] : w[0]; }
  function tool(s) { return s.ep.over ? null : s.ep.k === 'mud' && s.ep.thrown ? 'sponge' : 'slime'; } // a glove, or a sponge for the glass
  return { setup: setup, prepare: prepare, plan: plan, step: step, move: move, down: down, up: up, face: face, draw: draw, glass: glass, hint: hint, say: say, tool: tool, start: start, fresh: fresh, kind: function (who) { return T.WHO[who][0][0]; } };
})();

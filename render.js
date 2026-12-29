// Screen layout, drawing, pointer handling and the main loop.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Render = (function () {
  'use strict';
  var B = MM.BAL, A = MM.Art, X = B.BOX, cv = document.getElementById('game'), g = cv.getContext('2d'), V = {}, box = [], room = null, TAU = Math.PI * 2, INK = '#3a2438', KINDS = ['color', 'horns', 'outfit'];
  var G; // the game, set at start
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function options(k) { return k === 'color' ? Object.keys(B.COLORS) : k === 'horns' ? B.HORNS : B.OUTFITS; }
  function shown(k) { var o = G.owned(k), c = G.coming(); if (c && c[0] === k) o.push(c[1]); return o; } // what is owned, and the next thing to come

  function layout() {
    var r = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * r; cv.height = h * r; V.w = w; V.h = h; V.r = r; V.tall = w < h * 1.15;
    if (V.tall) { var u = V.u = Math.min(w / 640, h / 960); V.pic = [14 * u, 14 * u, 168 * u, 196 * u]; V.card = Math.min(108 * u, (w - 40 * u) / 5); V.panel = [w / 2 - V.card * 2.5, h - V.card * 3 - 14 * u]; V.floor = h - V.card * 3 - 50 * u; V.mx = w / 2; V.z = Math.min((V.floor - 90 * u) / 800, (w - 20) / 640); V.steps = [w / 2 + 70 * u, 40 * u]; V.done = [w - 66 * u, h - V.card * 3 - 84 * u]; }
    else { u = V.u = Math.min(w / 1280, h / 720); V.pic = [24 * u, 24 * u, 226 * u, 264 * u]; V.card = 92 * u; V.panel = [w - V.card * 4 - 22 * u, h / 2 - V.card * 1.95]; V.floor = h - 62 * u; var left = 262 * u, right = w - V.card * 4 - 40 * u; V.mx = (left + right) / 2; V.z = Math.min((V.floor - 60 * u) / 730, (right - left) / 590); V.steps = [V.mx, 38 * u]; V.done = [V.panel[0] + V.card * 2, V.panel[1] + V.card * 3 + 66 * u]; }
    V.my = V.floor - 325 * V.z; V.book = V.tall ? [w - 36 * u, 88 * u] : [w - 90 * u, 34 * u]; room = null;
  }
  function paintRoom() { // a tiled bathroom, painted once per window size
    room = canvas(cv.width, cv.height); var q = room.getContext('2d'); q.scale(V.r, V.r); var w = V.w, h = V.h, u = V.u, wall = V.floor - 50 * u, t = 74 * u, x, y;
    var f = q.createLinearGradient(0, 0, 0, wall); f.addColorStop(0, '#a9e0dc'); f.addColorStop(1, '#7cc7c8'); q.fillStyle = f; q.fillRect(0, 0, w, wall);
    for (y = wall - t; y > -t; y -= t) for (x = (w / 2) % t - t; x < w; x += t) { q.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.1 * Math.abs(Math.sin(x * 12.9 + y * 7.7))) + ')'; q.beginPath(); q.roundRect(x + 3 * u, y + 3 * u, t - 6 * u, t - 6 * u, 9 * u); q.fill(); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(x + 11 * u, y + 9 * u, t * 0.4, 4 * u); }
    q.fillStyle = '#ffcf70'; q.fillRect(0, wall - 26 * u, w, 26 * u); q.fillStyle = '#f3a94f'; q.fillRect(0, wall - 5 * u, w, 5 * u);
    f = q.createLinearGradient(0, wall, 0, h); f.addColorStop(0, '#e98f73'); f.addColorStop(1, '#c96a63'); q.fillStyle = f; q.fillRect(0, wall, w, h - wall); q.strokeStyle = 'rgba(140,50,60,.25)'; q.lineWidth = 3 * u; for (x = -20; x < 21; x++) { q.beginPath(); q.moveTo(w / 2 + x * 90 * u, wall); q.lineTo(w / 2 + x * 190 * u, h); q.stroke(); }
    var l = q.createRadialGradient(V.mx, V.my, 40 * u, V.mx, V.my, 470 * u); l.addColorStop(0, 'rgba(255,250,215,.6)'); l.addColorStop(1, 'rgba(255,250,215,0)'); q.fillStyle = l; q.fillRect(0, 0, w, h);
    [['#fff2d8', 270], ['#ff9db0', 246], ['#fff2d8', 214]].forEach(function (c) { q.fillStyle = c[0]; q.beginPath(); q.ellipse(V.mx, V.floor + 6 * u, c[1] * V.z * 1.12, 50 * V.z * c[1] / 270, 0, 0, TAU); q.fill(); });
    if (!V.tall) { // shelf with bottles under the picture
      var sx = 34 * u, sy = 470 * u; q.fillStyle = '#b8684f'; q.beginPath(); q.roundRect(sx, sy, 206 * u, 16 * u, 6 * u); q.fill(); q.fillStyle = 'rgba(40,80,90,.18)'; q.fillRect(sx + 6 * u, sy + 16 * u, 194 * u, 9 * u);
      [['#ff7f9c', 0, 74, 42], ['#ffd34f', 52, 52, 48], ['#8a7bf0', 110, 88, 36], ['#6bcf7f', 156, 60, 40]].forEach(function (b) { var bx = sx + (8 + b[1]) * u, bh = b[2] * u, bw = b[3] * u; q.fillStyle = b[0]; q.beginPath(); q.roundRect(bx, sy - bh, bw, bh, 11 * u); q.fill(); q.fillStyle = '#fff6e6'; q.fillRect(bx, sy - bh * 0.62, bw, bh * 0.34); q.fillStyle = INK; q.globalAlpha = 0.75; q.beginPath(); q.roundRect(bx + bw * 0.28, sy - bh - 13 * u, bw * 0.44, 14 * u, 4 * u); q.fill(); q.globalAlpha = 0.35; q.fillStyle = '#fff'; q.fillRect(bx + 6 * u, sy - bh + 9 * u, 5 * u, bh - 18 * u); q.globalAlpha = 1; });
    }
  }
  // ---- the monster itself
  function lock(q, h, c, muck, sway) { q.beginPath(); var a = h.a + sway, cx = Math.cos(a), sx = Math.sin(a), w = h.w * 0.75, b = h.bend, L = h.len, P = function (d, o) { return [h.x + cx * d - sx * o, h.y + sx * d + cx * o]; }, m = P(L * 0.35, w + b * 0.6), n = P(L, 0), r = P(L * 0.35, -w + b * 0.6), k = P(-8, 0); q.moveTo(k[0], k[1]); q.quadraticCurveTo(m[0], m[1], n[0], n[1]); q.quadraticCurveTo(r[0], r[1], k[0], k[1]); q.closePath(); q.fillStyle = 'hsl(' + (c[0] + (28 - c[0]) * muck) + ',' + (c[1] + (34 - c[1]) * muck) + '%,' + (c[2] + h.l + (32 - c[2]) * muck) + '%)'; q.fill(); q.strokeStyle = 'rgba(30,15,20,.22)'; q.lineWidth = 2.5; q.stroke(); }
  function monster(q, still) {
    var s = G.s, M = s.M, c = G.fur(), muck = s.tool === 0 ? 0.75 * (1 - G.progress()) : 0, p = s.ptr, sway = function (h) { return still ? 0 : Math.sin(s.clock * 2 + h.ph) * 0.05 - s.lean * 0.012; };
    A.horns(q, s.look.horns, M, false); if (s.dye < 1) { q.drawImage(s.old.c, X.x, X.y, X.w, X.h); q.save(); q.beginPath(); var y = 340 - s.dye * 760, i; q.moveTo(-400, 400); for (i = -400; i <= 400; i += 40) q.lineTo(i, y + Math.sin(i * 0.03 + s.clock * 14) * 16); q.lineTo(400, 400); q.clip(); q.drawImage(s.body.c, X.x, X.y, X.w, X.h); q.restore(); } else q.drawImage(s.body.c, X.x, X.y, X.w, X.h);
    s.hair.forEach(function (h) { if (!h.front) lock(q, h, c, muck, sway(h)); }); if (s.tool < 1) q.drawImage(s.mud.c, X.x, X.y, X.w, X.h);
    if (s.tool < 2) q.drawImage(s.foam.c, X.x, X.y, X.w, X.h);
    var e = M.eyes[0], lx = Math.max(-1, Math.min(1, p.x / 260)), ly = Math.max(-1, Math.min(1, (p.y - e[1]) / 260)), near = p.down && s.mode === 'work' && s.tool < 3 && Math.hypot(p.x, p.y - e[1]) < 135, blink = (s.clock % 3.7) < 0.13; if (s.mode === 'walk' || !p.in) { lx = s.mode === 'walk' ? 0.8 : 0; ly = 0.1; }
    A.face(q, M, c, { mood: G.mood(), lx: still ? 0 : lx, ly: still ? 0.1 : ly, shut: !still && (near || blink) || s.mode === 'done' && s.t < B.PHOTO && !still ? 1 : 0, open: 0 });
    s.hair.forEach(function (h) { if (h.front) lock(q, h, c, muck, sway(h)); }); A.horns(q, s.look.horns, M, true);
  }
  function picture(f) { var c = canvas(400, 460), q = c.getContext('2d'), b = q.createLinearGradient(0, 0, 0, 460); b.addColorStop(0, '#ffe9b8'); b.addColorStop(1, '#ffc27d'); q.fillStyle = b; q.fillRect(0, 0, 400, 460); q.translate(200, 270); q.scale(0.59, 0.59); f(q); return c; }
  function wish(w, M) { return picture(function (q) { A.whole(q, M, w, 1); }); }
  function photo() { return picture(function (q) { monster(q, true); }); }
  function cards(M) { // little pictures of every choice
    var o = {}; KINDS.forEach(function (k) { options(k).forEach(function (v) {
      var c = canvas(200, 200), q = c.getContext('2d'); q.translate(100, 100);
      if (k === 'color') { var h = B.COLORS[v]; q.scale(1.25, 1.25); for (var i = 0; i < 26; i++) { var a = i / 26 * TAU; A.tuft(q, Math.cos(a) * 36, Math.sin(a) * 36, a + 0.35, 28, 18, 5); q.fillStyle = A.hsl(h, i % 2 ? -10 : -4); q.fill(); } var f = q.createRadialGradient(-14, -18, 4, 0, 0, 48); f.addColorStop(0, A.hsl(h, 18)); f.addColorStop(1, A.hsl(h, -4)); q.fillStyle = f; q.beginPath(); q.arc(0, 0, 45, 0, TAU); q.fill(); }
      if (k === 'horns') { var W = A.WHO[0]; q.beginPath(); q.rect(-100, -100, 200, 200); q.clip(); q.scale(0.56, 0.56); q.translate(0, 275); A.horns(q, v, W, false); q.fillStyle = '#d9c6cf'; A.outline(q, W); q.fill(); A.horns(q, v, W, true); }
      if (k === 'outfit') { W = A.WHO[0]; var big = { bow: [1.9, -20], scarf: [1.25, -90], lei: [1.25, -45], cape: [0.8, -150] }[v]; q.scale(0.36, 0.36); q.translate(0, big ? big[1] : -120); if (big) q.scale(big[0], big[0]); if (!big) { q.fillStyle = '#d9c6cf'; A.outline(q, W); q.save(); q.beginPath(); q.rect(-300, -60, 600, 400); q.clip(); A.outline(q, W); q.fill(); q.restore(); } A.clothes(q, v, W); }
      o[k + v] = c; }); }); return o;
  }
  // a monster nobody has met yet: a muddy shape with eyes
  function mystery(i, dark) { var c = canvas(300, 300), q = c.getContext('2d'), M = A.WHO[i]; q.translate(150, 160); q.scale(0.42, 0.42); A.body(q, M, M.fur, null); q.globalCompositeOperation = 'source-in'; q.fillStyle = dark; q.fillRect(-400, -400, 800, 800); q.globalCompositeOperation = 'source-over'; M.eyes.forEach(function (e) { q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(e[0], e[1], e[2] * 0.8, 0, TAU); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(e[0] + e[2] * 0.15, e[1] + e[2] * 0.12, e[2] * 0.36, 0, TAU); q.fill(); }); return c; }
  var shapes = {}, pages = {};
  function shape(i, dark) { var k = i + dark; return shapes[k] || (shapes[k] = mystery(i, dark)); }
  function page(i) { var l = G.s.save.album[i], k = i + [l.color, l.horns, l.outfit].join(); return pages[k] || (pages[k] = wish(l, A.WHO[i])); }
  function book(x, y, r) { // the album button
    var h = over(x - r, y - r, r * 2, r * 2), n = Object.keys(G.s.save.album).length; g.fillStyle = h ? '#fff' : 'rgba(255,250,240,.85)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.scale(r / 24, r / 24); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5; g.fillStyle = '#ff7f9c'; g.beginPath(); g.roundRect(-15, -14, 30, 28, 4); g.fill(); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-8, -9, 18, 18, 2); g.fill(); g.fillStyle = '#7fc9c7'; g.beginPath(); g.arc(1, 2, 6, 0, TAU); g.fill(); g.fillStyle = INK; g.fillRect(-12, -14, 2, 28); g.restore(); if (n) box.push([x - r, y - r, r * 2, r * 2, 'album']); else g.globalAlpha = 1;
  }
  function albumPage() { // all twelve: photos of the ones done, shapes for the rest
    var u = V.u, W = V.w, H = V.h, C = V.tall ? 3 : 4, R = A.WHO.length / C, m = 26 * u, z = Math.min((W - m * 2) / C, (H - m * 2) / R / 1.16), w = z * 0.86, h = w * 1.13, x0 = (W - z * C) / 2, y0 = (H - z * 1.16 * R) / 2; g.fillStyle = 'rgba(58,36,56,.82)'; g.fillRect(0, 0, W, H); g.fillStyle = '#f7dcc0'; g.beginPath(); g.roundRect(x0 - 12 * u, y0 - 12 * u, z * C + 24 * u, z * 1.16 * R + 24 * u, 22 * u); g.fill(); box = [[0, 0, W, H, 'shut']];
    for (var i = 0; i < A.WHO.length; i++) { var x = x0 + (i % C) * z + (z - w) / 2, y = y0 + Math.floor(i / C) * z * 1.16 + (z * 1.16 - h) / 2, l = G.s.save.album[i]; if (l) { frame(page(i), x, y, w, h, i % 2 ? 0.02 : -0.02); for (var k = 0; k < 3; k++) starAt(x + w / 2 + (k - 1) * w * 0.2, y + h * 0.93, w * 0.1, k < l.stars); } else { g.fillStyle = 'rgba(120,70,50,.16)'; g.beginPath(); g.roundRect(x, y, w, h, 8 * u); g.fill(); g.drawImage(shape(i, '#b08a70'), x + w * 0.04, y + h * 0.1, w * 0.92, w * 0.92); } }
    var a = Math.min(W - 34 * u, x0 + z * C + 6 * u), b = Math.max(34 * u, y0 - 4 * u); g.fillStyle = '#e24b55'; g.beginPath(); g.arc(a, b, 24 * u, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6 * u; g.lineCap = 'round'; g.beginPath(); [-1, 1].forEach(function (d) { g.moveTo(a - 9 * u, b - 9 * u * d); g.lineTo(a + 9 * u, b + 9 * u * d); }); g.stroke();
  }
  // ---- icons
  function icon(q, k, x, y, z, on) {
    q.save(); q.translate(x, y); q.scale(z, z); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 4;
    if (k === 'sponge') { q.rotate(-0.12); q.fillStyle = '#ffd34f'; q.beginPath(); q.roundRect(-40, -26, 80, 40, 12); q.fill(); q.stroke(); q.fillStyle = '#58c47a'; q.beginPath(); q.roundRect(-40, 6, 80, 18, [2, 2, 10, 10]); q.fill(); q.stroke(); q.fillStyle = '#e3a92f'; [[-22, -12, 6], [2, -4, 5], [20, -14, 7], [-6, -17, 3]].forEach(function (p) { q.beginPath(); q.arc(p[0], p[1], p[2], 0, TAU); q.fill(); }); }
    if (k === 'shower') { q.strokeStyle = INK; q.lineWidth = 22; q.beginPath(); q.moveTo(10, -22); q.quadraticCurveTo(56, -34, 60, -76); q.stroke(); q.strokeStyle = '#cfe0ea'; q.lineWidth = 14; q.stroke(); q.strokeStyle = INK; q.lineWidth = 4; q.fillStyle = '#e6f1f7'; q.beginPath(); q.moveTo(-44, 2); q.quadraticCurveTo(-34, -40, 0, -40); q.quadraticCurveTo(34, -40, 44, 2); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#4fb4e8'; q.beginPath(); q.roundRect(-48, -2, 96, 13, 6); q.fill(); q.stroke(); if (!on) { q.fillStyle = '#4fb4e8'; [-28, 0, 28].forEach(function (d) { q.beginPath(); q.ellipse(d, 28, 5, 9, 0, 0, TAU); q.fill(); }); } }
    if (k === 'clipper') { q.translate(on ? 20 : 0, on ? 38 : 0); q.rotate(-0.55); q.fillStyle = '#ff6b81'; q.beginPath(); q.roundRect(-19, -22, 38, 86, 16); q.fill(); q.stroke(); q.fillStyle = '#ffd6dc'; q.beginPath(); q.roundRect(-7, 4, 14, 26, 7); q.fill(); q.fillStyle = '#dfe7ee'; q.beginPath(); q.moveTo(-25, -20); q.lineTo(-25, -38); for (var i = 0; i < 6; i++) { q.lineTo(-20.8 + i * 8.3, -50); q.lineTo(-16.6 + i * 8.3, -38); } q.lineTo(25, -20); q.closePath(); q.fill(); q.stroke(); }
    if (k === 'style') { q.fillStyle = '#5478ea'; [-1, 1].forEach(function (d) { q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(d * 16, -20, d * 36, -30, d * 42, -20); q.quadraticCurveTo(d * 48, 0, d * 42, 22); q.bezierCurveTo(d * 36, 30, d * 16, 20, 0, 0); q.fill(); q.stroke(); }); q.fillStyle = '#ffd34f'; q.beginPath(); q.arc(0, 0, 11, 0, TAU); q.fill(); q.stroke(); }
    if (k === 'hand') { q.fillStyle = '#fff'; q.lineWidth = 5; q.beginPath(); q.moveTo(-9, -4); q.quadraticCurveTo(0, -14, 9, -4); q.lineTo(9, 30); q.quadraticCurveTo(38, 28, 40, 44); q.lineTo(36, 76); q.quadraticCurveTo(32, 90, 14, 90); q.lineTo(2, 90); q.quadraticCurveTo(-12, 88, -28, 58); q.quadraticCurveTo(-30, 44, -9, 54); q.closePath(); q.fill(); q.stroke(); }
    if (k === 'check') { q.strokeStyle = '#fff'; q.lineWidth = 15; q.beginPath(); q.moveTo(-26, 2); q.lineTo(-7, 21); q.lineTo(28, -20); q.stroke(); }
    if (k === 'next') { q.strokeStyle = '#fff'; q.lineWidth = 15; q.beginPath(); q.moveTo(-26, 0); q.lineTo(24, 0); q.moveTo(4, -22); q.lineTo(26, 0); q.lineTo(4, 22); q.stroke(); }
    q.restore();
  }
  function button(k, x, y, r, act) { var p = 1 + Math.sin(G.s.clock * 5) * 0.04, h = over(x - r, y - r, r * 2, r * 2); r *= h ? 1.08 : p; g.fillStyle = 'rgba(40,20,40,.25)'; g.beginPath(); g.arc(x, y + r * 0.13, r, 0, TAU); g.fill(); g.fillStyle = '#3fae4f'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#62d266'; g.beginPath(); g.arc(x, y - r * 0.07, r * 0.88, 0, TAU); g.fill(); icon(g, k, x, y - r * 0.04, r / 52); box.push([x - r, y - r, r * 2, r * 2, act]); }
  function over(x, y, w, h) { return V.px >= x && V.py >= y && V.px <= x + w && V.py <= y + h; }
  function frame(c, x, y, w, h, tilt, clip) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(tilt); g.fillStyle = 'rgba(40,20,40,.22)'; g.fillRect(-w / 2 + 5, -h / 2 + 8, w, h); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w * 0.04); g.fill(); var m = w * 0.055; g.drawImage(c, -w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2); if (clip) { g.fillStyle = '#ff5f7e'; g.beginPath(); g.arc(0, -h / 2 + m * 0.7, w * 0.045, 0, TAU); g.fill(); } g.restore(); }
  function wanted() { // the wanted picture, or its back with an eye when it can be peeked at
    var s = G.s, p = V.pic, x = p[0], y = p[1], w = p[2], h = p[3], f = Math.abs(Math.cos(s.flip * Math.PI)), u = w / 226, hot = (G.canPeek() || G.offer('peek')) && over(x, y, w, h); g.save(); g.translate(x + w / 2, y + h / 2); g.scale(Math.max(0.02, f) * (hot ? 1.04 : 1), hot ? 1.04 : 1); g.translate(-x - w / 2, -y - h / 2);
    if (s.flip < 0.5) frame(s.wishPic, x, y, w, h, -0.03, true); else {
      g.translate(x + w / 2, y + h / 2); g.rotate(-0.03); g.scale(u, u); g.fillStyle = 'rgba(40,20,40,.22)'; g.fillRect(-108, -124, 226, 264); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-113, -132, 226, 264, 9); g.fill(); g.fillStyle = '#8a7bf0'; g.beginPath(); g.roundRect(-101, -120, 202, 240, 8); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.13)'; for (var i = -4; i < 5; i++) for (var j = -4; j < 5; j++) if ((i + j) % 2) { g.beginPath(); g.arc(i * 28, j * 30, 9, 0, TAU); g.fill(); } g.restore(); eye(s.peeks > 0 || G.offer('peek'), G.canPeek() ? 1 + Math.sin(s.clock * 4) * 0.05 : 1); g.fillStyle = '#ff5f7e'; g.beginPath(); g.arc(0, -124, 10, 0, TAU); g.fill(); }
    g.restore(); if (G.canPeek()) box.push([x, y, w, h, 'peek']); if (G.offer('peek') && s.flip === 1) { screen(x + w * 0.76, y + h * 0.82, w * 0.15); box.push([x, y, w, h, 'ad', 'peek']); }
  }
  function eye(open, z) { // open: one peek left. shut: none
    g.save(); g.scale(z, z); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = INK; if (!open) g.globalAlpha = 0.45; g.beginPath(); g.moveTo(-62, 0); if (open) { g.quadraticCurveTo(0, -66, 62, 0); g.quadraticCurveTo(0, 66, -62, 0); g.closePath(); g.fillStyle = '#fffdf6'; g.fill(); g.stroke(); g.fillStyle = '#e8883a'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -9, 6, 0, TAU); g.fill(); }
    else { g.quadraticCurveTo(0, 50, 62, 0); g.moveTo(-34, 22); g.lineTo(-44, 40); g.moveTo(0, 28); g.lineTo(0, 50); g.moveTo(34, 22); g.lineTo(44, 40); g.stroke(); } g.restore();
  }
  function adButton(kind, x, y, r) { // orange, with a small screen on it: watching gives the pictured thing
    var h = over(x - r, y - r, r * 2, r * 2); r *= h ? 1.08 : 1; g.fillStyle = 'rgba(40,20,40,.25)'; g.beginPath(); g.arc(x, y + r * 0.13, r, 0, TAU); g.fill(); g.fillStyle = '#e07a1c'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#ffab3d'; g.beginPath(); g.arc(x, y - r * 0.07, r * 0.88, 0, TAU); g.fill();
    if (kind === 'super') { for (var i = 0; i < 6; i++) { g.strokeStyle = 'hsl(' + i * 58 + ',95%,68%)'; g.lineWidth = r * 0.075; g.beginPath(); g.arc(x, y + r * 0.12, r * (0.78 - i * 0.075), Math.PI, TAU); g.stroke(); } icon(g, 'sponge', x, y + r * 0.12, r / 62); }
    if (kind === 'retry') { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = r * 0.17; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * 0.45, -0.9, 3.9); g.stroke(); g.save(); g.translate(x + Math.cos(-0.9) * r * 0.45, y + Math.sin(-0.9) * r * 0.45); g.rotate(-0.95); g.beginPath(); g.moveTo(-r * 0.24, r * 0.1); g.lineTo(r * 0.24, r * 0.1); g.lineTo(0, -r * 0.3); g.fill(); g.restore(); }
    screen(x + r * 0.72, y + r * 0.66, r * 0.4); box.push([x - r, y - r, r * 2.15, r * 2.1, 'ad', kind]);
  }
  function screen(x, y, r, no) { g.save(); g.translate(x, y); g.scale(r / 20, r / 20); g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = '#3a2438'; g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.roundRect(-20, -15, 40, 30, 7); g.fill(); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-5, -8); g.lineTo(9, 0); g.lineTo(-5, 8); g.fill(); if (no) { g.strokeStyle = '#ff4757'; g.lineWidth = 6; g.beginPath(); g.moveTo(-17, -17); g.lineTo(17, 17); g.moveTo(17, -17); g.lineTo(-17, 17); g.stroke(); } g.restore(); }
  function adSign() { // waiting for an ad, or no reward
    var s = G.s, u = V.u, wait = MM.Y8.busy(); if (!wait && !s.adNote) return; var x = V.w / 2, y = V.h * 0.5; g.fillStyle = 'rgba(255,250,240,.95)'; g.beginPath(); g.arc(x, y, 80 * u, 0, TAU); g.fill(); screen(x, y, 40 * u, !wait); if (wait) { g.strokeStyle = '#e07a1c'; g.lineWidth = 8 * u; g.beginPath(); g.arc(x, y, 68 * u, s.clock * 5, s.clock * 5 + 4); g.stroke(); }
  }
  function starAt(x, y, r, on) { g.lineJoin = 'round'; A.star(g, x, y, r); g.fillStyle = on ? '#ffd034' : 'rgba(90,60,90,.3)'; g.fill(); g.lineWidth = r * 0.14; g.strokeStyle = on ? '#c77d12' : 'rgba(70,40,70,.35)'; g.stroke(); if (on) { A.star(g, x - r * 0.08, y - r * 0.1, r * 0.6); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); } }

  function draw() {
    var s = G.s, u = V.u; if (!room) paintRoom(); box = []; g.setTransform(V.r, 0, 0, V.r, 0, 0); g.drawImage(room, 0, 0, V.w, V.h);
    var walk = s.mode === 'walk' ? Math.min(1, s.t / B.WALK) : 1, off = (1 - walk) * (V.mx + 330 * V.z), hop = s.mode === 'walk' ? Math.abs(Math.sin(walk * Math.PI * 4)) * 24 : s.jump, breathe = Math.sin(s.clock * 2.2) * 0.008;
    g.fillStyle = 'rgba(90,30,50,.25)'; g.beginPath(); g.ellipse(V.mx - off, V.floor + 4 * u, (210 - hop) * V.z, 26 * V.z, 0, 0, TAU); g.fill();
    g.save(); g.translate(V.mx - off, V.floor - hop * V.z); g.scale(V.z, V.z); var sq = Math.max(-0.14, Math.min(0.14, s.squash)); g.transform(1 + sq * 0.7, 0, -s.lean * 0.004 + (s.mode === 'walk' ? Math.sin(walk * Math.PI * 4) * 0.05 : 0), 1 - sq + breathe, 0, 0); g.translate(0, -325); monster(g, false); g.restore();
    g.save(); g.translate(V.mx, V.my); g.scale(V.z, V.z); particles(); g.restore();
    wanted(); steps(); if (s.mode === 'work' && B.ORDER[s.tool] === 'style') panel(); if (s.mode === 'work' || s.mode === 'walk') hand(); if (s.mode === 'done') result(); if (s.mode !== 'walk') book(V.book[0], V.book[1], 24 * u); if (G.offer('super')) adButton('super', V.done[0], V.tall ? V.done[1] : V.h / 2, 58 * u); speaker(); if (s.album) { albumPage(); cv.style.cursor = 'pointer'; } else tool(); adSign();
  }
  function particles() {
    var s = G.s, c = G.fur();
    s.shines.forEach(function (q) { var t = q.t / 0.7; g.strokeStyle = 'rgba(255,255,255,' + (1 - t) * 0.9 + ')'; g.lineWidth = 16 * (1 - t); g.beginPath(); g.arc(q.x, q.y, 30 + t * 130, 0, TAU); g.stroke(); });
    s.parts.forEach(function (p) {
      var a = Math.min(1, (p.life - p.t) / p.life * 2); g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.r);
      if (p.k === 'crumb') { g.fillStyle = '#5d412a'; g.beginPath(); g.arc(0, 0, p.s, 0, TAU); g.fill(); }
      if (p.k === 'bubble') { g.fillStyle = 'rgba(235,248,255,.55)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, p.s, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-p.s * 0.3, -p.s * 0.35, p.s * 0.22, 0, TAU); g.fill(); }
      if (p.k === 'drop') { g.fillStyle = 'rgba(95,190,240,.85)'; g.beginPath(); g.ellipse(0, 0, p.s, p.s * 3.4, 0, 0, TAU); g.fill(); }
      if (p.k === 'star') { var z = p.s * Math.sin(Math.min(1, p.t / p.life) * Math.PI); g.globalAlpha = 1; g.fillStyle = '#fffbe0'; g.beginPath(); for (var i = 0; i < 8; i++) { var q = i * Math.PI / 4, r = i % 2 ? z * 0.28 : z * 1.3; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); } g.fill(); }
      if (p.k === 'confetti') { g.fillStyle = p.c; g.scale(1, Math.cos(p.t * 7)); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); }
      if (p.k === 'hair') { g.translate(-p.h.x, -p.h.y); lock(g, p.h, c, 0, 0); }
      g.restore();
    });
  }
  function steps() { // the four jobs and how far along each one is
    var s = G.s, u = V.u, d = 74 * u, r = 28 * u; B.ORDER.forEach(function (k, i) {
      var x = V.steps[0] + (i - 1.5) * d, y = V.steps[1], now = i === s.tool && s.mode !== 'done', done = i < s.tool || s.mode === 'done', q = r * (now ? 1.12 : 0.9); g.fillStyle = done ? '#62d266' : '#fffaf0'; g.globalAlpha = now || done ? 1 : 0.55; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();
      if (now) { g.strokeStyle = 'rgba(58,36,56,.2)'; g.lineWidth = 7 * u; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); g.strokeStyle = '#3fae4f'; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, q, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, G.progress())); g.stroke(); }
      if (done) icon(g, 'check', x, y, u * 0.55); else icon(g, k, x, y + (k === 'shower' ? 5 * u : 0), u * (k === 'shower' ? 0.36 : 0.42)); g.globalAlpha = 1; });
  }
  function panel() {
    var s = G.s, u = V.u, rows = [], next = G.coming(), most = 0; KINDS.forEach(function (k) { most = Math.max(most, shown(k).length); });
    var C = V.tall ? Math.max(4, most) : 4; KINDS.forEach(function (k) { var o = shown(k); for (var i = 0; i < o.length; i += C) rows.push([k, o.slice(i, i + C)]); });
    var z = V.tall ? Math.min(V.card, (V.w - 40 * u) / C) : Math.min(V.card, (V.h - 200 * u) / rows.length), w0 = z * C, x0 = V.tall ? (V.w - w0) / 2 : V.w - V.card * 2 - 22 * u - w0 / 2, y0 = V.tall ? V.h - z * rows.length - 14 * u : (V.h - 110 * u - z * rows.length) / 2 + 26 * u; if (!V.tall) V.done = [x0 + w0 / 2, y0 + z * rows.length + 66 * u]; V.look = [x0, y0, z];
    g.fillStyle = 'rgba(255,250,240,.9)'; g.beginPath(); g.roundRect(x0 - 9 * u, y0 - 9 * u, w0 + 18 * u, z * rows.length + 18 * u, 22 * u); g.fill();
    rows.forEach(function (r, j) { r[1].forEach(function (v, i) {
      var k = r[0], x = x0 + i * z + 4 * u, y = y0 + j * z + 4 * u, w = z - 8 * u, on = s.look[k] === v, lock = next && next[0] === k && next[1] === v, ad = lock && G.offer('item'), h = over(x, y, w, w) && (!lock || ad), m = w * (h ? 0.03 : 0.07);
      g.fillStyle = lock ? 'rgba(150,120,130,.22)' : on ? '#fff' : h ? '#ffe9c4' : '#f6e3d3'; g.beginPath(); g.roundRect(x, y, w, w, 15 * u); g.fill(); if (on) { g.strokeStyle = '#3fae4f'; g.lineWidth = 6 * u; g.stroke(); }
      if (lock) { g.globalAlpha = 0.55; g.drawImage(flat(k + v), x + m, y + m, w - m * 2, w - m * 2); g.globalAlpha = 1; if (ad) { screen(x + w * 0.78, y + w * 0.8, w * 0.19); box.push([x, y, w, w, 'ad', 'item']); } return; }
      g.drawImage(s.cards[k + v], x + m, y + m, w - m * 2, w - m * 2); box.push([x, y, w, w, 'pick', k, v]); }); });
    if (G.ready()) button('check', V.done[0], V.done[1], 46 * u, 'finish');
  }
  function flat(k) { var c = G.s.cards['flat' + k]; if (c) return c; c = G.s.cards['flat' + k] = canvas(200, 200); var q = c.getContext('2d'); q.drawImage(G.s.cards[k], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#8c6f80'; q.fillRect(0, 0, 200, 200); return c; }
  function hand() {
    var h = G.hint(), s = G.s, u = V.u, t = s.clock * 5, x, y; if (!h) return;
    if (h.card || h.done || h.peek) { if (h.peek) { x = V.pic[0] + V.pic[2] / 2; y = V.pic[1] + V.pic[3] * 0.55; } else if (h.done) { x = V.done[0]; y = V.done[1]; } else { var b = box.filter(function (b) { return b[5] === h.card[0] && b[6] === h.card[1]; })[0]; x = b[0] + b[2] / 2; y = b[1] + b[3] / 2; } icon(g, 'hand', x, y + 10 * u + Math.sin(t) * 7 * u, u * 0.75); return; }
    x = V.mx + h.x * V.z + Math.sin(t * 1.3) * 46 * V.z; y = V.my + h.y * V.z + Math.sin(t * 0.65) * 20 * V.z; g.globalAlpha = 0.95; icon(g, B.ORDER[s.tool], x, y, V.z * 1.15, true); icon(g, 'hand', x + 8 * V.z, y + 8 * V.z, V.z * 0.95); g.globalAlpha = 1;
  }
  function tool() { var s = G.s, k = B.ORDER[s.tool]; if (s.mode === 'work' && k !== 'style' && !s.wait && s.ptr.in && !V.touch) { cv.style.cursor = 'none'; var j = s.ptr.down && k === 'clipper' ? Math.sin(s.clock * 90) * 2 : 0; icon(g, k, V.px + j, V.py - (k === 'shower' ? 24 * V.z : 0), V.z * (s.ptr.down ? 1.1 : 1.22) * (k === 'sponge' && s.used.super ? B.AD.SUPER_R : 1), true); } else cv.style.cursor = box.some(function (b) { return over(b[0], b[1], b[2], b[3]); }) ? 'pointer' : 'default'; if (V.touch && s.ptr.down && s.mode === 'work' && k !== 'style') icon(g, k, V.px, V.py, V.z * 1.1, true); }
  function result() {
    var s = G.s, u = V.u, t = s.t; if (t < 0.25) { g.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.25) + ')'; g.fillRect(0, 0, V.w, V.h); } if (t < B.PHOTO) return; var q = Math.min(1, (t - B.PHOTO) / 0.3), e = 1 - Math.pow(1 - q, 3);
    g.fillStyle = 'rgba(58,36,56,' + 0.5 * e + ')'; g.fillRect(0, 0, V.w, V.h); if (s.stars < 3) wanted(); var w = Math.min(V.w * 0.36, V.h * 0.42, 330 * u), h = w * 1.13, cx = V.w / 2, y = V.h * 0.5 - h * 0.42 + (1 - e) * V.h * 0.6, gap = w * 0.16;
    if (V.tall) { w = Math.min(V.w * 0.42, 290 * u); h = w * 1.13; gap = 16 * u; y = V.h * 0.46 - h * 0.5 + (1 - e) * V.h * 0.6; }
    frame(s.before, cx - gap / 2 - w, y, w, h, -0.05); frame(s.after, cx + gap / 2, y - h * 0.03, w * 1.04, h * 1.04, 0.04); g.fillStyle = '#ffd034'; g.strokeStyle = '#fffaf0'; g.lineWidth = 5 * u; g.beginPath(); var a = w * 0.13, ay = y + h / 2; g.moveTo(cx - a, ay - a * 0.42); g.lineTo(cx, ay - a * 0.42); g.lineTo(cx, ay - a); g.lineTo(cx + a * 1.1, ay); g.lineTo(cx, ay + a); g.lineTo(cx, ay + a * 0.42); g.lineTo(cx - a, ay + a * 0.42); g.closePath(); g.stroke(); g.fill();
    for (var i = 0; i < 3; i++) { var n = Math.max(0, Math.min(1, (t - B.PHOTO - i * 0.35) / 0.18)), r = (i === 1 ? 52 : 43) * u * (n < 1 ? 0.4 + n * 0.85 : 1); if (n > 0) starAt(cx + (i - 1) * 112 * u, y - (i === 1 ? 72 : 58) * u, r, i < s.stars); }
    var by = Math.min(V.h - 68 * u, y + h + 80 * u); KINDS.forEach(function (k, i) { var v = s.look[k], z = 64 * u, x = cx - w - gap / 2 + 6 * u + i * (z + 12 * u), yy = by - z / 2; g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(x, yy, z, z, 12 * u); g.fill(); g.drawImage(s.cards[k + v], x + 4 * u, yy + 4 * u, z - 8 * u, z - 8 * u); g.fillStyle = s.hits[i] ? '#3fae4f' : '#e24b55'; g.beginPath(); g.arc(x + z - 5 * u, yy + z - 5 * u, 14 * u, 0, TAU); g.fill(); if (s.hits[i]) icon(g, 'check', x + z - 5 * u, yy + z - 5 * u, u * 0.3); else { g.strokeStyle = '#fff'; g.lineWidth = 4 * u; g.beginPath(); [-1, 1].forEach(function (d) { g.moveTo(x + z - 5 * u - 5 * u, yy + z - 5 * u - 5 * u * d); g.lineTo(x + z - 5 * u + 5 * u, yy + z - 5 * u + 5 * u * d); }); g.stroke(); } });
    var nx = cx + gap / 2 + w * 0.84, nr = 58 * u, no = over(nx - nr, by - nr, nr * 2, nr * 2), nz = nr * (no ? 1.08 : 1 + Math.sin(s.clock * 5) * 0.03); // the next monster, still a mystery
    g.fillStyle = '#3fae4f'; g.beginPath(); g.arc(nx, by, nz, 0, TAU); g.fill(); g.fillStyle = '#c9efb9'; g.beginPath(); g.arc(nx, by - nz * 0.03, nz * 0.88, 0, TAU); g.fill(); g.drawImage(shape(G.who(s.n + 1), '#6f4e31'), nx - nz * 0.78, by - nz * 0.82, nz * 1.56, nz * 1.56); g.fillStyle = '#3fae4f'; g.beginPath(); g.arc(nx + nz * 0.74, by + nz * 0.62, nz * 0.38, 0, TAU); g.fill(); icon(g, 'next', nx + nz * 0.74, by + nz * 0.62, nz * 0.38 / 46); box.push([nx - nr, by - nr, nr * 2.1, nr * 2.1, 'next']);
    var at = t - B.PHOTO - 1.2, gx = cx + gap / 2 + w * 0.36 - (V.tall ? 0 : 14 * u);
    if (s.gift && at > 0) { var gz = 84 * u * (at < 0.25 ? at * 4 * 1.15 : 1); g.save(); g.translate(gx, by); g.rotate(s.clock * 0.6); g.fillStyle = 'rgba(255,226,122,.55)'; for (var j = 0; j < 8; j++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-gz * 0.2, -gz * 0.86); g.lineTo(gz * 0.2, -gz * 0.86); g.fill(); } g.restore(); g.fillStyle = '#fffaf0'; g.strokeStyle = '#ffc928'; g.lineWidth = 5 * u; g.beginPath(); g.roundRect(gx - gz / 2, by - gz / 2, gz, gz, 14 * u); g.fill(); g.stroke(); g.drawImage(s.cards[s.gift[0] + s.gift[1]], gx - gz * 0.42, by - gz * 0.42, gz * 0.84, gz * 0.84); }
    if (at > 0 && at < 0.7) { var f = at / 0.7, ff = f * f, fw = w * (1 - ff) + 30 * u * ff; frame(s.after, (cx + gap / 2) * (1 - ff) + (V.book[0] - 15 * u) * ff, y * (1 - ff) + (V.book[1] - 17 * u) * ff, fw, fw * 1.13, f * 0.5); } // a copy flies into the album
    if (G.offer('retry')) adButton('retry', cx - gap / 2 - w * 0.1, by, 38 * u);
  }
  function speaker() { var u = V.u, x = V.w - 36 * u, y = 34 * u, m = MM.Audio.muted(); g.fillStyle = 'rgba(255,250,240,.85)'; g.beginPath(); g.arc(x, y, 22 * u, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.scale(u, u); g.fillStyle = INK; g.beginPath(); g.moveTo(-12, -5); g.lineTo(-6, -5); g.lineTo(2, -12); g.lineTo(2, 12); g.lineTo(-6, 5); g.lineTo(-12, 5); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); if (m) { g.moveTo(7, -5); g.lineTo(15, 5); g.moveTo(15, -5); g.lineTo(7, 5); } else { g.arc(3, 0, 8, -0.8, 0.8); g.moveTo(3 + 13 * 0.7, -13 * 0.72); g.arc(3, 0, 13, -0.8, 0.8); } g.stroke(); g.restore(); box.push([x - 22 * u, y - 22 * u, 44 * u, 44 * u, 'mute']); }

  // ---- input and loop
  function at(e) { V.px = e.clientX; V.py = e.clientY; V.touch = e.pointerType === 'touch'; return [(e.clientX - V.mx) / V.z, (e.clientY - V.my) / V.z]; }
  function act(b) { if (b[4] === 'ad') G.watch(b[5]); if (b[4] === 'album') G.album(true); if (b[4] === 'shut') G.album(false); if (b[4] === 'pick') G.choose(b[5], b[6]); if (b[4] === 'finish') G.finish(); if (b[4] === 'next') G.next(); if (b[4] === 'peek') G.peek(); if (b[4] === 'mute') MM.Audio.mute(); }
  function start() {
    G = MM.Game; layout(); addEventListener('resize', layout); G.start();
    cv.addEventListener('pointermove', function (e) { if (MM.Y8.busy()) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (q) { G.move.apply(null, at(q)); }); });
    cv.addEventListener('pointerdown', function (e) { if (MM.Y8.busy()) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = at(e), hit = box.filter(function (b) { return over(b[0], b[1], b[2], b[3]); }).pop(); if (V.touch) { G.s.ptr.x = p[0]; G.s.ptr.y = p[1]; } MM.Audio.init(); if (hit) { act(hit); return; } G.down(p[0], p[1]); });
    ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, G.up); }); addEventListener('blur', G.up); cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var stop = false; MM.Y8.setHooks(function () { stop = true; G.up(); MM.Audio.hold(true); }, function () { stop = false; MM.Audio.hold(false); });
    var last = performance.now(), acc = 0; (function loop(now) { acc += Math.min(B.MAX_FRAME, Math.max(0, (now - last) / 1000)); last = now; while (acc >= B.STEP) { if (!stop && !G.s.album) G.step(B.STEP); acc -= B.STEP; } draw(); requestAnimationFrame(loop); })(last);
  }
  return { start: start, photo: photo, wish: wish, cards: cards, view: V, boxes: function () { return box; } };
})();
MM.Render.start();

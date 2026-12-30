// Draws monsters: body, horns, clothes, face. No game state in here.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Art = (function () {
  'use strict';
  var TAU = Math.PI * 2, HORN = '#fff0cf', HORN_D = '#c99a62', INK = '#3a2438';
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hsl(c, dl, a, ds) { return 'hsla(' + c[0] + ',' + Math.max(0, Math.min(100, c[1] + (ds || 0))) + '%,' + Math.max(4, Math.min(96, c[2] + (dl || 0))) + '%,' + (a === undefined ? 1 : a) + ')'; }
  // profile: right half of the body, top to bottom
  var SHAPES = {
    pear: { side: [[0, -275], [92, -262], [152, -190], [166, -90], [196, 30], [216, 150], [184, 245], [96, 284], [0, 290]], mouth: [-52, 58], neck: 12, waist: 135, horn: [92, -232, 1], arm: [172, 30], belly: [0, 150, 128, 122] },
    round: { side: [[0, -205], [112, -192], [205, -108], [240, 20], [222, 150], [142, 252], [0, 280]], mouth: [38, 66], neck: 92, waist: 165, horn: [112, -168, 1.05], arm: [218, 50], belly: [0, 170, 140, 88] },
    tall: { side: [[0, -318], [78, -302], [122, -225], [126, -80], [142, 60], [170, 180], [142, 262], [0, 290]], mouth: [-112, 48], neck: -48, waist: 100, horn: [72, -282, 0.9], arm: [128, -10], belly: [0, 120, 96, 130] },
    squat: { side: [[0, -122], [140, -114], [228, -48], [252, 62], [234, 182], [150, 262], [0, 285]], mouth: [72, 62], neck: 124, waist: 188, horn: [118, -92, 1], arm: [240, 82], belly: [0, 200, 142, 66] },
    bell: { side: [[0, -292], [62, -278], [98, -220], [106, -130], [150, -20], [212, 110], [224, 205], [150, 276], [0, 290]], mouth: [-98, 44], neck: -34, waist: 118, horn: [62, -262, 0.9], arm: [146, 4], belly: [0, 160, 122, 108] }
  };
  // the twelve customers, in the order they come: shape, own fur, eyes (x, y, size), markings, ears, teeth, eye colour
  var WHO = [
    ['pear', [78, 26, 52], [[-58, -138, 43], [58, -138, 43]], 'stripes'], ['round', [205, 22, 58], [[0, -78, 74]], 'spots'], ['tall', [24, 30, 50], [[-68, -196, 30], [0, -214, 37], [68, -196, 30]], 'patches'],
    ['squat', [350, 24, 52], [[-66, -14, 44], [66, -14, 44]], 'stripes', 'floppy', 'buck', [190, 80, 48]], ['bell', [262, 18, 50], [[0, -188, 60]], 'spots', '', 'one', [110, 65, 45]], ['pear', [48, 30, 48], [[-74, -140, 31], [0, -158, 38], [74, -140, 31]], '', 'tip', 'fangs', [350, 75, 55]],
    ['round', [12, 28, 48], [[-66, -66, 50], [66, -66, 50]], 'patches', 'round', 'buck', [265, 70, 60]], ['tall', [165, 20, 46], [[0, -200, 62]], 'stripes', 'floppy', 'fangs', [28, 90, 52]], ['squat', [230, 18, 50], [[-112, -18, 27], [-40, -34, 36], [40, -34, 36], [112, -18, 27]], 'spots', '', 'one', [48, 90, 50]],
    ['bell', [95, 20, 44], [[-42, -186, 37], [42, -186, 37]], 'patches', 'tip', 'buck', [205, 85, 55]], ['round', [300, 14, 50], [[-86, -70, 34], [0, -92, 42], [86, -70, 34]], 'stripes', 'round', 'fangs', [165, 75, 42]], ['pear', [30, 8, 42], [[0, -140, 80]], 'spots', 'floppy', 'one', [330, 75, 58]]
  ].map(function (w, i) { var S = SHAPES[w[0]], M = { fur: w[1], eyes: w[2], marks: w[3], ears: w[4], teeth: w[5] || 'fangs', iris: w[6] || [35, 85, 55], seed: 7 + i * 13 }; for (var k in S) M[k] = S[k]; return M; });
  WHO.forEach(function (M) { // smooth closed outline
    var p = M.side.concat(M.side.slice(1, -1).reverse().map(function (q) { return [-q[0], q[1]]; })), n = p.length, o = [], i, j, t;
    for (i = 0; i < n; i++) for (j = 0; j < 12; j++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; t = j / 12;
      o.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); }));
    }
    M.line = o;
  });
  function outline(g, M, grow) { g.beginPath(); M.line.forEach(function (p, i) { var x = p[0] * (grow || 1), y = 20 + (p[1] - 20) * (grow || 1); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
  function normal(M, i) { var L = M.line, n = L.length, a = L[(i + n - 1) % n], b = L[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  function half(M, y) { var w = 0; M.line.forEach(function (p, i) { var q = M.line[(i + 1) % M.line.length]; if ((p[1] <= y) !== (q[1] <= y)) w = Math.max(w, Math.abs(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]))); }); return w; }
  function tuft(g, x, y, a, len, w, bend) { // one lock of fur, drawn from its root
    var cx = Math.cos(a), sx = Math.sin(a), px = -sx * w / 2, py = cx * w / 2, b = bend || 0;
    g.beginPath(); g.moveTo(x + px, y + py); g.quadraticCurveTo(x + cx * len * 0.6 + px * 0.9 - sx * b, y + sx * len * 0.6 + py * 0.9 + cx * b, x + cx * len, y + sx * len);
    g.quadraticCurveTo(x + cx * len * 0.45 - px * 0.9 - sx * b, y + sx * len * 0.45 - py * 0.9 + cx * b, x - px, y - py); g.closePath();
  }
  function taper(g, pts, w0, w1, fill, line) { // a horn: thick at the root, thin at the tip
    var l = [], r = [], n = pts.length - 1; pts.forEach(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, w = (w0 + (w1 - w0) * i / n) / 2; l.push([p[0] - y / d * w, p[1] + x / d * w]); r.unshift([p[0] + y / d * w, p[1] - x / d * w]); });
    g.beginPath(); l.concat(r).forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
  }
  function arc(n, f) { var o = [], i; for (i = 0; i <= n; i++) o.push(f(i / n)); return o; }
  function horns(g, kind, M, front) {
    if (!kind || (kind === 'unicorn' || kind === 'crown') !== !!front) return;
    if (kind === 'crown') {
      g.save(); g.translate(0, M.line[0][1] + 26); g.scale(M.horn[2], M.horn[2]); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#a8690f'; var cg = g.createLinearGradient(0, -100, 0, 10); cg.addColorStop(0, '#fff0a0'); cg.addColorStop(1, '#f5b02e'); g.fillStyle = cg;
      g.beginPath(); g.moveTo(-72, 4); g.lineTo(-88, -74); g.lineTo(-44, -38); g.lineTo(0, -100); g.lineTo(44, -38); g.lineTo(88, -74); g.lineTo(72, 4); g.quadraticCurveTo(0, 26, -72, 4); g.fill(); g.stroke(); [[-88, -78, '#ff5f7e'], [0, -104, '#4fc3ff'], [88, -78, '#ff5f7e'], [-36, -6, '#7ddf64'], [0, 0, '#ff5f7e'], [36, -6, '#7ddf64']].forEach(function (q) { g.fillStyle = q[2]; g.beginPath(); g.arc(q[0], q[1], 10, 0, TAU); g.fill(); g.lineWidth = 3; g.stroke(); }); g.restore(); return;
    }
    var hx = M.horn[0], hy = M.horn[1], s = M.horn[2], fill = g.createLinearGradient(0, -120, 0, 20); fill.addColorStop(0, '#fffaf0'); fill.addColorStop(1, '#f0c98d');
    if (kind === 'unicorn') {
      var top = M.line[0][1]; g.save(); g.translate(0, top + 22); g.scale(s, s); var p = g.createLinearGradient(-20, 0, 20, 0); p.addColorStop(0, '#fff3a8'); p.addColorStop(0.5, '#ffd0ea'); p.addColorStop(1, '#a9dcff');
      taper(g, arc(8, function (t) { return [0, -t * 135]; }), 50, 3, p, '#b97fb4'); g.lineWidth = 5; g.strokeStyle = 'rgba(185,127,180,.75)';
      for (var i = 0; i < 5; i++) { var w = 22 * (1 - i / 5.6), y = -8 - i * 24; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 6, w - 2, y - 14); g.stroke(); } g.restore(); return;
    }
    [-1, 1].forEach(function (d) {
      g.save(); g.translate(hx * d, hy + 14); g.scale(d * s, s);
      if (kind === 'devil') { fill = g.createLinearGradient(0, -90, 0, 10); fill.addColorStop(0, '#ff9b6b'); fill.addColorStop(1, '#c92f45'); taper(g, arc(12, function (t) { return [8 + Math.sin(t * 2.3) * 36, 12 - t * 102]; }), 54, 3, fill, '#7d1d36'); }
      if (kind === 'bopper') { g.strokeStyle = '#8d97a8'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, 16); for (var z = 0; z < 9; z++) g.lineTo(-14 + z * 5 + (z % 2 ? 13 : -13), 4 - z * 11); g.stroke(); g.fillStyle = '#ffd034'; g.strokeStyle = '#c77d12'; g.lineWidth = 5; star(g, 32, -112, 36); g.fill(); g.stroke(); }
      if (kind === 'bunny') { g.translate(-22, 10); g.rotate(0.16); g.fillStyle = '#fffaf2'; g.strokeStyle = '#cdb6bd'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -72, 33, 92, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffb0c4'; g.beginPath(); g.ellipse(0, -66, 16, 66, 0, 0, TAU); g.fill(); }
      if (kind === 'ram') {
        var sp = arc(34, function (t) { var a = -2.5 + t * 6.6, r = 58 * (1 - t * 0.66); return [62 + Math.cos(a) * r, 2 + Math.sin(a) * r]; });
        taper(g, sp, 50, 9, fill, HORN_D); g.strokeStyle = 'rgba(178,124,70,.6)'; g.lineWidth = 4; for (var k = 3; k < 30; k += 3) { var a = sp[k - 1], b = sp[k + 1], x = b[0] - a[0], y2 = b[1] - a[1], l = Math.hypot(x, y2), ww = (50 - 41 * k / 34) / 2 - 3; g.beginPath(); g.moveTo(sp[k][0] - y2 / l * ww, sp[k][1] + x / l * ww); g.lineTo(sp[k][0] + y2 / l * ww, sp[k][1] - x / l * ww); g.stroke(); }
      }
      if (kind === 'antler') { var W = '#b9794a', D = '#734328'; taper(g, arc(10, function (t) { return [38 + t * 52, -52 - t * 12]; }), 20, 6, W, D); taper(g, arc(10, function (t) { return [30 - t * 26, -78 - t * 44]; }), 19, 6, W, D); taper(g, arc(12, function (t) { return [6 + Math.sin(t * 1.9) * 40, 16 - t * 150]; }), 30, 7, W, D); }
      g.restore();
    });
  }
  function clothesBehind(g, kind, M) {
    if (kind !== 'cape') return; var n = M.neck - 10, w = half(M, n), W = Math.min(318, half(M, 150) + 92), c = g.createLinearGradient(0, n, 0, 300); c.addColorStop(0, '#d63a56'); c.addColorStop(1, '#8f1f49'); g.fillStyle = c; g.strokeStyle = '#6d1538'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-w * 0.7, n); g.quadraticCurveTo(-W, n + 60, -W, 270); for (var i = 0; i < 6; i++) { var x = -W + (i + 1) * W / 3; g.quadraticCurveTo(x - W / 6, 316, x, 270); } g.quadraticCurveTo(W, n + 60, w * 0.7, n); g.closePath(); g.fill(); g.stroke();
  }
  function clothesBack(g, kind, M) { // everything the arms lie on top of
    var n = M.neck, w = half(M, n), t = M.waist, tw = half(M, t), i;
    if (kind === 'sweater') {
      g.save(); outline(g, M, 1.045); g.clip(); var a = n - 8, b = t + 78, h = 34; for (i = 0; a + i * h < b; i++) { g.fillStyle = i % 2 ? '#fff4df' : '#ef5b4c'; g.beginPath(); g.moveTo(-300, a + i * h); g.quadraticCurveTo(0, a + i * h + 26, 300, a + i * h); g.lineTo(300, Math.min(b, a + i * h + h + 1)); g.quadraticCurveTo(0, Math.min(b, a + i * h + h) + 27, -300, Math.min(b, a + i * h + h + 1)); g.fill(); }
      var s = g.createLinearGradient(-w - 60, 0, w + 60, 0); s.addColorStop(0, 'rgba(90,20,40,.35)'); s.addColorStop(0.25, 'rgba(90,20,40,0)'); s.addColorStop(0.75, 'rgba(90,20,40,0)'); s.addColorStop(1, 'rgba(90,20,40,.35)'); g.fillStyle = s; g.beginPath(); g.moveTo(-300, a); g.quadraticCurveTo(0, a + 26, 300, a); g.lineTo(300, b); g.quadraticCurveTo(0, b + 27, -300, b); g.fill();
      g.strokeStyle = '#b93640'; g.lineWidth = 15; g.beginPath(); g.moveTo(-300, a); g.quadraticCurveTo(0, a + 26, 300, a); g.moveTo(-300, b); g.quadraticCurveTo(0, b + 27, 300, b); g.stroke(); g.restore();
    }
    if (kind === 'denim') {
      g.save(); outline(g, M, 1.045); g.clip(); var y = t - 12; g.fillStyle = '#3f74c9'; g.beginPath(); g.moveTo(-300, y); g.quadraticCurveTo(0, y + 24, 300, y); g.lineTo(300, 330); g.lineTo(-300, 330); g.fill();
      g.strokeStyle = '#2a4f96'; g.lineWidth = 22; [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(d * w * 0.52, n + 42); g.quadraticCurveTo(d * w * 0.72, n - 10, d * (w + 30), n - 40); g.stroke(); });
      g.fillStyle = '#4c84dd'; g.strokeStyle = '#2a4f96'; g.lineWidth = 6; g.beginPath(); g.roundRect(-w * 0.62, n + 26, w * 1.24, y - n + 24, 18); g.fill(); g.stroke(); g.fillStyle = '#4c84dd'; g.fillRect(-w * 0.62 + 3, y, w * 1.24 - 6, 40);
      g.setLineDash([10, 8]); g.strokeStyle = '#ffd877'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w * 0.62 + 11, n + 37, w * 1.24 - 22, y - n + 30, 12); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#3f74c9'; g.strokeStyle = '#2a4f96'; g.lineWidth = 5; g.beginPath(); g.roundRect(-34, n + 58, 68, 54, [4, 4, 22, 22]); g.fill(); g.stroke(); g.fillStyle = '#ffd34f'; [-1, 1].forEach(function (d) { g.beginPath(); g.arc(d * w * 0.5, n + 46, 12, 0, TAU); g.fill(); });
      g.strokeStyle = '#2a4f96'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 235); g.lineTo(0, 330); g.stroke(); g.restore();
    }
    if (kind === 'tutu') {
      ['#ff8fc4', '#ffb3da', '#ffd6ec'].forEach(function (c, r) { var W = tw + 74 - r * 24, y0 = t + 6 - r * 3, H = 74 - r * 15, N = 13; g.beginPath(); g.moveTo(-tw + 4, t - 14); for (var i = 0; i <= N; i++) { var a = -1 + 2 * i / N, x = a * W, yy = y0 + H * (1 - a * a * 0.62); if (!i) g.lineTo(x, yy); else { var pa = -1 + 2 * (i - 0.5) / N; g.quadraticCurveTo(pa * W * 1.03, y0 + H * (1 - pa * pa * 0.62) + 24, x, yy); } } g.lineTo(tw - 4, t - 14); g.quadraticCurveTo(0, t + 14, -tw + 4, t - 14); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(209,62,133,.55)'; g.lineWidth = 3; g.stroke(); });
      g.strokeStyle = '#d13e85'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(-tw - 1, t - 16); g.quadraticCurveTo(0, t + 14, tw + 1, t - 16); g.stroke(); g.fillStyle = '#ffd34f'; star(g, 0, t, 20); g.fill();
    }
  }
  function star(g, x, y, r) { g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
  function clothesFront(g, kind, M) {
    var y = M.neck + 6, w = half(M, y);
    if (kind === 'cape') { g.strokeStyle = '#6d1538'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, y - 14); g.quadraticCurveTo(0, y + 32, w, y - 14); g.stroke(); g.strokeStyle = '#e8506a'; g.lineWidth = 25; g.stroke(); g.fillStyle = '#ffd34f'; g.strokeStyle = '#a8690f'; g.lineWidth = 5; star(g, 0, y + 12, 32); g.fill(); g.stroke(); }
    if (kind === 'scarf') {
      g.lineCap = 'round'; g.strokeStyle = '#2f7d4f'; g.lineWidth = 58; g.beginPath(); g.moveTo(w * 0.42, y + 16); g.lineTo(w * 0.42 + 12, y + 126); g.stroke(); g.strokeStyle = '#4fb673'; g.lineWidth = 49; g.stroke(); g.lineCap = 'butt'; g.strokeStyle = '#fff2c9'; g.lineWidth = 13; [58, 92, 126].forEach(function (d) { g.beginPath(); g.moveTo(w * 0.42 - 20 + d * 0.09, y + d); g.lineTo(w * 0.42 + 29 + d * 0.09, y + d - 4); g.stroke(); });
      g.lineCap = 'round'; g.strokeStyle = '#2f7d4f'; g.lineWidth = 60; g.beginPath(); g.moveTo(-w + 6, y - 12); g.quadraticCurveTo(0, y + 34, w - 6, y - 12); g.stroke(); g.strokeStyle = '#4fb673'; g.lineWidth = 51; g.stroke(); g.lineCap = 'butt'; g.strokeStyle = '#fff2c9'; g.lineWidth = 14; for (var k = -3; k < 4; k++) { var u = k / 3.6, yy = y - 12 + 23 * (1 - u * u); g.beginPath(); g.moveTo(u * w - 5, yy - 25); g.lineTo(u * w + 5, yy + 25); g.stroke(); }
    }
    if (kind === 'lei') for (var f = 0; f < 11; f++) { var a = -1 + f / 5, fx = a * w * 0.94, fy = y - 26 + (1 - a * a) * 74, col = ['#ff5f7e', '#ffd34f', '#ffffff', '#ff9a3d', '#b47bff'][f % 5]; g.fillStyle = col; g.strokeStyle = 'rgba(90,30,60,.35)'; g.lineWidth = 3; for (var pe = 0; pe < 5; pe++) { var pa = pe * TAU / 5 + f; g.beginPath(); g.arc(fx + Math.cos(pa) * 14, fy + Math.sin(pa) * 14, 13, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = f % 5 === 1 ? '#e0662b' : '#ffc928'; g.beginPath(); g.arc(fx, fy, 9, 0, TAU); g.fill(); }
    if (kind !== 'bow') return;
    [-1, 1].forEach(function (d) { g.fillStyle = '#3657c8'; g.strokeStyle = '#1e2f7c'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(d * 30, y - 34, d * 74, y - 58, d * 92, y - 44); g.quadraticCurveTo(d * 104, y, d * 92, y + 46); g.bezierCurveTo(d * 74, y + 58, d * 30, y + 34, 0, y); g.fill(); g.stroke(); g.fillStyle = '#ffe27a'; [[44, -10], [70, -26], [72, 6], [50, 16], [80, 30]].forEach(function (q) { g.beginPath(); g.arc(q[0] * d, y + q[1], 6, 0, TAU); g.fill(); }); });
    g.fillStyle = '#5478ea'; g.beginPath(); g.roundRect(-19, y - 23, 38, 46, 13); g.fill(); g.stroke();
  }
  function body(g, M, c, outfit, bare) { // bare: without the arms, for temper.js. fur, feet, arms and clothes; horns and face are separate
    var R = rng(M.seed), L = M.line, i, n; clothesBehind(g, outfit, M);
    if (M.ears) [-1, 1].forEach(function (d) { // ears sit beside the eyes, below the horns
      var y = M.eyes[0][1] - 6, x = half(M, y); g.save(); g.translate(d * (x - 12), y); g.scale(d, 1); g.strokeStyle = hsl(c, -30); g.lineWidth = 5;
      if (M.ears === 'floppy') { g.rotate(-0.35); g.fillStyle = hsl(c, -10); g.beginPath(); g.ellipse(24, 48, 32, 74, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,150,170,.55)'; g.beginPath(); g.ellipse(27, 58, 16, 50, 0, 0, TAU); g.fill(); }
      if (M.ears === 'round') { g.fillStyle = hsl(c, -6); g.beginPath(); g.arc(26, -26, 46, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,150,170,.55)'; g.beginPath(); g.arc(28, -26, 26, 0, TAU); g.fill(); }
      if (M.ears === 'tip') { g.fillStyle = hsl(c, -6); g.beginPath(); g.moveTo(-6, -34); g.quadraticCurveTo(52, -44, 104, -66); g.quadraticCurveTo(82, 8, -4, 36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,150,170,.55)'; g.beginPath(); g.moveTo(6, -14); g.quadraticCurveTo(48, -26, 80, -46); g.quadraticCurveTo(58, 2, 6, 18); g.fill(); }
      g.restore(); });
    [-1, 1].forEach(function (d) { var x = d * half(M, 200) * 0.55; g.fillStyle = hsl(c, -14); g.strokeStyle = hsl(c, -30); g.lineWidth = 4; g.beginPath(); g.ellipse(x, 296, 78, 38, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = HORN; for (var k = -1; k < 2; k++) { g.beginPath(); g.ellipse(x + k * 38, 318, 13, 15, 0, 0, TAU); g.fill(); g.strokeStyle = HORN_D; g.lineWidth = 3; g.stroke(); } });
    for (i = 0; i < L.length; i++) { n = normal(M, i); var a = Math.atan2(n[1] + 0.55, n[0]); tuft(g, L[i][0] - n[0] * 14, L[i][1] - n[1] * 14, a + (R() - 0.5) * 0.5, 34 + R() * 16, 26, (R() - 0.5) * 8); g.fillStyle = hsl(c, -10 + R() * 8); g.fill(); }
    var top = L[0][1], f = g.createRadialGradient(-60, top + 90, 30, 0, 40, 380); f.addColorStop(0, hsl(c, 12)); f.addColorStop(0.5, hsl(c, 0)); f.addColorStop(1, hsl(c, -20)); outline(g, M); g.fillStyle = f; g.fill();
    g.save(); outline(g, M); g.clip();
    g.fillStyle = hsl(c, -15, 0.55);
    if (M.marks === 'stripes') [-1, 1].forEach(function (d) { for (var k = 0; k < 4; k++) { var y = -20 + k * 62, w = half(M, y); g.beginPath(); g.moveTo(d * (w + 20), y - 16); g.quadraticCurveTo(d * (w - 40), y - 6, d * (w - 78), y + 12); g.quadraticCurveTo(d * (w - 40), y + 20, d * (w + 20), y + 20); g.fill(); } });
    if (M.marks === 'spots') [[-165, -60, 30], [-190, 40, 22], [150, -100, 26], [185, -10, 32], [-120, -140, 18], [172, 110, 22], [-168, 130, 28]].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[2] * 0.85, 0.3, 0, TAU); g.fill(); });
    if (M.marks === 'patches') { g.beginPath(); g.ellipse(68, -196, 56, 62, 0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-112, 90, 50, 80, 0.2, 0, TAU); g.fill(); }
    var b = M.belly; g.fillStyle = hsl(c, 20, 0.85, -8); g.beginPath(); g.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); g.fill();
    g.lineCap = 'round'; for (i = 0; i < 620; i++) { var x = (R() * 2 - 1) * 245, y = top + R() * (300 - top), len = 13 + R() * 17, q = Math.hypot((x - b[0]) / b[2], (y - b[1]) / b[3]) < 1; g.strokeStyle = hsl(c, (q ? 14 : 0) + (R() < 0.5 ? 13 : -11), 0.42); g.lineWidth = 2.5 + R() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + x * 0.03, y + len * 0.6, x + x * 0.05 + (R() - 0.5) * 9, y + len); g.stroke(); }
    var sh = g.createLinearGradient(0, 120, 0, 300); sh.addColorStop(0, hsl(c, -35, 0)); sh.addColorStop(1, hsl(c, -35, 0.45)); g.fillStyle = sh; g.fillRect(-300, 100, 600, 220); g.restore();
    clothesBack(g, outfit, M); if (bare) return;
    arms(g, M, c, outfit); clothesFront(g, outfit, M);
  }
  function arms(g, M, c, outfit) { // they hang down in front. Their own dice, so temper.js can draw exactly the same arms alone
    var R = rng(M.seed + 5); [-1, 1].forEach(function (d) {
      var sx = M.arm[0] * d * 0.93, sy = M.arm[1], ex = d * (M.arm[0] + 32), ey = sy + 142, sl = outfit === 'sweater', j;
      g.lineCap = 'round'; function limb(w, col, t1) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + d * 46, sy + 48, sx + (ex - sx) * t1, sy + (ey - sy) * t1); g.stroke(); }
      for (j = 0; j < 9; j++) { var t = j / 8, px = sx + (ex - sx) * t + d * (24 * Math.sin(t * 3.1) + 24), py = sy + (ey - sy) * t; tuft(g, px - d * 12, py, d > 0 ? 0.9 : Math.PI - 0.9, 34, 24, 0); g.fillStyle = hsl(c, -12); g.fill(); }
      limb(66, hsl(c, -22), 1); limb(58, hsl(c, -2), 1);
      if (!sl) { for (j = 0; j < 26; j++) { t = 0.05 + R() * 0.8; px = sx + (ex - sx) * t + d * (22 * Math.sin(t * 3.1)) + (R() - 0.5) * 34; py = sy + (ey - sy) * t; g.strokeStyle = hsl(c, R() < 0.5 ? 13 : -11, 0.5); g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + d * 4, py + 15 + R() * 9); g.stroke(); }
        for (j = 0; j < 9; j++) { tuft(g, sx + (j - 4) * 10, sy - 40 + Math.abs(j - 4) * 5, Math.PI / 2 + (4 - j) * 0.06, 34 + R() * 16, 24, 0); g.fillStyle = hsl(c, -1 + R() * 6); g.fill(); } }
      if (sl) { limb(72, '#b93640', 0.62); limb(62, '#ef5b4c', 0.6); }
      g.fillStyle = HORN; g.strokeStyle = HORN_D; g.lineWidth = 3; for (j = -1; j < 2; j++) { g.beginPath(); g.ellipse(ex + j * 17, ey + 27, 8, 13, -j * 0.25, 0, TAU); g.fill(); g.stroke(); }
    });
  }
  // f: mood 0 to 1, lx/ly look direction -1 to 1, shut 0 to 1, open 0 to 1 (mouth)
  var TEETH = { fangs: [-0.5, 0.5], buck: [-0.17, 0.17], one: [0.42] };
  function tooth(g, M, x, y, up) { g.beginPath(); if (M.teeth === 'buck') g.roundRect(x - 10, up ? y - 2 : y - 3, 20, 25, 4); else { g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.lineTo(x, y + (up ? -27 : 31)); } g.closePath(); }
  function face(g, M, c, f) {
    var m = f.mood, my = M.mouth[0], mw = M.mouth[1], sad = 1 - m; g.lineCap = 'round'; g.lineJoin = 'round';
    if (m > 0.35) { g.fillStyle = 'rgba(255,92,138,' + (m - 0.35) * 0.95 + ')'; [-1, 1].forEach(function (d) { g.beginPath(); g.ellipse(d * (mw + 40), my - 8, 27, 17, 0, 0, TAU); g.fill(); }); }
    M.eyes.forEach(function (e, i) {
      var r = e[2] * (f.wide || 1), shut = f.wink && i === 0 ? (M.eyes.length > 1 ? 1 : 0.55) : f.shut, side = e[0] < 0 ? -1 : e[0] > 0 ? 1 : 0, lid = f.wide ? shut : Math.max(shut, sad * 0.48);
      g.save(); g.translate(e[0], e[1]); g.fillStyle = hsl(c, -24); g.beginPath(); g.arc(0, 2, r + 7, 0, TAU); g.fill();
      if (shut > 0.9) { g.fillStyle = hsl(c, 4); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); if (f.joy || m > 0.5 && !f.squeeze) g.arc(0, r * 0.45, r * 0.62, Math.PI * 1.12, Math.PI * 1.88); else g.arc(0, -r * 0.4, r * 0.62, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.restore(); return; }
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.save(); g.clip(); g.fillStyle = '#fffdf6'; g.fill(); var px = f.lx * r * 0.36, py = f.ly * r * 0.36, ir = r * (0.55 + m * 0.07);
      if (f.dizzy) { g.strokeStyle = INK; g.lineWidth = r * 0.13; g.beginPath(); for (var z = 0; z < 60; z++) { var za = z * 0.24 + f.dizzy * (i % 2 ? -9 : 9), zr = r * 0.86 * z / 60; g.lineTo(Math.cos(za) * zr, Math.sin(za) * zr); } g.stroke(); g.restore(); g.restore(); return; }
      if (f.wide) ir *= 0.72; var ig = g.createRadialGradient(px, py + ir * 0.4, 2, px, py, ir); ig.addColorStop(0, hsl(M.iris, 20)); ig.addColorStop(1, hsl(M.iris, -6)); g.fillStyle = ig; g.beginPath(); g.arc(px, py, ir, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(px, py, ir * 0.66, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - ir * 0.3, py - ir * 0.36, ir * 0.27, 0, TAU); g.arc(px + ir * 0.3, py + ir * 0.3, ir * 0.12, 0, TAU); g.fill();
      g.fillStyle = hsl(c, 4); g.save(); g.rotate(side * sad * -0.32 * (M.eyes.length > 1 ? -1 : 0) * -1); g.fillRect(-r * 1.5, -r * 2.2, r * 3, r * 1.2 + lid * r * 2); g.fillStyle = hsl(c, -26); g.fillRect(-r * 1.5, -r + lid * r * 2 - 1, r * 3, 6); g.restore(); g.restore(); g.restore();
      // brow
      if (f.tear && side >= 0) { g.fillStyle = '#7fd0f5'; g.strokeStyle = '#3f9fd6'; g.lineWidth = 3; var ty = e[1] + r * 0.8 + f.tear * 46; g.beginPath(); g.moveTo(e[0] + r * 0.5, ty - 24); g.quadraticCurveTo(e[0] + r * 0.5 + 19, ty + 6, e[0] + r * 0.5, ty + 10); g.quadraticCurveTo(e[0] + r * 0.5 - 19, ty + 6, e[0] + r * 0.5, ty - 24); g.fill(); g.stroke(); }
      var by = e[1] - r - 12 + (f.wide ? -16 : sad * 14), tilt = sad * 13 - 5, bw = r * 0.8; g.strokeStyle = hsl(c, -32); g.lineWidth = 15; g.beginPath(); if (side) { g.moveTo(e[0] - side * bw, by + tilt); g.quadraticCurveTo(e[0], by - 10, e[0] + side * bw, by - tilt * 0.6); } else { g.moveTo(e[0] - bw, by - tilt * 0.4); g.quadraticCurveTo(e[0], by + tilt - 8, e[0] + bw, by - tilt * 0.4); } if (M.eyes.length < 3 || !side) g.stroke();
    });
    var curve = f.joy ? 36 : -26 + m * 62, open = Math.max(f.open || 0, m > 0.8 ? (m - 0.8) * 4 : 0), cy = my - curve * 0.35; // mouth
    if (f.mouth === 'o') { g.fillStyle = '#6d1f3d'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(0, my + 8, mw * 0.42 * f.size, 30 * f.size, 0, 0, TAU); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#ff7d92'; g.beginPath(); g.ellipse(0, my + 8 + 30 * f.size, mw * 0.36, 15, 0, 0, TAU); g.fill(); g.restore(); return; }
    if (f.mouth === 'grit') { var gw = mw * 0.95, w = f.wobble || 0; g.fillStyle = '#fffdf0'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-gw, my - 12, gw * 2, 34, 15); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); for (var k = -3; k < 4; k++) { g.moveTo(k * gw / 4, my - 10); g.lineTo(k * gw / 4, my + 20); } g.moveTo(-gw, my + 5 + w); for (k = -3; k < 5; k++) g.lineTo(k * gw / 4, my + 5 + (k % 2 ? w : -w)); g.stroke(); return; }
    if (f.mouth === 'tongue') { g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#ff7d92'; g.beginPath(); g.moveTo(mw * 0.05, my + 6); g.lineTo(mw * 0.05, my + 34); g.arc(mw * 0.05 + 19, my + 34, 19, Math.PI, 0, true); g.lineTo(mw * 0.05 + 38, my + 2); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(mw * 0.05 + 19, my + 10); g.lineTo(mw * 0.05 + 19, my + 34); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(-mw, my - 2); g.quadraticCurveTo(-mw * 0.2, my + 16, mw * 0.9, my - 6); g.stroke(); return; }
    if (open > 0.05 && curve > 0) {
      var lips = function () { g.beginPath(); g.moveTo(-mw, cy); g.quadraticCurveTo(0, cy + 12, mw, cy); g.bezierCurveTo(mw * 0.8, cy + 74 * open + 14, -mw * 0.8, cy + 74 * open + 14, -mw, cy); g.closePath(); }; lips(); g.fillStyle = '#6d1f3d'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff7d92'; g.beginPath(); g.ellipse(0, cy + 62 * open + 6, mw * 0.55, 24, 0, 0, TAU); g.fill(); g.fillStyle = '#fffdf0'; TEETH[M.teeth].forEach(function (d) { tooth(g, M, d * mw, cy); g.fill(); }); g.restore(); lips(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    } else {
      g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-mw, cy); g.quadraticCurveTo(0, cy + curve * 1.5, mw, cy); g.stroke();
      g.fillStyle = '#fffdf0'; g.lineWidth = 4; TEETH[M.teeth].forEach(function (d) { tooth(g, M, d * mw, cy + curve * 1.5 * 0.5 * (1 - d * d) + 2, true); g.fill(); g.stroke(); });
    }
  }
  function whole(g, M, look, mood) { // a finished monster, for the pictures
    var c = MM.BAL.COLORS[look.color] || M.fur; horns(g, look.horns, M, false); body(g, M, c, look.outfit); face(g, M, c, { mood: mood, lx: 0, ly: 0.1, shut: 0, open: 0 }); horns(g, look.horns, M, true);
  }
  return { WHO: WHO, rng: rng, hsl: hsl, outline: outline, normal: normal, half: half, tuft: tuft, horns: horns, body: body, arms: arms, face: face, whole: whole, star: star, clothes: function (g, k, M) { clothesBehind(g, k, M); clothesBack(g, k, M); clothesFront(g, k, M); } };
})();

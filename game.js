// The rules: customers, tools, dirt, hair, choices, score, input. Drawing is in render.js.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Game = (function () {
  'use strict';
  var B = MM.BAL, X = B.BOX, A = MM.Art, au = MM.Audio, TP = MM.Temper, K = 1.5, GW = Math.ceil(X.w / B.CELL), GH = Math.ceil(X.h / B.CELL), rnd = Math.random;
  function layer(k) { k = k || K; var c = document.createElement('canvas'); c.width = X.w * k; c.height = X.h * k; var g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -X.x * k, -X.y * k); return { c: c, g: g }; }
  function wipe(l) { l.g.save(); l.g.setTransform(1, 0, 0, 1, 0, 0); l.g.clearRect(0, 0, l.c.width, l.c.height); l.g.restore(); }
  var s = { n: 0, mode: 'walk', t: 0, clock: 0, parts: [], served: 0, body: layer(), old: layer(), mud: layer(B.SOFT), foam: layer(B.SOFT), before: null, after: null, ptr: { x: 0, y: 0, in: false, down: false }, lean: 0, leanV: 0, squash: 0, squashV: 0, iris: 1 };
  // what lasts: monsters done, things unlocked, and the look of every monster in the album
  var KEY = 'monstermakeover_save_v1', ALL = { color: Object.keys(B.COLORS), horns: B.HORNS, outfit: B.OUTFITS }, save = { n: 0, got: 0, album: {} };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.album && o.n >= 0 && o.got >= 0) save = o; } catch (e) {}
  if (!(save.stars >= 0)) save.stars = Object.keys(save.album).reduce(function (n, k) { return n + (save.album[k].stars || 0); }, 0); // a save from before the leaderboard: at least what the album shows
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? B.CALM : 1;
  function today() { var d = new Date(); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  s.present = save.n > 0 && save.day > 0 && save.day !== today(); s.prize = null; if (!s.present) save.day = today(); // one gift on a new day; it waits, and missing days costs nothing
  s.n = save.n; s.save = save; function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function owned(kind) { var o = ALL[kind].slice(0, B.START); B.UNLOCK.slice(0, save.got).forEach(function (u) { if (u[0] === kind) o.push(u[1]); }); return o; }
  function coming() { return B.UNLOCK[save.got] || null; }
  function who(n) { return n % A.WHO.length; }
  function wishFor(n) { if (B.WISHES[n]) return B.WISHES[n]; var w = { color: pick(owned('color')), horns: pick(owned('horns')), outfit: pick(owned('outfit')) }, u = B.UNLOCK[save.got - 1]; if (u && n <= B.UNLOCK.length) w[u[0]] = u[1]; return w; }
  function area(x, y) { return Math.min(B.COLS - 1, Math.max(0, Math.floor((x - X.x) / X.w * B.COLS))) + B.COLS * Math.min(B.ROWS - 1, Math.max(0, Math.floor((y - X.y) / X.h * B.ROWS))); }
  function between(r) { return r[0] + rnd() * (r[1] - r[0]); }
  function cx(i) { return X.x + (i % GW + 0.5) * B.CELL; } function cy(i) { return X.y + (Math.floor(i / GW) + 0.5) * B.CELL; }
  function fur() { return B.COLORS[s.look.color] || (s.gold ? B.GOLD.FUR : s.M.fur); }
  function paint() { wipe(s.body); A.body(s.body.g, s.M, fur(), s.look.outfit); }
  function pick(o) { return o[Math.floor(rnd() * o.length)]; }

  function customer() {
    var w = wishFor(s.n); s.wish = w; s.who = who(s.n); s.M = A.WHO[s.who]; s.gift = null; s.saved = false; s.album = false; s.look = { color: null, horns: null, outfit: null }; s.mode = 'walk'; s.t = 0; s.tool = 0; s.idle = 0; s.touched = false; s.stars = 0; s.paid = 0; s.dye = 1; s.shines = []; s.wait = 0; s.steps = 0; s.after = null; s.jump = 0; s.used = {}; s.adNote = 0; s.order = plan(s.n); s.grab = null; s.ep = null; s.bare = null; s.boon = s.boonT = 0; s.eps = TP.plan(s.who, s.order); s.swing = 0; s.shake = 0; s.tickle = 0; s.belly = 0; s.lastTickle = -9; s.act = []; s.hop = 0; s.sneezed = false; s.gold = s.n === B.GOLD.FIRST || s.n > B.GOLD.FIRST && rnd() < B.GOLD.CHANCE; s.extra = []; s.extraShown = 0; s.duck = null; s.rush = 0;
    paint(); TP.prepare(s); dirty(); s.hair = []; if (has('clipper')) hairy(); s.things = {}; ['bugs', 'pull', 'slime', 'crack'].forEach(function (k) { if (has(k)) s.things[k] = stick(k); }); s.zoom = 0; s.mouth = has('teeth') ? jaws() : []; if (has('teeth')) s.things.teeth = s.mouth.slice(); begin(0); s.before = MM.Render.photo(); s.wishPic = MM.Render.wish(w, s.M); s.cards = MM.Render.cards(s.M); au.play('grumble');
  }
  function plan(n) { var P = B.PLAN; return P[n < P.length ? n : B.AGAIN + (n - P.length) % (P.length - B.AGAIN)]; }
  function has(k) { return s.order.indexOf(k) >= 0; }
  function pending(k) { return s.order.indexOf(k) >= s.tool; } // is this job still to be done, or being done now?
  function stick(k) { // spread the stuck things over the body, clear of eyes and mouth and of each other
    var T = B.TOOLS[k], M = s.M, o = [], top = M.line[0][1], tries = 0, kinds = B.JUNK.slice().sort(function () { return rnd() - 0.5; });
    while (o.length < T.n && tries++ < 4000) {
      var slack = 1 - tries / 5000, y = top + 34 + rnd() * (262 - top), w = A.half(M, y) - T.r * 0.45, x = (rnd() * 2 - 1) * w, r = T.r * (0.82 + rnd() * 0.36); if (w < 10) continue;
      if (M.eyes.some(function (e) { return Math.hypot(e[0] - x, e[1] - y) < e[2] + r * (0.55 + 0.45 * slack); }) || Math.abs(x) < M.mouth[1] + r * 0.7 && Math.abs(y - M.mouth[0] - 8) < 26 + r * 0.6 * slack) continue;
      if (o.some(function (q) { return Math.hypot(q.x - x, q.y - y) < (q.r + r) * (0.55 + 0.6 * slack); })) continue;
      o.push({ x: x, y: y, r: r, a: (rnd() - 0.5) * 1.4, kind: kinds[o.length % kinds.length], seed: 1 + rnd() * 999, hits: 0, loose: 0, dx: 0, dy: 0, wob: 0, c: B.BUGS[o.length % B.BUGS.length], rest: 0.4 + rnd() * 1.5, air: 1, lift: 0 });
    }
    return o;
  }
  function dirty() {
    var g = s.mud.g, i, k; wipe(s.mud); wipe(s.foam); var spots = []; for (i = 0; i < B.MUD.BLOBS; i++) { var p = [X.x + 60 + rnd() * (X.w - 120), -300 + rnd() * 620, between(B.MUD.R)]; spots.push(p); }
    [['#4f3826', 1.07], ['#6f4e31', 1], ['#7f5b39', 0.8]].forEach(function (c) { g.fillStyle = c[0]; spots.forEach(function (p) { g.beginPath(); for (k = 0; k < 18; k++) { var a = k / 18 * Math.PI * 2, r = p[2] * c[1] * (0.86 + 0.14 * Math.sin(a * 3 + p[0]) + 0.08 * Math.sin(a * 5 + p[1])); g.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); } g.fill(); }); });
    var runs = spots.filter(function (p) { return p[2] > 55 && rnd() < B.MUD.DRIP; }).map(function (p) { return [p[0] + (rnd() - 0.5) * p[2], p[1] + p[2] * 0.6, between(B.MUD.DRIP_W), p[2] * 0.3 + between(B.MUD.DRIP_L)]; });
    [['#4f3826', 6, 16], ['#7a5636', 0, -6]].forEach(function (c) { g.strokeStyle = c[0]; g.lineCap = 'round'; runs.forEach(function (p) { g.lineWidth = p[2] * 2 + c[1]; g.beginPath(); g.moveTo(p[0], p[1] + c[2]); g.lineTo(p[0], p[1] + p[3]); g.stroke(); }); });
    g.strokeStyle = 'rgba(255,222,176,.3)'; spots.forEach(function (p) { if (p[2] < 50) return; g.lineWidth = p[2] * 0.11; g.beginPath(); g.arc(p[0], p[1], p[2] * 0.62, 3.7, 4.6); g.stroke(); }); runs.forEach(function (p) { g.lineWidth = 4; g.beginPath(); g.moveTo(p[0] - p[2] * 0.35, p[1] + p[3] * 0.4); g.lineTo(p[0] - p[2] * 0.35, p[1] + p[3] - 4); g.stroke(); });
    for (i = 0; i < 260; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(52,34,22,.5)' : 'rgba(160,120,78,.55)'; g.beginPath(); g.arc(X.x + rnd() * X.w, -300 + rnd() * 620, 2 + rnd() * 7, 0, 7); g.fill(); }
    g.save(); g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.body.c, 0, 0, s.mud.c.width, s.mud.c.height); g.restore();
    probe = probe || document.createElement('canvas').getContext('2d', { willReadFrequently: true }); probe.canvas.width = s.mud.c.width; probe.canvas.height = s.mud.c.height; probe.drawImage(s.mud.c, 0, 0); // read from a copy: a canvas that is read from is moved off the graphics card and stays slow
    var d = probe.getImageData(0, 0, s.mud.c.width, s.mud.c.height).data; s.cell = { sponge: new Float32Array(GW * GH), shower: new Float32Array(GW * GH) };
    for (i = 0; i < GW * GH; i++) { var x = Math.floor((cx(i) - X.x) * B.SOFT), y = Math.floor((cy(i) - X.y) * B.SOFT); s.cell.sponge[i] = (d[(y * s.mud.c.width + x) * 4 + 3] || 0) / 255; }
  }
  function hairy() {
    var M = s.M, L = M.line, H = B.HAIR, i; s.hair = [];
    function add(x, y, a, len, front) { s.hair.push({ x: x, y: y, a: a, len: len, w: between(H.W), bend: (rnd() - 0.5) * 26, l: -14 + rnd() * 12, ph: rnd() * 6, area: area(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5), front: front }); }
    for (i = 0; i < L.length; i += H.EDGE_EVERY) { var n = A.normal(M, i); if (n[1] > 0.75) continue; add(L[i][0] - n[0] * 16, L[i][1] - n[1] * 16, Math.atan2(n[1] + 0.5, n[0] + (rnd() - 0.5) * 0.4), between(H.LEN), false); }
    for (i = 0; i < H.INNER; i++) { var y = M.neck + rnd() * 200, w = A.half(M, y) - 30; add((rnd() * 2 - 1) * w, y, Math.PI / 2 + (rnd() - 0.5) * 0.7, between(H.LEN) * 0.8, false); }
    var e = M.eyes, x0 = e[0][0] - e[0][2], x1 = e[e.length - 1][0] + e[e.length - 1][2], top = Math.min.apply(null, e.map(function (q) { return q[1] - q[2]; }));
    for (i = 0; i < H.FRINGE; i++) add(x0 + (x1 - x0) * i / (H.FRINGE - 1), top - 34 + rnd() * 10, Math.PI / 2 + (i / (H.FRINGE - 1) - 0.5) * 0.5, between(H.LEN) * 0.95, true);
  }
  function begin(i) { // take up the next tool
    if (s.order[i] === 'sponge' && s.n === B.FREE_SUPER) { s.used.super = true; if (s.mode === 'work') au.play('bling'); }
    s.tool = i; s.idle = 0; s.touched = false; s.areas = []; for (var k = 0; k < B.COLS * B.ROWS; k++) s.areas.push({ start: 0, left: 0, done: false, fade: 0 }); s.doneAreas = 0; s.grab = null; var t = s.order[i]; if (t === 'style' || s.things[t]) { s.total = s.things[t] ? s.things[t].length : 0; return; }
    count(); s.areas.forEach(function (a) { a.start = a.left; if (a.start < (t === 'clipper' ? 1 : 2)) { a.done = true; a.fade = B.FADE; } });
  }
  function count() { var t = s.order[s.tool], c = s.cell[t], i; s.areas.forEach(function (a) { a.left = 0; }); if (t === 'clipper') s.hair.forEach(function (h) { s.areas[h.area].left++; }); else for (i = 0; i < c.length; i++) if (c[i] > B.MUD.EMPTY) s.areas[area(cx(i), cy(i))].left += c[i]; }
  function busy() { return s.ep && !s.ep.over; } // it has a temper: the tools wait until it is treated right
  function progress() { var a = 0, b = 0, th = s.things[s.order[s.tool]]; if (th && s.order[s.tool] === 'teeth') return 1 - s.mouth.reduce(function (z, q) { return z + q.dirt; }, 0) / s.mouth.length; if (th) return s.total ? 1 - th.length / s.total : 1; if (s.order[s.tool] === 'style') return (!!s.look.color + !!s.look.horns + !!s.look.outfit) / 3; s.areas.forEach(function (q) { a += q.start; if (!q.done) b += Math.min(q.left, q.start); }); return a ? 1 - b / a : 1; }
  function mood() { var m = 0, all = 0; if (s.mode === 'done' || s.free) return 1; s.order.forEach(function (t, i) { all += B.MOOD[t]; m += B.MOOD[t] * (i < s.tool ? 1 : i === s.tool ? progress() : 0); }); return m / all; }
  // ---- things to pull off and crusts to break
  function nearest(x, y) { var t = s.order[s.tool], T = B.TOOLS[t], best = null, v = 1e9; (s.things[t] || []).forEach(function (q) { var d = Math.hypot(q.x - x, q.y - q.lift - y) - q.r; if (d < T.grab && d < v) { v = d; best = q; } }); return best; }
  function gone(q) { // one thing off: count it, sparkle, and be done when it was the last
    var t = s.order[s.tool], L = s.things[t]; L.splice(L.indexOf(q), 1); s.idle = 0; s.touched = true; au.play('area', s.doneAreas++); s.shines.push({ x: q.x, y: q.y, t: 0 });
    for (var i = 0; i < 6; i++) part({ k: 'star', x: q.x + (rnd() - 0.5) * 120, y: q.y + (rnd() - 0.5) * 110, vx: (rnd() - 0.5) * 60, vy: -30 - rnd() * 60, g: 0, life: 0.4 + rnd() * 0.5, s: 8 + rnd() * 14 });
    if (!L.length) { s.wait = B.NEXT_TOOL; au.play('tool'); if (t === 'teeth') react(t); else au.play('giggle'); s.squashV += 2.2; }
  }
  function need(q) { return B.TOOLS[s.order[s.tool]].snap * (1 - q.loose); }
  function drag(x, y) {
    var q = s.grab, t = s.order[s.tool], i; q.dx = x - s.gx; q.dy = y - s.gy; s.idle = 0; if (Math.hypot(q.dx, q.dy) < need(q)) return; s.grab = null; var l = Math.hypot(q.dx, q.dy) || 1, ux = q.dx / l, uy = q.dy / l;
    if (t === 'pull') { au.play('pluck'); au.play('junk', q.kind); part({ k: 'junk', q: q, x: q.x + q.dx * 0.6, y: q.y + q.dy * 0.6, vx: ux * 420, vy: uy * 420 - 260, g: 1500, life: 1.1, vr: (rnd() - 0.5) * 14 }); for (i = 0; i < 6; i++) part({ k: 'tuft', x: q.x, y: q.y, vx: ux * 90 + (rnd() - 0.5) * 200, vy: -60 - rnd() * 120, g: 420, life: 0.8, s: 9 + rnd() * 8, r: rnd() * 6, vr: (rnd() - 0.5) * 8 }); }
    else { au.play('snap'); for (i = 0; i < 16; i++) { var f = rnd(); part({ k: 'goo', x: q.x + q.dx * f, y: q.y + q.dy * f, vx: ux * 260 * f + (rnd() - 0.5) * 240, vy: uy * 200 * f - rnd() * 200, g: 1100, life: 0.9, s: 5 + rnd() * 13 }); } part({ k: 'goo', x: q.x + q.dx, y: q.y + q.dy, vx: ux * 320, vy: uy * 320 - 160, g: 1300, life: 1, s: q.r * 0.62 }); }
    s.leanV -= ux * B.TUG.KICK * 200; s.squashV += 2.4; gone(q); react(t);
  }
  function tap(x, y) { // the hammer
    var T = B.TOOLS.crack, q = nearest(x, y), i; s.swing = 1; if (!q) return; s.idle = 0; s.touched = true; s.squashV = -1.1; s.leanV += (x > 0 ? -1 : 1) * 26; crack(q); s.last = q;
    for (i = 0; i < 5; i++) part({ k: 'crumb', x: x, y: y, c: '#c9a67c', vx: (rnd() - 0.5) * 320, vy: -80 - rnd() * 180, g: 1000, life: 0.7, s: 3 + rnd() * 6 });
    if (q.hits < T.hits) { au.play('crack'); return; } au.play('shatter');
    s.things.crack.forEach(function (o) { if (o !== q && o.hits < T.hits - 1 && Math.hypot(o.x - q.x, o.y - q.y) < T.shock) crack(o); });
    for (i = 0; i < 9; i++) { var a = i / 9 * 6.28 + rnd() * 0.5; part({ k: 'shard', x: q.x + Math.cos(a) * q.r * 0.5, y: q.y + Math.sin(a) * q.r * 0.5, vx: Math.cos(a) * (120 + rnd() * 190), vy: Math.sin(a) * 150 - 180 - rnd() * 120, g: 1300, life: 1.1, s: q.r * (0.24 + rnd() * 0.2), r: rnd() * 6, vr: (rnd() - 0.5) * 16 }); } gone(q); react('crack');
  }
  function jaws() { // five teeth above, five below, along the lips
    var m = B.MOUTH, o = []; for (var j = 0; j < 2; j++) for (var i = 0; i < 5; i++) { var x = (i - 2) * 82, e = m.RY * Math.sqrt(1 - Math.pow(x / (m.RX + 22), 2)), long = !j && (s.M.teeth === 'fangs' ? i === 1 || i === 3 : s.M.teeth === 'buck' && i === 2); o.push({ x: x, y: m.Y + (j ? e - 34 : 40 - e), r: 40, w: 76, h: long ? 108 : 84, low: !!j, sharp: long && s.M.teeth === 'fangs', dirt: 1, seed: 1 + rnd() * 99, dx: 0, dy: 0, lift: 0, wob: 0, hits: 0 }); } return o;
  }
  function brush(x, y) {
    var T = B.TOOLS.teeth, got = 0; s.things.teeth.slice().forEach(function (q) { var d = Math.hypot(q.x - x, q.y - y); if (d > T.r) return; q.dirt -= T.power * Math.min(1, 1.5 - d / T.r); got++; if (q.dirt <= 0.06) { q.dirt = 0; gone(q); } });
    if (got) { s.idle = 0; s.touched = true; } if (rnd() < 0.7) part({ k: 'bubble', x: x + (rnd() - 0.5) * 80, y: y + (rnd() - 0.5) * 60, vx: (rnd() - 0.5) * 90, vy: -30 - rnd() * 90, g: 60, life: 0.9, s: 6 + rnd() * 13 }); if (rnd() < 0.2) au.play('pop'); return 0;
  }
  function spot(q, far) { // a free place on the body for a bug to land
    var M = s.M, top = M.line[0][1], i, x, y; for (i = 0; i < 60; i++) { x = q.x + (rnd() * 2 - 1) * far; y = q.y + (rnd() * 2 - 1) * far; if (y < top + 30 || y > 255 || Math.abs(x) > A.half(M, y) - q.r || M.eyes.some(function (e) { return Math.hypot(e[0] - x, e[1] - y) < e[2] * 0.8 + q.r; })) continue; return [x, y]; } return [q.x, q.y];
  }
  function hop(q) { var T = B.TOOLS.bugs, p = spot(q, T.far); q.fx = q.x; q.fy = q.y; q.tx = p[0]; q.ty = p[1]; q.air = 0; q.rest = between(T.rest); if (s.order[s.tool] === 'bugs') au.play('hop'); }
  function crawl(dt) { var T = B.TOOLS.bugs; s.things.bugs.forEach(function (q) { if (q.air < 1) { q.air = Math.min(1, q.air + dt / T.air); q.x = q.fx + (q.tx - q.fx) * q.air; q.y = q.fy + (q.ty - q.fy) * q.air; q.lift = Math.sin(q.air * Math.PI) * T.high; } else if ((q.rest -= dt) <= 0) hop(q); }); }
  function swat(x, y) { // the net
    var q = nearest(x, y - 0), T = B.TOOLS.bugs; s.swing = 1; if (!q) { var near = s.things.bugs.slice().sort(function (a, b) { return Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y); })[0]; if (near && near.air >= 1 && Math.hypot(near.x - x, near.y - y) < T.far) hop(near); return; }
    au.play('pluck'); part({ k: 'bug', q: q, x: q.x, y: q.y - q.lift, vx: (rnd() - 0.5) * 80, vy: -420, g: 260, life: 0.9, vr: (rnd() - 0.5) * 12 }); s.squashV += 1; gone(q); react('bugs');
  }
  function crack(q) { q.hits++; q.wob = 1; }
  function react(k) { s.act = B.REACT[k].map(function (a) { return { k: a[0], len: a[1], t: 0 }; }); felt(); }
  function felt() { // the start of each face: the sound and the jolt that go with it
    var k = s.act[0].k, i; if (k === 'gasp' || k === 'chill' || k === 'breathe' || k === 'achoo' || k === 'bling' || k === 'ouch') au.play(k); if (k === 'laugh' || k === 'lick') { au.play('giggle'); s.squashV += 1.6; }
    if (k !== 'achoo') return; s.leanV += (rnd() < 0.5 ? -1 : 1) * B.SNEEZE.KICK; s.squashV += 3; for (i = 0; i < B.SNEEZE.TUFTS; i++) part({ k: i % 3 ? 'tuft' : 'fling', x: (rnd() - 0.5) * 60, y: s.M.mouth[0], vx: (rnd() - 0.5) * 900, vy: -120 + rnd() * 330, g: 500, life: 0.8, s: 6 + rnd() * 8, r: rnd() * 6, vr: (rnd() - 0.5) * 10 });
  }
  function feel(dt) { // play the faces one after the other
    var a = s.act[0], t = s.order[s.tool]; s.hop = 0; if (a) { a.t += dt; if (a.t >= a.len) { s.act.shift(); if (s.act.length) felt(); } }
    a = s.act[0]; if (a && a.k === 'gasp') s.hop = Math.sin(Math.min(1, a.t / a.len) * Math.PI) * B.GASP.HOP; if (a && a.k === 'chill') s.leanV += Math.sin(s.clock * B.CHILL.SPEED) * B.CHILL.LEAN * 60; if (a && a.k === 'laugh') s.leanV += Math.sin(s.clock * 30) * 26;
    if (s.mode === 'work' && t === 'bugs' && !a && s.clock % 1.6 < 0.5) s.leanV += Math.sin(s.clock * B.ITCH.SPEED) * B.ITCH.LEAN * 10;
    if (t === 'clipper' && s.mode === 'work' && !s.sneezed && !s.wait && !s.ep && progress() > B.SNEEZE.AT) { s.sneezed = true; react('sneeze'); }
  }
  function face() { // what the face does now, or null for the plain mood
    if (s.ep) return TP.face(s); var a = s.act[0], p = a ? a.t / a.len : 0, t = s.order[s.tool], on = s.mode === 'work' && !s.wait && s.ptr.down && s.touched;
    if (a) return { gasp: { wide: B.GASP.WIDE, mouth: 'o', size: 1.15 }, laugh: { shut: 1, joy: 1, open: 0.7 + 0.3 * Math.sin(s.clock * 34) }, chill: { wide: 1.14, mouth: 'grit', wobble: 6 * Math.sin(s.clock * 60) }, breathe: { shut: 1, squeeze: 1, mouth: 'o', size: 0.5 + p }, achoo: { shut: 1, squeeze: 1, joy: 0, mouth: 'o', size: 1.7 - p * 0.7 }, dizzy: { wide: 1.08, dizzy: 1 + s.clock % 7, mouth: 'tongue' }, ouch: { wide: 1.12, mouth: 'o', size: 0.7, tear: 0.1 + p }, lick: { shut: 1, joy: 1, mouth: 'tongue' }, bling: { wide: 1.1, joy: 1, open: 1 } }[a.k];
    if (s.grab) return t === 'slime' ? { wink: 1, mouth: 'tongue' } : { shut: 1, squeeze: 1, mouth: 'grit' }; if (on && t === 'shower') return { shut: 1, joy: 1, open: 0 }; if (on && t === 'clipper') return { wide: 1.08, mouth: 'grit' }; return null;
  }
  function giggle() { s.tickle = B.TICKLE.TIME; s.lastTickle = s.clock; s.belly = 0; au.play('giggle'); s.squashV += 2.4; }
  function poke(x, y) { // touching a clean monster tickles it
    if (Math.abs(x) > A.half(s.M, Math.max(s.M.line[0][1] + 10, Math.min(280, y))) || y < s.M.line[0][1] - 20 || y > 320 || s.tickle > 0) return; giggle(); s.leanV += (x > 0 ? -1 : 1) * 60; for (var i = 0; i < 5; i++) part({ k: 'heart', x: x + (rnd() - 0.5) * 90, y: y + (rnd() - 0.5) * 50, vx: (rnd() - 0.5) * 70, vy: -110 - rnd() * 90, g: 30, life: 1.1, s: 13 + rnd() * 12 });
  }
  function part(p) { if (s.parts.length >= B.PARTS) s.parts.shift(); p.t = 0; p.r = p.r || 0; p.vr = p.vr || 0; s.parts.push(p); }

  // Stamps and bubbles are drawn once and copied after that: making a new gradient for every stamp froze the game while scrubbing fast. Speed check: node tests/speed.js
  function stampPic(size, paint) { var c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size / 2); return c; }
  var SOFT = stampPic(96, function (g, h) { var f = g.createRadialGradient(h, h, h * 0.35, h, h, h); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, h * 2, h * 2); }), foams = {}, BLOB = null, probe = null;
  function erase(l, x, y, r, p, tall) { var g = l.g; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = p; g.drawImage(SOFT, x - r, y - r, r * 2, r * 2 + (tall || 0)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  function takeOff(c, x, y, r, p, each) { var i0 = Math.max(0, Math.floor((x - r - X.x) / B.CELL)), i1 = Math.min(GW - 1, Math.floor((x + r - X.x) / B.CELL)), j0 = Math.max(0, Math.floor((y - r - X.y) / B.CELL)), j1 = Math.min(GH - 1, Math.floor((y + r - X.y) / B.CELL)), got = 0; for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) { var q = j * GW + i, ex, ey, d; if (!c[q]) continue; ex = cx(q) - x; ey = cy(q) - y; d = Math.sqrt(ex * ex + ey * ey) / r; if (d >= 1) continue; var a = c[q] * p * Math.min(1, (1 - d) / 0.65); c[q] -= a; got += a; if (each) each(q, a); } return got; }
  function bubble(x, y) { var g = s.foam.g, r = between(B.FOAM.R); if (x - r - 3 < X.x || x + r + 3 > X.x + X.w || y - r - 3 < X.y || y + r + 5 > X.y + X.h) return; var hue = s.used.super ? Math.round((y * 0.55 + 720) % 360 / 12) * 12 : -1, b = foams[hue] || (foams[hue] = foamPic(hue)), k = r / 24; g.drawImage(b, x - 28 * k, y - 28 * k, 56 * k, 56 * k); }
  function foamPic(hue) { return stampPic(84, function (g) { g.scale(1.5, 1.5); g.translate(28, 28); var r = 24; g.fillStyle = 'rgba(170,205,235,.55)'; g.beginPath(); g.arc(1.5, 3, r, 0, 7); g.fill(); g.fillStyle = hue < 0 ? 'rgba(250,253,255,.96)' : 'hsl(' + hue + ',95%,83%)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,215,245,.7)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 0.25, 0, 7); g.fill(); }); }
  function use(x, y, drip) { // one stamp of the tool
    if (busy()) return 0; var t = s.order[s.tool], T = B.TOOLS[t], got = 0, i; if (t === 'teeth') return brush(x, y); if (t === 'sponge' && s.used.super) T = { r: T.r * B.AD.SUPER_R, power: B.AD.SUPER_POWER };
    if (t === 'sponge') {
      got = takeOff(s.cell.sponge, x, y, T.r, T.power, function (q, a) { s.cell.shower[q] = Math.min(B.FOAM.MAX, s.cell.shower[q] + a); }); if (got > B.LEFT) erase(s.mud, x, y, T.r, T.power);
      if (got > 0.4) { for (i = 0; i < B.FOAM.PER_STAMP; i++) { var a = rnd() * 7, r = Math.sqrt(rnd()) * T.r * 0.7; bubble(x + Math.cos(a) * r, y + Math.sin(a) * r); } if (rnd() < 0.4) part({ k: 'crumb', x: x, y: y, vx: (rnd() - 0.5) * 260, vy: -60 - rnd() * 160, g: 900, life: 0.8, s: 4 + rnd() * 7 }); }
      if (rnd() < 0.35) part({ k: 'bubble', x: x + (rnd() - 0.5) * 80, y: y + (rnd() - 0.5) * 60, vx: (rnd() - 0.5) * 60, vy: -40 - rnd() * 70, g: -30, life: 1.4, s: 6 + rnd() * 13 }); if (rnd() < 0.25) au.play('pop');
    } else if (t === 'shower') {
      for (i = 0; i <= T.drip; i += T.drip / 2) { got += takeOff(s.cell.shower, x, y + i, T.r, drip || T.power); }
      if (got > B.LEFT) erase(s.foam, x, y, T.r, drip || T.power, T.drip);
      if (got > 0.4 && rnd() < 0.6) part({ k: 'bubble', x: x + (rnd() - 0.5) * 110, y: y + rnd() * 70, vx: (rnd() - 0.5) * 40, vy: 120 + rnd() * 160, g: 300, life: 0.8, s: 5 + rnd() * 9 });
    } else {
      s.hair = s.hair.filter(function (h) { var mx = h.x + Math.cos(h.a) * h.len * 0.5, my = h.y + Math.sin(h.a) * h.len * 0.5; if (Math.hypot(mx - x, my - y) > T.r && Math.hypot(h.x + Math.cos(h.a) * h.len - x, h.y + Math.sin(h.a) * h.len - y) > T.r * 0.7) return true; got++; part({ k: 'hair', x: h.x, y: h.y, h: h, vx: (rnd() - 0.5) * 170, vy: -120 - rnd() * 90, g: 760, life: 1.3, vr: (rnd() - 0.5) * 9 }); return false; }); if (got) au.play('snip');
    }
    if (got > 0.05) { s.idle = 0; if (!s.touched && B.REACT[t]) react(t); s.touched = true; } return got;
  }
  function melt(t, n, end) { // one round, uneven picture over the whole area and a bit beyond, so a finished area never shows its square edge
    var c = s.cell[t], F = B.MELT, O = F.OUT, w = X.w / B.COLS, h = X.h / B.ROWS, x = X.x + n % B.COLS * w, y = X.y + Math.floor(n / B.COLS) * h, g = (t === 'sponge' ? s.mud : s.foam).g;
    BLOB = BLOB || stampPic(Math.round(w + O * 2), function (q, m) { q.scale(1, m * 2 / (h + O * 2)); for (var a = 0; a <= w; a += F.STEP) for (var b = 0; b <= h; b += F.STEP) for (var k = 0; k < 3; k++) { var r = F.R[0] + (F.R[1] - F.R[0]) * (0.5 + 0.5 * Math.sin(a * 12.9 + b * 7.7)); q.drawImage(SOFT, O + a - r, O + b - r, r * 2, r * 2); } });
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = end ? 1 : F.POWER; g.drawImage(BLOB, x - O, y - O, w + O * 2, h + O * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (var q = 0; q < c.length; q++) { if (!c[q]) continue; var px = cx(q), py = cy(q), out = Math.max(x - px, px - x - w, y - py, py - y - h, 0); if (out >= O) continue; var a = area(px, py) === n && end ? c[q] : c[q] * F.POWER * Math.min(1, (1 - out / O) * F.HELP); c[q] -= a; if (t === 'sponge') s.cell.shower[q] = Math.min(B.FOAM.MAX, s.cell.shower[q] + a); }
  }
  function finishAreas(dt) {
    var t = s.order[s.tool], T = B.TOOLS[t], all = true, first = s.n === 0 && t === 'sponge'; if (!T || s.things[t]) return; count();
    if (first && !s.duck && s.doneAreas >= B.DUCK.AT) { s.duck = { t: 0, x: s.ptr.x, y: s.ptr.y, wob: 0 }; au.play('junk', 'duck'); au.play('pop'); if (!s.ep) react('pull'); }
    if (busy()) { all = false; first = false; } if (first) s.rush += dt; var real = s.areas.filter(function (a) { return a.start >= 2; }), help = first && s.doneAreas >= real.length * B.RUSH.AT && s.rush > B.RUSH.EVERY; if (help) s.rush = 0; if (s.boon > 0 && !busy() && (s.boonT -= dt) <= 0) { s.boon--; s.boonT = B.RUSH.EVERY; help = true; } // dirt that goes by itself after the right treatment
    s.areas.forEach(function (a, n) {
      if (!a.done && (help || a.left <= a.start * T.done)) { help = false;
        a.done = true; a.fade = 0; var x = X.x + (n % B.COLS + 0.5) * X.w / B.COLS, y = X.y + (Math.floor(n / B.COLS) + 0.5) * X.h / B.ROWS; au.play('area', s.doneAreas++); if (s.doneAreas === 3) au.play('giggle'); s.shines.push({ x: x, y: y, t: 0 }); for (var i = 0; i < 9; i++) part({ k: 'star', x: x + (rnd() - 0.5) * 170, y: y + (rnd() - 0.5) * 150, vx: (rnd() - 0.5) * 60, vy: -30 - rnd() * 60, g: 0, life: 0.5 + rnd() * 0.5, s: 9 + rnd() * 17 });
        if (t === 'sponge') s.cell.sponge.forEach(function (v, q) { if (v > 0.03 && area(cx(q), cy(q)) === n) { s.cell.shower[q] = B.FOAM.MAX; bubble(cx(q), cy(q)); } });
        if (t === 'clipper') s.hair = s.hair.filter(function (h) { if (h.area !== n) return true; part({ k: 'hair', x: h.x, y: h.y, h: h, vx: (rnd() - 0.5) * 120, vy: -60, g: 760, life: 1.2, vr: (rnd() - 0.5) * 8 }); return false; });
      }
      if (a.done && a.fade < B.FADE) { // the last bits go by themselves
        a.fade += dt; a.melt = (a.melt || 0) + 1; if (t !== 'clipper' && (a.melt % B.MELT.EVERY === 1 || a.fade >= B.FADE)) melt(t, n, a.fade >= B.FADE);
      }
      if (!a.done || a.fade < B.FADE) all = false;
    });
    if (all && !s.wait) { au.play('tool'); s.squashV += 2.2; s.wait = B.NEXT_TOOL; if (t === 'shower') { s.shake = B.SHAKE.TIME; s.wait += B.SHAKE.TIME * 0.7; au.play('shake'); } }
  }
  function offer(k) { // may this ad button show now?
    if (s.free || s.n < B.AD.FROM || s.used[k] || !MM.Y8.canAd()) return false;
    if (k === 'super') return s.mode === 'work' && s.order[s.tool] === 'sponge' && !s.wait && !s.ep;
    if (k === 'item') return s.mode === 'work' && s.order[s.tool] === 'style' && !!coming(); // the next new thing, early
    return s.mode === 'done' && s.stars < 3 && s.starsShown >= 3; // 'retry'
  }
  function watch(k) { // paid only when the ad was seen to the end, and only for the monster it was watched for
    if (!offer(k)) return; var n = s.n; s.ptr.down = false; MM.Stats.ad('click', k);
    MM.Y8.ad('reward', k, function (paid) {
      s.idle = 0; if (!paid) { s.adNote = B.AD.NOTE; au.play('miss'); return; } if (s.n !== n) return; s.used[k] = true; MM.Stats.ad('paid', k); au.play('tool');
      if (k === 'item') { var c = coming(); if (c) { save.got++; store(); choose(c[0], c[1]); } } if (k === 'retry' && s.mode === 'done') { s.mode = 'work'; s.t = 0; s.jump = 0; s.parts = []; }
    });
  }
  function hint() { // where the pointing hand should work, or null
    var H = B.HINT; if (s.mode !== 'work') return null; if (s.ep) return TP.hint(s); if (s.wait) return null; var t = s.order[s.tool];
    if (t === 'style') { if (s.free || s.idle < H.STYLE) return null; var k = ['color', 'horns', 'outfit'].filter(function (k) { return s.look[k] !== s.wish[k]; })[0]; return k ? { card: [k, s.wish[k]] } : { done: true }; }
    if (s.ptr.down && s.touched || s.idle < (s.touched ? H.IDLE : H.FIRST)) return null;
    if (s.things[t]) { var q = s.things[t].slice().sort(function (a, b) { return b.hits - a.hits || a.seed - b.seed; })[0]; return q ? t === 'crack' || t === 'bugs' ? { x: q.x, y: q.y - q.lift, tap: true } : t === 'teeth' ? { x: q.x, y: q.y } : { x: q.x, y: q.y, far: need(q) * 1.12, dx: (q.x < 0 ? -1 : 1) * need(q) * 1.05, dy: need(q) * (q.y > 60 ? -0.35 : 0.35) } : null; }
    var best = -1, v = 0; s.areas.forEach(function (a, i) { if (!a.done && a.left > v) { v = a.left; best = i; } }); if (best < 0) return null;
    if (t === 'clipper') { var hs = s.hair.filter(function (h) { return h.area === best; }), h = hs[0]; return { x: h.x + Math.cos(h.a) * h.len * 0.5, y: h.y + Math.sin(h.a) * h.len * 0.5 }; }
    var c = s.cell[t], w = -1, at = 0, i, j, k, z; for (i = 0; i < c.length; i++) if (c[i] > B.MUD.EMPTY && area(cx(i), cy(i)) === best) { z = c[i]; for (j = -2; j < 3; j++) for (k = -2; k < 3; k++) z += c[i + j * GW + k] || 0; if (z > w) { w = z; at = i; } } return { x: cx(at), y: cy(at) }; // the dirtiest spot, never a clean one in the middle of the dirt
  }
  function choose(kind, v) {
    if (s.mode !== 'work' || s.order[s.tool] !== 'style' || s.look[kind] === v || owned(kind).indexOf(v) < 0) return; s.idle = 0;
    if (kind === 'color') { wipe(s.old); s.old.g.save(); s.old.g.setTransform(1, 0, 0, 1, 0, 0); s.old.g.drawImage(s.body.c, 0, 0); s.old.g.restore(); s.dye = 0; au.play('dye'); } else au.play('pick');
    s.look[kind] = v; if (kind !== 'horns') paint(); s.squashV += 2.6; for (var i = 0; i < 12; i++) part({ k: 'star', x: (rnd() - 0.5) * 360, y: (kind === 'horns' ? -240 : 40) + (rnd() - 0.5) * 160, vx: 0, vy: -50, g: 0, life: 0.6, s: 9 + rnd() * 14 });
  }
  function ready() { return s.mode === 'work' && s.order[s.tool] === 'style' && s.look.color && s.look.horns && s.look.outfit; }
  // ---- dressing up a monster from the album: the one being cleaned is put aside and comes back untouched
  var aside = null, spare = null;
  function dress(i) {
    var l = save.album[i]; if (!l || s.free) return; aside = Object.assign({}, s); spare = spare || [layer(), layer()];
    s.body = spare[0]; s.old = spare[1]; s.free = true; s.ep = null; s.gold = false; s.iris = 0; s.album = false; s.who = i; s.M = A.WHO[i]; s.look = { color: l.color, horns: l.horns, outfit: l.outfit }; s.order = ['style']; s.tool = 0; s.things = {}; s.areas = []; s.hair = []; s.parts = []; s.shines = []; s.mode = 'work'; s.t = 0; s.idle = 0; s.wait = 0; s.shake = 0; s.dye = 1; s.jump = 0; s.gift = null; s.grab = null; s.zoom = 0; s.tickle = 0; s.act = []; s.hop = 0; s.cards = MM.Render.cards(s.M); paint(); au.play('giggle');
  }
  function undress() { var l = s.look, a = save.album[s.who], clock = s.clock, ptr = s.ptr; a.color = l.color; a.horns = l.horns; a.outfit = l.outfit; store(); Object.assign(s, aside); s.free = false; s.clock = clock; s.ptr = ptr; aside = null; s.album = true; au.play('photo'); au.play('happy'); }
  function finish() { if (!ready()) return; if (s.free) { undress(); return; } s.dye = 1; s.hits = ['color', 'horns', 'outfit'].map(function (k) { return s.look[k] === s.wish[k]; }); s.stars = Math.max(1, s.hits.filter(Boolean).length); s.mode = 'done'; s.t = 0; s.starsShown = 0; s.after = MM.Render.photo(); au.play('photo'); au.play('happy'); s.served++;
    if (!s.saved) { if (s.gold) s.extra.push(['gold', B.GOLD.STARS]); s.extra.forEach(function (e) { save.stars += e[1]; }); }
    save.stars += Math.max(0, s.stars - s.paid); s.paid = Math.max(s.paid, s.stars); // every star ever earned; a second try only adds the extra ones
    var l = s.look, old = save.album[s.who]; save.album[s.who] = { color: l.color, horns: l.horns, outfit: l.outfit, stars: Math.max(s.stars, old ? old.stars : 0), gold: s.gold || !!(old && old.gold) };
    if (!s.saved) { s.saved = true; save.n = s.n + 1; s.gift = coming(); if (s.gift) save.got++; } store(); for (var i = 0; i < 70; i++) part({ k: 'confetti', x: (rnd() - 0.5) * 700, y: -420 - rnd() * 300, vx: (rnd() - 0.5) * 90, vy: 120 + rnd() * 120, g: 120, life: 3.2, s: 10 + rnd() * 9, c: pick(['#ff5f7e', '#ffd34f', '#4fc3ff', '#7ddf64', '#b47bff']), r: rnd() * 6, vr: (rnd() - 0.5) * 9 }); }
  function squeak() { if (s.duck && s.duck.t >= B.DUCK.FLY) { s.duck.wob = 1; au.play('junk', 'duck'); } }
  function open() { // the daily gift: the next new thing, or stars when everything is unlocked
    if (!s.present) return; s.present = false; save.day = today(); var c = coming(); if (c) save.got++; else save.stars += B.DAILY; s.prize = { what: c, t: 0 }; store(); au.play('tool'); au.play('happy');
  }
  // the start screen: nobody works there, but the monster looks around, and a tap makes it react
  function rest(dt) { var J = B.JIGGLE; s.clock += dt; s.iris = 1; s.leanV += (-s.lean * J.K - s.leanV * J.D) * dt; s.lean += s.leanV * dt; s.squashV += (-s.squash * J.K - s.squashV * J.D * 0.8) * dt; s.squash += s.squashV * dt; s.hop = 0; var a = s.act[0]; if (a) { a.t += dt; if (a.k === 'gasp') s.hop = Math.sin(Math.min(1, a.t / a.len) * Math.PI) * B.GASP.HOP; if (a.k === 'laugh') s.leanV += Math.sin(s.clock * 30) * 26; if (a.t >= a.len) { s.act.shift(); if (s.act.length) felt(); } } }
  function boo() { if (!s.act.length) react(pick(['sponge', 'crack', 'pull', 'bugs'])); }
  function next() { if (s.mode === 'done' && s.t > B.PHOTO) { s.n++; customer(); s.iris = 0; } }

  function move(x, y) { // pointer in monster units
    var p = s.ptr, dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), t = s.order[s.tool], T = B.TOOLS[t]; if (busy() && s.mode === 'work') { TP.move(s, x, y, p.in ? d : 0); p.x = x; p.y = y; p.in = true; return; }
    if (p.in && p.down && s.mode === 'work' && T && T.gap && !s.wait) { p.far = (p.far || 0) + d; var n = Math.floor(p.far / T.gap); p.far -= n * T.gap; for (var i = 1; i <= n; i++) if (use(p.x + dx * i / n, p.y + dy * i / n)) { s.leanV += Math.max(-9, Math.min(9, dx / n)) * B.JIGGLE.PUSH; } p.speed = (p.speed || 0) + d; }
    if (p.in && p.down && s.grab) { p.x = x; p.y = y; drag(x, y); }
    if (p.in && p.down && t === 'sponge' && Math.hypot((x - s.M.belly[0]) / s.M.belly[2], (y - s.M.belly[1]) / s.M.belly[3]) < 1) { s.belly += d; if (s.belly > B.TICKLE.FAR && s.clock - s.lastTickle > B.TICKLE.GAP) giggle(); }
    if (!p.down && s.mode === 'work' && s.things[t] && t !== 'teeth') { var o = nearest(x, y); if (o && o !== s.over) o.wob = 0.45; s.over = o; } // it stirs under the pointer
    p.x = x; p.y = y; p.in = true;
  }
  function down(x, y) { au.init(); move(x, y); s.ptr.down = true; var T = B.TOOLS[s.order[s.tool]]; if (s.mode !== 'work') return; if (busy()) { TP.down(s, x, y); return; } if (s.wait) return; if (!T) { poke(x, y); return; } if (T.gap) { use(x, y); return; } if (s.order[s.tool] === 'bugs') { swat(x, y); return; } if (s.order[s.tool] === 'crack') { tap(x, y); return; } s.grab = nearest(x, y); if (s.grab) { s.gx = x - s.grab.dx; s.gy = y - s.grab.dy; s.touched = true; } }
  function up() { s.ptr.down = false; TP.up(s); if (s.grab) { s.grab.loose = Math.min(0.85, s.grab.loose + B.TOOLS[s.order[s.tool]].loose); s.grab.wob = 1; s.grab = null; } }
  function step(dt) {
    var J = B.JIGGLE, p = s.ptr, t = s.order[s.tool]; s.clock += dt; s.iris = Math.min(1, s.iris + dt / B.IRIS); s.adNote = Math.max(0, s.adNote - dt); if (s.duck) { s.duck.t += dt; s.duck.wob = Math.max(0, s.duck.wob - dt * 2.5); } if (s.prize && (s.prize.t += dt) > B.PRIZE) s.prize = null; s.t += dt; s.idle += dt;
    s.leanV += (-s.lean * J.K - s.leanV * J.D) * dt; s.lean = Math.max(-J.MAX * calm, Math.min(J.MAX * calm, s.lean + s.leanV * dt)); s.squashV += (-s.squash * J.K - s.squashV * J.D * 0.8) * dt; s.squash += s.squashV * dt;
    if (s.dye < 1) s.dye = Math.min(1, s.dye + dt / B.DYE);
    var v = Math.min(1, (p.speed || 0) / dt / B.SOUND.FULL_SPEED); p.speed = 0; s.work = (s.work || 0) + (v - (s.work || 0)) * 0.25; var on = p.down && s.mode === 'work' && !s.wait && !busy(), q = s.grab; au.work(t === 'teeth' ? 'sponge' : t, t === 'slime' ? q ? 0.25 + 0.75 * Math.min(1, Math.hypot(q.dx, q.dy) / need(q)) : 0 : on ? (t === 'sponge' || t === 'teeth' ? s.work : 0.6 + s.work * 0.4) : 0);
    if (q) s.leanV += Math.max(-B.TUG.MAX, Math.min(B.TUG.MAX, q.dx)) * B.TUG.LEAN * dt * (t === 'pull' ? 14 : 9);
    if (s.things[t]) s.things[t].forEach(function (o) { o.wob = Math.max(0, o.wob - dt * 2.4); if (o !== s.grab) { var f = Math.exp(-B.TUG.BACK * dt); o.dx *= f; o.dy *= f; } }); s.zoom = Math.max(0, Math.min(1, s.zoom + (t === 'teeth' && s.mode === 'work' ? dt : -dt) / B.ZOOM)); s.swing = Math.max(0, s.swing - dt * 7); s.tickle = Math.max(0, s.tickle - dt); feel(dt); if (s.mode === 'work') TP.step(s, dt);
    if (s.things.bugs && s.mode === 'work') crawl(dt);
    if (s.shake > 0) { s.shake = Math.max(0, s.shake - dt); s.lean = Math.sin(s.clock * B.SHAKE.SPEED) * B.SHAKE.LEAN * calm * Math.min(1, s.shake * 3); s.leanV = 0; for (var e = 0; e < B.SHAKE.DROPS; e++) { var sy = s.M.line[0][1] + rnd() * 500, sd = rnd() < 0.5 ? -1 : 1; part({ k: 'fling', x: sd * A.half(s.M, sy), y: sy, vx: sd * (250 + rnd() * 420), vy: -220 + rnd() * 260, g: 900, life: 0.55, s: 4 + rnd() * 6 }); } }
    if (on && t === 'shower') { use(p.x, p.y, B.TOOLS.shower.still); for (var k = 0; k < 2; k++) part({ k: 'drop', x: p.x + (rnd() - 0.5) * 84, y: p.y - 40, vx: (rnd() - 0.5) * 50, vy: 520 + rnd() * 160, g: 500, life: 0.32, s: 3 + rnd() * 3 }); }
    if (s.mode === 'walk') { var st = Math.floor(s.t / B.WALK * 4); if (st > s.steps) { s.steps = st; au.play('step'); s.squashV -= 0.9; } if (s.t >= B.WALK) { s.mode = 'work'; s.t = 0; s.idle = 0; au.play('grumble'); } }
    if (s.mode === 'work') { finishAreas(dt); if (s.wait) { s.wait -= dt; if (s.wait <= 0) { s.wait = 0; if (s.order[s.tool] === 'sponge') wipe(s.mud); else if (s.order[s.tool] === 'shower') wipe(s.foam); begin(s.tool + 1); } } }
    if (s.mode === 'done' && s.starsShown >= 3 && s.extraShown < s.extra.length && s.t > B.PHOTO + 1.1 + s.extraShown * B.EXTRA) { s.extraShown++; au.play('bling'); }
    if (s.mode === 'done') { var show = Math.min(3, Math.floor((s.t - B.PHOTO) / 0.35) + 1); while (s.starsShown < show) { au.play(s.starsShown < s.stars ? 'star' : 'miss', s.starsShown); s.starsShown++; } var db = s.t / B.PHOTO * 5; s.jump = s.t < B.PHOTO ? Math.abs(Math.sin(db * Math.PI)) * 74 : 0; s.sway = s.t < B.PHOTO ? Math.sin(db * Math.PI) * 0.13 : 0; if (s.t < B.PHOTO && Math.floor(db) !== s.beat) { s.beat = Math.floor(db); s.squashV += 2; if (s.beat) au.play('step'); } }
    if (s.mode === 'work' && !s.shake && !pending('shower') && t !== 'teeth' && rnd() < B.TWINKLE * dt) { var ty = s.M.line[0][1] + 20 + rnd() * 480; part({ k: 'star', x: (rnd() * 2 - 1) * A.half(s.M, Math.min(275, ty)), y: ty, vx: 0, vy: -12, g: 0, life: 0.8, s: 10 + rnd() * 12 }); }
    if (s.gold && s.mode !== 'done' && rnd() < B.GOLD.GLINT * dt) part({ k: 'star', x: (rnd() * 2 - 1) * 260, y: s.M.line[0][1] + rnd() * 520, vx: 0, vy: -20, g: 0, life: 0.7, s: 9 + rnd() * 10 });
    if (s.mode === 'done' && s.t < B.PHOTO && rnd() < 7 * dt) part({ k: 'note', x: (rnd() < 0.5 ? -1 : 1) * (190 + rnd() * 90), y: -60 - rnd() * 160, vx: (rnd() - 0.5) * 60, vy: -110, g: 0, life: 1.3, s: 20 + rnd() * 10, r: (rnd() - 0.5) * 0.5, c: pick(['#ff5f7e', '#5478ea', '#ffb52e', '#58c47a']) });
    s.parts = s.parts.filter(function (q) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; return q.t < q.life; }); s.shines = s.shines.filter(function (q) { q.t += dt; return q.t < 0.7; });
  }
  TP.setup({ layer: layer, wipe: wipe, fur: fur, progress: progress, part: part, store: store, pending: pending, K: K });
  return { s: s, start: customer, step: step, rest: rest, boo: boo, move: move, down: down, up: up, choose: choose, ready: ready, offer: offer, watch: watch, finish: finish, next: next, open: open, squeak: squeak, owned: owned, coming: coming, who: who, pending: pending, need: need, dress: dress, album: function (on) { s.album = on; s.idle = 0; s.ptr.down = false; }, progress: progress, mood: mood, face: face, hint: hint, fur: fur, K: B.SOFT };
})();

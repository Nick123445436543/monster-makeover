// The rules: customers, tools, dirt, hair, choices, score, input. Drawing is in render.js.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Game = (function () {
  'use strict';
  var B = MM.BAL, X = B.BOX, A = MM.Art, au = MM.Audio, K = 1.5, GW = Math.ceil(X.w / B.CELL), GH = Math.ceil(X.h / B.CELL), rnd = Math.random;
  function layer() { var c = document.createElement('canvas'); c.width = X.w * K; c.height = X.h * K; var g = c.getContext('2d'); g.setTransform(K, 0, 0, K, -X.x * K, -X.y * K); return { c: c, g: g }; }
  function wipe(l) { l.g.save(); l.g.setTransform(1, 0, 0, 1, 0, 0); l.g.clearRect(0, 0, l.c.width, l.c.height); l.g.restore(); }
  var s = { n: 0, mode: 'walk', t: 0, clock: 0, parts: [], served: 0, body: layer(), old: layer(), mud: layer(), foam: layer(), before: null, after: null, ptr: { x: 0, y: 0, in: false, down: false }, lean: 0, leanV: 0, squash: 0, squashV: 0 };
  // what lasts: monsters done, things unlocked, and the look of every monster in the album
  var KEY = 'monstermakeover_save_v1', ALL = { color: Object.keys(B.COLORS), horns: B.HORNS, outfit: B.OUTFITS }, save = { n: 0, got: 0, album: {} };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.album && o.n >= 0 && o.got >= 0) save = o; } catch (e) {}
  s.n = save.n; s.save = save; function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function owned(kind) { var o = ALL[kind].slice(0, B.START); B.UNLOCK.slice(0, save.got).forEach(function (u) { if (u[0] === kind) o.push(u[1]); }); return o; }
  function coming() { return B.UNLOCK[save.got] || null; }
  function who(n) { return n % A.WHO.length; }
  function wishFor(n) { if (B.WISHES[n]) return B.WISHES[n]; var w = { color: pick(owned('color')), horns: pick(owned('horns')), outfit: pick(owned('outfit')) }, u = B.UNLOCK[save.got - 1]; if (u && n <= B.UNLOCK.length) w[u[0]] = u[1]; return w; }
  function area(x, y) { return Math.min(B.COLS - 1, Math.max(0, Math.floor((x - X.x) / X.w * B.COLS))) + B.COLS * Math.min(B.ROWS - 1, Math.max(0, Math.floor((y - X.y) / X.h * B.ROWS))); }
  function between(r) { return r[0] + rnd() * (r[1] - r[0]); }
  function cx(i) { return X.x + (i % GW + 0.5) * B.CELL; } function cy(i) { return X.y + (Math.floor(i / GW) + 0.5) * B.CELL; }
  function fur() { return B.COLORS[s.look.color] || s.M.fur; }
  function paint() { wipe(s.body); A.body(s.body.g, s.M, fur(), s.look.outfit); }
  function pick(o) { return o[Math.floor(rnd() * o.length)]; }

  function customer() {
    var w = wishFor(s.n); s.wish = w; s.who = who(s.n); s.M = A.WHO[s.who]; s.gift = null; s.saved = false; s.album = false; s.look = { color: null, horns: null, outfit: null }; s.mode = 'walk'; s.t = 0; s.tool = 0; s.idle = 0; s.touched = false; s.stars = 0; s.dye = 1; s.shines = []; s.wait = 0; s.steps = 0; s.after = null; s.jump = 0; s.peeks = B.PEEKS; s.peek = 0; s.flip = 0; s.hid = false; s.used = {}; s.known = false; s.adNote = 0;
    paint(); dirty(); hairy(); begin(0); s.before = MM.Render.photo(); s.wishPic = MM.Render.wish(w, s.M); s.cards = MM.Render.cards(s.M); au.play('grumble');
  }
  function dirty() {
    var g = s.mud.g, i, k; wipe(s.mud); wipe(s.foam); var spots = []; for (i = 0; i < B.MUD.BLOBS; i++) { var p = [X.x + 60 + rnd() * (X.w - 120), -300 + rnd() * 620, between(B.MUD.R)]; spots.push(p); }
    [['#4f3826', 1.07], ['#6f4e31', 1], ['#7f5b39', 0.8]].forEach(function (c) { g.fillStyle = c[0]; spots.forEach(function (p) { g.beginPath(); for (k = 0; k < 18; k++) { var a = k / 18 * Math.PI * 2, r = p[2] * c[1] * (0.86 + 0.14 * Math.sin(a * 3 + p[0]) + 0.08 * Math.sin(a * 5 + p[1])); g.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); } g.fill(); }); });
    for (i = 0; i < 260; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(52,34,22,.5)' : 'rgba(160,120,78,.55)'; g.beginPath(); g.arc(X.x + rnd() * X.w, -300 + rnd() * 620, 2 + rnd() * 7, 0, 7); g.fill(); }
    g.save(); g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.body.c, 0, 0); g.restore();
    var d = g.getImageData(0, 0, s.mud.c.width, s.mud.c.height).data; s.cell = { sponge: new Float32Array(GW * GH), shower: new Float32Array(GW * GH) };
    for (i = 0; i < GW * GH; i++) { var x = Math.floor((cx(i) - X.x) * K), y = Math.floor((cy(i) - X.y) * K); s.cell.sponge[i] = (d[(y * s.mud.c.width + x) * 4 + 3] || 0) / 255; }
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
    s.tool = i; s.idle = 0; s.touched = false; s.areas = []; for (var k = 0; k < B.COLS * B.ROWS; k++) s.areas.push({ start: 0, left: 0, done: false, fade: 0 }); s.doneAreas = 0; var t = B.ORDER[i]; if (t === 'style') return;
    count(); s.areas.forEach(function (a) { a.start = a.left; if (a.start < (t === 'clipper' ? 1 : 2)) { a.done = true; a.fade = B.FADE; } });
  }
  function count() { var t = B.ORDER[s.tool], c = s.cell[t], i; s.areas.forEach(function (a) { a.left = 0; }); if (t === 'clipper') s.hair.forEach(function (h) { s.areas[h.area].left++; }); else for (i = 0; i < c.length; i++) if (c[i] > B.MUD.EMPTY) s.areas[area(cx(i), cy(i))].left += c[i]; }
  function progress() { var a = 0, b = 0; if (B.ORDER[s.tool] === 'style') return (!!s.look.color + !!s.look.horns + !!s.look.outfit) / 3; s.areas.forEach(function (q) { a += q.start; if (!q.done) b += Math.min(q.left, q.start); }); return a ? 1 - b / a : 1; }
  function mood() { var m = 0; B.ORDER.forEach(function (t, i) { m += B.MOOD[t] * (i < s.tool ? 1 : i === s.tool ? progress() : 0); }); return s.mode === 'done' ? 1 : m; }
  function part(p) { if (s.parts.length >= B.PARTS) s.parts.shift(); p.t = 0; p.r = p.r || 0; p.vr = p.vr || 0; s.parts.push(p); }

  function erase(l, x, y, r, p) { var g = l.g, f = g.createRadialGradient(x, y, r * 0.35, x, y, r); f.addColorStop(0, 'rgba(0,0,0,' + p + ')'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
  function takeOff(c, x, y, r, p, each) { var i0 = Math.max(0, Math.floor((x - r - X.x) / B.CELL)), i1 = Math.min(GW - 1, Math.floor((x + r - X.x) / B.CELL)), j0 = Math.max(0, Math.floor((y - r - X.y) / B.CELL)), j1 = Math.min(GH - 1, Math.floor((y + r - X.y) / B.CELL)), got = 0; for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) { var q = j * GW + i, d = Math.hypot(cx(q) - x, cy(q) - y) / r; if (d >= 1 || !c[q]) continue; var a = c[q] * p * Math.min(1, (1 - d) / 0.65); c[q] -= a; got += a; if (each) each(q, a); } return got; }
  function bubble(x, y) { var g = s.foam.g, r = between(B.FOAM.R); if (x - r - 3 < X.x || x + r + 3 > X.x + X.w || y - r - 3 < X.y || y + r + 5 > X.y + X.h) return; g.fillStyle = 'rgba(170,205,235,.55)'; g.beginPath(); g.arc(x + 1.5, y + 3, r, 0, 7); g.fill(); g.fillStyle = s.used.super ? 'hsl(' + (y * 0.55 + 720) % 360 + ',95%,' + (80 + rnd() * 6) + '%)' : 'rgba(250,253,255,.96)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,215,245,.7)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.25, 0, 7); g.fill(); }
  function use(x, y, drip) { // one stamp of the tool
    var t = B.ORDER[s.tool], T = B.TOOLS[t], got = 0, i; if (t === 'sponge' && s.used.super) T = { r: T.r * B.AD.SUPER_R, power: B.AD.SUPER_POWER };
    if (t === 'sponge') {
      got = takeOff(s.cell.sponge, x, y, T.r, T.power, function (q, a) { s.cell.shower[q] = Math.min(B.FOAM.MAX, s.cell.shower[q] + a); }); erase(s.mud, x, y, T.r, T.power);
      if (got > 0.25) { for (i = 0; i < B.FOAM.PER_STAMP; i++) { var a = rnd() * 7, r = Math.sqrt(rnd()) * T.r * 0.7; bubble(x + Math.cos(a) * r, y + Math.sin(a) * r); } if (rnd() < 0.4) part({ k: 'crumb', x: x, y: y, vx: (rnd() - 0.5) * 260, vy: -60 - rnd() * 160, g: 900, life: 0.8, s: 4 + rnd() * 7 }); }
      if (rnd() < 0.35) part({ k: 'bubble', x: x + (rnd() - 0.5) * 80, y: y + (rnd() - 0.5) * 60, vx: (rnd() - 0.5) * 60, vy: -40 - rnd() * 70, g: -30, life: 1.4, s: 6 + rnd() * 13 }); if (rnd() < 0.25) au.play('pop');
    } else if (t === 'shower') {
      for (i = 0; i <= T.drip; i += T.drip / 2) { got += takeOff(s.cell.shower, x, y + i, T.r, drip || T.power); erase(s.foam, x, y + i, T.r, drip || T.power); }
      if (got > 0.4 && rnd() < 0.6) part({ k: 'bubble', x: x + (rnd() - 0.5) * 110, y: y + rnd() * 70, vx: (rnd() - 0.5) * 40, vy: 120 + rnd() * 160, g: 300, life: 0.8, s: 5 + rnd() * 9 });
    } else {
      s.hair = s.hair.filter(function (h) { var mx = h.x + Math.cos(h.a) * h.len * 0.5, my = h.y + Math.sin(h.a) * h.len * 0.5; if (Math.hypot(mx - x, my - y) > T.r && Math.hypot(h.x + Math.cos(h.a) * h.len - x, h.y + Math.sin(h.a) * h.len - y) > T.r * 0.7) return true; got++; part({ k: 'hair', x: h.x, y: h.y, h: h, vx: (rnd() - 0.5) * 170, vy: -120 - rnd() * 90, g: 760, life: 1.3, vr: (rnd() - 0.5) * 9 }); return false; }); if (got) au.play('snip');
    }
    if (got > 0.05) { s.idle = 0; s.touched = true; } return got;
  }
  function melt(t, n, end) { // round, uneven stamps, so a finished area never shows its square edge
    var c = s.cell[t], F = B.MELT, foam = t === 'sponge' ? function (q, a) { s.cell.shower[q] = Math.min(B.FOAM.MAX, s.cell.shower[q] + a); } : null;
    for (var q = 0; q < c.length; q++) { if ((q % GW + Math.floor(q / GW)) % 2 || area(cx(q), cy(q)) !== n) continue; var r = F.R[0] + (F.R[1] - F.R[0]) * (0.5 + 0.5 * Math.sin(q * 12.9898)); takeOff(c, cx(q), cy(q), r, F.POWER, foam); erase(t === 'sponge' ? s.mud : s.foam, cx(q), cy(q), r, F.POWER); }
    if (end) c.forEach(function (v, q) { if (area(cx(q), cy(q)) === n) c[q] = 0; });
  }
  function finishAreas(dt) {
    var t = B.ORDER[s.tool], T = B.TOOLS[t], all = true; if (!T) return; count();
    s.areas.forEach(function (a, n) {
      if (!a.done && a.left <= a.start * T.done) {
        a.done = true; a.fade = 0; var x = X.x + (n % B.COLS + 0.5) * X.w / B.COLS, y = X.y + (Math.floor(n / B.COLS) + 0.5) * X.h / B.ROWS; au.play('area', s.doneAreas++); if (s.doneAreas === 3) au.play('giggle'); s.shines.push({ x: x, y: y, t: 0 }); for (var i = 0; i < 9; i++) part({ k: 'star', x: x + (rnd() - 0.5) * 170, y: y + (rnd() - 0.5) * 150, vx: (rnd() - 0.5) * 60, vy: -30 - rnd() * 60, g: 0, life: 0.5 + rnd() * 0.5, s: 9 + rnd() * 17 });
        if (t === 'sponge') s.cell.sponge.forEach(function (v, q) { if (v > 0.03 && area(cx(q), cy(q)) === n) { s.cell.shower[q] = B.FOAM.MAX; bubble(cx(q), cy(q)); } });
        if (t === 'clipper') s.hair = s.hair.filter(function (h) { if (h.area !== n) return true; part({ k: 'hair', x: h.x, y: h.y, h: h, vx: (rnd() - 0.5) * 120, vy: -60, g: 760, life: 1.2, vr: (rnd() - 0.5) * 8 }); return false; });
      }
      if (a.done && a.fade < B.FADE) { // the last bits go by themselves
        a.fade += dt; if (t !== 'clipper') melt(t, n, a.fade >= B.FADE);
      }
      if (!a.done || a.fade < B.FADE) all = false;
    });
    if (all && !s.wait) { s.wait = B.NEXT_TOOL; au.play('tool'); s.squashV += 2.2; }
  }
  function hidden() { // is the wanted picture turned over?
    var h = B.HIDE[Math.min(s.n, B.HIDE.length - 1)]; return !!h && !s.known && s.mode === 'work' && s.t >= B.LOOK && s.tool >= B.ORDER.indexOf(h) && s.peek <= 0;
  }
  function canPeek() { return hidden() && s.peeks > 0; }
  function peek() { if (canPeek()) { s.peeks--; s.peek = B.PEEK; s.idle = 0; } }
  function offer(k) { // may this ad button show now?
    if (s.n < B.AD.FROM || s.used[k] || !MM.Y8.canAd()) return false;
    if (k === 'super') return s.mode === 'work' && B.ORDER[s.tool] === 'sponge' && !s.wait;
    if (k === 'peek') return hidden() && !s.peeks;
    if (k === 'item') return s.mode === 'work' && B.ORDER[s.tool] === 'style' && !!coming(); // the next new thing, early
    return s.mode === 'done' && s.stars < 3 && s.starsShown >= 3; // 'retry'
  }
  function watch(k) { // paid only when the ad was seen to the end, and only for the monster it was watched for
    if (!offer(k)) return; var n = s.n; s.ptr.down = false;
    MM.Y8.ad('reward', k, function (paid) {
      s.idle = 0; if (!paid) { s.adNote = B.AD.NOTE; au.play('miss'); return; } if (s.n !== n) return; s.used[k] = true; au.play('tool');
      if (k === 'peek') s.peek = B.PEEK; if (k === 'item') { var c = coming(); if (c) { save.got++; store(); choose(c[0], c[1]); } } if (k === 'retry' && s.mode === 'done') { s.mode = 'work'; s.t = 0; s.jump = 0; s.known = true; s.parts = []; }
    });
  }
  function hint() { // where the pointing hand should work, or null
    var H = B.HINT; if (s.mode !== 'work' || s.wait) return null; var t = B.ORDER[s.tool];
    if (t === 'style') { if (s.idle < H.STYLE) return null; if (hidden()) return s.peeks ? { peek: true } : ready() ? { done: true } : null; var k = ['color', 'horns', 'outfit'].filter(function (k) { return s.look[k] !== s.wish[k]; })[0]; return k ? { card: [k, s.wish[k]] } : { done: true }; }
    if (s.ptr.down && s.touched || s.idle < (s.touched ? H.IDLE : H.FIRST)) return null;
    var best = -1, v = 0; s.areas.forEach(function (a, i) { if (!a.done && a.left > v) { v = a.left; best = i; } }); if (best < 0) return null;
    if (t === 'clipper') { var hs = s.hair.filter(function (h) { return h.area === best; }), h = hs[0]; return { x: h.x + Math.cos(h.a) * h.len * 0.5, y: h.y + Math.sin(h.a) * h.len * 0.5 }; }
    var c = s.cell[t], x = 0, y = 0, w = 0; for (var i = 0; i < c.length; i++) if (area(cx(i), cy(i)) === best) { x += cx(i) * c[i]; y += cy(i) * c[i]; w += c[i]; } return { x: x / w, y: y / w };
  }
  function choose(kind, v) {
    if (s.mode !== 'work' || B.ORDER[s.tool] !== 'style' || s.look[kind] === v || owned(kind).indexOf(v) < 0) return; s.idle = 0;
    if (kind === 'color') { wipe(s.old); s.old.g.save(); s.old.g.setTransform(1, 0, 0, 1, 0, 0); s.old.g.drawImage(s.body.c, 0, 0); s.old.g.restore(); s.dye = 0; au.play('dye'); } else au.play('pick');
    s.look[kind] = v; if (kind !== 'horns') paint(); s.squashV += 2.6; for (var i = 0; i < 12; i++) part({ k: 'star', x: (rnd() - 0.5) * 360, y: (kind === 'horns' ? -240 : 40) + (rnd() - 0.5) * 160, vx: 0, vy: -50, g: 0, life: 0.6, s: 9 + rnd() * 14 });
  }
  function ready() { return s.mode === 'work' && B.ORDER[s.tool] === 'style' && s.look.color && s.look.horns && s.look.outfit; }
  function finish() { if (!ready()) return; s.dye = 1; s.hits = ['color', 'horns', 'outfit'].map(function (k) { return s.look[k] === s.wish[k]; }); s.stars = Math.max(1, s.hits.filter(Boolean).length); s.mode = 'done'; s.t = 0; s.starsShown = 0; s.after = MM.Render.photo(); au.play('photo'); au.play('happy'); s.served++;
    var l = s.look, old = save.album[s.who]; save.album[s.who] = { color: l.color, horns: l.horns, outfit: l.outfit, stars: Math.max(s.stars, old ? old.stars : 0) };
    if (!s.saved) { s.saved = true; save.n = s.n + 1; s.gift = coming(); if (s.gift) save.got++; } store(); for (var i = 0; i < 70; i++) part({ k: 'confetti', x: (rnd() - 0.5) * 700, y: -420 - rnd() * 300, vx: (rnd() - 0.5) * 90, vy: 120 + rnd() * 120, g: 120, life: 3.2, s: 10 + rnd() * 9, c: pick(['#ff5f7e', '#ffd34f', '#4fc3ff', '#7ddf64', '#b47bff']), r: rnd() * 6, vr: (rnd() - 0.5) * 9 }); }
  function next() { if (s.mode === 'done' && s.t > B.PHOTO) { s.n++; customer(); } }

  function move(x, y) { // pointer in monster units
    var p = s.ptr, dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), t = B.ORDER[s.tool], T = B.TOOLS[t];
    if (p.in && p.down && s.mode === 'work' && T && !s.wait) { p.far = (p.far || 0) + d; var n = Math.floor(p.far / T.gap); p.far -= n * T.gap; for (var i = 1; i <= n; i++) if (use(p.x + dx * i / n, p.y + dy * i / n)) { s.leanV += Math.max(-9, Math.min(9, dx / n)) * B.JIGGLE.PUSH; } p.speed = (p.speed || 0) + d; }
    p.x = x; p.y = y; p.in = true;
  }
  function down(x, y) { au.init(); move(x, y); s.ptr.down = true; var T = B.TOOLS[B.ORDER[s.tool]]; if (s.mode === 'work' && T && !s.wait) use(x, y); }
  function up() { s.ptr.down = false; }
  function step(dt) {
    var J = B.JIGGLE, p = s.ptr, t = B.ORDER[s.tool]; s.clock += dt; s.adNote = Math.max(0, s.adNote - dt); s.t += dt; s.idle += dt;
    s.leanV += (-s.lean * J.K - s.leanV * J.D) * dt; s.lean = Math.max(-J.MAX, Math.min(J.MAX, s.lean + s.leanV * dt)); s.squashV += (-s.squash * J.K - s.squashV * J.D * 0.8) * dt; s.squash += s.squashV * dt;
    s.peek = Math.max(0, s.peek - dt); var hid = hidden(); if (hid !== s.hid) { s.hid = hid; au.play('flip'); } s.flip = Math.max(0, Math.min(1, s.flip + (hid ? dt : -dt) / B.FLIP));
    if (s.dye < 1) s.dye = Math.min(1, s.dye + dt / B.DYE);
    var v = Math.min(1, (p.speed || 0) / dt / B.SOUND.FULL_SPEED); p.speed = 0; s.work = (s.work || 0) + (v - (s.work || 0)) * 0.25; var on = p.down && s.mode === 'work' && !s.wait; au.work(t, on ? (t === 'sponge' ? s.work : 0.6 + s.work * 0.4) : 0);
    if (on && t === 'shower') { use(p.x, p.y, B.TOOLS.shower.still); for (var k = 0; k < 2; k++) part({ k: 'drop', x: p.x + (rnd() - 0.5) * 84, y: p.y - 40, vx: (rnd() - 0.5) * 50, vy: 520 + rnd() * 160, g: 500, life: 0.32, s: 3 + rnd() * 3 }); }
    if (s.mode === 'walk') { var st = Math.floor(s.t / B.WALK * 4); if (st > s.steps) { s.steps = st; au.play('step'); s.squashV -= 0.9; } if (s.t >= B.WALK) { s.mode = 'work'; s.t = 0; s.idle = 0; au.play('grumble'); } }
    if (s.mode === 'work') { finishAreas(dt); if (s.wait) { s.wait -= dt; if (s.wait <= 0) { s.wait = 0; if (B.ORDER[s.tool] === 'sponge') wipe(s.mud); else if (B.ORDER[s.tool] === 'shower') wipe(s.foam); begin(s.tool + 1); } } }
    if (s.mode === 'done') { var show = Math.min(3, Math.floor((s.t - B.PHOTO) / 0.35) + 1); while (s.starsShown < show) { au.play(s.starsShown < s.stars ? 'star' : 'miss', s.starsShown); s.starsShown++; } s.jump = s.t < B.PHOTO ? Math.abs(Math.sin(s.t * Math.PI / B.PHOTO * 3)) * 60 : 0; }
    s.parts = s.parts.filter(function (q) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; return q.t < q.life; }); s.shines = s.shines.filter(function (q) { q.t += dt; return q.t < 0.7; });
  }
  return { s: s, start: customer, step: step, move: move, down: down, up: up, choose: choose, ready: ready, hidden: hidden, canPeek: canPeek, peek: peek, offer: offer, watch: watch, finish: finish, next: next, owned: owned, coming: coming, who: who, album: function (on) { s.album = on; s.idle = 0; s.ptr.down = false; }, progress: progress, mood: mood, hint: hint, fur: fur, K: K };
})();

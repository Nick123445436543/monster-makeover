// Tracking. Watches the game, never changes it. Everything goes out through MM.Y8, which drops it when Y8 is missing.
// Each event is a fixed name and one number. What they mean: TRACKING.md. The numbers must stay the same after launch: add new ones at the end.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Stats = (function () {
  'use strict';
  var JOBS = ['sponge', 'shower', 'clipper', 'style', 'slime', 'crack', 'pull', 'bugs', 'teeth'], ADS = ['super', 'item', 'retry'], WALK = 10, RESULT = 11, ALBUM = 12, FREE = 13;
  var K = MM.Y8, s = null, was = {}, secs = 0, runs = 0, seen = {}, open = performance.now(), first = false, step = 0, touch = false;
  // ---- achievements: watched here, remembered and sent by MM.Y8
  var ACH = MM.CONFIG.ACH, notes = [], styled = false;
  function award(id) { if (K.award(id)) { notes.push({ id: id, title: ACH[id].title, on: true, l: MM.BAL.TOAST }); MM.Audio.play('star', 2); } }
  function over(k) { return s.order.indexOf(k) >= 0 && !MM.Game.pending(k); }
  function earn() {
    if (s.free) { styled = true; return; } if (styled) { styled = false; award('dress'); }
    var a = s.save.album, all = MM.Art.WHO.length, done = Object.keys(a); if (s.mode === 'work' && s.tickle > 0) award('tickle'); if (over('teeth')) award('smile'); if (over('bugs')) award('bugs');
    if (s.save.n > 0) award('clean'); if (done.filter(function (k) { return a[k].stars === 3; }).length >= MM.BAL.SHARP_EYE) award('eye'); if (done.length === all) { award('album'); if (done.every(function (k) { return a[k].stars === 3; })) award('gold'); }
    if (s.save.stars > 0) K.score(s.save.stars);
  }
  function tell(id) { notes = [{ id: id, title: ACH[id].title, on: K.has(id), l: MM.BAL.TOAST }]; } // tapped in the album
  function toast(dt) { if (dt && notes[0] && (notes[0].l -= dt) <= 0) notes.shift(); return notes[0]; }

  function send(name, n) { K.track(name, n); }
  function job(k) { return JOBS.indexOf(k) + 1; }
  function steps(n) { while (first && step < n) send('tutorial_step', ++step); } // the first monster ever, in the order everyone meets it
  var ep = null, played = 0, entered = false, input = false, won = false; // the first minutes
  function begin(state) { s = state; first = s.save.n === 0; send('session_start', first ? 1 : 2); }
  function look() { return { n: s.n, tool: s.tool, mode: s.mode, album: s.album }; }
  function tick(dt) { // once per picture, not while an ad is up
    var was0 = played; played += dt; [60, 180].forEach(function (n) { if (was0 < n && played >= n) send('alive_' + n, 1); }); if (!won && s.mode === 'work' && (s.doneAreas > 0 || s.tool > 0)) { won = true; send('first_win', played); }
    toast(dt); if (s.mode !== 'walk' || s.t > 0.5) earn();
    if (s.album && !was.album && !s.free && !was.free) send('album_open', s.save.n);
    if (s.free) { if (!was.free) send('dress_up', s.who + 1); was.free = true; was.album = s.album; return; } if (was.free) { was = look(); return; } // the free dress-up is no customer
    if (was.n !== s.n || !was.mode) { send('monster_start', s.n + 1); was = look(); secs = 0; seen = {}; }
    if (first && s.n === 0) { if (s.touched) steps(1); if (s.mode === 'work') steps(s.tool + 1); if (s.look.color || s.look.horns || s.look.outfit) steps(5); if (s.mode === 'done') steps(6); } else if (first) { steps(7); first = false; }
    if (s.ep && s.ep !== ep) { ep = s.ep; send('temper', ep.n); } if (ep && ep.over && !ep.told) { ep.told = true; send('temper_ok', ep.n); }
    if (s.tool > was.tool) { send('time_' + s.order[was.tool], secs); secs = 0; }
    if (s.mode === 'done' && was.mode === 'work') { if (s.used.retry) send('retry_stars', s.stars); else { runs++; s.extra.forEach(function (e) { send('golden', e[1]); }); send('time_style', secs); send('monster_done', s.n + 1); send('stars', s.stars); } }
    if (s.mode === 'work' && !s.album) secs += dt;
    if (!s.album) ADS.forEach(function (k, i) { if (!seen[k] && MM.Game.offer(k)) { seen[k] = true; send('ad_offer', i + 1); } }); was = look();
  }
  function ad(what, k) { send('ad_' + what, ADS.indexOf(k) + 1); } // 'click' or 'paid'
  function press() { if (!input) { input = true; send('first_input', played); } }
  function daily() { send('daily_gift', s.save.got); }
  function enter() { if (!entered) { entered = true; send('play', 1); } } // the start screen was left
  function board() { send('board_open', s.save.stars); }
  function finger() { if (!touch) { touch = true; send('touch', 1); } }
  function leave() { // the page closes: where the player was
    send('quit_where', s.album ? ALBUM : s.free ? FREE : s.mode === 'walk' ? WALK : s.mode === 'done' ? RESULT : job(s.order[s.tool])); send('quit_monster', s.save.n + (s.mode === 'done' && !s.free ? 0 : 1)); send('session_monsters', runs); K.end((performance.now() - open) / 1000);
  }
  return { begin: begin, enter: enter, tick: tick, ad: ad, finger: finger, leave: leave, board: board, press: press, daily: daily, toast: toast, tell: tell };
})();

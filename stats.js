// Tracking. Watches the game, never changes it. Everything goes out through MM.Y8, which drops it when Y8 is missing.
// Each event is a fixed name and one number. What they mean: TRACKING.md. The numbers must stay the same after launch: add new ones at the end.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Stats = (function () {
  'use strict';
  var JOBS = ['sponge', 'shower', 'clipper', 'style', 'slime', 'crack', 'pull', 'bugs', 'teeth'], ADS = ['super', 'item', 'retry'], WALK = 10, RESULT = 11, ALBUM = 12, FREE = 13;
  var K = MM.Y8, s = null, was = {}, secs = 0, runs = 0, seen = {}, open = performance.now(), first = false, step = 0, touch = false;
  function send(name, n) { K.track(name, n); }
  function job(k) { return JOBS.indexOf(k) + 1; }
  function steps(n) { while (first && step < n) send('tutorial_step', ++step); } // the first monster ever, in the order everyone meets it
  function begin(state) { s = state; first = s.save.n === 0; send('session_start', first ? 1 : 2); }
  function look() { return { n: s.n, tool: s.tool, mode: s.mode, album: s.album, peeks: s.peeks }; }
  function tick(dt) { // once per picture, not while an ad is up
    if (s.album && !was.album && !s.free && !was.free) send('album_open', s.save.n);
    if (s.free) { if (!was.free) send('dress_up', s.who + 1); was.free = true; was.album = s.album; return; } if (was.free) { was = look(); return; } // the free dress-up is no customer
    if (was.n !== s.n || !was.mode) { send('monster_start', s.n + 1); was = look(); secs = 0; seen = {}; }
    if (first && s.n === 0) { if (s.touched) steps(1); if (s.mode === 'work') steps(s.tool + 1); if (s.look.color || s.look.horns || s.look.outfit) steps(5); if (s.mode === 'done') steps(6); } else if (first) { steps(7); first = false; }
    if (s.tool > was.tool) { send('time_' + s.order[was.tool], secs); secs = 0; }
    if (s.peeks < was.peeks) send('peek', s.n + 1);
    if (s.mode === 'done' && was.mode === 'work') { if (s.used.retry) send('retry_stars', s.stars); else { runs++; send('time_style', secs); send('monster_done', s.n + 1); send('stars', s.stars); } }
    if (s.mode === 'work' && !s.album) secs += dt;
    if (!s.album) ADS.forEach(function (k, i) { if (!seen[k] && MM.Game.offer(k)) { seen[k] = true; send('ad_offer', i + 1); } }); was = look();
  }
  function ad(what, k) { send('ad_' + what, ADS.indexOf(k) + 1); } // 'click' or 'paid'
  function finger() { if (!touch) { touch = true; send('touch', 1); } }
  function leave() { // the page closes: where the player was
    send('quit_where', s.album ? ALBUM : s.free ? FREE : s.mode === 'walk' ? WALK : s.mode === 'done' ? RESULT : job(s.order[s.tool])); send('quit_monster', s.save.n + (s.mode === 'done' && !s.free ? 0 : 1)); send('session_monsters', runs); K.end((performance.now() - open) / 1000);
  }
  return { begin: begin, tick: tick, ad: ad, finger: finger, leave: leave };
})();

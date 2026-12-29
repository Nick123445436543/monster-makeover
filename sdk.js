// The only file that talks to the Y8 SDK. SDK missing, blocked or not set up: every call does nothing and the game plays on.
// Checked against docs.y8.com on 28 Dec 2026.
var MM = globalThis.MM || (globalThis.MM = {});
MM.Y8 = (function () {
  'use strict';
  var C = MM.CONFIG, KEY = 'monstermakeover_y8_v1', LOG_MAX = 200;
  var SEND_MS = 1000, AMOUNT_MAX = 100, QUEUE_MAX = 50; // events: one per second, repeats folded, oldest dropped
  var AD_WAIT_MS = 8000, AD_MAX_MS = 120000; // no ad on screen by then: give up. Ad never ends: give the game back
  var AD_CODE = { viewed: 1, dismissed: 2, noAdPreloaded: 3, frequencyCapped: 4, notReady: 5, timeout: 6, error: 7, ignored: 8, other: 9, blocked: 10 };
  var sdk = null, user = null, tried = false, queue = [], timer = null, ended = false, adBusy = false, boardOpen = false, syncing = false, log = [];
  var hooks = { pause: function () {}, resume: function () {} };
  var mem = { best: 0, got: {}, sent: {} }; // best score, achievements earned, and per player what Y8 has confirmed
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.got && o.sent) mem = o; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function note(what, value, how) { log.push([Math.round(performance.now() / 1000), what, value, how]); if (log.length > LOG_MAX) log.shift(); }
  function why(e) { return String(e && (e.code || e.message) || e); } // Y8 rejects with an object or with a plain string

  function start() {
    if (tried || !C.APP_ID || !window.y8 || typeof window.y8.sdk !== 'function') return; tried = true;
    try {
      var s = window.y8.sdk(), app = { appId: C.APP_ID, autoLogin: true };
      if (C.GAME_ID) s.init(app, { gameId: C.GAME_ID, preloadAdBreaks: 'on', sound: 'on' }); else s.init(app);
      sdk = s; s.onAuth(function (u) { user = u || null; note('player', user ? 'signed in' : 'guest', 'ok'); sync(); });
    } catch (e) { sdk = null; note('start', 0, why(e)); }
  }
  window.addEventListener('y8sdk.ready', start, { once: true });
  if (window.y8 && window.y8.emitReadyEvent) window.y8.emitReadyEvent(); // the SDK may have loaded before this file

  // ---- events: one fixed name, one number ----
  function track(name, value) {
    value = Math.round(Number(value) || 0);
    for (var i = 0; i < queue.length; i++) if (queue[i][0] === name && queue[i][1] === value && queue[i][2] < AMOUNT_MAX) { queue[i][2]++; return; }
    queue.push([name, value, 1]); if (queue.length > QUEUE_MAX) queue.shift();
    if (!timer) timer = setInterval(function () { if (sdk) send(); }, SEND_MS); // waits here until the SDK is ready
  }
  function send() {
    var q = queue.shift(); if (!q) return;
    try { sdk.trackCustomEvent(q[0], q[1], q[2]); note(q[0], q[1], 'sent x' + q[2]); } catch (e) { note(q[0], q[1], why(e)); }
  }
  function end(seconds) { // the page is closing: what is waiting goes out now, session_end last, once per page
    if (ended) return; ended = true; if (!sdk) return; while (queue.length) send(); queue.push(['session_end', Math.round(seconds), 1]); send();
  }

  // ---- leaderboard and achievements: remembered here, sent when a player is signed in, sent again until Y8 confirms ----
  function sync() {
    if (!sdk || !user || syncing) return; var me = mem.sent[user.pid] || (mem.sent[user.pid] = { best: 0, got: {} }), jobs = [], best = mem.best;
    if (C.TABLE && best > me.best) jobs.push(['score', best, function () { return sdk.saveLeaderboardScore({ table: C.TABLE, points: best, highest: true }); }, function () { me.best = best; }]);
    Object.keys(mem.got).forEach(function (id) {
      var a = C.ACH[id]; if (!a || !a.key || me.got[id]) return;
      jobs.push(['award ' + id, a.n, function () { return sdk.awardAchievement({ achievement: a.title, achievementKey: a.key }); }, function () { me.got[id] = 1; }]);
    });
    syncing = jobs.length > 0; var left = jobs.length;
    jobs.forEach(function (j) {
      function done(how) { note(j[0], j[1], how); if (!--left) syncing = false; }
      try { Promise.resolve(j[2]()).then(function () { j[3](); save(); done('ok'); }, function (e) { if (/\b505\b/.test(why(e))) { j[3](); save(); } done(why(e)); }); } catch (e) { done(why(e)); } // 505: the player already has it
    });
  }
  function score(points) { points = Math.floor(points); if (!(points > mem.best)) return false; mem.best = points; save(); track('total_stars', points); sync(); return true; } // Y8 refuses 0
  function award(id) { if (!C.ACH[id] || mem.got[id]) return false; mem.got[id] = 1; save(); track('achievement', C.ACH[id].n); sync(); return true; } // true: first time, show it

  // ---- ads ---- type 'reward': the player asked for it. type 'next': only from a click on a button such as Next or Retry
  // onDone(paid, status) runs once, or again with paid if a late ad was watched after all. The game pauses only while an ad is really on screen
  function ad(type, name, onDone) {
    if (!sdk || !C.GAME_ID || adBusy) return false;
    var shown = false, paid = false, over = false, told = false, wait = setTimeout(function () { finish('blocked'); }, AD_WAIT_MS), limit; // an ad blocker can keep every callback from running
    function pause() { if (shown) return; shown = adBusy = true; clearTimeout(wait); limit = setTimeout(function () { finish('timeout'); }, AD_MAX_MS); hooks.pause(); }
    function resume() { if (!shown) return; shown = false; clearTimeout(limit); hooks.resume(); }
    function finish(status) {
      clearTimeout(wait); resume(); adBusy = false; if (over) { if (paid && !told) { told = true; onDone(true, status); } return; } over = true; told = paid; // an ad that came late still pays
      track('ad_result', AD_CODE[status] || AD_CODE.other); note('ad ' + name, status, paid ? 'paid' : 'not paid'); onDone(paid, status);
    }
    adBusy = true; track('ad_request', type === 'reward' ? 2 : 1);
    var o = { type: type, name: name, beforeAd: pause, afterAd: resume, adBreakDone: function (i) { finish(i && i.breakStatus || 'other'); } };
    if (type === 'reward') { o.beforeReward = function (show) { if (!over) show(); }; o.adViewed = function () { paid = true; }; o.adDismissed = function () { paid = false; }; }
    try { Promise.resolve(sdk.showAd(o)).catch(function (e) { note('ad ' + name, 0, why(e)); finish('error'); }); } catch (e) { finish('error'); }
    return true;
  }

  return {
    log: log, track: track, end: end, score: score, award: award, has: function (id) { return !!mem.got[id]; }, ad: ad,
    setHooks: function (pause, resume) { hooks.pause = pause; hooks.resume = resume; },
    canAd: function () { return !!(sdk && C.GAME_ID && !adBusy); },
    canSignIn: function () { return !!(sdk && !user); },
    signIn: function () { if (sdk && !user) sdk.login(); }, // call it straight from the click: a delay gets the popup blocked
    canBoard: function () { return !!(sdk && C.TABLE); },
    board: function () { if (!sdk || boardOpen) return; boardOpen = true; function shut() { boardOpen = false; } try { Promise.resolve(sdk.showLeaderboard({ table: C.TABLE })).then(shut, shut); } catch (e) { shut(); } },
    busy: function () { return adBusy || boardOpen; } // an ad or the leaderboard is up: the game ignores keys and clicks
  };
})();

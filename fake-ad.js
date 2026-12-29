// MM-FAKE-AD: a pretend ad for the private play link. NEVER ships: index.html does not load it, tools/play.py adds it.
(function () {
  var K = MM.Y8, hooks, busy = false; K.setHooks = function (p, r) { hooks = [p, r]; }; K.canAd = function () { return !busy; }; K.busy = function () { return busy; };
  K.canBoard = function () { return true; }; K.board = function () { var d = document.createElement('button'); d.style.cssText = 'position:fixed;inset:0;margin:auto;width:320px;height:150px;border:0;border-radius:16px;background:#1d1a2b;color:#fff;font:600 20px system-ui;cursor:pointer'; d.textContent = 'Pretend leaderboard: Y8 shows its own here. You have ' + MM.Game.s.save.stars + ' stars.'; busy = true; d.onclick = function () { d.remove(); busy = false; }; document.body.append(d); };
  K.ad = function (type, name, done) {
    if (busy) return false; busy = true; hooks[0](); var left = 4, d = document.createElement('div'), b = document.createElement('button'), n = document.createElement('b'); d.style.cssText = 'position:fixed;inset:0;background:#1d1a2b;color:#fff;display:grid;place-content:center;justify-items:center;gap:18px;font:600 24px system-ui'; n.style.fontSize = '64px'; b.style.cssText = 'font:600 18px system-ui;padding:12px 22px;border:0;border-radius:10px;cursor:pointer';
    d.append('Pretend ad: ' + name, n, b); b.textContent = 'Close early (no reward)'; n.textContent = left; document.body.append(d); function end(paid) { clearInterval(t); d.remove(); busy = false; hooks[1](); done(paid, paid ? 'viewed' : 'dismissed'); } var t = setInterval(function () { n.textContent = --left; if (!left) end(true); }, 1000); b.onclick = function () { end(false); }; return true;
  };
})();

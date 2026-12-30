// Shared by the checks: leaves the start screen with a real press, and treats a monster's temper with the right movement.
// hands: { down(x, y), move(x, y), up() } in screen pixels, for a mouse or a finger
const st = (pg, e) => pg.evaluate(`(()=>{const G=MM.Game,s=G.s,V=MM.Render.view;return ${e}})()`);
exports.mouse = pg => ({ down: async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); }, move: (x, y) => pg.mouse.move(x, y, { steps: 3 }), up: () => pg.mouse.up() });
exports.play = async (pg, hands = exports.mouse(pg)) => { await pg.waitForFunction("!!globalThis.MM&&MM.Render&&MM.Render.boxes&&MM.Render.boxes().some(b=>b[4]==='play')"); const b = await pg.evaluate("MM.Render.boxes().find(b=>b[4]==='play')"); await hands.down(b[0] + b[2] / 2, b[1] + b[3] / 2); await hands.up(); await pg.waitForFunction('!MM.Render.state().title'); };
exports.calm = async (pg, hands = exports.mouse(pg)) => { // returns the temper it treated, or '' when there was none
  const k = await st(pg, "s.ep&&!s.ep.over?s.ep.k:''"); if (!k) return ''; await hands.up();
  for (let i = 0; i < 40 && await st(pg, '!!s.ep&&!s.ep.over'); i++) {
    const h = await st(pg, "(()=>{const e=s.ep;if(!e)return null;const a=e.still,d=s.ptr.down;e.still=99;s.ptr.down=false;const h=G.hint();if(s.ep)e.still=a;s.ptr.down=d;return h&&Object.assign({z:V.z,X:V.mx,Y:V.my},h)})()"); if (!h) { await pg.waitForTimeout(120); continue; }
    const at = (a, b) => [h.X + (h.x + a) * h.z, h.Y + (h.y + b) * h.z]; await hands.down(...at(0, 0));
    if (h.dx !== undefined) for (let n = 1; n < 6; n++) await hands.move(...at(h.dx * n * 0.22, h.dy * n * 0.22)); else if (!h.tap) for (let n = 0; n < 8 && await st(pg, '!!s.ep&&!s.ep.over'); n++) await hands.move(...at(n % 2 ? -55 : 55, n * 4 - 14)); await hands.up(); await pg.waitForTimeout(40);
  }
  return k;
};

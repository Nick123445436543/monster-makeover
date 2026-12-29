// Plays the game with a real mouse: node tests/smoke_test.js [screenshot folder]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), out = process.argv[2]; let fails = 0; const check = (n, ok, i = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (i !== '' ? `  [${i}]` : '')); if (!ok) fails++; };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url === '/' ? 'index.html' : path.normalize(q.url)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': /js$/.test(q.url) ? 'text/javascript' : 'text/html' }); r.end(d); }));
srv.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), errs = [], outside = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errs.push(m.text()); }); pg.on('request', r => { if (!r.url().startsWith(base)) outside.push(r.url()); });
  const st = e => pg.evaluate(`(()=>{const G=MM.Game,s=G.s,V=MM.Render.view;return ${e}})()`), wait = (e, t = 20000) => pg.waitForFunction(`(()=>{const G=MM.Game,s=G.s;return ${e}})()`, null, { timeout: t }), nap = t => pg.waitForTimeout(t), shot = n => out && pg.screenshot({ path: path.join(out, n + '.png') });
  const click = async (a, k, v) => { const b = await pg.evaluate(([a, k, v]) => MM.Render.boxes().find(b => b[4] === a && (!k || b[5] === k && b[6] === v)), [a, k, v]); if (!b) return false; await pg.mouse.click(b[0] + b[2] / 2, b[1] + b[3] / 2); await nap(120); return true; };
  const rub = async (tool, name) => { // zigzag over the whole monster until the tool is done
    const v = await st('({x:V.mx,y:V.my,z:V.z})'), t0 = Date.now(); let half = false;
    for (let pass = 0; pass < 6 && await st('s.tool') === tool && !(await st('s.wait')); pass++) { let d = 1; for (let y = -330; y < 330; y += tool === 1 ? 60 : 42, d = -d) { await pg.mouse.move(v.x - d * 290 * v.z, v.y + y * v.z); await pg.mouse.down(); await pg.mouse.move(v.x + d * 290 * v.z, v.y + (y + 20) * v.z, { steps: 14 }); if (!half && await st('G.progress()') > 0.45) { half = true; await shot(name); } } await pg.mouse.up(); if (await st('s.tool') !== tool) break; }
    try { await wait(`s.tool===${tool + 1}`, 8000); } catch (e) {} check(name + ' can be finished', await st('s.tool') === tool + 1, ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  };
  const wash = async n => { await wait("s.mode==='work'"); await nap(700); await shot(n + '-1-dirty'); await rub(0, n + '-2-scrub'); await rub(1, n + '-3-rinse'); await rub(2, n + '-4-trim'); await nap(500); await shot(n + '-5-style'); };
  try {
    await pg.goto(base); await wait("s.mode==='work'"); await nap(700); check('the hand shows what to do', await st('!!G.hint()'));
    await wash('a'); check('no finish button before all three picks', !(await click('finish')));
    const w = await st('s.wish'); for (const k of ['color', 'horns', 'outfit']) await click('pick', k, w[k]); await nap(900); await shot('a-6-dressed'); check('finish button works', await click('finish')); await wait('s.starsShown===3'); await nap(500); await shot('a-7-result'); check('a perfect match is 3 stars', await st('s.stars') === 3);
    await click('next'); check('the next customer comes in one click', await st("s.n===1&&s.mode==='walk'")); check('the first picture stays up, the next may turn over', !(await st('G.hidden()'))); await wash('b');
    check('the picture is turned over when dressing starts', await st('G.hidden()&&s.flip===1')); await nap(5200); check('the hand points at the peek, not at the answer', await st('!!G.hint().peek')); await shot('b-5-hidden'); await click('peek'); await nap(500); check('a peek shows the picture', !(await st('G.hidden()')) && await st('s.flip===0')); await nap(1700); check('only one peek', await st('G.hidden()&&!G.canPeek()')); await shot('b-5-spent');
    for (const [k, v] of [['color', 'teal'], ['horns', 'devil'], ['outfit', 'sweater']]) await click('pick', k, v); await nap(800); await shot('b-6-dressed'); await click('finish'); await wait('s.starsShown===3'); await nap(500); await shot('b-7-result'); check('an all wrong look is 1 star', await st('s.stars') === 1);
    await click('next'); await wait("s.mode==='work'"); await nap(400); await shot('c-1-dirty');
    for (const [W, H] of [[1920, 800], [960, 720], [700, 1000], [640, 360]]) { await pg.setViewportSize({ width: W, height: H }); await st('(s.hair=[],s.tool=3,s.look.color=s.wish.color,s.look.horns=s.wish.horns,s.look.outfit=s.wish.outfit,1)'); await wait('G.canPeek()'); await nap(400); check(`buttons fit at ${W}x${H}`, await st('MM.Render.boxes().length===15&&MM.Render.boxes().every(b=>b[0]>=0&&b[1]>=0&&b[0]+b[2]<=V.w+1&&b[1]+b[3]<=V.h+1)')); await shot('size-' + W); }
  } catch (e) { check('ran to the end', false, String(e).slice(0, 300)); }
  check('nothing is loaded from outside', !outside.length, outside.join()); check('no page errors', !errs.length, errs.slice(0, 5).join(' | ')); await br.close(); srv.close(); console.log(fails + ' failed'); process.exit(fails ? 1 : 0);
});

# Monster Makeover (working title), game 4

General rules: the zStudio template, /mnt/project-files/CLAUDE.md. Phase 1: core loop prototype. Gate: Nico says the scrubbing feels good.

- Loop: monster walks in, scrub (sponge makes foam), rinse, trim, then pick colour, horns, outfit to match the picture. 1 star per match, at least 1. No fail, no text.
- `balance.js` numbers and wishes. `monster.js` draws monsters (`WHO` = the three bodies). `game.js` rules. `render.js` screen, icons, input, loop. `audio.js` synth.
- Dirt is a grid (`s.cell`) for the rules plus a canvas for the looks; both are erased with the same stamps.
- The wanted picture turns over (`HIDE`, `PEEKS` in `balance.js`); one free peek. A miss costs a star, nothing else. Keep it gentle: no timers, no streaks, no energy.
- Album: 12 monsters (`WHO`), one new choice after each (`UNLOCK`). Saved in `monstermakeover_save_v1`: n, got, album. Only add to the end of `WHO`, `UNLOCK` and the look lists.
- Rewarded ads (`offer`, `watch` in `game.js`): super sponge, extra peek, next item early, second try. Each once per monster, none on the first. Never put the next monster, the album or the free peek behind an ad.
- `sdk.js` is Cold Haul's adapter; ids go in `config.js` (empty until the game exists in the Y8 portal, so no ads show). `fake-ad.js` NEVER ships: `python3 tools/play.py` makes `dist/play.html` with it for the private play link.
- `node tests/ads.js` checks the ads against a fake Y8.
- No tracking yet. Desktop first; don't claim mobile.
- Check: `node tests/smoke_test.js [screenshot folder]`, about 45 s.

# Grumpy Monster Makeover, game 4 (name picked by Nico 29 Dec 2026; repo and save key keep the old one)

General rules: the zStudio template, /mnt/project-files/CLAUDE.md. Phase 1: core loop prototype. Gate: Nico says the scrubbing feels good.

- Loop: monster walks in, the jobs on its list (`PLAN` in `balance.js`: catch bugs, pull junk, stretch slime, crack crust, sponge, shower, clipper, teeth in a close-up), then pick colour, horns, outfit to match the picture. 1 star per match, at least 1. No fail, no text.
- `balance.js` numbers, wishes, job lists. `monster.js` draws monsters (`WHO` = the twelve, `SHAPES` = five bodies). `stuff.js` draws junk, slime, crust, bugs. `game.js` rules. `render.js` screen, icons, rooms, input, loop. `audio.js` sound.
- What sets this game apart (Nico, 29 Dec 2026): the monsters feel alive and react to each treatment; realism is not the aim. Every job has its own face and sound (`REACT` in `balance.js`, `react`, `felt`, `face` in `game.js`, drawn by `face` in `monster.js`). A new job needs its own.
- Two kinds of jobs. Rubbed ones use a grid (`s.cell`) for the rules plus a canvas for the looks, both erased with the same stamps, never with straight-edged fills. Stuck ones are lists in `s.things[job]`; `gone(q)` takes one off. Always ask `s.order` or `G.pending(job)`, never a fixed tool number.
- The hint hand must point at something still dirty: `tests/smoke_test.js` parts 4 and 5 play twelve monsters by following it.
- Sounds are recorded (made with ElevenLabs on Nico's paid plan; may ship in the game, not as separate downloads): `node tools/sounds.js <folder>` packs them into `assets/sounds.js`. Takes are in the project files, `monster-makeover/sounds/`. Volumes in `SOUND`. Bells, clicks and the duck squeak are made in `audio.js`.
- Free dress-up (`dress`, `undress`): the monster being cleaned is put aside and comes back untouched. No stars, no ads there.
- The wanted picture turns over (`HIDE`, `PEEKS` in `balance.js`); one free peek. A miss costs a star, nothing else. Keep it gentle: no timers, no streaks, no energy.
- Album: 12 monsters (`WHO`), one new choice after each (`UNLOCK`). Saved in `monstermakeover_save_v1`: n, got, album. Only add to the end of `WHO`, `UNLOCK` and the look lists.
- Rewarded ads (`offer`, `watch` in `game.js`): super sponge, next item early, second try. No ad for a peek (Nico finds it annoying). The button shows the thing you get, in full colour (Nico, 29 Dec 2026). Each once per monster, none on the first. Never put the next monster, the album or the free peek behind an ad.
- `sdk.js` is Cold Haul's adapter; ids are in `config.js` (draft in the Y8 portal: developer.y8.com/games/grumpy_monster_makeover/edit). `fake-ad.js` NEVER ships: `python3 tools/play.py` makes `dist/play.html` with it for the private play link.
- `python3 ship.py` builds the zip for Y8 and fails if it finds the pretend ads or an outside link.
- `node tests/ads.js` checks the ads against a fake Y8.
- `stats.js` is all tracking; it watches the game and never changes it. `TRACKING.md` says what each event means: keep it in step, and after launch only add at the end of its lists.
- Achievements and leaderboard (Nico, 29 Dec 2026): titles, keys and table name in `config.js` match the Y8 draft exactly; `earn` in `stats.js` watches for them; pictures are drawn by `medals.js` (`node tools/icons.js <folder>` makes the portal icons). The score is every star ever earned, repeats included (`save.stars`); a second try only adds the missing ones. They show beside the album. Check: `node tests/medals.js [folder]`.
- Store media: `node tools/media.js <folder> stills | promo | video | sound | join`. Run it again after a visible change. Never part of the zip.
- Touch: one finger plays (`finger` in `render.js`), buttons are at least `FINGER` big for a finger. `node tests/touch.js [folder]` plays every job by touch, upright and sideways, and checks the tracking (about 70 s). Nico says it works on his phone (29 Dec 2026).
- Check: `node tests/smoke_test.js [screenshot folder]`: five parts at once, about 75 s. One part: add its number.

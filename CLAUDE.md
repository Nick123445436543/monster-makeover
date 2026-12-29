# Monster Makeover (working title), game 4

General rules: the zStudio template, /mnt/project-files/CLAUDE.md. Phase 1: core loop prototype. Gate: Nico says the scrubbing feels good.

- Loop: monster walks in, scrub (sponge makes foam), rinse, trim, then pick colour, horns, outfit to match the picture. 1 star per match, at least 1. No fail, no text.
- `balance.js` numbers and wishes. `monster.js` draws monsters (`WHO` = the three bodies). `game.js` rules. `render.js` screen, icons, input, loop. `audio.js` synth.
- Dirt is a grid (`s.cell`) for the rules plus a canvas for the looks; both are erased with the same stamps.
- No Y8 SDK, saving or tracking yet. Desktop first; don't claim mobile.
- Check: `node tests/smoke_test.js [screenshot folder]`, about 45 s.

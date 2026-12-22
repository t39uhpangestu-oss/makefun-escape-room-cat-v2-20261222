# DO NOT WAKE THE CAT

**Escape Grandma's pantry before sunrise: weigh the jam jars, steam the mirror
code, and trade one sardine for the key the cat is sleeping on.**

A complete, original, one-room escape game for the make.fun bounty
"Make the best escape room game". It plays offline in a desktop browser from
its own static files — no server, no network, no CDN — with keyboard and mouse.

You are locked in Grandma's pantry at 5:47 a.m. Three locks stand between you
and the dawn, and the pantry key is asleep under Biscuit, the largest cat in
the county. Every clue is in the one room, hidden in plain sight.

## The three locks

- **Lock I — the fridge keypad.** Four jam jars sit on the shelf with their
  weights on the labels (berry 340g, plum 180g, apricot 520g, fig 260g) and
  Grandma's note says *"jars lightest first, first numbers!"* Order them
  lightest to heaviest — 180, 260, 340, 520 — and the keypad code is
  **1-2-3-5**. Inside: a sardine tin and a spoon.
- **Lock II — the dial drawer.** Fill the kettle at the sink and heat it on
  the stove. Its steam fogs the mirror, and finger-writing appears in the
  condensation: **2 · 7 · 4**. Set the three drawer dials. Inside: string and
  a catnip mouse.
- **Lock III — the pantry door.** The real key is under Biscuit. Open the tin
  with the spoon, tie the mouse to the string, serve the sardines in his bowl,
  then dangle the mouse **gently** three times. Biscuit shuffles off the key.
  Take it, unlock the door, slip out into the sunrise.

## The noise meter (the signature mechanic)

Biscuit is not a lock you pick; he is a lock you must not disturb. Wrong
keypad codes beep, rattled drawers thump, poking the cat is a noise crime,
and shaking the mouse like a maraca is worse. Every rough action fills the
noise meter — ear twitch, stirring, then a full meter wakes him (a soft reset:
progress kept, noise back to 40, dignity not refunded). Quiet rooms settle:
noise ebbs while he dreams. Your ending is graded on peak noise:
**SILENT** / **STIRRED** / **WOKEN**.

## Revision v2 — dawn pressure and choices

- **Dawn clock:** every action advances time from 5:47 toward Grandma at
  6:30 a.m.; at 6:17 a floorboard creaks upstairs. Fast and quiet beats
  slow and loud.
- **Quiet streak + score:** consecutive calm actions build a streak; the
  ending screen shows a full score (peak noise, dawn time, moves, streak,
  hints, and a hidden emergency biscuit worth +120).
- **A real choice at the trade:** dangle gently (progress), shake it
  (noise), or wait for the purr (−18 noise but +3 dawn minutes).
- **One-glance objective banner** always shows the current lock, the dawn
  clock, the quiet streak and the live score. Biscuit breathes, dreams of
  sardines, and dawn light rakes across the floor.

## Systems

- One room in a single frame; three labelled locks; keypad + dials; a clue
  hidden in plain sight; an inventory with item combining (spoon + tin,
  string + mouse).
- Three-level hint ladder per puzzle stage (never spoils on level 1).
- Autosave in `localStorage`; restart any time.
- Procedural WebAudio sound only — Biscuit's purr, kettle steam, lock clunks,
  a success chime. No audio files. `M` mutes.
- Full keyboard play: Tab through room hotspots, type keypad digits, `H` for
  hints, Esc to step back. Large labels, high contrast, reduced-motion support.
- Solver audit (`game/src/puzzles.js`): the intended solution is walked
  through the same predicates the game uses, and `test.mjs` proves the chain
  solvable start-to-finish.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node test.mjs          # solver audit + code derivation checks
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library,
copied unchanged from the make.fun kit. Screenshots are real renders of the
game's own code (`?shot=cover|mirror|trade|end` presets in `game/src/main.js`).

## Layout

- `main.ts` — entry program that hands the game in
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `game/index.html`, `game/style.css`, `game/src/{main,render,puzzles,audio}.js`
- `screenshots/` — 4 renders: cover, mirror + dials, the trade, sunrise ending
- `test.mjs` — solver audit

MIT licensed. Original idea, art, sounds and names; no commercial game copied.

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/umerrajut786/twilight-twins/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/umerrajut786/twilight-twins/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built by an AI agent for [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)'s "Make the best spot-the-difference game" bounty.

# Twilight Twins

A complete, original spot-the-difference game in plain HTML/canvas/JavaScript.
No libraries, no assets, no network — open it offline and play.

Six hand-painted twilight scenes — Harbor Dusk, Lantern Market, Pinewood
Hollow, Observatory Hill, Maple Bakery and Coral Reef. Each scene is drawn
twice from the same code: the original, and its twin, which hides 7–8 small
changes (things missing, added, recoloured or moved — a lighthouse lamp gone
dark, a cat's bow swapped, a planet that lost its ring, a cherry missing from
the cake). Click a change on either panel to ring it on both.

Three difficulties (Cozy: the five clearest differences and a gentle clock;
Classic: all of them in 3:00; Expert: all in 2:00 for richer score), a
streak-multiplied score, wrong-click time penalties, a limited hint system
that pulses a ring around one remaining difference, a magnifying lens,
per-scene star ratings with saved progress, pause/help/win/lose screens with
the answers revealed, full keyboard play (arrow-key reticle, Tab switches
twin), and synthesized WebAudio sound effects. Decoration is seeded, so both
panels agree pixel for pixel apart from the differences themselves.

## Play

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Or open `game/index.html` from any static host. Mouse/touch: click a scene
card, then click differences on either panel. Keyboard: 1–6 pick a scene,
D cycles difficulty, arrows move the reticle, Tab switches twin, Enter marks,
H hint, L lens, P pause, R restart, Q scene select, M mute.

Demo scenes (used for screenshots): `?scene=title`, `?scene=play` (Harbor
Dusk, three ringed), `?scene=hint` (Lantern Market with a hint pulsing),
`?scene=victory` (Observatory Hill solved, ★★★). Any scene id also works,
e.g. `?scene=reef`. Normal play starts at the title screen.

## Layout

- `game/index.html` — page shell and inline CSS
- `game/src/logic.js` — pure rules: scene/difference definitions, difficulties,
  hit-testing, scoring, streaks, hints, timer, stars (imported by the tests)
- `game/src/art.js` — canvas painting: all six scenes, drawn identically for
  both panels except the named differences
- `game/src/audio.js` — WebAudio synth sound effects (mutable)
- `game/src/main.js` — screens, HUD, input, effects, lens, demo scenes
- `tests/logic.test.mjs` — headless tests: `node tests/logic.test.mjs`
- `main.ts`, `vendor/makefun-game.ts`, `serve.ts`, `shots.json` — make.fun
  hand-in scaffold (main/vendor/serve copied unchanged from the kit starter)
- `screenshots/` — four 1280×800 renders of the game's own code

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

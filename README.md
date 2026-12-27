# Hinata (日向)

A cat lane-defense game for the browser. A band of sunlight drifts across the garden: cats napping in the sun make fish, cats in the shade stay awake and guard the veranda. Keep at least three of the five drying fish safe.

**Play:** https://thangldw.github.io/hinata/

## Features

- **Sun and shade:** the sun in the sky is the clock, and its light moves across the 9×5 garden. Later days send it home, there and back, or split it into two beams. Clouds switch it off.
- **Three gardens, 15 days:** spring, rain (ponds, frogs) and maple (foxes, boars, warm stones). Each ends with a boss. Up to three stars per day.
- **Seven cats, eleven visitors:** from day 6 you choose which five cats to bring. A cat waking from a nap stores a special move.
- **Cat training:** spend stars on up to three levels per cat, and take them back at any time.
- **Daily garden and Moonlight:** one shared garden per date with a streak and a shareable result, and an endless night mode.
- **Made for everyone:** English and Vietnamese, a hands-on first lesson, gentle mode, less motion, full keyboard play, music and effects volume. Works offline once loaded over HTTPS.
- **Extras:** album, 12 keepsakes, photo export.

## Controls

| Input | Action |
|---|---|
| `1`–`5`, click a card, or drag it onto the garden | Pick and place a cat |
| `6` | Parasol |
| `0` | Shoo a cat (refunds half its cost) |
| Arrow keys, `Enter`, `Esc` | Move the cursor, place, clear the pick |
| `P` | Pause |

## Run locally

Canvas 2D and plain scripts: no build step and no dependencies.

```sh
python3 -m http.server
```

Progress is kept in `localStorage` (keys prefixed `hinata-`).

## Test

```sh
node --test "tests/*.test.js"
```

## Layout

```
index.html, style.css   Page and look
js/sim.js               Rules and all tuning numbers (no DOM)
js/art.js               Drawing: cats, visitors, gardens
js/audio.js             Synthesized music and effects
js/i18n.js              All text, English and Vietnamese
js/game.js              Input, screens, saves, frame loop
sw.js                   Offline cache
tests/                  Rule tests and a bot that plays every day
docs/                   Gameplay numbers and development notes
```

## Release

Served by GitHub Pages from `main`. Versions are git tags (latest `v0.7.0`).

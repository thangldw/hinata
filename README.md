# Hinata (日向)

A cat lane-defense game for the browser. A band of sunlight drifts across the garden: cats napping in the sun purr out fish, cats in the shade stay awake and guard the veranda. Keep at least three of the five drying fish safe for five days.

**Play:** https://thangldw.github.io/hinata/

## Features

- **Sun and shade:** a 4-tile sunbeam sweeps the 9×5 garden each day; from day 3, clouds can switch it off.
- **Cats and intruders:** five cats (Kitten, Mike, Daifuku, Kuro, Suzu) against mice, crows, tanuki, moles and weasels. A cat waking from a nap stores a special move.
- **Progression:** five days with up to three stars each, then Moonlight, an endless night mode with a saved best.
- **Fish economy:** tap fish tokens early for combo bonuses; golden tokens pay four times. A parasol (25 fish) shades a tile; shooing a cat refunds half its cost.
- **Extras:** garden album, photo export (PNG with a polaroid border), seasonal effects that respect reduced motion, synthesized sound with mute.

## Controls

| Input | Action |
|---|---|
| `1`–`5` or click a card | Pick a cat, then click a tile |
| `6` | Parasol |
| `0` | Shoo a cat |
| Arrow keys, `Enter`, `Esc` | Move the cursor, place, clear the pick |

On phones the header collapses into a Menu, and the game prefers landscape.

## Run locally

One `index.html` with Canvas 2D: no build step and no dependencies.

```sh
python3 -m http.server
```

Progress is kept in `localStorage` (keys prefixed `hinata-`).

## Layout

```
index.html            Game: CSS, markup and game code
docs/GAMEPLAY.md      Cats, foes, days and economy numbers
docs/DEVELOPMENT.md   Code layout, tuning constants and manual checks
```

There is no automated test suite.

## Release

Served by GitHub Pages from `main`. Versions are git tags (latest `v0.7.0`).

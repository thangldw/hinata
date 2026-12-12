# Hinata (日向)

A cat lane-defense game for the browser, built around a drifting sunbeam. Cats napping in the sun purr out fish; cats in the shade stay awake and guard the veranda. Protect the five drying fish for five days.

**Play:** https://thangldw.github.io/hinata/

## Features

- **Sun and shade:** a 4-tile band of sunlight sweeps across the 9×5 garden during each day. The tiles that earn fish in the morning become guard posts by evening. From day 3, passing clouds switch the sun off.
- **Five cats, five intruders:** Kitten, Mike, Daifuku, Kuro and Suzu against mice, crows, tanuki, moles and weasels, each with its own behaviour. A cat that wakes from a nap saves up a special move for the next intruder in its lane.
- **Five days plus Moonlight:** each day awards up to three stars and any unlocked day can be replayed. Clearing day 5 unlocks Moonlight, an endless night shift that gets longer and tougher every night, with a saved best.
- **Fish economy:** collect fish tokens by hand for combo bonuses; about one token in fifteen is golden and pays four times its value when swept up by hand. A small drip of fish arrives every 10 s.
- **Garden album:** portraits, bios and lifetime counts for every cat placed and every visitor shooed. With no card selected, tap a cat on the lawn to pet it.
- **Photo:** saves the current veranda as a PNG with a polaroid border and caption.
- **Seasons:** snow, cherry petals, fireflies or falling leaves according to the calendar (off when the system asks for reduced motion).
- Synthesized sound effects (no audio files) with a mute toggle.

## Controls

| Input | Action |
|---|---|
| `1`–`5` or click a card | Pick a cat, then click a tile to place it |
| `6` | Parasol (25 fish, from day 2): shade a tile |
| `0` | Shoo: send a cat home and refund half its cost |
| Click a fish token | Collect it early (tokens auto-credit after 5 s) |
| Pause, Speed, Sound buttons | Pause, toggle 2× speed, mute |

Losing three of the five drying fish ends the day.

## Running locally

Single-file HTML and Canvas 2D: no build step and no packages to install. The Nunito and Zen Maru Gothic fonts load from Google Fonts and the support QR images from `thangldw.github.io/assets/`; offline, the game still runs with fallback fonts. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server
```

then open http://localhost:8000/.

Progress is stored in `localStorage` under `hinata-day`, `hinata-stars`, `hinata-moon-best`, `hinata-muted` and `hinata-album`.

## Project layout

```
index.html            The game: CSS, markup and one IIFE of game code
docs/GAMEPLAY.md      Cats, foes, days, sunbeam and economy numbers
docs/DEVELOPMENT.md   Code layout, tuning constants and how changes are checked
```

There is no automated test suite; [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) describes how changes are checked.

## Release

Served by GitHub Pages from the root of `main`. Versions are git tags (latest: `v0.7.0`; not every version was tagged).

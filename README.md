# Hinata (日向)

Cat lane-defense browser game with a drifting sunbeam. Cats that nap in the sun purr out fish; cats in the shade stay awake and fight. Protect the five drying fish for five days.

**Play:** https://thangldw.github.io/hinata/

Single-file HTML + Canvas 2D. No build step, no dependencies. Open `index.html` in a browser to run it locally.

## How to play
- Pick a cat card (click, or keys `1`-`5`), then click a tile to place it. Cards have cooldowns.
- `6` Parasol (25 fish) casts shade on a tile; `0` Shoo removes a cat and refunds half its cost.
- Click fish tokens to collect them early; otherwise they auto-credit after 5 s. A small fish also drips in every 10 s.
- Lose three of the five drying fish and the day ends. Progress is saved per day in `localStorage` (`hinata-day`).

Details on cats, foes, the sunbeam and the economy: [docs/GAMEPLAY.md](docs/GAMEPLAY.md). Code layout and tuning: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Release
Hosted from `main` via GitHub Pages (Settings > Pages > Deploy from branch `main` / root). Versions are git tags (`v0.1.0`).

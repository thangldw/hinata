# Hinata (日向)

Cat lane-defense browser game with a drifting sunbeam. Cats that nap in the sun purr out fish; cats in the shade stay awake and fight. Protect the five drying fish for five days.

**Play:** https://thangldw.github.io/hinata/

Single-file HTML + Canvas 2D. No build step, no dependencies. Open `index.html` in a browser to run it locally.

## How to play
- Pick a cat card (click, or keys `1`-`5`), then click a tile to place it. Cards have cooldowns.
- `6` Parasol (25 fish) casts shade on a tile; `0` Shoo removes a cat and refunds half its cost.
- Click fish tokens to collect them early; otherwise they auto-credit after 5 s. A small fish also drips in every 10 s.
- Sweep up fish quickly for a combo bonus. About one fish in fifteen is golden: sweep it up by hand for four times the value (left alone it pays normally).
- Lose three of the five drying fish and the day ends. Each cleared day earns up to three stars; replay any unlocked day from the day picker.
- Clear day 5 to unlock **Moonlight**, an endless night shift that gets longer and tougher every night, with a saved best.
- **Garden album**: every cat you have placed and every visitor you have shooed, with portraits, bios and lifetime counts. Tap a cat to give it a pat.
- **Pet the cats**: with no card selected, tap a cat on the lawn for a purr and a heart (counts toward album pats; cosmetic only).
- **Photo**: saves the current veranda as a PNG with a polaroid border and a caption (day, fish kept).
- **Seasons**: the garden follows the calendar: snow in winter, cherry petals in spring, fireflies in summer and falling leaves in autumn (off when the system asks for reduced motion).
- Synth sound effects (no audio files) with a Sound on/off toggle.

Progress is saved in `localStorage` (`hinata-day`, `hinata-stars`, `hinata-moon-best`, `hinata-muted`, `hinata-album`).

Details on cats, foes, the sunbeam and the economy: [docs/GAMEPLAY.md](docs/GAMEPLAY.md). Code layout and tuning: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Release
Hosted from `main` via GitHub Pages (Settings > Pages > Deploy from branch `main` / root). Versions are git tags (`v0.1.0`, `v0.2.0`, `v0.3.0`, `v0.4.0`, `v0.5.0`, `v0.6.0`, `v0.7.0`).

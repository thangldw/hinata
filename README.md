# Hinata (日向)

A cat lane-defense game that runs in your browser. Cats nap in the sun to earn fish and wake in the shade to guard the veranda, and the sunlight never stops moving.

![Cats, a fox and a mouse in a garden half in sunlight](icons/cover.png)

**[Play now](https://thangldw.github.io/hinata/)**: free, no account, on a phone or a computer, in English or Vietnamese.

## How to play

1. **Place cats** on the 9×5 garden. Each costs fish.
2. **Watch the light.** A cat in the sun naps and makes fish. A cat in the shade is awake and fights. Dashed lines show where the light will be in 10 seconds.
3. **Collect fish** to afford more cats, or open a parasol to shade one square.
4. **Keep the drying fish safe.** You start with five and win the day with at least three left; all five earn three stars.

A cat that naps for more than three seconds saves a special move for when it wakes.

## What is in the game

- **15 days in three gardens:** spring, rain and maple, each ending with a boss.
- **Seven cats and eleven visitors.** From day 6 you choose which five cats to bring, and stars train them.
- **Daily garden:** the same garden for everyone on that date, with a streak and a result to share.
- **Moonlight:** endless nights that get harder, open after day 5.
- **Album, 12 keepsakes and photos** to collect along the way.
- **Comfort options:** a hands-on first lesson, gentle mode, less motion, keyboard play, separate music and effects volume.
- **Offline:** once it has loaded, it works without a connection.

Every cost, strength and rule is in [docs/GAMEPLAY.md](docs/GAMEPLAY.md).

## Controls

Tap or click a card, then a square, or drag the card onto the garden. On a keyboard:

| Key | Action |
|---|---|
| `1`–`5` | Pick a cat |
| `6` | Parasol |
| `0` | Shoo a cat (refunds half its cost) |
| Arrow keys, `Enter` | Move the cursor, place |
| `Esc` | Clear the pick |
| `P` | Pause |

## Your progress

Progress is saved only in your browser, on that device. Clearing the site's data erases it.

## Development

Canvas 2D and plain scripts, with no build step and no dependencies. You need Python (or any static server) to run it and Node to test it.

```sh
python3 -m http.server          # then open http://localhost:8000
node --test "tests/*.test.js"   # rules, plus a bot that plays every day
```

| Path | Contents |
|---|---|
| `index.html`, `style.css` | Page and look |
| `js/sim.js` | Rules and all tuning numbers, without any page code |
| `js/game.js` | Input, screens, saves and the frame loop |
| `js/art.js`, `js/audio.js` | Drawing; synthesized music and effects |
| `js/i18n.js` | All text in English and Vietnamese |
| `sw.js` | Offline cache |

Read [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) before changing the code. GitHub Pages publishes `main` on every push; releases mark the versions.

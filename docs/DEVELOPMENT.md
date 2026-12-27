# Development

Plain scripts loaded in order: `sim`, `i18n`, `audio`, `art`, `game`. No build step.

- **Rules** live in `js/sim.js`. `Game` has no DOM access; it reports what happened through `game.ev`, which `js/game.js` drains each frame (`ON`) to play sounds and effects. Tuning: `KIND`, `FOE`, `DAYS`.
- **Board** is 960x540 logical pixels, scaled by `devicePixelRatio`. The top 100 px is sky; the card tray and fish counter are DOM elements placed over it with the CSS unit `--u` (one board pixel).
- **Gardens** are painted once per day into offscreen canvases (`shade`, `sun`, `frame`). Sunlight is the `sun` painting clipped to the beams.
- **Upright phones:** `tall` turns the same board a quarter (veranda at the bottom, visitors from the top). Rules and board coordinates do not change. Draw board things after `aim()`, wrap sprites in `up()` and labels in `tag()` so they stand upright, and use `flat()` with `VW`/`VH` for things fixed to the screen. `TH`/`TW` must match the ratio in `style.css`.
- **Slow machines:** `pace()` watches frame times and lowers the drawing density, then the light detail (`lite`). It only goes down, and starts fresh on each visit. `hinata.detail` shows the current level.
- **Pausing:** `holds` is a set of reasons (`user`, `sheet`, `coach`); the rules run only when it is empty.
- **Text:** add every string to both languages in `js/i18n.js`; a test compares keys and placeholders.
- **Offline:** when you add a file, list it in `sw.js`. Own files are network-first, so updates show at once.
- **Saves:** `hinata-stars`, `-day`, `-moon-best`, `-daily`, `-album`, `-muted` hold progress from earlier versions too, so keep their format. The rest: `-bonds`, `-hand`, `-badges`, `-streak`, `-settings`, `-taught`.

## Test
`node --test "tests/*.test.js"` covers the rules and has a middling bot play every day. `node tests/bot.js` prints win rates; run it after changing any number.

For the page itself, open it with `#test` to get `window.hinata` (`begin(day, hand)`, `g`), then check it by hand or with a headless browser at 1280x800, 844x390 and 390x844.

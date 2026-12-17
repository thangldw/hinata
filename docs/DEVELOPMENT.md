# Development

## Layout
Everything lives in `index.html`: CSS, markup and one IIFE of game code.
- Canvas is 960x540 logical pixels, scaled by `devicePixelRatio`. Grid constants: `CELL=84`, `COLS=9`, `ROWS=5`, origin `BX=150, BY=102`; the top 96 px is the HUD.
- Loop: `requestAnimationFrame`, `dt` clamped to 0.05 s, then `update(dt * speed)` and `draw(now)`.
- Static garden is painted once into offscreen canvases (`bgShade`, `bgSun`); the sun band is drawn by clipping to the parallelogram and blitting `bgSun`.
- Tuning data: `KIND` (cats), `FOE`, `DAYS`. Sunbeam: `sunny(r, c)` / `sunnyX`.
- UI chrome uses the CSS tokens at the top of the stylesheet (`--bg`, `--panel`, `--accent`). The page is a single dark look by design.

## Run
Open `index.html`, or serve the folder: `python3 -m http.server`.

## Test
There is no test suite. Changes were checked with headless Chrome (Playwright): load the page, press Start, place cats, fast-forward the clock and assert there are no page errors. Keep any such script outside the repo.

## Support dialog
The "Fuel my next build" button opens a `<dialog>` with QR images hotlinked from `https://thangldw.github.io/assets/`. The game pauses while it is open.

## Small screens
- At 720 px wide or less, and on phones held sideways (landscape, height 560 px or less), the header buttons collapse into one Menu button. The menu is a `<dialog>` that pauses the game and proxies the header buttons (`speedBtn`, `soundBtn`, `photoBtn`, `albumBtn`, `fuelBtn`), so their logic stays in one place.
- Phones held sideways get a row layout: the title and Menu sit in a 64 px column, and the garden takes the full height (about 58 px squares on an 844x390 screen).
- Phones held upright show a dismissible hint to turn sideways (`hinata-rotate-seen` in localStorage).
- The key-binding sentence is wrapped in `.keys` and hidden on `pointer: coarse` devices.
- The intro shows three numbered steps (`#veilSteps`); end-of-day screens hide them and use `#veilText`.

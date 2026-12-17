# Gameplay

## Sunbeam
A skewed band of sunlight, 4 tiles wide, sweeps across the 9x5 garden over each day (5 tiles of travel). A tile is *sunny* when the band covers it, it is not under a parasol, and no cloud is overhead.
- Cat in sun: falls asleep and produces fish tokens.
- Cat in shade: awake, attacks foes in its lane.
- Dashed lines show where the band will be in 10 s, and the placement hint says when a square will fall asleep or wake soon (clouds aside).
- A cat that napped for more than 3 s and then loses the sun gets a wake-up move: it charges `min(2, 0.5 + nap/20)` and fires it at the next foe in its lane.

## Cats
| Cat | Cost | HP | Cooldown | Fish per token | Notes |
|---|---|---|---|---|---|
| Kitten | 50 | 60 | 4 s | 25 | small, cheap |
| Mike | 75 | 80 | 5 s | 35 | all-rounder |
| Daifuku | 50 | 400 | 12 s | 60 | large tank, big fish |
| Kuro | 100 | 120 | 8 s | 35 | |
| Suzu | 75 | 90 | 7 s | 35 | slows foes to 0.55x within 3.5 tiles |

Cards unlocked per day: 2 / 3 / 4 / 5 / 5.

## Foes
| Foe | HP | Speed | Damage | Behaviour |
|---|---|---|---|---|
| Mouse | 70 | 16 | 9 | baseline |
| Crow | 55 | 26 | 9 | hops over the first cat in its lane |
| Tanuki | 300 | 11 | 20 | tank |
| Mole | 60 | 15 | 10 | ignores sleeping cats |
| Weasel | 50 | 34 | 8 | 0.4x speed while in sunlight |

## Days
Five days, day length 90 / 110 / 130 / 140 / 150 s, starting fish 150 / 150 / 175 / 175 / 200. A "rush" marker on the progress bar sits at 82% of the day. From day 3, clouds pass over the garden (about 7 s each, warned 3 s ahead) and switch the sun off.

## Stars and day select
Finishing a day awards stars for the drying fish still on the rack: 5 fish = 3 stars, 4 = 2, 3 = 1. Best stars per day are kept in `localStorage` (`hinata-stars`), and the title and end-of-day cards show a day picker for every unlocked day.

## Moonlight (endless)
Clearing day 5 unlocks Moonlight, an endless night shift with all five cats. Night *n* (from 0) lasts `150 + 12n` s, spawns faster (`i0 = max(2.6, 4.4 - 0.25n)`, `i1 = max(1.2, 2 - 0.12n)`), starts with `200 + 25n` fish, and gives every foe `1 + 0.18n` times its HP. The run ends when three fish are stolen; the best night reached is stored as `hinata-moon-best`.

## Daily garden
The Daily button plays day 4's rules (four cats, parasols, clouds, tanuki and moles) with spawns, lanes and clouds drawn from a generator seeded by the local date, so everyone gets the same garden on the same day and a new one at midnight. It does not touch day stars or progress; the best result of the day (stars, then intruders shooed) is kept in `hinata-daily`.

## Album
The Album button lists the five cats and five visitors. A cat appears once you have placed it, a visitor once you have shooed one; lifetime counts and pats are stored in `hinata-album` (saved at the end of each day and when the album closes).

## Economy
Each fish token has a 1/15 chance to be golden; collected by hand it pays 4x its value (counted in the album), auto-credited it pays the normal value.
Collecting fish tokens by hand within 1.6 s of each other builds a combo; from the third token on, each one pays an extra `5 x combo` fish. Fish tokens credit automatically after 5 s. Passive drip: 25 fish every 10 s. Parasol: 25 fish, 6 s cooldown. Shoo refunds half the cat's cost.

Values mirror the constants `KIND`, `FOE` and `DAYS` in `index.html`; if they differ, the code wins.

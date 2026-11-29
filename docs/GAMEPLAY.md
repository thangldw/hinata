# Gameplay

## Sunbeam
A skewed band of sunlight, 4 tiles wide, sweeps across the 9x5 garden over each day (5 tiles of travel). A tile is *sunny* when the band covers it, it is not under a parasol, and no cloud is overhead.
- Cat in sun: falls asleep and produces fish tokens.
- Cat in shade: awake, attacks foes in its lane.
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

## Economy
Fish tokens credit automatically after 5 s. Passive drip: 25 fish every 10 s. Parasol: 25 fish, 6 s cooldown. Shoo refunds half the cat's cost.

Values mirror the constants `KIND`, `FOE` and `DAYS` in `index.html`; if they differ, the code wins.

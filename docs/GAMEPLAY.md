# Gameplay

Numbers mirror `js/sim.js`; if they differ, the code wins.

## Sunlight
A square is *sunny* when a beam covers it, it has no parasol and no cloud is overhead. A cat in the sun naps and makes fish; in the shade it is awake and guards its lane. Dashed lines show the beam 10 s ahead.

| Path | Movement |
|---|---|
| out | 4 squares wide, away from the house |
| home | 4 wide, towards the house |
| swing | 4 wide, out and back |
| split | two beams, 2 wide, crossing |

Warm stones are always sunny, even under a cloud. Ponds cannot hold a cat. Eight seconds after the day's end the light goes out and every cat wakes.

A nap longer than 3 s stores a wake-up move of strength `min(2, 0.5 + nap/20)`.

## Cats
| Cat | Cost | HP | Card cooldown | Fish | Awake | Wake-up move |
|---|---|---|---|---|---|---|
| Kitten | 50 | 60 | 4 s | 25 every 12 s | weak swats | runs down the lane |
| Mike | 75 | 80 | 5 s | 35 / 24 s | throws bones, 20 per 1.4 s | three piercing bones |
| Daifuku | 50 | 400 | 12 s | 60 / 30 s | blocks; heals 15/s asleep | pushes and stuns |
| Kuro | 100 | 120 | 8 s | 35 / 24 s | 45 per 0.6 s, close range | pounce, 120 |
| Suzu | 75 | 90 | 7 s | 35 / 24 s | slows to 0.55x within 3.5 squares | stuns the lane |
| Tora (day 6) | 125 | 140 | 9 s | 40 / 24 s | yarn, 26 per 2.1 s, also hits the lanes beside | giant yarn |
| Shiro (day 8) | 75 | 100 | 9 s | 35 / 24 s | heals the 8 squares around her, 7/s | heals 80 at once |

Training costs 1, 2 and 3 stars per level. Each level adds 12% HP and strength and shortens fish time. It does not apply in the daily garden.

## Visitors
| Visitor | HP | Speed | Damage | Behaviour |
|---|---|---|---|---|
| Mouse | 70 | 16 | 9 | |
| Crow | 55 | 26 | 9 | hops over the first cat |
| Tanuki | 300 | 11 | 20 | |
| Mole | 60 | 15 | 10 | passes under sleeping cats |
| Weasel | 50 | 34 | 8 | 0.4x speed in sunlight |
| Frog | 90 | 19 | 10 | changes lane every 4 s |
| Boar | 230 | 13 | 16 | one charge for 90, then stunned |
| Fox | 120 | 18 | 14 | unseen and unhittable in the shade unless a cat is within 1.6 squares |
| Tanuki chief (day 5) | 850 | 8 | 28 | boss |
| Giant toad (day 10) | 1050 | 8 | 28 | boss, changes lane every 6 s |
| Nine-tails (day 15) | 1250 | 9 | 26 | boss, changes lane every 8 s and calls a mouse |

A boss that gets through takes two fish. Gentle mode: visitors have 70% HP and 85% speed.

## Modes
- **Days 1–15:** the evening rush starts at 82% of the day. Stars: 5 fish = 3, 4 = 2, 3 = 1.
- **Daily garden:** day 4's rules with visitors, lanes, clouds and sun path seeded by the local date. Winning on consecutive dates builds a streak.
- **Moonlight** (after day 5): night *n* from 0 lasts `150 + 12n` s, visitors have `1 + 0.18n` times the HP, and the sun path rotates.

## Economy
Fish collected within 1.6 s of each other build a combo; from the third, each pays an extra `5 x combo`. 1 in 15 is golden and pays 4x by hand. Uncollected fish credit themselves after 5 s. 25 fish arrive every 10 s. Parasol: 25 fish, 6 s cooldown.

// A plain, middling player used to check that every day can be won. Not shipped to players.
const S = require('../js/sim.js');
module.exports = play;
function play(opts) {
  const g = new S.Game(opts), GUARD = g.hand.includes('tora') ? ['mike', 'kuro', 'tora'] : ['mike', 'kuro'];
  let think = 0;
  for (let i = 0; i < 20 * 600 && !g.over; i++) {
    g.update(.05); g.ev.length = 0;
    if ((think -= .05) > 0) continue; think = .6;
    for (const t of g.tokens.slice()) if (Math.random() < .5) g.collect(t.x, t.y);
    const lanes = [0, 1, 2, 3, 4].map(r => {
      const foes = g.foes.filter(f => f.r === r), cats = g.cats.filter(c => c.r === r);
      const near = foes.length ? Math.min(...foes.map(f => f.x)) : 9999;
      return { r, near, threat: foes.reduce((a, f) => a + f.hp, 0) - cats.filter(c => !c.asleep && GUARD.includes(c.kind)).length * 150, guards: cats.filter(c => GUARD.includes(c.kind)).length };
    });
    const put = (kinds, r, want) => {
      for (const c of want) for (const k of kinds) if (g.hand.includes(k) && !g.why(k, r, c) && g.place(k, r, c)) return true;
      return false;
    };
    const shady = r => [...Array(9).keys()].filter(c => !g.sunny(r, c) && !g.sunnySoon(r, c));
    const sunny = r => [...Array(9).keys()].filter(c => g.sunny(r, c) && g.sunnySoon(r, c));
    const naps = g.cats.filter(c => c.asleep).length;
    const hot = lanes.filter(l => l.threat > 0).sort((a, b) => a.near - b.near)[0];
    if (hot && put(GUARD.slice().reverse(), hot.r, shady(hot.r).filter(c => S.BX + c * S.CELL + 42 < hot.near - 60))) continue;
    if (hot && hot.near < 420) {
      // no shade left in front of the intruder: wake a guard with a parasol
      const s = g.cats.find(c => c.r === hot.r && c.asleep && GUARD.includes(c.kind)); if (s && g.day > 0) g.place('parasol', s.r, s.c);
      put(['daifuku'], hot.r, [...Array(9).keys()].filter(c => S.BX + c * S.CELL + 42 < hot.near - 50).reverse());
    }
    if (naps < 5 && (!hot || g.treats > 150)) { const r = Math.floor(Math.random() * 5); put(['kitten', 'mike'], r, sunny(r)); }
    else if (!hot && g.treats >= 175) { const l = lanes.slice().sort((a, b) => a.guards - b.guards)[0]; put(GUARD.slice().reverse(), l.r, shady(l.r)); }
  }
  return g;
}
if (require.main === module) for (let d = 0; d < 19; d++) {
  let n = 60, w = 0, st = 0; for (let i = 0; i < n; i++) { const g = play({ day: d, gentle: process.argv[2] === 'gentle', hand: d > 4 ? ['kitten', 'mike', 'daifuku', 'kuro', 'tora'] : null }); if (g.over && g.over.won) { w++; st += g.over.stars; } }
  console.log('day', d + 1, 'win', Math.round(w / n * 100) + '%', 'avg stars when won', (st / (w || 1)).toFixed(2));
}

// Each garden has its own test file so Node runs them side by side.
const test = require('node:test'), assert = require('node:assert/strict'), play = require('./bot.js');
module.exports = (from, to) => { for (let d = from; d < to; d++) test('a middling player can win day ' + (d + 1), () => {
  let wins = 0;
  for (let i = 0; i < 16; i++) { const g = play({ day: d, seed: 100 + i, hand: d > 4 ? ['kitten', 'mike', 'daifuku', 'kuro', 'tora'] : null }); assert.ok(g.over, 'the day must end'); if (g.over.won) wins++; }
  assert.ok(wins >= 4, wins + ' of 16');
}); };

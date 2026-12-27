// Game rules only: no DOM, no drawing, no text. Runs in the browser (window.Sim) and in Node (tests).
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Sim = make(); })(typeof self !== 'undefined' ? self : this, () => {
'use strict';
const W = 960, H = 540, CELL = 84, COLS = 9, ROWS = 5, BX = 150, BY = 102, BW = COLS * CELL, BH = ROWS * CELL;
const PREVIEW = 10, SUNSET = 8, RUSH = .82, PARASOL = { cost: 25, cd: 6 };

const KIND = {
  kitten:  { cost: 50,  hp: 60,  cd: 4,  rate: 12, size: .78, val: 25 },
  mike:    { cost: 75,  hp: 80,  cd: 5,  rate: 24, size: 1,   val: 35 },
  daifuku: { cost: 50,  hp: 400, cd: 12, rate: 30, size: 1.2, val: 60 },
  kuro:    { cost: 100, hp: 120, cd: 8,  rate: 24, size: 1,   val: 35 },
  suzu:    { cost: 75,  hp: 90,  cd: 7,  rate: 24, size: 1,   val: 35 },
  tora:    { cost: 125, hp: 140, cd: 9,  rate: 24, size: 1.08, val: 40 },
  shiro:   { cost: 75,  hp: 100, cd: 9,  rate: 24, size: .96, val: 35 }
};
const ORDER = Object.keys(KIND);
const FOE = {
  mouse:  { hp: 70,  speed: 16, dmg: 9 },
  crow:   { hp: 55,  speed: 26, dmg: 9 },
  tanuki: { hp: 300, speed: 11, dmg: 20 },
  mole:   { hp: 60,  speed: 15, dmg: 10 },
  weasel: { hp: 50,  speed: 34, dmg: 8 },
  frog:   { hp: 90,  speed: 19, dmg: 10, hop: 4 },
  boar:   { hp: 230, speed: 13, dmg: 16 },
  fox:    { hp: 120, speed: 18, dmg: 14 },
  chief:    { hp: 850,  speed: 8, dmg: 28, boss: true, size: 1.55 },
  toad:     { hp: 1050, speed: 8, dmg: 28, boss: true, size: 1.9, hop: 6 },
  ninetail: { hp: 1250, speed: 9, dmg: 26, boss: true, size: 1.6, hop: 8, summon: true }
};
// One entry per day. sun: out (away from the house), home (towards it), swing (there and back), split (two narrow beams that cross).
// mix: chance of each visitor, the rest are mice. clouds: [start, length]. ponds cannot hold a cat; warm squares are always sunny.
const DAYS = [
  { D: 90,  i0: 10,  i1: 5.5, start: 150, cards: 2, sun: 'out', mix: {} },
  { D: 110, i0: 8,   i1: 4,   start: 150, cards: 3, sun: 'out', mix: { crow: .3 } },
  { D: 130, i0: 6.5, i1: 3.2, start: 175, cards: 4, sun: 'out', mix: { tanuki: .18, crow: .22, mole: .16 }, clouds: [[45, 7], [85, 7]] },
  { D: 140, i0: 5.5, i1: 2.6, start: 175, cards: 5, sun: 'out', mix: { tanuki: .2, crow: .24, mole: .16, weasel: .15 }, clouds: [[45, 7], [85, 7], [122, 7]] },
  { D: 150, i0: 4.6, i1: 2.1, start: 200, cards: 5, sun: 'out', mix: { tanuki: .25, crow: .25, mole: .17, weasel: .17 }, clouds: [[45, 7], [85, 7], [122, 7]], boss: 'chief' },
  // rainy garden
  { D: 120, i0: 6.5, i1: 3.4, start: 200, cards: 6, sun: 'swing', mix: { frog: .4, crow: .1 }, clouds: [[50, 9]], ponds: ['1,5', '3,5'] },
  { D: 130, i0: 5.8, i1: 3,   start: 200, cards: 6, sun: 'swing', mix: { frog: .34, mole: .2, tanuki: .1 }, clouds: [[38, 9], [84, 9]], ponds: ['0,3', '2,6', '4,3'] },
  { D: 140, i0: 5.2, i1: 2.7, start: 200, cards: 7, sun: 'out', mix: { frog: .28, crow: .2, tanuki: .16, weasel: .12 }, clouds: [[30, 10], [70, 10], [110, 10]], ponds: ['1,4', '2,4', '3,4'] },
  { D: 145, i0: 4.9, i1: 2.5, start: 225, cards: 7, sun: 'swing', mix: { frog: .28, mole: .18, tanuki: .2, crow: .14 }, clouds: [[40, 10], [90, 12]], ponds: ['0,6', '1,2', '3,2', '4,6'] },
  { D: 155, i0: 4.6, i1: 2.3, start: 225, cards: 7, sun: 'swing', mix: { frog: .3, crow: .18, tanuki: .2, weasel: .14 }, clouds: [[35, 10], [75, 10], [115, 10]], ponds: ['1,5', '2,3', '3,5'], boss: 'toad' },
  // maple garden
  { D: 130, i0: 5.8, i1: 3.1, start: 225, cards: 7, sun: 'home', mix: { boar: .22, crow: .2 }, warm: ['2,1'] },
  { D: 140, i0: 5.3, i1: 2.8, start: 225, cards: 7, sun: 'split', mix: { fox: .26, mole: .16, weasel: .14 }, clouds: [[80, 7]], warm: ['0,1', '4,1'] },
  { D: 145, i0: 5,   i1: 2.6, start: 225, cards: 7, sun: 'home', mix: { fox: .2, boar: .18, crow: .2, tanuki: .1 }, clouds: [[60, 7]], warm: ['1,2', '3,2'] },
  { D: 150, i0: 4.7, i1: 2.4, start: 250, cards: 7, sun: 'split', mix: { fox: .2, boar: .2, frog: .2, tanuki: .14 }, clouds: [[50, 8], [105, 8]], warm: ['2,2'] },
  { D: 160, i0: 4.4, i1: 2.2, start: 250, cards: 7, sun: 'swing', mix: { fox: .2, boar: .2, crow: .16, weasel: .14, tanuki: .12 }, clouds: [[45, 8], [100, 8]], warm: ['1,1', '3,1'], boss: 'ninetail' }
];
const MOON = DAYS.length, DAILY_DAY = 3, HAND = 5, BOND_COST = [1, 2, 3];
function cfg(L) {
  if (L < MOON) return DAYS[L];
  const n = L - MOON;
  return { D: 150 + n * 12, i0: Math.max(2.6, 4.4 - n * .25), i1: Math.max(1.2, 2 - n * .12), start: 200 + n * 25, cards: 5, hpMul: 1 + n * .18, sun: ['out', 'swing', 'home', 'split'][n % 4], mix: DAYS[4].mix, clouds: DAYS[4].clouds };
}
const gardenOf = L => L >= MOON ? 3 : Math.floor(L / 5);
function seeded(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dateSeed = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const rowOff = r => (2 - r) * 12;
const key = (r, c) => r + ',' + c;
const starsFor = left => left === 5 ? 3 : left === 4 ? 2 : left === 3 ? 1 : 0;

// Sun beams at progress p (0..1): list of {l, w} in board pixels, before the per-row skew.
function beamsAt(mode, p) {
  p = Math.max(0, Math.min(1, p)); const far = 5 * CELL;
  if (mode === 'home') return [{ l: BX + far * (1 - p), w: 4 * CELL }];
  if (mode === 'swing') return [{ l: BX + far * (1 - Math.cos(p * Math.PI * 2)) / 2, w: 4 * CELL }];
  if (mode === 'split') return [{ l: BX + 7 * CELL * p, w: 2 * CELL }, { l: BX + 7 * CELL * (1 - p), w: 2 * CELL }];
  return [{ l: BX + far * p, w: 4 * CELL }];
}

class Game {
  constructor(o = {}) {
    const L = this.day = o.day || 0, C = this.C = Object.assign({}, cfg(L), o.sun ? { sun: o.sun } : {});
    this.rand = o.seed == null ? Math.random : seeded(o.seed);
    this.bonds = o.bonds || {}; this.gentle = !!o.gentle;
    this.hand = (o.hand && o.hand.length ? o.hand : ORDER.slice(0, Math.min(HAND, C.cards))).slice();
    this.time = 0; this.drip = 6; this.treats = C.start; this.cats = []; this.foes = []; this.shots = []; this.tokens = [];
    this.shade = new Set(); this.ponds = new Set(C.ponds || []); this.warm = new Set(C.warm || []);
    this.fish = [true, true, true, true, true]; this.cool = {}; this.shooed = 0; this.combo = 0; this.comboT = 0; this.bestCombo = 0;
    this.parasols = 0; this.lostCats = 0; this.over = null; this.ev = [];
    this.clouds = (C.clouds || []).map(([t, d]) => ({ t: t + this.rand() * 6, d }));
    this.overcast = false; this.schedule = this.makeSchedule();
  }
  emit(e, d) { this.ev.push(Object.assign({ e }, d)); }
  pick() { let r = this.rand(); for (const k in this.C.mix) { r -= this.C.mix[k]; if (r < 0) return k; } return 'mouse'; }
  makeSchedule() {
    const C = this.C, out = [], lane = () => Math.floor(this.rand() * ROWS); let t = 25;
    while (t < C.D * .8) { out.push({ t, kind: this.pick(), r: lane() }); t += (C.i0 + (C.i1 - C.i0) * t / C.D) * (.8 + .4 * this.rand()); }
    const rush = this.day < 5 ? 5 + 3 * this.day : this.day < MOON ? 11 + Math.floor((this.day - 5) * .7) : 20 + 3 * (this.day - MOON);
    for (let k = 0; k < rush; k++) out.push({ t: C.D * RUSH + k * 1.3, kind: this.pick(), r: lane() });
    if (C.boss) out.push({ t: C.D * RUSH + 2, kind: C.boss, r: 1 + Math.floor(this.rand() * 3) });
    return out.sort((a, b) => a.t - b.t);
  }
  beams(t) { return beamsAt(this.C.sun, (t == null ? this.time : t) / this.C.D); }
  // The light goes out SUNSET seconds after the day ends. Without this, a cat healing in a parked sunbeam could hold the last visitor forever.
  isDark(t) { return (t == null ? this.time : t) > this.C.D + SUNSET; }
  sunnyX(r, x, t) { if (this.overcast && t == null || this.isDark(t)) return false; const o = rowOff(r); return this.beams(t).some(b => x > b.l + o && x < b.l + o + b.w); }
  sunny(r, c, t) { const k = key(r, c); if (this.shade.has(k) || this.isDark(t)) return false; return this.warm.has(k) || this.sunnyX(r, BX + c * CELL + 42, t); }
  sunnySoon(r, c) { return this.sunny(r, c, this.time + PREVIEW); }
  catAt(r, c) { return this.cats.find(k => k.r === r && k.c === c); }
  fishLeft() { return this.fish.filter(Boolean).length; }
  // null when the pick can be placed, otherwise the reason
  why(kind, r, c) {
    if (r < 0 || c < 0 || r >= ROWS || c >= COLS) return 'out';
    const k = key(r, c), cost = kind === 'parasol' ? PARASOL.cost : KIND[kind].cost;
    if (kind === 'parasol') { if (this.shade.has(k)) return 'taken'; }
    else if (this.catAt(r, c)) return 'taken'; else if (this.ponds.has(k)) return 'pond';
    if (this.treats < cost) return 'poor';
    return this.cool[kind] > 0 ? 'cooling' : null;
  }
  place(kind, r, c) {
    if (this.why(kind, r, c)) return false;
    if (kind === 'parasol') { this.treats -= PARASOL.cost; this.cool.parasol = PARASOL.cd; this.shade.add(key(r, c)); this.parasols++; this.emit('placed', { kind, r, c }); return true; }
    const K = KIND[kind], lv = this.bonds[kind] || 0, hp = Math.round(K.hp * (1 + .12 * lv));
    this.treats -= K.cost; this.cool[kind] = K.cd;
    this.cats.push({ kind, r, c, x: BX + c * CELL + 42, y: BY + r * CELL + 44, hp, mhp: hp, pw: 1 + .12 * lv, rate: K.rate / (1 + .1 * lv), prod: K.rate * .6, cd: .4, swipe: 0, hurt: 0, alert: false, asleep: this.sunny(r, c), born: .25, nap: 0, charge: 0, gone: 0, pt: 0, px: 0, pet: 0 });
    this.emit('placed', { kind, r, c }); return true;
  }
  shoo(r, c) {
    const k = this.catAt(r, c); if (!k) return false;
    const back = Math.floor(KIND[k.kind].cost / 2); this.treats += back; this.cats = this.cats.filter(z => z !== k);
    this.emit('float', { x: k.x, y: k.y - 30, v: back }); this.emit('puff', { x: k.x, y: k.y, col: '#ffd9b0' }); return true;
  }
  pet(r, c) { const k = this.catAt(r, c); if (!k || k.pet > 0) return false; k.pet = .8; k.born = .2; this.emit('pet', { x: k.x, y: k.y }); return true; }
  collect(x, y, rad = 40) {
    let n = 0;
    for (const t of this.tokens) if (!t.got && Math.hypot(t.x - x, t.y - y) < rad) {
      t.got = true; n++; const v = t.gold ? t.v * 4 : t.v; this.treats += v;
      this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 1.6; this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.emit('collect', { x: t.x, y: t.y, v, gold: t.gold, combo: this.combo });
      if (this.combo >= 3) { const b = 5 * this.combo; this.treats += b; this.emit('combo', { x: t.x, y: t.y - 22, n: this.combo, v: b }); }
    }
    if (n) this.tokens = this.tokens.filter(t => !t.got);
    return n;
  }
  hit(f, d) { f.hp -= d; f.hurt = .15; }
  stun(f, s) { f.stun = FOE[f.kind].boss ? s * .5 : s; }
  spawn(kind, r, x) {
    const F = FOE[kind], hp = F.hp * (this.C.hpMul || 1) * (this.gentle ? .7 : 1);
    this.foes.push({ kind, r, x: x == null ? BX + BW + 40 : x, y: BY + r * CELL + 46, hp, mhp: hp, flown: false, skip: null, fly: false, hurt: 0, hop: F.hop || 0, air: 0, hidden: kind === 'fox', ph: Math.random() * 6 });
    if (F.boss) this.emit('boss', { kind });
  }
  update(dt) {
    if (this.over) return;
    this.time += dt; this.comboT = Math.max(0, this.comboT - dt);
    const t = this.time, wasOver = this.overcast;
    this.overcast = this.clouds.some(k => t >= k.t && t < k.t + k.d);
    if (this.overcast !== wasOver) this.emit(this.overcast ? 'cloud' : 'clear');
    if (!this.sunset && this.isDark()) { this.sunset = true; this.emit('sunset'); }
    this.drip -= dt; if (this.drip <= 0) { this.drip = 10; this.treats += 25; this.emit('drip', { v: 25 }); }
    while (this.schedule.length && this.schedule[0].t <= t) { const s = this.schedule.shift(); this.spawn(s.kind, s.r); }
    for (const k in this.cool) if (this.cool[k] > 0) this.cool[k] -= dt;
    this.updateCats(dt); this.updateFoes(dt); this.updateShots(dt);
    for (const f of this.foes) if (f.hp <= 0 && !f.left) { this.shooed++; this.emit('shooed', { kind: f.kind, x: f.x, y: f.y }); }
    this.foes = this.foes.filter(f => f.hp > 0);
    for (const c of this.cats) if (c.hp <= 0) { this.lostCats++; this.emit('lost', { x: c.x, y: c.y, kind: c.kind }); }
    this.cats = this.cats.filter(c => c.hp > 0);
    for (const k of this.tokens) { k.life -= dt; if (k.life <= 0) { this.treats += k.v; this.emit('float', { x: k.x, y: k.y, v: k.v }); } }
    this.tokens = this.tokens.filter(k => k.life > 0);
    const left = this.fishLeft();
    if (left <= 2) this.over = { won: false, left, stars: 0 };
    else if (t > this.C.D && !this.schedule.length && !this.foes.length) this.over = { won: true, left, stars: starsFor(left) };
  }
  updateCats(dt) {
    for (const c of this.cats) {
      const K = KIND[c.kind], was = c.asleep, dn = v => Math.max(0, v - dt);
      c.asleep = this.sunny(c.r, c.c);
      c.hurt = dn(c.hurt); c.swipe = dn(c.swipe); c.gone = dn(c.gone); c.pt = dn(c.pt); c.born = dn(c.born); c.pet = dn(c.pet);
      if (c.asleep) c.nap += dt; else { if (was && c.nap > 3) { c.charge = Math.min(2, .5 + c.nap / 20) * c.pw; this.emit('woke', { x: c.x, y: c.y }); } c.nap = 0; }
      const lane = this.foes.filter(f => f.r === c.r && f.x > c.x - 12 && !f.hidden && f.hp > 0);
      c.alert = !c.asleep && lane.length > 0;
      if (c.asleep) {
        c.prod -= dt;
        if (c.prod <= 0) { c.prod = c.rate; this.tokens.push({ x: c.x + (Math.random() - .5) * 30, y: c.y - 30, life: 5, v: K.val, ph: Math.random() * 6, gold: Math.random() < 1 / 15 }); this.emit('token'); }
        if (c.kind === 'daifuku') c.hp = Math.min(c.mhp, c.hp + 15 * dt);
        continue;
      }
      if (c.kind === 'shiro') { // awake: looks after the cats next to her; the wake-up hug is saved until someone needs it
        const near = this.cats.filter(o => Math.abs(o.r - c.r) < 2 && Math.abs(o.c - c.c) < 2);
        for (const o of near) if (o.hp < o.mhp) { o.hp = Math.min(o.mhp, o.hp + 7 * c.pw * dt); o.healed = .3; }
        if (c.charge > 0 && near.some(o => o.hp < o.mhp * .6)) { for (const o of near) o.hp = Math.min(o.mhp, o.hp + 80 * c.charge); this.emit('ring', { x: c.x, y: c.y }); this.move(c, 'shiro'); }
        for (const f of lane) if (f.x - c.x < 50) this.hit(f, 9 * c.pw * dt);
        continue;
      }
      if (c.charge > 0 && lane.length) this.special(c, lane);
      if (c.volley > 0) { c.vt -= dt; if (c.vt <= 0) { this.shots.push({ x: c.x + 18, y: c.y - 8, r: c.r, v: 340, pierce: true, hit: new Set(), dmg: 30 * c.vp }); c.volley--; c.vt = .18; } }
      c.cd -= dt;
      const inView = lane.some(f => f.x < BX + BW + 10);
      if (c.kind === 'mike') { if (c.cd <= 0 && inView) { this.shots.push({ x: c.x + 18, y: c.y - 8, r: c.r, dmg: 20 * c.pw }); c.cd = 1.4; c.throw = .2; } c.throw = dn(c.throw || 0); }
      else if (c.kind === 'tora') { if (c.cd <= 0 && inView) { this.shots.push({ x: c.x + 18, y: c.y - 8, r: c.r, v: 230, yarn: true, dmg: 26 * c.pw }); c.cd = 2.1; } }
      else if (c.kind === 'kuro') { const near = lane.filter(f => f.x - c.x < 110).sort((a, b) => a.x - b.x)[0]; if (near && c.cd <= 0) { this.hit(near, 45 * c.pw); c.cd = .6; c.swipe = .25; } }
      else if (c.kind === 'kitten') { for (const f of lane) if (f.x - c.x < 50) this.hit(f, 6 * c.pw * dt); }
      else if (c.kind === 'suzu') { for (const f of lane) if (f.x - c.x < 3.5 * CELL) f.slow = .3; }
    }
  }
  move(c, kind) { c.charge = 0; this.emit('move', { x: c.x, y: c.y - 46, kind }); }
  special(c, lane) {
    const p = c.charge;
    if (c.kind === 'kitten') { this.shots.push({ x: c.x, y: c.y, r: c.r, v: 520, pierce: true, zoom: true, hit: new Set(), dmg: 40 * p }); c.gone = (BX + BW - c.x) / 520 + .3; }
    else if (c.kind === 'mike') { c.volley = 3; c.vt = 0; c.vp = p; }
    else if (c.kind === 'tora') this.shots.push({ x: c.x + 18, y: c.y - 8, r: c.r, v: 200, yarn: true, big: true, dmg: 80 * p });
    else if (c.kind === 'kuro') { const near = lane.slice().sort((a, b) => a.x - b.x)[0]; this.hit(near, 120 * p); c.px = near.x - c.x - 20; c.pt = .35; c.swipe = .35; }
    else if (c.kind === 'suzu') { for (const f of lane) { this.stun(f, 1.6 * p); this.hit(f, 10); } this.emit('ring', { x: c.x + 30, y: c.y }); }
    else {
      const close = lane.filter(f => f.x - c.x < 2.2 * CELL); if (!close.length) return;
      for (const f of close) { f.x = Math.min(BX + BW + 40, f.x + 90 * p * (FOE[f.kind].boss ? .4 : 1)); this.stun(f, 2 * p); this.hit(f, 15); }
      this.emit('ring', { x: c.x + 30, y: c.y });
    }
    this.move(c, c.kind);
  }
  updateFoes(dt) {
    for (const f of this.foes) {
      if (f.hp <= 0) continue;
      const F = FOE[f.kind]; f.hurt = Math.max(0, f.hurt - dt); f.slow = Math.max(0, (f.slow || 0) - dt); f.air = Math.max(0, f.air - dt);
      const ty = BY + f.r * CELL + 46; f.y += (ty - f.y) * Math.min(1, dt * 7);
      // a fox slips through the shade unseen until sunlight or a nearby cat gives it away
      if (f.kind === 'fox') { const hid = !this.sunnyX(f.r, f.x) && f.x > BX + 30 && !this.cats.some(c => c.r === f.r && Math.abs(f.x - c.x) < 1.6 * CELL); if (f.hidden && !hid) this.emit('puff', { x: f.x, y: f.y, col: '#ffe1b8' }); f.hidden = hid; }
      if (f.stun > 0) { f.stun -= dt; f.biting = false; continue; }
      if (f.skip && (f.skip.hp <= 0 || f.x < f.skip.x - 40)) f.skip = null;
      f.fly = !!f.skip;
      let block = null;
      for (const c of this.cats) if (c.r === f.r && c.hp > 0 && c !== f.skip && !(f.kind === 'mole' && c.asleep)) { const d = f.x - c.x; if (d > -12 && d < (F.boss ? 52 : 36)) { block = c; break; } }
      if (block && f.kind === 'crow' && !f.flown) { f.flown = true; f.skip = block; f.fly = true; block = null; }
      if (F.hop && !block && f.x < BX + BW - 20) {
        f.hop -= dt;
        if (f.hop <= 0) { const o = [f.r - 1, f.r + 1].filter(r => r >= 0 && r < ROWS); f.r = o[Math.floor(this.rand() * o.length)]; f.hop = F.hop; f.air = .45; if (F.summon) this.spawn('mouse', Math.floor(this.rand() * ROWS)); this.emit('hop', { x: f.x, y: f.y }); }
      }
      if (f.kind === 'boar') {
        if (!f.dash && !f.dashed && this.cats.some(c => c.r === f.r && f.x > c.x && f.x - c.x < 3 * CELL)) { f.dash = true; f.dashed = true; this.stun(f, .7); this.emit('dash', { x: f.x, y: f.y }); continue; }
        if (f.dash && block) { block.hp -= 90; block.hurt = .3; f.dash = false; this.stun(f, 1.4); this.emit('bump', { x: block.x + 20, y: block.y }); continue; }
      }
      if (block) { block.hp -= F.dmg * dt; block.hurt = .12; f.biting = true; }
      else { f.x -= F.speed * (f.dash ? 6 : 1) * (this.gentle ? .85 : 1) * (f.slow > 0 ? .55 : 1) * (f.kind === 'weasel' && this.sunnyX(f.r, f.x) ? .4 : 1) * dt; f.biting = false; }
      if (f.x < BX - 34) {
        f.hp = 0; f.left = true;
        for (let n = F.boss ? 2 : 1; n--;) { const i = this.fish[f.r] ? f.r : this.fish.findIndex(Boolean); if (i >= 0) { this.fish[i] = false; this.emit('stolen', { r: i, x: 74, y: BY + i * CELL + 30 }); } }
      }
    }
  }
  updateShots(dt) {
    const open = f => f.hp > 0 && !f.hidden;
    for (const s of this.shots) {
      s.x += (s.v || 270) * dt;
      if (s.pierce) { for (const f of this.foes) if (f.r === s.r && open(f) && !s.hit.has(f) && Math.abs(f.x - s.x) < 24) { s.hit.add(f); this.hit(f, s.dmg); this.emit('puff', { x: f.x - 8, y: f.y - 6, col: '#ffe9a8' }); } continue; }
      const hit = this.foes.find(f => f.r === s.r && open(f) && Math.abs(f.x - s.x) < 18);
      if (!hit) continue;
      if (s.yarn) { const R = s.big ? 130 : 74, reach = s.big ? 2 : 1; for (const f of this.foes) if (open(f) && Math.abs(f.r - s.r) <= reach && Math.abs(f.x - hit.x) < R) this.hit(f, s.dmg); this.emit('ring', { x: hit.x, y: hit.y, small: !s.big }); }
      else this.hit(hit, s.dmg);
      s.x = 9999; this.emit('puff', { x: hit.x - 8, y: hit.y - 6, col: s.yarn ? '#ff9d7a' : '#e6d3b5' });
    }
    this.shots = this.shots.filter(s => s.x < (s.zoom ? BX + BW + 10 : W + 20));
  }
}
return { W, H, CELL, COLS, ROWS, BX, BY, BW, BH, PREVIEW, SUNSET, RUSH, PARASOL, KIND, ORDER, FOE, DAYS, MOON, DAILY_DAY, HAND, BOND_COST, cfg, gardenOf, beamsAt, rowOff, key, seeded, dateSeed, starsFor, Game };
});

// The app around the rules: drawing each frame, input, screens, saves.
(() => {
'use strict';
const S = window.Sim, A = window.Art, { W, H, CELL, COLS, ROWS, BX, BY, BW, BH, KIND, ORDER, FOE, DAYS, MOON } = S, { INK, FONT } = A, sfx = Sound.sfx;
const $ = id => document.getElementById(id);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem('hinata-' + k)); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem('hinata-' + k, JSON.stringify(v)); } catch (e) {} };

// ---------- saved state ----------
const album = Object.assign({ shooed: {}, placed: {}, pats: 0 }, load('album', {}));
let stars = load('stars', []), reached = +load('day', 0) || 0, moonBest = load('moon-best', 0), dailyBest = load('daily', null), streak = load('streak', { last: '', n: 0 });
let bonds = load('bonds', {}), handSaved = load('hand', null), badges = load('badges', []);
const opt = Object.assign({ music: .6, sfx: .8, gentle: false, calm: false, lang: /^vi/i.test(navigator.language) ? 'vi' : 'en' }, load('settings', {}));
Sound.vol.muted = load('muted', false); Sound.vol.music = opt.music; Sound.vol.sfx = opt.sfx;
const saveOpt = () => save('settings', opt);
const T = (k, v) => { let s = (TEXT[opt.lang] || TEXT.en)[k]; if (s == null) s = TEXT.en[k] == null ? k : TEXT.en[k]; return v ? s.replace(/\{(\w+)\}/g, (_, n) => v[n]) : s; };
const still = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => opt.calm || still.matches;
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
const streakNow = () => streak.last === today() || streak.last === yesterday() ? streak.n : 0;
const isOpen = i => i === 0 || i <= reached || !!stars[i - 1];
const lastOpen = () => { let m = 0; for (let i = 0; i < MOON; i++) if (isOpen(i)) m = i; return m; };
const catPool = () => ORDER.slice(0, DAYS[lastOpen()].cards);
const joinsOn = k => DAYS.findIndex(d => d.cards > ORDER.indexOf(k)) + 1;
const starsTotal = () => stars.reduce((a, b) => a + (b || 0), 0);
const starsSpent = () => Object.values(bonds).reduce((a, lv) => a + S.BOND_COST.slice(0, lv).reduce((x, y) => x + y, 0), 0);
const starsFree = () => Math.max(0, starsTotal() - starsSpent());

// ---------- DOM helper ----------
function el(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const k in props || {}) { const v = props[k]; if (k === 'on') n.addEventListener('click', v); else if (k in n && k !== 'style') n[k] = v; else n.setAttribute(k, v); }
  n.append(...kids.flat().filter(x => x != null && x !== false)); return n;
}
let dpr = Math.min(2, window.devicePixelRatio || 1), lite = false; // both drop on slow machines, see pace()
function picture(size, paint) { const k = el('canvas', { width: size * 2, height: size * 2 }), g = k.getContext('2d'), old = A.use(g); g.scale(2, 2); paint(g); A.use(old); k.setAttribute('aria-hidden', 'true'); return k; }
const catPic = (k, o, size = 88) => picture(size, g => { g.scale(size / 88, size / 88); const z = k === 'daifuku' ? .86 : 1; g.translate(46, 52); g.scale(z, z); A.cat(0, 0, k, o || {}, 0); });
const foePic = (k, size = 88) => picture(size, g => { const z = size / 88 / (FOE[k].size ? FOE[k].size * .95 : 1); g.translate(size / 2, size * .57); g.scale(z, z); A.foe({ kind: k, x: 0, y: 0, hp: 1, mhp: 1, ph: 0, hurt: 0, pose: true, hidden: false }, 0); });
const say = s => { $('live').textContent = s; };
let toastT = 0; function toast(s) { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 3200); }

// ---------- session ----------
let g = null, mode = 'title', run = {}, selected = null, speed = 1, kb = null, coach = null, demo = null;
const ptr = { x: -99, y: -99 }, holds = new Set();
let floats = [], puffs = [], rings = [], shake = 0, flash = 0, banner = null, theme = 0, art = {};
let setArgs = []; function paintSet(th, ponds, warm) { setArgs = [th, ponds, warm]; theme = th; art = { shade: A.garden(th, false, dpr, ponds, warm), sun: A.garden(th, true, dpr, ponds, warm), frame: A.frameOf(th, dpr) }; }
const cv = $('game'), ctx = cv.getContext('2d');
// Upright phones: the same board turned a quarter, veranda at the bottom, visitors coming down from the hills.
// The rules never know. aim() sets the turn, up() stands a sprite or a text back on its feet, pt() turns touches back.
const SKY = 58, FAR = 924, SIDE = 102, TW = 424, TH = SKY + FAR - 28, upright = matchMedia('(max-width: 720px) and (orientation: portrait)');
let tall = false, VW = W, VH = H;
const fit = () => { cv.width = VW * dpr; cv.height = VH * dpr; };
function setView() { tall = upright.matches && mode !== 'title'; VW = tall ? TW : W; VH = tall ? TH : H; document.body.classList.toggle('tall', tall); fit(); sizeText(); }
upright.addEventListener('change', setView);
const flat = (dx = 0, dy = 0) => ctx.setTransform(dpr, 0, 0, dpr, dx * dpr, dy * dpr);
const aim = (k, dx = 0, dy = 0) => tall ? ctx.setTransform(0, -k, k, 0, (dx - SIDE) * dpr, (dy + SKY + FAR) * dpr) : ctx.setTransform(k, 0, 0, k, dx * dpr, dy * dpr);
const up = (x, y, f) => { if (!tall) return f(); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2); ctx.translate(-x, -y); f(); ctx.restore(); };
const musicScene = () => { const p = g ? g.time / g.C.D : 0; Sound.scene(mode !== 'play' ? 'title' : g.day >= MOON ? 'night' : 'day' + S.gardenOf(g.day), mode === 'play' && p > S.RUSH); };

function buildDemo() {
  demo = new S.Game({ day: 1 }); demo.C.sun = 'swing';
  for (const [k, r, q] of [['shiro', 0, 6], ['kitten', 1, 4], ['mike', 1, 7], ['daifuku', 2, 5], ['tora', 3, 7], ['kuro', 4, 6], ['suzu', 4, 4], ['kitten', 3, 5]]) { demo.treats = 999; demo.cool = {}; demo.place(k, r, q); }
  for (const c of demo.cats) c.born = 0; demo.ev = [];
  demo.schedule = []; demo.spawn('mouse', 2, BX + 7.6 * CELL); demo.spawn('fox', 0, BX + 8.2 * CELL); demo.foes[1].hidden = false; paintSet(0);
}
function begin() {
  const o = { day: run.day, bonds, gentle: opt.gentle, hand: run.hand };
  if (run.daily) Object.assign(o, { day: S.DAILY_DAY, seed: S.dateSeed('hinata:' + run.daily), sun: ['out', 'swing', 'home'][S.dateSeed('sun:' + run.daily) % 3], bonds: {}, gentle: false, hand: ORDER.slice(0, S.HAND) });
  g = new S.Game(o); mode = 'play'; setView(); selected = null; kb = null; floats = []; puffs = []; rings = []; shake = 0; banner = null; holds.clear(); run.patted = 0;
  paintSet(S.gardenOf(g.day), [...g.ponds], [...g.warm]); hideScreen(); $('hud').hidden = false; buildTray(); syncBar(); Sound.start(); musicScene();
  coach = null; if (run.day === 0 && !run.daily && !stars[0] && !load('taught', false)) startCoach(); else $('coach').hidden = true;
  cv.focus && document.activeElement && document.activeElement.blur();
}
function toTitle() { g = null; mode = 'title'; setView(); holds.clear(); coach = null; $('coach').hidden = true; $('hud').hidden = true; buildDemo(); syncBar(); musicScene(); showTitle(); }

// ---------- first lesson: time waits while the player finds each step ----------
function startCoach() { coach = { step: 0, t: 0 }; coachStep(1); }
function coachStep(n) {
  coach.step = n; coach.t = 0; const wait = n === 1 || n === 2 || n === 4 || n === 5;
  wait ? holds.add('coach') : holds.delete('coach');
  if (n === 2 || n === 5) coach.spots = n === 2 ? [[2, 1], [1, 1], [3, 1], [2, 2]] : [[coach.lane, 5], [coach.lane, 6]];
  else coach.spots = [];
  if (n === 3) for (const c of g.cats) c.prod = .7;
  if (n === 4) { g.schedule = g.schedule.filter(s => s.t > 32); coach.lane = 2; g.spawn('mouse', 2); g.foes[g.foes.length - 1].x = BX + 8.4 * CELL; g.treats = Math.max(g.treats, 75); g.cool.mike = 0; }
  $('coach').hidden = false; $('coachText').textContent = T('c' + n); $('coachBtn').textContent = T(n === 6 ? 'gotIt' : 'skip');
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('coach-on', (n === 1 && p.dataset.k === 'kitten') || (n === 4 && p.dataset.k === 'mike')));
}
function endCoach() { if (!coach) return; coach = null; holds.delete('coach'); save('taught', true); $('coach').hidden = true; document.querySelectorAll('.coach-on').forEach(p => p.classList.remove('coach-on')); }
$('coachBtn').addEventListener('click', endCoach);
{ const k = $('coachCat'), q = k.getContext('2d'), old = A.use(q); q.scale(128 / 88, 128 / 88); A.cat(44, 52, 'mike', {}, 0); A.use(old); }
{ const q = $('purseFish').getContext('2d'), old = A.use(q); q.scale(2, 2); A.fish(16, 12, .9, 0); A.use(old); }

// ---------- tray ----------
let panels = [];
const tray = () => g.hand.concat(g.day >= 1 ? ['parasol'] : [], ['shoo']);
function buildTray() {
  const box = $('noren'); box.textContent = ''; box.setAttribute('aria-label', T('cats')); panels = [];
  tray().forEach((k, i) => {
    const cost = k === 'shoo' ? null : k === 'parasol' ? S.PARASOL.cost : KIND[k].cost;
    const pic = k === 'parasol' ? picture(88, q => { q.scale(.92, .92); A.parasol(48, 62, 0); }) : k === 'shoo' ? picture(88, q => { q.strokeStyle = '#fffaf0'; q.lineWidth = 6; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(24, 40); q.lineTo(44, 22); q.lineTo(64, 40); q.moveTo(31, 38); q.lineTo(31, 60); q.lineTo(57, 60); q.lineTo(57, 38); q.stroke(); }) : catPic(k);
    const keyNo = k === 'shoo' ? 0 : k === 'parasol' ? 6 : i + 1, cool = el('span', { className: 'cool' });
    const b = el('button', { type: 'button', className: 'panel', title: k === 'shoo' || k === 'parasol' ? T(k) : T('b_' + k) }, pic, cost != null && el('span', { className: 'cost' }, String(cost)), el('span', { className: 'key' }, String(keyNo)), el('span', { className: 'name' }, T(k)), cool);
    b.dataset.k = k; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', T(k) + (cost != null ? ', ' + cost : ''));
    b.addEventListener('click', e => { if (dragged) { dragged = false; return; } pick(k); if (e.detail) b.blur(); });
    b.addEventListener('pointerdown', e => { drag = { k, x: e.clientX, y: e.clientY, id: e.pointerId }; dragged = false; });
    box.append(b); panels.push({ k, b, cool, cost, cd: k === 'parasol' ? S.PARASOL.cd : k === 'shoo' ? 1 : KIND[k].cd, h: '', poor: null, sel: null });
  });
  shownTreats = -1;
}
let shownTreats = -1, drag = null, dragged = false;
function syncTray() {
  const tr = Math.floor(g.treats);
  if (tr !== shownTreats) { const up = tr > shownTreats && shownTreats >= 0; shownTreats = tr; $('treats').textContent = tr; $('purse').setAttribute('aria-label', T('fishLabel', { n: tr })); if (up) { $('purse').classList.remove('bump'); void $('purse').offsetWidth; $('purse').classList.add('bump'); } }
  for (const p of panels) {
    const poor = p.cost != null && tr < p.cost, sel = selected === p.k, h = Math.round(Math.max(0, g.cool[p.k] || 0) / p.cd * 100) + '%';
    if (poor !== p.poor) p.b.classList.toggle('poor', p.poor = poor); if (sel !== p.sel) p.b.setAttribute('aria-pressed', String(p.sel = sel)); if (h !== p.h) p.cool.style.height = p.h = h;
  }
}
function pick(k) {
  if (mode !== 'play') return; selected = selected === k ? null : k; sfx.pick();
  if (coach && ((coach.step === 1 && selected === 'kitten') || (coach.step === 4 && selected === 'mike'))) coachStep(coach.step + 1);
}
// drag a panel onto the garden, handy on touch
window.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!dragged && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) { dragged = true; if (selected !== drag.k) pick(drag.k); }
  if (dragged) { kb = null; [ptr.x, ptr.y] = pt(e); }
});
window.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; if (dragged) { const [r, c] = tileAt(...pt(e)); if (inside(r, c)) actAt(r, c); setTimeout(() => { dragged = false; }, 0); } drag = null; });
window.addEventListener('pointercancel', () => { drag = null; dragged = false; });

// ---------- board input ----------
const pt = e => { const b = cv.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width * VW, y = (e.clientY - b.top) / b.height * VH; return tall ? [SKY + FAR - y, x + SIDE] : [x, y]; };
const tileAt = (x, y) => [Math.floor((y - BY) / CELL), Math.floor((x - BX) / CELL)];
const inside = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS;
const reach = () => Math.max(40, 24 / cv.getBoundingClientRect().width * VW);
const live = () => mode === 'play' && !holds.has('user') && !holds.has('sheet');
const sweep = () => { if (live()) g.collect(ptr.x, ptr.y, reach()); };
cv.addEventListener('pointermove', e => { kb = null; [ptr.x, ptr.y] = pt(e); sweep(); });
cv.addEventListener('pointerleave', () => { if (!kb) ptr.x = ptr.y = -99; });
cv.addEventListener('pointerdown', e => { kb = null; [ptr.x, ptr.y] = pt(e); if (!live()) return; sweep(); const [r, c] = tileAt(ptr.x, ptr.y); if (inside(r, c)) actAt(r, c); });
function actAt(r, c) {
  if (!live()) return;
  const x = BX + c * CELL + 42, y = BY + r * CELL + 30;
  if (!selected) { if (g.pet(r, c)) { album.pats++; if (album.pats >= 50) badge('pats'); } return; }
  if (selected === 'shoo') { if (g.shoo(r, c)) { selected = null; sfx.pick(); } return; }
  if (coach && coach.spots.length && !coach.spots.some(s => s[0] === r && s[1] === c)) { sfx.nope(); return; }
  const why = g.why(selected, r, c);
  if (why) { sfx.nope(); floats.push({ x, y, text: T(why), life: 1, bad: true }); say(T(why)); return; }
  g.place(selected, r, c); selected = null;
  if (coach && (coach.step === 2 || coach.step === 5)) { if (coach.step === 2) coach.lane = r; coachStep(coach.step + 1); }
}
const MOVES = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
window.addEventListener('keydown', e => {
  if (mode !== 'play' || $('sheet').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const inTray = e.target.closest && e.target.closest('.noren'), onButton = e.target.closest && e.target.closest('button, a, input, select');
  if (e.key === 'p' || e.key === 'P') { togglePause(); return; }
  if (!live()) return;
  if (MOVES[e.key]) {
    e.preventDefault(); const [a, b] = MOVES[e.key], [dr, dc] = tall ? [b, -a] : [a, b];
    kb = kb ? { r: Math.max(0, Math.min(ROWS - 1, kb.r + dr)), c: Math.max(0, Math.min(COLS - 1, kb.c + dc)) } : { r: 2, c: 1 };
    ptr.x = BX + kb.c * CELL + 42; ptr.y = BY + kb.r * CELL + 44; sweep();
    const k = g.catAt(kb.r, kb.c), key = S.key(kb.r, kb.c); say(T('square', { r: kb.r + 1, c: kb.c + 1, what: [k && T(k.kind), g.ponds.has(key) && T('pond'), T(g.sunny(kb.r, kb.c) ? 'sunnyW' : 'shadyW')].filter(Boolean).join(', ') }));
  } else if ((e.key === 'Enter' || e.key === ' ') && kb && (!onButton || (inTray && selected))) { e.preventDefault(); sweep(); actAt(kb.r, kb.c); }
  else if (e.key === 'Escape') selected = null;
  else if (e.key >= '1' && e.key <= '5' && g.hand[e.key - 1]) pick(g.hand[e.key - 1]);
  else if (e.key === '6' && g.day >= 1) pick('parasol'); else if (e.key === '0') pick('shoo');
});

// ---------- what the rules report back ----------
const puff = (x, y, col, n = 8) => { for (let i = 0; i < n; i++) puffs.push({ x, y, vx: (Math.random() - .5) * 130, vy: (Math.random() - .75) * 120, life: .6, col, r: 3 + Math.random() * 4 }); };
const ON = {
  float: e => floats.push({ x: e.x, y: e.y, text: '+' + e.v, life: 1 }), drip: e => floats.push({ x: 74, y: 92, text: '+' + e.v, life: 1 }),
  puff: e => puff(e.x, e.y, e.col), ring: e => rings.push({ x: e.x, y: e.y, life: .5, k: e.small ? .55 : 1 }),
  placed: e => { if (e.kind !== 'parasol') album.placed[e.kind] = (album.placed[e.kind] || 0) + 1; sfx.place(); puff(BX + e.c * CELL + 42, BY + e.r * CELL + 68, '#d8efb0', 6); },
  pet: e => { sfx.purr(); floats.push({ x: e.x, y: e.y - 34, text: '♥', life: 1, heart: true }); },
  collect: e => {
    floats.push({ x: e.x, y: e.y, text: e.gold ? T('golden', { v: e.v }) : '+' + e.v, life: e.gold ? 1.6 : 1 }); sfx.coin(e.combo); badge('nap');
    if (e.gold) { album.golden = (album.golden || 0) + 1; sfx.gold(); puff(e.x, e.y, '#ffd15c', 16); badge('gold'); }
    if (e.combo >= 8) badge('combo'); if (coach && coach.step === 3) coachStep(4);
  },
  combo: e => floats.push({ x: e.x, y: e.y, text: T('combo', e), life: 1.2 }),
  move: e => { sfx.move(); floats.push({ x: e.x, y: e.y, text: T('m_' + e.kind), life: 1.3, big: true }); },
  shooed: e => { sfx.hit(); puff(e.x, e.y, '#fff', 12); album.shooed[e.kind] = (album.shooed[e.kind] || 0) + 1; if (e.kind === 'chief') badge('g0'); if (e.kind === 'toad') badge('g1'); if (e.kind === 'ninetail') badge('g2'); },
  lost: e => { puff(e.x, e.y, '#ffd9b0', 12); sfx.meow(); },
  stolen: e => { sfx.stolen(); shake = .35; floats.push({ x: e.x, y: e.y, text: T('stolen'), life: 1.4, bad: true }); say(T('stolen') + ' ' + T('safe', { n: g.fishLeft() })); },
  boss: e => { sfx.boss(); banner = { text: T('bossCome', { name: T(e.kind) }), life: 3 }; say(banner.text); }, cloud: () => sfx.cloud(),
  sunset: () => { banner = { text: T('sunset'), life: 3 }; say(banner.text); sfx.cloud(); },
  hop: () => sfx.hop(), dash: () => sfx.move(), bump: e => { sfx.bump(); puff(e.x, e.y, '#ffe1b8', 12); shake = .15; }
};
function badge(id) { if (badges.includes(id)) return; badges.push(id); save('badges', badges); setTimeout(() => { sfx.badge(); toast(T('badge', { name: T('a_' + id) })); }, 500); }

// ---------- end of a day ----------
function finish() {
  const o = g.over, won = o.won, moonNo = g.day - MOON + 1, isMoon = g.day >= MOON; mode = 'over'; selected = null; coach = null; $('coach').hidden = true; save('album', album); musicScene(); syncBar();
  won ? sfx.win() : sfx.lose(); let title, note = [], main, isRecord = false;
  const retry = { t: T(won ? 'replay' : 'again'), f: begin };
  if (won && o.stars === 3) badge('perfect'); if (won && !run.daily && !isMoon) { if (g.day >= 4 && !g.parasols) badge('noshade'); if (g.day >= 7 && !g.lostCats) badge('nolost'); }
  if (run.daily) {
    title = T(won ? 'wonDaily' : 'lost');
    if (won) {
      if (streak.last !== run.daily) { streak = { last: run.daily, n: streak.last && dayBefore(run.daily) === streak.last ? streak.n + 1 : 1 }; save('streak', streak); }
      if (streak.n >= 7) badge('streak'); note.push(T('streak', { n: streak.n }));
      const prev = dailyBest && dailyBest.date === run.daily ? dailyBest : null; isRecord = !!prev && (o.stars > prev.got || (o.stars === prev.got && g.shooed > prev.shooed));
      if (!prev || isRecord) { dailyBest = { date: run.daily, got: o.stars, shooed: g.shooed }; save('daily', dailyBest); }
      main = { t: T('share'), f: share };
    }
  } else if (isMoon) {
    title = T(won ? 'wonNight' : 'lostNight', { n: moonNo }); isRecord = moonNo > moonBest; if (isRecord) { moonBest = moonNo; save('moon-best', moonBest); }
    if (won) { if (moonNo >= 5) badge('moon'); main = { t: T('nextNight', { n: moonNo + 1 }), f: () => { run.day++; begin(); } }; }
  } else if (won) {
    const had = starsFree(), poolBefore = lastOpen(), moonWas = !!stars[4]; title = T(g.day === MOON - 1 ? 'wonLast' : o.stars === 3 ? 'won3' : 'won');
    stars[g.day] = Math.max(stars[g.day] || 0, o.stars); for (let i = 0; i < stars.length; i++) stars[i] = stars[i] || 0; save('stars', stars);
    reached = Math.max(reached, Math.min(MOON - 1, g.day + 1)); save('day', reached);
    if (S.gardenOf(lastOpen()) > S.gardenOf(poolBefore)) note.push(T('openGarden', { name: T('g' + S.gardenOf(lastOpen())) }) + '.'); if (!moonWas && stars[4]) note.push(T('openMoon') + '.');
    if (starsFree() > had && g.day > 0) note.push(T('starsLeft', { n: starsFree() }));
    main = g.day < MOON - 1 ? { t: T('next', { n: g.day + 2 }), f: () => showBrief(g.day + 1) } : { t: T('moon'), f: () => showBrief(MOON) };
  } else title = T('lost');
  if (!won && !isMoon) note.push(T('lostTip')); if (isRecord) note.unshift(T('record') + '!');
  screen('result', won && el('div', { className: 'stars', role: 'img', 'aria-label': T('starsN', { n: o.stars }) }, [0, 1, 2].map(i => el('i', { className: i < o.stars ? 'on' : '' }, '★'))),
    el('h2', {}, title),
    el('dl', { className: 'stats' }, [['resFish', o.left + '/5'], ['resShooed', g.shooed], ['resCombo', g.bestCombo]].map(([k, v]) => el('div', {}, el('dt', {}, T(k)), el('dd', {}, String(v))))),
    note.length > 0 && el('p', { className: 'note' }, note.join(' ')),
    el('div', { className: 'row' }, main ? [btn('go', main.t, main.f), btn('second', retry.t, retry.f)] : btn('go', retry.t, retry.f), !run.daily && !isMoon && won && btn('second', T('bonds'), () => openSheet('bonds')), btn('second', T('gardens'), showDays)));
  say(title + '. ' + T('safe', { n: o.left })); if (won) setTimeout(promptSupport, 1500);
}
const dayBefore = s => { const [y, m, d] = s.split('-').map(Number); return today(new Date(y, m - 1, d - 1)); };
async function share() {
  const o = g.over, text = T('sharePage', { date: run.daily, stars: '★'.repeat(o.stars) + '☆'.repeat(3 - o.stars), fish: '🐟'.repeat(o.left) + '·'.repeat(5 - o.left), n: g.shooed, s: streak.n }), url = 'https://thangldw.github.io/hinata/';
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + '\n' + url); toast(T('copied')); } } catch (e) { if (e.name !== 'AbortError') openSheet('share', text + '\n' + url); }
}

// ---------- screens ----------
const scr = $('screen'), btn = (cls, t, f, more) => el('button', Object.assign({ type: 'button', className: cls, on: () => { Sound.start(); f(); } }, more), t);
let repaint = null, miniRun = null;
function screen(cls, ...kids) { scr.className = 'screen ' + cls; scr.textContent = ''; scr.append(...kids.filter(Boolean)); scr.hidden = false; scr.scrollTop = 0; miniRun = null; $('hud').hidden = cls !== 'result'; }
function hideScreen() { scr.hidden = true; miniRun = null; repaint = null; }
function showTitle() {
  repaint = showTitle; const n = lastOpen(), fresh = !stars.some(Boolean) && !reached;
  screen('title', el('div', { className: 'mark', lang: 'ja', 'aria-hidden': 'true' }, '日向'), el('p', { className: 'lead' }, T('tagline')),
    el('div', { className: 'row' }, btn('go', fresh ? T('newGame') : T('play', { n: n + 1 }), () => { if (fresh) { run = { day: 0 }; begin(); } else showBrief(n); }), !fresh && btn('second', T('gardens'), showDays), btn('second', T('daily') + (streakNow() ? ', ' + T('streak', { n: streakNow() }) : ''), () => showBrief('daily'))));
}
const thumbs = {};
const thumb = i => thumbs[i] || (thumbs[i] = (() => { const k = el('canvas', { width: 480, height: 150 }), q = k.getContext('2d'); q.drawImage(A.garden(i, false, .6), -90, -130); q.save(); q.beginPath(); q.moveTo(140, 0); q.lineTo(330, 0); q.lineTo(300, 150); q.lineTo(110, 150); q.clip(); q.drawImage(A.garden(i, true, .6), -90, -130); q.restore(); const old = A.use(q); A.cat(215, 85, ['mike', 'shiro', 'tora'][i], { asleep: true }, 1); A.foe({ kind: ['mouse', 'frog', 'fox'][i], x: 385, y: 82, hp: 1, mhp: 1, ph: 0, pose: true }, 0); A.use(old); return k.toDataURL(); })());
function showDays() {
  if (mode !== 'title') { g = null; mode = 'title'; buildDemo(); syncBar(); musicScene(); } repaint = showDays; const now = lastOpen();
  const best = dailyBest && dailyBest.date === today() ? dailyBest : null;
  screen('map', el('div', { className: 'head' }, el('h2', {}, T('gardens')), btn('tool', T('back'), toTitle)),
    el('div', { className: 'gardens' }, [0, 1, 2].map(i => el('div', { className: 'garden' + (isOpen(i * 5) ? '' : ' shut') }, el('h3', {}, T('g' + i)), el('p', {}, isOpen(i * 5) ? T('g' + i + 's') : T('keepGoing', { n: i * 5 })), el('div', { className: 'pic', style: 'background-image:url(' + thumb(i) + ')' }),
      el('div', { className: 'days' }, [0, 1, 2, 3, 4].map(j => { const d = i * 5 + j, s = stars[d] || 0; return el('button', { type: 'button', className: 'dayb' + (d === now ? ' now' : ''), disabled: !isOpen(d), 'aria-label': T('day', { n: d + 1 }) + ', ' + (isOpen(d) ? T('starsN', { n: s }) : T('locked')), on: () => showBrief(d) }, String(d + 1), el('small', { 'aria-hidden': 'true' }, isOpen(d) ? '★'.repeat(s) + '☆'.repeat(3 - s) : '\u00a0')); }))))),
    el('div', { className: 'extra' }, el('button', { type: 'button', on: () => showBrief('daily') }, T('daily'), el('small', {}, best ? '★'.repeat(best.got) + '☆'.repeat(3 - best.got) : T('today'), streakNow() ? el('br') : null, streakNow() ? T('streak', { n: streakNow() }) : null)),
      el('button', { type: 'button', disabled: !stars[4], on: () => showBrief(MOON) }, T('moon'), el('small', {}, !stars[4] ? T('keepGoing', { n: 5 }) : moonBest ? T('best', { n: moonBest }) : T('night', { n: 1 })))));
}
function showBrief(which) {
  if (mode !== 'title') { g = null; mode = 'title'; buildDemo(); syncBar(); }
  repaint = () => showBrief(which); const daily = which === 'daily' ? today() : null, day = daily ? S.DAILY_DAY : which, moon = day >= MOON, C = Object.assign({}, S.cfg(day)); if (daily) C.sun = ['out', 'swing', 'home'][S.dateSeed('sun:' + daily) % 3];
  const pool = daily ? ORDER.slice(0, 5) : moon ? catPool() : ORDER.slice(0, Math.max(C.cards, DAYS[lastOpen()].cards > 5 && day >= 5 ? DAYS[lastOpen()].cards : 0)), choose = pool.length > S.HAND;
  let hand = choose ? (handSaved || []).filter(k => pool.includes(k)) : pool.slice(); if (choose) { const fresh = ORDER[C.cards - 1]; if (!moon && !stars[day] && (day === 5 || day === 7) && !hand.includes(fresh)) hand = hand.slice(0, 4).concat(fresh); for (const k of pool) if (hand.length < S.HAND && !hand.includes(k)) hand.push(k); }
  const start = btn('go', T('startDay'), () => { if (choose) { handSaved = hand; save('hand', hand); } run = { day, daily, hand: ORDER.filter(k => hand.includes(k)) }; begin(); });
  const kinds = ['mouse'].concat(Object.keys(C.mix), C.boss || []), prevKinds = new Set(DAYS.slice(0, Math.min(day, MOON)).flatMap(d => Object.keys(d.mix)).concat(day ? 'mouse' : []));
  const mini = el('canvas', { className: 'mini', width: 540, height: 300 }); mini.setAttribute('aria-hidden', 'true');
  const handBox = el('div', { className: 'hand' }, choose && pool.map(k => { const b = el('button', { type: 'button', className: 'pickc', title: T('b_' + k), 'aria-pressed': String(hand.includes(k)), on: () => { hand = hand.includes(k) ? hand.filter(x => x !== k) : hand.concat(k); if (hand.length > S.HAND) { const out = hand.shift(); handBox.querySelector('[data-k=' + out + ']').setAttribute('aria-pressed', 'false'); } b.setAttribute('aria-pressed', String(hand.includes(k))); start.disabled = hand.length < S.HAND; Sound.start(); sfx.pick(); } }, catPic(k), T(k)); b.dataset.k = k; return b; }));
  const facts = [['sun_' + C.sun, '#ffd24a'], C.clouds && ['clouds', '#c9d3ea'], C.ponds && ['ponds', '#6fc8dc'], C.warm && ['warm', '#ff9d5c'], C.boss && ['bossDay', '#ff6a55']].filter(Boolean);
  screen('briefing', el('div', { className: 'head' }, el('h2', {}, daily ? T('daily') : moon ? T('moon') : T('day', { n: day + 1 })), btn('tool', T('back'), showDays)),
    el('div', { className: 'brief' }, el('div', {}, el('p', { className: 'say' }, T(daily ? 'briefDaily' : moon ? 'briefMoon' : 'brief' + (day + 1))), choose && el('h3', {}, T('pickHand', { n: S.HAND })), choose && handBox,
      el('h3', {}, T('visitors')), el('div', { className: 'guests' }, kinds.map(k => el('div', { className: 'guest' }, foePic(k), T(k), !daily && !moon && !prevKinds.has(k) && !FOE[k].boss ? ' (' + T('isNew') + ')' : '')))),
    el('div', {}, mini, el('ul', { className: 'facts' }, facts.map(([k, col]) => el('li', { style: '--c:' + col }, T(k)))))), el('div', { className: 'brief-foot row' }, start));
  const th = A.THEME[S.gardenOf(day)], q = mini.getContext('2d');
  miniRun = now => { const p = calm() ? .3 : (now / 6000) % 1, z = 60; q.setTransform(1, 0, 0, 1, 0, 0); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { q.fillStyle = th.shade[(r + c) % 2]; q.fillRect(c * z, r * z, z, z); } q.save(); q.beginPath(); for (const b of S.beamsAt(C.sun, p)) { const l = (b.l - BX) / CELL * z, w = b.w / CELL * z; q.moveTo(l + 21, 0); q.lineTo(l + 21 + w, 0); q.lineTo(l - 21 + w, 300); q.lineTo(l - 21, 300); q.closePath(); } q.clip(); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { q.fillStyle = th.lit[(r + c) % 2]; q.fillRect(c * z, r * z, z, z); } q.restore(); for (const [list, col] of [[C.ponds, '#5fb9d2'], [C.warm, '#ffbf6b']]) for (const s of list || []) { const [r, c] = s.split(',').map(Number); q.fillStyle = col; q.beginPath(); q.arc(c * z + 30, r * z + 30, 21, 0, 7); q.fill(); } };
}

// ---------- sheets ----------
const sheet = $('sheet'); let sheetKind = null;
const SHEETS = {
  menu: () => { const inPlay = mode === 'play'; return [T(inPlay ? 'paused' : 'menu'), el('div', { className: 'menu' }, inPlay && btn('go', T('resume'), () => { holds.delete('user'); sheet.close(); }), inPlay && btn('tool', T('restart'), () => { sheet.close(); begin(); }), inPlay && btn('tool', T('quit'), () => { sheet.close(); save('album', album); toTitle(); }), btn('tool', T('settings'), () => openSheet('settings')), btn('tool', T('help'), () => openSheet('help')), btn('tool', T('album'), () => openSheet('album')), btn('tool', T('bonds'), () => openSheet('bonds')), btn('tool', T('photo'), () => { sheet.close(); photo(); }), btn('tool', T('support'), () => openSheet('support')))]; },
  settings: () => {
    const range = k => el('label', { className: 'set' }, T(k), el('input', { type: 'range', min: 0, max: 1, step: .05, value: opt[k], oninput: e => { opt[k] = Sound.vol[k] = +e.target.value; Sound.start(); Sound.level(); saveOpt(); }, onchange: () => k === 'sfx' && sfx.coin(3) }));
    const check = (k, val, f, hint) => el('label', { className: 'set' }, T(k), hint && el('small', {}, T(hint)), el('input', { type: 'checkbox', checked: val, onchange: e => f(e.target.checked) }));
    let armed = false; const wipe = btn('link', T('reset'), () => { if (!armed) { armed = true; wipe.textContent = T('resetSure'); return; } try { Object.keys(localStorage).filter(k => k.startsWith('hinata-')).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); });
    return [T('settings'), el('div', {}, el('label', { className: 'set' }, T('lang'), el('select', { onchange: e => { opt.lang = e.target.value; saveOpt(); relabel(); openSheet('settings'); } }, [['en', 'English'], ['vi', 'Tiếng Việt']].map(([v, n]) => el('option', { value: v, selected: opt.lang === v }, n)))), range('music'), range('sfx'), check('mute', Sound.vol.muted, v => { Sound.vol.muted = v; save('muted', v); Sound.start(); Sound.level(); }), check('gentle', opt.gentle, v => { opt.gentle = v; saveOpt(); }, 'gentleHint'), check('calm', opt.calm, v => { opt.calm = v; saveOpt(); document.body.classList.toggle('calm', v); }, 'calmHint'), wipe)];
  },
  help: () => [T('help'), el('ul', { className: 'how' }, [['howSun', catPic('mike', { asleep: true })], ['howMove', picture(88, q => { q.fillStyle = '#ffd24a'; q.beginPath(); q.arc(44, 44, 24, 0, 7); q.fill(); })], ['howStar', picture(88, () => { A.cat(40, 56, 'kuro', {}, 0); A.star(70, 20, 12, '#ffd24a'); })], ['howFish', picture(88, () => A.fish(40, 46, 2.1, 0, true))], ['howLose', foePic('mouse')], ['howKeys', catPic('daifuku')]].map(([k, p]) => el('li', {}, p, el('span', {}, T(k)))))],
  album: () => {
    const folk = (k, n, pic, count) => [pic, el('b', {}, n ? T(k) : '???'), n ? T('b_' + k) : T('notMet'), n ? el('small', {}, T(count, { n })) : null];
    return [T('album'), el('div', {}, el('p', {}, T('albumHint')), el('h3', {}, T('residents')), el('div', { className: 'folk' }, ORDER.map(k => { const n = album.placed[k] || 0, b = el('button', { type: 'button', className: 'one' + (n ? '' : ' shut'), on: () => { if (!n) return; album.pats++; save('album', album); Sound.start(); sfx.purr(); if (album.pats >= 50) badge('pats'); const h = el('span', { className: 'heart' }, '♥'); b.append(h); setTimeout(() => h.remove(), 900); } }, ...folk(k, n, catPic(k), 'placed').filter(Boolean)); return b; })),
      el('h3', {}, T('visitorsTab')), el('div', { className: 'folk' }, Object.keys(FOE).map(k => { const n = album.shooed[k] || 0; return el('div', { className: 'one' + (n ? '' : ' shut') }, ...folk(k, n, foePic(k), 'shooedN').filter(Boolean)); })),
      el('h3', {}, T('keepsakes') + ' ' + badges.length + '/12'), el('ul', { className: 'badges' }, ['nap', 'perfect', 'gold', 'combo', 'pats', 'noshade', 'nolost', 'g0', 'g1', 'g2', 'moon', 'streak'].map(id => el('li', { className: badges.includes(id) ? 'got' : '' }, el('b', {}, T('a_' + id)), el('small', {}, T('a_' + id + '_d'))))))];
  },
  bonds: () => { const pool = catPool(), again = () => { save('bonds', bonds); openSheet('bonds'); };
    return [T('bonds'), el('div', {}, el('p', {}, T('bondHint')), el('h3', {}, T('starsFree', { n: starsFree() })), ORDER.map(k => { const lv = bonds[k] || 0, cost = S.BOND_COST[lv], met = pool.includes(k); return el('div', { className: 'train' }, catPic(k), el('b', {}, T(k), el('span', { className: 'pips', role: 'img', 'aria-label': T('level', { n: lv }) }, '★'.repeat(lv) + '☆'.repeat(3 - lv))), el('small', {}, met ? T('b_' + k) : T('meetFirst', { n: joinsOn(k) })), met && (cost ? btn('tool', T('train', { n: cost }), () => { bonds[k] = lv + 1; sfx.badge(); again(); }, { disabled: starsFree() < cost }) : el('small', {}, T('maxed')))); }), starsSpent() > 0 && btn('link', T('refund'), () => { bonds = {}; again(); }))]; },
  share: text => [T('share'), el('textarea', { readOnly: true, rows: 5, value: text, style: 'width:100%;font:inherit' })],
  // One way to give at a time, starting with the one that suits the language, as on thangldw.github.io.
  support: prompted => { const at = 'https://thangldw.github.io/assets/', ways = {
    vietnam: el('section', {}, el('img', { src: at + 'support-shopeepay.jpg', alt: T('bankAlt') }), el('p', {}, T('bankNote')), el('a', { className: 'give', href: at + 'support-shopeepay.jpg', download: 'thangldw-support-vietqr.jpg', target: '_blank', rel: 'noopener noreferrer' }, T('saveQr'))),
    world: el('section', {}, el('img', { src: at + 'support-kofi.png', alt: T('kofiAlt'), className: 'kofi-qr' }), el('p', {}, T('kofiNote')), el('a', { className: 'give', href: 'https://ko-fi.com/thangldw', target: '_blank', rel: 'noopener noreferrer' }, T('kofi')))
  }, tabs = Object.keys(ways).map(k => btn('', T(k), () => pick(k))), pick = way => Object.keys(ways).forEach((k, i) => { ways[k].hidden = k !== way; tabs[i].setAttribute('aria-pressed', String(k === way)); });
    pick(opt.lang === 'vi' ? 'vietnam' : 'world');
    return [T('support'), el('div', { className: 'coffee' }, prompted && el('b', {}, T('thanks')), el('p', {}, T('supText')), el('div', { className: 'ways', role: 'group', 'aria-label': T('support') }, tabs), ways.vietnam, ways.world, el('p', { className: 'any' }, T('anyAmount')),
      prompted && btn('link', T('noRemind'), () => { try { localStorage.setItem('thangldw-support:prompt-muted', '1'); } catch (e) {} sheet.close(); }))]; }
};
function openSheet(kind, arg) {
  const top = sheetKind === kind && sheet.open ? sheet.scrollTop : 0, [title, body] = SHEETS[kind](arg); sheetKind = kind; holds.add('sheet'); sheet.classList.toggle('narrow', kind === 'support');
  $('sheetTitle').textContent = title; $('sheetBody').textContent = ''; $('sheetBody').append(body); if (!sheet.open) sheet.showModal(); sheet.scrollTop = top; syncBar();
}
sheet.addEventListener('close', () => { sheetKind = null; holds.delete('sheet'); save('album', album); syncBar(); });
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
$('sheetClose').addEventListener('click', () => sheet.close());
for (const [id, k] of [['supportBtn', 'support'], ['albumBtn', 'album'], ['bondBtn', 'bonds'], ['menuBtn', 'menu']]) $(id).addEventListener('click', () => { Sound.start(); openSheet(k); });
// After a won day the support dialog may open at most once a day, unless the player asked not to be reminded. No analytics.
function promptSupport() {
  if (document.hidden || sheet.open || mode !== 'over') return;
  try { if (localStorage.getItem('thangldw-support:prompt-muted') === '1' || localStorage.getItem('thangldw-support:last-prompt-day') === today()) return; localStorage.setItem('thangldw-support:last-prompt-day', today()); } catch (e) { return; }
  openSheet('support', true);
}
function togglePause() { holds.has('user') ? holds.delete('user') : holds.add('user'); syncBar(); }
$('pauseBtn').addEventListener('click', e => { togglePause(); if (e.detail) e.currentTarget.blur(); });
$('speedBtn').addEventListener('click', e => { speed = speed % 3 + 1; syncBar(); if (e.detail) e.currentTarget.blur(); });
function syncBar() { document.querySelectorAll('.in-play').forEach(b => { b.hidden = mode !== 'play'; }); $('pauseBtn').textContent = T(holds.has('user') ? 'resume' : 'pause'); $('speedBtn').textContent = T('speed', { n: speed }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { save('album', album); if (mode === 'play') { holds.add('user'); syncBar(); } } });
function relabel() { document.documentElement.lang = opt.lang; document.querySelectorAll('[data-t]').forEach(n => { n.textContent = T(n.dataset.t); }); document.querySelectorAll('[data-label]').forEach(n => { n.title = T(n.dataset.label); n.setAttribute('aria-label', n.title); }); cv.setAttribute('aria-label', T('board')); syncBar(); if (mode === 'play') { buildTray(); if (coach) coachStep(coach.step); } else if (mode === 'title' && repaint) repaint(); }

// photo: the current frame with a polaroid border and caption
function photo() {
  const src = g || demo, pad = 24 * dpr, cap = 64 * dpr, w = cv.width + pad * 2, h = cv.height + pad + cap, out = el('canvas', { width: w, height: h }), q = out.getContext('2d');
  draw(performance.now()); q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.drawImage(cv, pad, pad); q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 ' + 22 * dpr + 'px ' + FONT;
  const where = !g ? '' : run.daily ? T('daily') + ' ' + run.daily : g.day >= MOON ? T('night', { n: g.day - MOON + 1 }) : T('day', { n: g.day + 1 });
  q.fillText('Hinata' + (where ? ', ' + where + ': ' + T('photoCap', { n: src.fishLeft() }) : ''), w / 2, cv.height + pad + cap / 2 - 6 * dpr, w - pad * 2); q.font = '700 ' + 13 * dpr + 'px ' + FONT; q.fillStyle = '#7d7290'; q.fillText('thangldw.github.io/hinata', w / 2, cv.height + pad + cap / 2 + 16 * dpr);
  el('a', { download: 'hinata-' + (g ? 'day-' + (g.day + 1) : 'garden') + '.png', href: out.toDataURL('image/png') }).click(); sfx.shutter(); if (!calm()) flash = .5;
}

// ---------- drawing ----------
const AMB = Array.from({ length: 44 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: .6 + Math.random() * .8, p: Math.random() * 6.28, i }));
const CAL = (m => m === 11 || m <= 1 ? 'snow' : m <= 4 ? 'petal' : m <= 7 ? 'firefly' : 'leaf')(new Date().getMonth());
function ambient(t) {
  if (calm()) return; const kind = theme === 0 ? CAL : theme === 1 ? 'rain' : theme === 2 ? 'leaf' : 'firefly';
  for (const a of AMB) {
    const ph = a.p + t * a.s;
    if (kind === 'firefly') { if (a.i % 2) continue; const x = a.x % VW + Math.sin(ph) * 30, y = a.y * VH / H * .85 + 90 + Math.cos(ph * 1.3) * 20, o = .5 + .5 * Math.sin(ph * 2); ctx.fillStyle = 'rgba(255,240,130,' + o * .22 + ')'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,250,190,' + o + ')'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); continue; }
    if (kind === 'rain') { const wet = g && g.overcast, y = (a.y * VH / H + t * 620 * a.s) % (VH + 40) - 20, x = (a.x - t * 60 + 9600 * 100) % VW; if (!wet && a.i % 3) continue; ctx.strokeStyle = 'rgba(214,236,250,' + (wet ? .6 : .32) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2.4, y + 17 * a.s); ctx.stroke(); continue; }
    const y = (a.y * VH / H + t * (kind === 'snow' ? 28 : 40) * a.s) % (VH + 20) - 10, x = (a.x + Math.sin(ph) * 24 + VW) % VW; ctx.save(); ctx.translate(x, y); ctx.rotate(ph);
    if (kind === 'snow') { ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.arc(0, 0, 2.2 * a.s + .6, 0, 7); ctx.fill(); } else { ctx.fillStyle = kind === 'petal' ? 'rgba(255,190,212,.9)' : a.i % 2 ? '#f08a3c' : '#d2452f'; ctx.scale(1, .5 + .5 * Math.abs(Math.sin(ph * 1.7))); ctx.beginPath(); ctx.moveTo(0, -5 * a.s); ctx.quadraticCurveTo(5 * a.s, 0, 0, 5 * a.s); ctx.quadraticCurveTo(-5 * a.s, 0, 0, -5 * a.s); ctx.fill(); }
    ctx.restore();
  }
}
let big = 1; // canvas text grows when the garden is shown small, so it stays readable on phones
const sizeText = () => { big = Math.max(1, Math.min(2, (tall ? 860 : 640) / ((cv.clientWidth || 960) * W / VW))); };
window.addEventListener('resize', sizeText);
const label = (s, x, y, size, col, edge, w) => { ctx.font = '900 ' + size * big + 'px ' + FONT; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = w || 4; ctx.strokeStyle = edge || '#fffaf0'; ctx.strokeText(s, x, y); ctx.fillStyle = col || INK; ctx.fillText(s, x, y); };
// a label beside something on the board: always upright, and kept inside the picture on a phone
const tag = (s, x, y, dy, size, ...o) => up(x, y, () => { let dx = 0; if (tall) { ctx.font = '900 ' + size * big + 'px ' + FONT; const half = ctx.measureText(s).width / 2 + 6, X = y - SIDE; dx = Math.max(half, Math.min(VW - half, X)) - X; } label(s, x + dx, y + dy, size, ...o); });
const pill = (s, y, bg, col) => { const mid = tall ? VW / 2 : BX + BW / 2; ctx.font = '900 ' + 18 * big + 'px ' + FONT; ctx.textAlign = 'center'; const w = Math.min(VW - 12, ctx.measureText(s).width + 40); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(mid - w / 2, y, w, 36 * big, 10); ctx.fill(); ctx.fillStyle = col; ctx.fillText(s, mid, y + 24.5 * big, w - 16); };
const TOP = S.rowOff(-.5), LOW = S.rowOff((H - BY) / CELL - .5); // skew of a beam at the fence and at the bottom edge
function band(b, grow) { ctx.moveTo(b.l + TOP - grow, BY); ctx.lineTo(b.l + TOP + b.w + grow, BY); ctx.lineTo(b.l + LOW + b.w + grow, H); ctx.lineTo(b.l + LOW - grow, H); ctx.closePath(); }
const dash = (r, c, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w || 3; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.roundRect(BX + c * CELL + 4, BY + r * CELL + 4, CELL - 8, CELL - 8, 12); ctx.stroke(); ctx.setLineDash([]); };
const RIM = [[0, 0, W, 108], [0, 108, BX + 20, H - 108], [BX + BW - 12, 108, W - BX - BW + 12, H - 108]];
function draw(now) {
  const t = now / 1000, q = g || demo, playing = mode === 'play', D = q.C.D, p = Math.min(1, q.time / D), night = theme === 3, slow = calm();
  if (!g) { q.time = D * (slow ? .3 : .5 - .5 * Math.cos(t * .12)); for (const c of q.cats) c.asleep = q.sunny(c.r, c.c); }
  A.use(ctx); const sk = shake > 0 && !slow ? shake * 22 : 0, sx = (Math.random() - .5) * sk, sy = (Math.random() - .5) * sk;
  const raw = im => { ctx.save(); aim(1, sx, sy); ctx.drawImage(im, 0, 0); ctx.restore(); };
  // the frame painting is empty in the middle: draw only its top, left and right strips
  const rim = () => { ctx.save(); aim(1, sx, sy); for (const [x, y, w, h] of RIM) { const a = [x * dpr, y * dpr, w * dpr, h * dpr]; ctx.drawImage(art.frame, ...a, ...a); } ctx.restore(); };
  if (!tall) { flat(); sky(q, p, t, night); }
  aim(dpr);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 100, W, H); ctx.clip(); raw(art.shade);
  // light on the lawn, feathered at the edges
  ctx.beginPath(); ctx.rect(BX, BY, BW, H - BY); ctx.clip(); const beams = q.beams();
  for (const [grow, al] of lite ? [[3, .5], [-2, 1]] : [[10, .22], [6, .34], [2, .5], [-2, 1]]) { ctx.save(); ctx.beginPath(); for (const b of beams) band(b, grow); ctx.clip(); ctx.globalAlpha = al * (q.sunset ? 0 : q.overcast ? .16 : 1); raw(art.sun); ctx.restore(); }
  for (const s of q.warm) { const [r, c] = s.split(',').map(Number), x = BX + c * CELL, y = BY + r * CELL; if (q.shade.has(s) || q.sunset) continue; ctx.save(); ctx.beginPath(); ctx.ellipse(x + 42, y + 44, 42, 38, 0, 0, 7); ctx.clip(); raw(art.sun); ctx.restore(); }
  for (const s of q.shade) { const [r, c] = s.split(',').map(Number); ctx.save(); ctx.beginPath(); ctx.ellipse(BX + c * CELL + 42, BY + r * CELL + 46, 41, 37, 0, 0, 7); ctx.clip(); raw(art.shade); ctx.fillStyle = 'rgba(20,40,70,.16)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.restore(); rim();
  ctx.save(); aim(dpr, sx, sy);
  for (let r = 0; r < ROWS; r++) { const y = BY + r * CELL + 30, sw = slow ? 0 : Math.sin(t * 1.6 + r) * .08; ctx.strokeStyle = INK; ctx.lineWidth = 2; if (q.fish[r]) up(72, y, () => { ctx.save(); ctx.translate(72, y - 10); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 9); ctx.stroke(); A.fish(0, 30, 1.5, -Math.PI / 2); ctx.restore(); }); else up(72, y, () => { ctx.beginPath(); ctx.moveTo(72, y - 10); ctx.lineTo(72, y + 2); ctx.stroke(); ctx.globalAlpha = .5; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.ellipse(72, y + 20, 8, 17, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }); }
  if (playing) guides(q, t);
  for (let r = 0; r < ROWS; r++) row(q, r, t);
  // sunlight falls over everyone standing in it
  if (!q.overcast && !q.sunset) { ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, H - BY); ctx.clip(); ctx.beginPath(); for (const b of beams) band(b, 0); ctx.clip(); if (!lite) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = night ? 'rgba(190,220,255,.4)' : 'rgba(255,214,110,.42)'; ctx.fillRect(BX, BY, BW, H - BY); ctx.globalCompositeOperation = 'source-over'; }
    for (const b of beams) { for (let i = 0; i < 3; i++) { const x = b.l + (i + .5) * b.w / 3 + (slow ? 0 : Math.sin(t * .4 + i * 2) * 14); ctx.fillStyle = 'rgba(255,255,235,.07)'; ctx.beginPath(); ctx.moveTo(x + 30, BY); ctx.lineTo(x + 62, BY); ctx.lineTo(x + 14, H); ctx.lineTo(x - 26, H); ctx.fill(); } ctx.fillStyle = 'rgba(255,253,225,.8)'; if (!slow) for (let i = 0; i < 9; i++) { const u = (i * .618 + t * .03) % 1, v = (i * .37 + t * (.02 + i * .002)) % 1; ctx.beginPath(); ctx.arc(b.l + S.rowOff(v * 5 - .5) + u * b.w, BY + v * BH, 1.2 + i % 3 * .6, 0, 7); ctx.fill(); } } ctx.restore(); }
  const dusk = night ? 0 : Math.max(0, (p - .62) / .38); if (g && dusk > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,170,120,' + dusk * .36 + ')'; ctx.fillRect(0, 96, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (q.overcast) { ctx.fillStyle = 'rgba(52,66,110,.24)'; ctx.fillRect(0, 96, W, H); const k = q.clouds.find(z => q.time >= z.t && q.time < z.t + z.d); if (k) { const x = BX - 200 + (q.time - k.t) / k.d * (BW + 400); ctx.fillStyle = 'rgba(28,36,76,.16)'; for (const [dx, dy, rx, ry] of [[-60, 150, 150, 80], [70, 200, 170, 100], [0, 280, 190, 90]]) { ctx.beginPath(); ctx.ellipse(x + dx, BY + dy, rx, ry, 0, 0, 7); ctx.fill(); } } }
  if (tall) { ctx.save(); flat(); sky(q, p, t, night); ctx.restore(); } // last, so visitors step out from behind the hills
  for (const k of q.tokens) up(k.x, k.y, () => token(k, t));
  for (const z of puffs) { ctx.globalAlpha = Math.max(0, z.life / .6); ctx.fillStyle = z.col; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (1.4 - z.life), 0, 7); ctx.fill(); }
  for (const z of rings) { const u = 1 - z.life / .5; ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(z.x, z.y, (20 + u * 100) * z.k, (18 + u * 80) * z.k, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
  ctx.save(); flat(); ambient(t); ctx.restore();
  for (const f of floats) { ctx.globalAlpha = Math.min(1, f.life * 1.6); tag(f.text, f.x, f.y, -(f.up || 0), f.big ? 20 : f.heart ? 26 : 17, f.heart ? '#e8557a' : f.bad ? '#c7341f' : f.big ? '#c25a00' : '#1e5f94'); } ctx.globalAlpha = 1;
  if (playing) notices(q, t); ctx.restore();
  if (flash > 0) { flat(); ctx.fillStyle = 'rgba(255,255,255,' + flash + ')'; ctx.fillRect(0, 0, VW, VH); flash = Math.max(0, flash - .05); }
}
function sky(q, p, t, night) {
  const h = tall ? SKY : 100, [s0, s1] = A.skyAt(theme, g ? p : .4), wash = ctx.createLinearGradient(0, 0, 0, h); wash.addColorStop(0, s0); wash.addColorStop(1, s1); ctx.fillStyle = wash; ctx.fillRect(0, 0, VW, tall ? h : 104);
  if (night) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) { ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .7 + i)); ctx.fillRect(tall ? i * 137 % VW : 170 + i * 137 % 780, tall ? 4 + i * 31 % 44 : 8 + i * 31 % 52, 1.8, 1.8); } ctx.globalAlpha = 1; }
  if (!tall) return clock(q, p, t, night);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, SKY); ctx.clip(); ctx.save(); ctx.translate(-520, -12); clock(q, p, t, night); ctx.restore();
  A.THEME[theme].hill.forEach((col, i) => { ctx.fillStyle = col; for (const x of [60 + i * 90, 330 + i * 60]) { ctx.beginPath(); ctx.ellipse(x, SKY + 8, 190 - i * 50, 20 - i * 6, 0, 0, 7); ctx.fill(); } }); ctx.restore();
}
// the sun (or moon) crossing the sky is the clock
function clock(q, p, t, night) {
  if (!g) { ctx.fillStyle = 'rgba(255,240,180,.5)'; ctx.beginPath(); ctx.arc(820, 44, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe38a'; ctx.beginPath(); ctx.arc(820, 44, 24, 0, 7); ctx.fill(); return; }
  const at = u => [690 + u * 240, 70 - Math.sin(u * Math.PI) * 44]; ctx.strokeStyle = night ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.lineCap = 'round'; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .05) ctx.lineTo(...at(u)); ctx.stroke(); ctx.setLineDash([]);
  const [rx, ry] = at(S.RUSH); ctx.fillStyle = '#e8452f'; ctx.beginPath(); ctx.arc(rx, ry, 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.8; ctx.stroke();
  const [x, y] = at(p), low = Math.max(0, (p - .6) / .4), glow = ctx.createRadialGradient(x, y, 8, x, y, 46); glow.addColorStop(0, night ? 'rgba(220,232,255,.6)' : 'rgba(255,236,150,.85)'); glow.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = glow; ctx.fillRect(x - 46, y - 46, 92, 92);
  ctx.fillStyle = night ? '#f3f0dc' : A.mix('#ffdc5a', '#ff8248', low); ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); if (night) { ctx.fillStyle = 'rgba(160,170,200,.4)'; for (const [a, b, r] of [[-4, -3, 3], [4, 3, 4], [3, -6, 2]]) { ctx.beginPath(); ctx.arc(x + a, y + b, r, 0, 7); ctx.fill(); } }
  for (const k of q.clouds) { const u = (k.t + k.d / 2) / q.C.D, [cx, cy] = at(u); ctx.fillStyle = q.time > k.t + k.d ? 'rgba(255,255,255,.3)' : 'rgba(250,252,255,.95)'; ctx.beginPath(); for (const [a, b, r] of [[-8, 2, 6], [0, -2, 8], [9, 2, 6]]) { ctx.moveTo(cx + a + r, cy + b); ctx.arc(cx + a, cy + b, r, 0, 7); } ctx.fill(); }
}
function row(q, r, t) {
  for (const c of q.cats) if (c.r === r) {
    const pop = c.born > 0 ? Math.sin(c.born / .25 * Math.PI) * .22 : 0; if (c.healed > 0) c.healed -= 1 / 60;
    up(c.x, c.y, () => { if (!(c.gone > 0)) { ctx.save(); ctx.translate(c.x, c.y + 28); ctx.scale(1 - pop * .6, 1 + pop); ctx.translate(-c.x, -c.y - 28); A.cat(c.x + (c.pt > 0 ? c.px * Math.sin(Math.PI * (1 - c.pt / .35)) : 0), c.y, c.kind, c, calm() ? c.c : t + c.c * 1.7); if (c.charge > 0) A.star(c.x + 26, c.y - 38, 8.5 + (calm() ? 0 : Math.sin(t * 6)), '#ffd24a'); ctx.restore(); }
    if (c.hp < c.mhp) A.bar(c.x, c.y + 34, 40, c.hp / c.mhp, c.hp < c.mhp * .35 ? '#ff7a4a' : '#8fdc7a'); });
  }
  for (const s of q.shade) { const [a, b] = s.split(',').map(Number); if (a === r) { const under = q.catAt(a, b); ctx.globalAlpha = under ? .8 : 1; const x = BX + b * CELL + 42, y = BY + a * CELL + 40; up(x, y, () => A.parasol(x, y, calm() ? 0 : t)); ctx.globalAlpha = 1; } }
  for (const f of q.foes) if (f.r === r) up(f.x, f.y, () => A.foe(f, t));
  for (const s of q.shots) if (s.r === r) { if (s.zoom) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s.x - 34 - i * 12, s.y - 10 + i * 12); ctx.lineTo(s.x - 66 - i * 12, s.y - 10 + i * 12); ctx.stroke(); } up(s.x, s.y, () => A.cat(s.x, s.y, 'kitten', { alert: true }, t * 3)); } else if (s.yarn) A.yarn(s.x, s.y + 8, s.big ? 20 : 10, t); else A.bone(s.x, s.y, t, s.pierce); }
}
function token(k, t) { const y = k.y + (calm() ? 0 : Math.sin(t * 4 + k.ph) * 3), z = k.v >= 60 ? 1.4 : k.v > 30 ? 1.15 : .95; ctx.globalAlpha = Math.min(1, k.life / 1.5); const gl = ctx.createRadialGradient(k.x, y, 4, k.x, y, 27 * z); gl.addColorStop(0, k.gold ? 'rgba(255,226,110,1)' : 'rgba(255,255,255,.95)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(k.x - 40, y - 40, 80, 80); A.fish(k.x - 2, y, z, -.15, k.gold); ctx.globalAlpha = 1; }
function guides(q, t) {
  if (!q.overcast && q.time + 1 < q.C.D) {
    const next = q.beams(q.time + S.PREVIEW), nowB = q.beams(); ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, H - BY); ctx.clip(); ctx.strokeStyle = 'rgba(255,244,190,.85)'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 9]);
    next.forEach((b, i) => { if (Math.abs(b.l - nowB[i].l) > 3) { ctx.beginPath(); for (const x of [b.l, b.l + b.w]) { ctx.moveTo(x + TOP, BY); ctx.lineTo(x + LOW, H); } ctx.stroke(); } }); ctx.setLineDash([]); ctx.restore();
    const d = next[0].l - nowB[0].l, x = d > 0 ? next[0].l + next[0].w + 16 : next[0].l + 18; if (Math.abs(d) > 6 && x > BX + 40 && x < BX + BW - 40) tag(T('sunIn', { n: S.PREVIEW }), x, BY + BH - (tall ? 60 : 8), 0, 12, '#fff3c0', 'rgba(42,36,56,.75)', 4);
  }
  if (coach) for (const [r, c] of coach.spots) { ctx.fillStyle = 'rgba(255,210,74,' + (.25 + .15 * Math.sin(t * 5)) + ')'; ctx.beginPath(); ctx.roundRect(BX + c * CELL + 4, BY + r * CELL + 4, CELL - 8, CELL - 8, 12); ctx.fill(); dash(r, c, '#fff', 3.5); }
  const [r, c] = tileAt(ptr.x, ptr.y); if (!inside(r, c)) return; const x = BX + c * CELL + 42, y = BY + r * CELL + 44;
  if (!selected) { if (kb) dash(r, c, '#fff'); return; }
  if (selected === 'shoo') { dash(r, c, q.catAt(r, c) ? '#ff6a4a' : 'rgba(255,255,255,.5)'); return; }
  const why = q.why(selected, r, c), bad = why && why !== 'cooling' && why !== 'poor'; dash(r, c, bad ? '#ff6a4a' : '#fff'); if (bad) return; ctx.globalAlpha = why ? .35 : .65;
  if (selected === 'parasol') { up(x, y, () => A.parasol(x, y - 4, 0)); ctx.globalAlpha = 1; tag(why ? T(why) : T('alwaysShade'), x, y, 38, 13); return; }
  const s = q.sunny(r, c), soon = q.sunnySoon(r, c); up(x, y, () => A.cat(x, y, selected, { asleep: s }, t)); ctx.globalAlpha = 1; tag(why ? T(why) : T(q.overcast || q.sunset ? (s ? 'naps' : 'awake') : s ? (soon ? 'naps' : 'napsWakes') : soon ? 'awakeNaps' : 'awake'), x, y, 40, 13, why ? '#c7341f' : INK);
}
function notices(q, t) {
  for (const s of q.schedule) { if (s.t - q.time > 2.5) break; const x = tall ? BX + BW - 4 : BX + BW + 26, y = BY + s.r * CELL + 44, k = 1 + (calm() ? 0 : Math.sin(t * 10) * .1); up(x, y, () => { ctx.fillStyle = '#e8452f'; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 14 * k, 0, 7); ctx.fill(); ctx.stroke(); ctx.font = '900 19px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('!', x, y + 6.8); }); }
  flat();
  const boss = q.foes.find(f => FOE[f.kind].boss), cloud = q.clouds.find(z => q.time > z.t - 3 && q.time < z.t), rushAt = q.C.D * S.RUSH, mid = tall ? VW / 2 : BX + BW / 2, top = tall ? SKY + 14 : BY;
  if (boss) { A.bar(mid, top + 16, 300, boss.hp / boss.mhp, '#ff6a4a'); label(T(boss.kind), mid, top + 12, 15); }
  if (banner) pill(banner.text, top + 40, '#c7341f', '#fff'); else if (cloud) pill(T('cloudSoon'), top + 40, '#e6ebf7', INK); else if (q.time > rushAt - 3 && q.time < rushAt + 1.5) pill(T('rush'), top + 40, '#c7341f', '#fff');
  if (q.comboT > 0 && q.combo >= 2) { ctx.globalAlpha = Math.min(1, q.comboT); label('x' + q.combo, tall ? 40 : 74, tall ? SKY + 34 : 120, 22, '#c25a00', '#fffaf0', 5); ctx.globalAlpha = 1; }
  const where = run.daily ? T('daily') : q.day >= MOON ? T('night', { n: q.day - MOON + 1 }) : T('day', { n: q.day + 1 }), p = q.time / q.C.D, when = T(q.day >= MOON ? (p < .5 ? 'dusk' : 'midnight') : p < .34 ? 'morning' : p < .7 ? 'afternoon' : 'evening'), edge = 'rgba(255,250,240,.9)';
  if (tall) { label(where, 84, 26, 15, INK, edge, 4.5); label(when, 84, 47, 11.5, INK, edge, 4.5); } else label(where + ', ' + when, 810, 74, 15, INK, edge, 4.5);
  if (holds.has('user')) { ctx.fillStyle = 'rgba(29,37,76,.62)'; ctx.fillRect(0, 0, VW, VH); label(T('paused'), VW / 2, VH / 2 + 20, 38, '#fffaf0', INK, 8); }
}

// ---------- loop ----------
let last = performance.now(), sceneT = 0;
function step(dt) {
  for (let left = dt * speed; left > 0 && !g.over; left -= .05) g.update(Math.min(.05, left));
  for (const e of g.ev.splice(0)) ON[e.e] && ON[e.e](e);
}
// Firefox draws canvas on the CPU, and old phones are slow: when a second of frames can't keep up, use fewer pixels, then simpler light.
// 36 ms, not 33: a phone in low-power mode holds a steady 30 frames and is not struggling.
let paceN = 0, paceGap = 0, paceDraw = 0, drawCost = 0;
function pace(gap, cost) { // runs before drawing, because resizing clears the canvas
  if (gap > 400) return; paceGap += gap; paceDraw += cost; if (++paceN < 30) return;
  const slow = paceGap / paceN > 36 || paceDraw / paceN > 15; paceN = paceGap = paceDraw = 0; if (!slow || lite) return;
  if (dpr > 1) { dpr = dpr > 1.5 ? 1.5 : 1; fit(); paintSet(...setArgs); } else lite = true;
}
function frame(now) {
  const gap = now - last, dt = Math.min(.1, Math.max(0, gap) / 1000); last = now;
  if (mode === 'play') {
    if (!holds.size) step(dt); else for (const e of g.ev.splice(0)) ON[e.e] && ON[e.e](e);
    if (coach && !holds.size) { coach.t += dt; if (coach.step === 6 && coach.t > 9) endCoach(); if (coach && coach.step === 3 && coach.t > 7) coachStep(4); }
    if ((sceneT += dt) > .5) { sceneT = 0; musicScene(); }
    syncTray(); if (g.over) finish();
  }
  if (!holds.has('user')) { shake = Math.max(0, shake - dt); if (banner && (banner.life -= dt) <= 0) banner = null; for (const f of floats) { f.life -= dt; f.up = (f.up || 0) + 26 * dt; } floats = floats.filter(f => f.life > 0); for (const z of puffs) { z.life -= dt; z.x += (tall ? -z.vy : z.vx) * dt; z.y += (tall ? z.vx : z.vy) * dt; z.vy += 160 * dt; } puffs = puffs.filter(z => z.life > 0); for (const z of rings) z.life -= dt; rings = rings.filter(z => z.life > 0); }
  pace(gap, drawCost); const t0 = performance.now(); draw(now); drawCost = performance.now() - t0; if (miniRun) miniRun(now); requestAnimationFrame(frame);
}
document.body.classList.toggle('calm', opt.calm); relabel(); toTitle(); requestAnimationFrame(frame);
if (location.hash === '#test') window.hinata = { get g() { return g; }, get mode() { return mode; }, get detail() { return [dpr, lite]; }, step, begin: (day, hand) => { run = { day, hand }; begin(); endCoach(); }, holds };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

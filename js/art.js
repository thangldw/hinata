// Every picture in the game is drawn here with Canvas 2D: cats, visitors, props and the painted gardens.
window.Art = (() => {
'use strict';
const S = window.Sim, { W, H, CELL, COLS, ROWS, BX, BY, BW, BH } = S, TAU = Math.PI * 2;
const INK = '#2a2438', FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", system-ui, sans-serif';
let c = null;
const use = ctx => { const old = c; c = ctx; return old; };
const ink = (w, col) => { c.strokeStyle = col || INK; c.lineWidth = w || 2.6; c.lineJoin = c.lineCap = 'round'; };
const ell = (x, y, rx, ry, fill, stroke, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke !== false) c.stroke(); };
const path = (d, fill, stroke) => { c.beginPath(); for (const p of d) p.length === 2 ? (p === d[0] ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1])) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p); if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); } if (stroke !== false) c.stroke(); };
const shadow = (y, rx) => { c.fillStyle = 'rgba(24,26,52,.24)'; c.beginPath(); c.ellipse(3, y, rx, rx * .24, 0, 0, TAU); c.fill(); };
// soft two-tone volume inside the last shape drawn: light from the upper left
const shade = (x, y, rx, ry, dark) => { c.save(); c.beginPath(); c.ellipse(x, y, rx - 1, ry - 1, 0, 0, TAU); c.clip(); c.fillStyle = dark; c.beginPath(); c.ellipse(x, y, rx * 1.5, ry * 1.5, 0, 0, TAU); c.ellipse(x - rx * .16, y - ry * .24, rx * 1.02, ry * 1.02, 0, 0, TAU, true); c.fill(); c.restore(); };

const COAT = {
  kitten:  { base: '#ffdca3', dark: 'rgba(214,120,50,.34)', ear: '#ff9f8a', belly: '#fff3d9', stripe: '#ee9d4e', eye: '#3d6b4b' },
  mike:    { base: '#fffaf0', dark: 'rgba(150,130,170,.32)', ear: '#f9b3ac', belly: '#ffffff', p1: '#f09a46', p2: '#54455a', eye: '#7a5a1e' },
  daifuku: { base: '#fbf6ee', dark: 'rgba(170,140,170,.3)', ear: '#f9b3ac', belly: '#ffffff', eye: '#4d5f86' },
  kuro:    { base: '#4a4160', dark: 'rgba(18,12,38,.42)', ear: '#a585a8', belly: '#5d5376', eye: '#ffd24a', line: '#e9e2f5' },
  suzu:    { base: '#f3e5cd', dark: 'rgba(140,100,80,.3)', ear: '#77594f', belly: '#fff7e8', point: '#8b6a5c', eye: '#3c8fd6' },
  tora:    { base: '#f2a24a', dark: 'rgba(160,62,20,.36)', ear: '#ffcfae', belly: '#fff0d6', stripe: '#8f4520', eye: '#3f7a46' },
  shiro:   { base: '#ffffff', dark: 'rgba(120,150,200,.32)', ear: '#ffc2cb', belly: '#ffffff', eye: '#4aa39a' }
};
function catTail(C, o, t) {
  c.beginPath();
  if (o.asleep) { c.moveTo(26, 18); c.bezierCurveTo(36, 30, 6, 33, -8, 27); }
  else { const w = Math.sin(t * (o.alert ? 7 : 2.4)) * (o.alert ? 6 : 4); c.moveTo(-14, 22); c.bezierCurveTo(-40, 24, -36, 0 + w, -29 + w * .4, -10 + w); }
  c.lineCap = 'round'; c.lineWidth = 12.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7.6; c.strokeStyle = C.point || (C.p2 && !o.asleep ? C.p2 : C.base); c.stroke();
  if (C.stripe) { c.save(); c.setLineDash([3.5, 7]); c.lineCap = 'butt'; c.lineWidth = 7.6; c.strokeStyle = C.stripe; c.stroke(); c.restore(); }
}
function catHead(kind, C, o, t, hx, hy, r) {
  const f = o.asleep ? 0 : 2.5, twitch = Math.sin(t * .9 + 1) > .96 ? Math.sin(t * 40) * 1.6 : 0;
  ink(2.6);
  for (const m of [-1, 1]) {
    const tw = m > 0 ? twitch : 0;
    path([[hx + m * (r - 2), hy - 5], [hx + m * (r + 1), hy - r - 1, hx + m * (r - 5) + tw, hy - r - 9], [hx + m * 7, hy - r - 5, hx + m * 3, hy - r + 3]], C.point || (m < 0 ? C.p1 : C.p2) || C.base);
    path([[hx + m * (r - 5), hy - 9], [hx + m * (r - 4), hy - r - 1, hx + m * (r - 7) + tw, hy - r - 4], [hx + m * 9, hy - r - 1, hx + m * 7, hy - r + 3]], C.ear, false);
  }
  ell(hx, hy, r + 1.5, r - 1.5, C.base); 
  c.save(); c.beginPath(); c.ellipse(hx, hy, r + .3, r - 2.7, 0, 0, TAU); c.clip();
  if (C.p1) { ell(hx - 14, hy - 13, 13, 11, C.p1, false, -.4); ell(hx + 16, hy - 12, 12, 12, C.p2, false, .4); }
  if (C.point) { const g = c.createRadialGradient(hx + f, hy + 4, 2, hx + f, hy + 4, 15); g.addColorStop(0, C.point); g.addColorStop(.55, 'rgba(139,106,92,.5)'); g.addColorStop(1, 'rgba(139,106,92,0)'); c.fillStyle = g; c.fillRect(hx - 24, hy - 24, 48, 48); }
  if (C.stripe) { c.strokeStyle = C.stripe; c.lineWidth = 3.4; for (const m of [-1, 0, 1]) { c.beginPath(); c.moveTo(hx + f + m * 6, hy - r); c.lineTo(hx + f + m * 4.6, hy - r + (m ? 7 : 9.5)); c.stroke(); } for (const m of [-1, 1]) for (const y of [0, 6]) { c.beginPath(); c.moveTo(hx + m * (r + 3), hy + y); c.lineTo(hx + m * (r - 5), hy + y + .5); c.stroke(); } }
  if (!C.point && kind !== 'kuro') ell(hx + f, hy + 7, 9.5, 7, C.belly, false);
  c.restore(); shade(hx, hy, r + 1.5, r - 1.5, C.dark);
  const line = C.line || INK, x = hx + f, blink = !o.asleep && (t * .37 + r) % 1 > .965;
  c.fillStyle = kind === 'kuro' ? 'rgba(255,140,170,.3)' : 'rgba(255,112,120,.38)'; for (const m of [-1, 1]) { c.beginPath(); c.ellipse(x + m * 13.5, hy + 5.5, 4, 2.8, 0, 0, TAU); c.fill(); }
  ink(2.1, line);
  if (o.asleep || blink || o.pet > 0) for (const m of [-1, 1]) { c.beginPath(); const up = o.pet > 0; c.arc(x + m * 8.2, hy + (up ? 1.5 : -2), 4, up ? 1.15 * Math.PI : .12 * Math.PI, up ? 1.85 * Math.PI : .88 * Math.PI); c.stroke(); }
  else for (const m of [-1, 1]) {
    const ex = x + m * 8.2, ey = hy - .8;
    ell(ex, ey, 4.3, 5.1, INK, false); ell(ex + .3, ey + .7, 3.3, 3.9, C.eye, false); ell(ex + .6, ey + .2, o.alert ? 1.3 : 2.1, 3.1, '#191426', false);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 1, ey - 2, 1.35, 0, TAU); c.arc(ex + 1.6, ey + 2, .7, 0, TAU); c.fill();
    if (o.alert) { ink(2.4, line); c.beginPath(); c.moveTo(ex + m * 4.6, hy - 9.4); c.lineTo(ex - m * 3.4, hy - 6.6); c.stroke(); ink(2.1, line); }
  }
  path([[x - 2.3, hy + 3.6], [x, hy + 2.8, x + 2.3, hy + 3.6], [x + 1, hy + 6, x, hy + 6.2], [x - 1, hy + 6, x - 2.3, hy + 3.6]], '#f27f88', false);
  ink(1.7, line); c.beginPath(); c.arc(x - 2.7, hy + 6.4, 2.7, .05, Math.PI * .92); c.stroke(); c.beginPath(); c.arc(x + 2.7, hy + 6.4, 2.7, .08 * Math.PI, Math.PI); c.stroke();
  ink(1, kind === 'kuro' ? 'rgba(255,255,255,.6)' : 'rgba(42,36,56,.5)'); for (const m of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.moveTo(x + m * 14, hy + 5 + k * 3); c.lineTo(x + m * 24, hy + 3.5 + k * 5); c.stroke(); }
}
function cat(x, y, kind, o, t) {
  const C = COAT[kind], s = S.KIND[kind].size, big = kind === 'daifuku', br = o.asleep ? Math.sin(t * 2) : Math.sin(t * 3.4) * .4;
  c.save(); c.translate(x, y); c.scale(s, s); shadow(28, o.asleep ? 34 : 27);
  if (o.hurt > 0) c.translate(Math.sin(t * 60) * 1.6, 0);
  if (o.asleep) {
    ink(2.6); const by = 11 - br * .8, bh = (big ? 20 : 17.5) + br * .9, bw = big ? 33 : 30;
    ell(4, by, bw, bh, C.base);
    c.save(); c.beginPath(); c.ellipse(4, by, bw - 1.2, bh - 1.2, 0, 0, TAU); c.clip();
    if (C.p1) { ell(12, by - 16, 15, 11, C.p1, false); ell(32, by - 2, 11, 12, C.p2, false); }
    if (C.stripe) { ink(4, C.stripe); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(6 + i * 8, by - 22); c.quadraticCurveTo(9 + i * 8, by - 12, 5 + i * 8, by - 7); c.stroke(); } }
    c.restore(); shade(4, by, bw, bh, C.dark); catTail(C, o, t); ink(2.6); ell(-19, 24, 6.5, 4.2, C.point || C.belly); catHead(kind, C, o, t, -11, 7 - br * .4, 17.5);
  } else {
    catTail(C, o, t); ink(2.6); const bw = big ? 27 : 21.5, lean = o.throw > 0 ? 4 : 0;
    ell(0, 10, bw, 20 + br * .5, C.base);
    c.save(); c.beginPath(); c.ellipse(0, 10, bw - 1.2, 18.8, 0, 0, TAU); c.clip();
    if (C.p1) { ell(-18, 6, 10, 13, C.p2, false); ell(20, 18, 9, 10, C.p1, false); }
    if (C.stripe) { ink(4, C.stripe); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(m * (bw + 2), 4 + i * 7); c.lineTo(m * (bw - 7), 5.5 + i * 7); c.stroke(); } }
    if (kind !== 'kuro') ell(2, 14, bw * .56, 15, C.belly, false); c.restore();
    shade(0, 10, bw, 20, C.dark); ink(2.4);
    ell(-8, 28, 6.8, 4.4, C.point || C.belly);
    if (o.swipe > 0) { c.beginPath(); c.moveTo(12, 14); c.quadraticCurveTo(26, 12, 33, -2); ink(13); c.stroke(); ink(8, C.base); c.stroke(); ink(2.4); } else ell(9 + lean, 28 - lean, 6.8, 4.4, C.point || C.belly);
    catHead(kind, C, o, t, 0, -12 + (o.alert ? Math.sin(t * 16) * .6 : br * .5), 20.5);
  }
  const nx = o.asleep ? -9 : 1.5, ny = o.asleep ? 23 : 7;
  if (kind === 'suzu') { ink(3.6, '#d8433f'); c.beginPath(); c.arc(nx, ny - 13, 15, .28 * Math.PI, .72 * Math.PI); c.stroke(); ink(1.8); ell(nx, ny + 3.5, 5, 5, '#ffcb3d'); c.beginPath(); c.moveTo(nx - 4, ny + 4); c.lineTo(nx + 4, ny + 4); c.stroke(); }
  if (kind === 'shiro') { ink(1.8); path([[nx, ny + 1], [nx - 12, ny - 7, nx - 11, ny + 2], [nx - 11, ny + 9, nx, ny + 1]], '#5aa7e0'); path([[nx, ny + 1], [nx + 12, ny - 7, nx + 11, ny + 2], [nx + 11, ny + 9, nx, ny + 1]], '#5aa7e0'); ell(nx, ny + 1, 3, 3, '#8ccbf2'); }
  if (kind === 'tora') { ink(1.8); path([[nx - 12, ny - 1], [nx, ny + 6, nx + 12, ny - 1], [nx + 6, ny + 9, nx, ny + 13], [nx - 6, ny + 9, nx - 12, ny - 1]], '#2f6d62'); }
  if (o.asleep) for (const k of [0, .5]) { const z = (t * .38 + k) % 1; c.globalAlpha = Math.sin(z * Math.PI) * .95; ink(3.5, 'rgba(42,36,56,.75)'); c.font = '800 ' + (9 + z * 8) + 'px ' + FONT; c.textAlign = 'left'; c.fillStyle = '#fff'; c.strokeText('z', 6 + z * 12, -14 - z * 24); c.fillText('z', 6 + z * 12, -14 - z * 24); c.globalAlpha = 1; }
  if (o.swipe > 0) { const u = 1 - o.swipe / .25; c.globalAlpha = Math.max(.2, 1 - Math.abs(u)); ink(4, '#fff'); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(32 + i * 8, 0, 18, -1.1, .9); c.stroke(); } c.globalAlpha = 1; }
  if (o.healed > 0) { c.globalAlpha = Math.min(1, o.healed * 3); c.fillStyle = '#7fe0a8'; const hy = -40 - (t * 14 % 8); c.fillRect(20, hy, 10, 3.4); c.fillRect(23.3, hy - 3.3, 3.4, 10); c.globalAlpha = 1; }
  c.restore();
}

const eye = (x, y, r, look) => { ell(x, y, r, r * 1.12, '#fff', false); ell(x - r * .3 + (look || 0), y + .3, r * .58, r * .7, INK, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .5, y - r * .4, r * .24, 0, TAU); c.fill(); };
const blush = (x, y) => { c.fillStyle = 'rgba(255,110,120,.35)'; c.beginPath(); c.ellipse(x, y, 4, 2.6, 0, 0, TAU); c.fill(); };
const leaf = (x, y, s, rot, col) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); path([[-11, 0], [-4, -8, 11, -1], [-3, 8, -11, 0]], col); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, -.6); c.stroke(); c.restore(); };
const FOES = {
  mouse(f, t, bob, step) {
    c.translate(0, 9 + bob * .5); c.beginPath(); c.moveTo(16, 8); c.bezierCurveTo(30, 16, 32, -2, 42, 2 + bob); ink(5.4); c.stroke(); ink(2.8, '#f0a0a6'); c.stroke(); ink(2.4);
    for (const m of [-1, 1]) ell(3 + m * 8 + step * m * 2, 16, 4.5, 2.8, '#f0a0a6'); ell(-3, -11, 7.5, 8, '#a9a2ba'); ell(2, 3, 20, 13.5, '#bdb7cc'); shade(2, 3, 20, 13.5, 'rgba(70,56,110,.3)');
    ell(-13, -10, 8.5, 8.8, '#bdb7cc'); ell(-13, -9.5, 5, 5.4, '#f7b9bf', false); path([[-3, -5], [-16, -10, -29, 6], [-22, 14, -8, 12]], '#c9c3d6'); ell(-29, 5.5, 3, 2.7, '#f0808c'); ell(-17, 0, 2.6, 3, INK, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(-17.8, -1.1, 1, 0, TAU); c.fill(); blush(-13, 6);
    ink(1.1, 'rgba(42,36,56,.55)'); for (const k of [-3, 1, 5]) { c.beginPath(); c.moveTo(-23, 7); c.lineTo(-35, 6 + k); c.stroke(); }
  },
  crow(f, t, bob) {
    c.translate(0, (f.fly ? -34 : 3) + bob); if (!f.fly) { ink(2.6, '#e9a43a'); for (const x of [-3, 7]) { c.beginPath(); c.moveTo(x, 13); c.lineTo(x - 1, 23); c.lineTo(x - 6, 24); c.stroke(); } } ink(2.4);
    path([[14, -4], [30, -12, 38, -6], [32, -1, 37, 3], [30, 5, 15, 7]], '#333a63'); ell(0, 1, 20, 14.5, '#454e80'); shade(0, 1, 20, 14.5, 'rgba(14,14,50,.4)'); ell(-13, -11, 12, 11.5, '#454e80');
    path([[-23, -15], [-34, -15, -40, -7], [-32, -6, -22, -5]], '#f4b63e'); path([[-13, -22], [-8, -31, -3, -29], [-6, -26, -5, -20]], '#454e80'); eye(-15, -13, 4.2); ell(-6, 5, 8, 5, 'rgba(255,255,255,.08)', false);
    c.save(); c.translate(3, -3); c.rotate(f.fly ? Math.sin(t * 20) * .9 - .4 : .12); path([[-7, -4], [6, -14, 24, -2], [18, 3, 21, 7], [12, 6, 11, 10], [-2, 10, -7, -4]], '#2b315a'); c.restore();
  },
  tanuki(f, t, bob, step) {
    const boss = f.kind === 'chief'; c.translate(0, bob * .4); ell(26, 13, 12, 9.5, '#7b5836'); c.save(); c.beginPath(); c.ellipse(26, 13, 11, 8.5, 0, 0, TAU); c.clip(); c.fillStyle = '#4f3824'; c.fillRect(24, 0, 5, 26); c.fillRect(33, 0, 5, 26); c.restore();
    for (const m of [-1, 1]) ell(m * 11 - 1, 27 - Math.max(0, step * m) * 3, 8, 4.5, '#4f3824'); ell(0, 8, 26, 22, '#ae855b'); shade(0, 8, 26, 22, 'rgba(80,36,20,.34)'); ell(-4, 13, 16, 14, '#f3dfb9', false);
    if (boss) { ink(3, '#c8452f'); c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(-4, 28, 22, 18); c.stroke(); ink(2.4); ell(-20, 14, 7, 8.5, '#f6f0df'); c.fillStyle = '#c8452f'; c.font = '900 8px ' + FONT; c.textAlign = 'center'; c.fillText('魚', -20, 17); }
    ink(2.4); for (const x of [-21, 11]) { ell(x, -29, 6.5, 7, '#7b5836'); ell(x, -28, 3.2, 3.8, '#3d2b20', false); } ell(-5, -15, 21.5, 17, '#b98f63'); shade(-5, -15, 21.5, 17, 'rgba(80,36,20,.28)');
    ell(-15, -15, 8.5, 6, '#4f3824', false, .35); ell(5, -15, 8.5, 6, '#4f3824', false, -.35); ell(-6, -8, 7.5, 5.5, '#f3dfb9', false); eye(-14, -16, 3.4); eye(4, -16, 3.4); ell(-7, -11, 3.4, 2.5, INK, false); ink(1.6); c.beginPath(); c.arc(-9, -7.5, 2.4, .1, 2.8); c.stroke(); ink(2.2);
    leaf(-4, -34, boss ? 1.6 : 1.05, -.35, '#79b850'); if (boss) { ink(3); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(-5 + m * 16, -26 ); c.lineTo(-5 + m * 5, -22); c.stroke(); } }
  },
  mole(f, t, bob, step) {
    c.translate(0, 9 + bob * .3); c.fillStyle = '#6d4c33'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(14 + i * 6, 18 - (i * 7 % 5), 6 - i * .6, 0, TAU); c.fill(); }
    ell(5, 3, 22, 15, '#6f5d73'); shade(5, 3, 22, 15, 'rgba(26,10,40,.36)'); path([[-6, -8], [-20, -8, -30, 6], [-20, 15, -5, 14]], '#7d6a80'); ell(-29, 5, 4.6, 4, '#f59aa6'); blush(-15, 8); ink(2); c.beginPath(); c.arc(-17, 1.5, 2.6, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke();
    ell(-4, -13, 11, 5.5, '#f2c43c'); ell(-4, -17, 7.5, 6, '#f2c43c'); ell(-9, -15, 2.8, 2.8, '#fff6c9'); for (const x of [-13 + step * 3, 9 - step * 3]) { ell(x, 17, 6.8, 4, '#f7cfc6'); c.lineWidth = 1.3; for (const k of [-2, 1]) { c.beginPath(); c.moveTo(x + k - 1, 16); c.lineTo(x + k - 2.5, 20); c.stroke(); } ink(2); }
  },
  weasel(f, t, bob, step) {
    c.translate(0, 9 + bob * .6); const w = Math.sin(t * 14 + f.ph) * 3; c.beginPath(); c.moveTo(27, 2); c.bezierCurveTo(40, 4, 40, -12, 50, -9 + w); ink(12); c.stroke(); ink(7.4, '#cf8c3f'); c.stroke(); ink(2.4);
    for (const x of [-9, 0, 17, 25]) ell(x + step * (x % 2 ? 4 : -4), 14, 3.6, 4, '#7a4a22'); path([[-18, 2], [-8, -10, 8, -5 - w], [24, -12, 32, 2], [30, 13, 8, 10], [-10, 14, -18, 2]], '#e2a052'); path([[-12, 6], [6, 12, 24, 7], [8, 8, -12, 4]], '#fff0d0', false);
    for (const x of [-12, -21]) ell(x, -13, 4.2, 4.4, '#cf8c3f'); ell(-19, -4, 11.5, 9, '#e2a052'); ell(-23, 0, 7, 4.8, '#fff0d0', false); ell(-30, -2, 2.6, 2.2, '#5a2f2a', false); eye(-21, -6, 3); path([[-19, -11], [-22, -10, -26, -8]], null);
  },
  frog(f, t, bob, step) {
    const big = f.kind === 'toad', b1 = big ? '#8c8f4a' : '#6fc065', b2 = big ? '#e9dfae' : '#eaf7c4', q = f.air > 0 ? 4 : 0, puff = big ? Math.abs(Math.sin(t * 2)) * 3 : 0;
    c.translate(0, 8 + bob * .3); ell(17, 13, 11, 6 + q, b1, true, .3); ell(10, 19 + q, 10, 3.6, b1); ell(0, 5, 23, 15.5 + puff * .4, b1); shade(0, 5, 23, 15.5, 'rgba(10,50,60,.32)'); ell(-8, 11, 14 + puff, 8.5 + puff, b2, false);
    if (big) for (const [x, y, r] of [[8, -4, 3.4], [15, 3, 2.6], [2, -7, 2.2], [17, -4, 1.8]]) ell(x, y, r, r, '#6e7038', false);
    for (const x of [-17, -1]) { ell(x, -10, 7.4, 7.6, b1); ell(x - 1, -10.5, 4.8, 5.2, big ? '#ffd765' : '#fff', false); big ? ell(x - 1, -10.5, 4, 1.5, INK, false) : ell(x - 2, -10, 2.7, 3.2, INK, false); }
    ink(2); c.beginPath(); c.moveTo(-22, 3); c.quadraticCurveTo(-10, 9, 4, 3); c.stroke(); blush(-20, 6); blush(4, 7); ink(2.4); ell(-13, 19 + q, 7, 3.2, b1);
    if (big) { ink(2.4); path([[-20, -17], [-9, -30, 2, -17]], '#f2c43c'); ell(-9, -23, 3, 3, '#d8433f', false); } else if (f.air <= 0) leaf(0, -20, .6, -.3, '#4d9d76');
  },
  boar(f, t, bob, step) {
    c.translate(f.dash ? Math.sin(t * 50) * 1.5 : 0, 5 + bob * .4); for (const x of [-10, 0, 13, 21]) ell(x + step * (x % 3 ? 4 : -3), 21, 4, 5, '#3f2b2b'); path([[29, 0], [38, -2, 35, -10], [38, -12, 40, -9]], null);
    path([[-16, 8], [-14, -20, 10, -20], [34, -18, 32, 6], [28, 20, 4, 19], [-12, 20, -16, 8]], '#84583f'); path([[-10, -13], [-6, -24, -1, -18], [3, -27, 7, -20], [12, -27, 16, -19], [21, -24, 24, -14], [10, -20, -10, -13]], '#4d3030'); shade(8, 0, 24, 19, 'rgba(50,14,14,.3)');
    path([[-10, -13], [-8, -22, -1, -18], [-1, -12, -4, -9]], '#6d4532'); ell(-17, 3, 14, 13, '#936449'); ell(-28, 7, 6.5, 7, '#e9a08c'); ell(-29.5, 5.6, 1.2, 1.8, INK, false); ell(-29.5, 9.4, 1.2, 1.8, INK, false); path([[-22, 13], [-28, 15, -27, 8], [-23, 10, -20, 11]], '#fff8e8'); eye(-18, -1, 3); ink(2.8); c.beginPath(); c.moveTo(-23, -8); c.lineTo(-14, -4.5); c.stroke();
    if (f.dash) { ink(3, 'rgba(255,255,255,.85)'); for (const y of [-12, 0, 12]) { c.beginPath(); c.moveTo(38, y); c.lineTo(58, y); c.stroke(); } }
  },
  fox(f, t, bob, step) {
    const nine = f.kind === 'ninetail', col = nine ? '#fff4e4' : '#ef8a3c', tip = nine ? '#ff8a5c' : '#fff6e4', dk = nine ? 'rgba(210,90,110,.28)' : 'rgba(150,40,20,.32)'; c.translate(0, 5 + bob * .5);
    const n = nine ? 9 : 1; for (let i = 0; i < n; i++) { const a = nine ? -1.5 + i * .27 : -.35, w = Math.sin(t * 3 + i * .7) * .09; c.save(); c.translate(18, 6); c.rotate(a + w); ink(2.2); path([[0, -3], [16, -13, 38, -2], [20, 11, 0, 4]], col); path([[27, -6], [36, -5, 38, -2], [34, 3, 27, 4], [30, -1, 27, -6]], tip, false); c.restore(); }
    ink(2.4); for (const x of [-8, 1, 12, 19]) ell(x + step * (x % 2 ? 4 : -4), 18, 3.8, 5.5, nine ? '#ffd9c2' : '#4a2a2a'); ell(5, 5, 20, 13, col); shade(5, 5, 20, 13, dk); ell(-7, 9, 8, 8, tip === '#ff8a5c' ? '#fff' : tip, false);
    for (const [x, m] of [[-25, -1], [-5, 1]]) { path([[x - 6, -14], [x + m * 2, -36, x + 6 , -15]], col); path([[x - 2.6, -16], [x + m * 1.6, -28, x + 3, -16]], nine ? '#ff8a5c' : '#4a2a2a', false); }
    path([[-31, -14], [-15, -24, 1, -14], [0, 2, -17, 7], [-33, 2, -31, -14]], col); path([[-30, -6], [-24, -4, -17, 6.5], [-10, -2, 0, -6], [-4, 5, -17, 7], [-29, 5, -30, -6]], '#fff', false); ell(-18, 4, 2.6, 2, INK, false); ink(2.4); for (const x of [-24, -10]) { c.beginPath(); c.arc(x, -6, 3.4, 1.05 * Math.PI, 1.9 * Math.PI); c.stroke(); } if (nine) { ink(2.4, '#e0503c'); c.beginPath(); c.moveTo(-17, -18); c.lineTo(-17, -11); c.stroke(); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(-17 + m * 4, -17); c.lineTo(-17 + m * 3, -13); c.stroke(); } }
  }
};
FOES.chief = FOES.tanuki; FOES.toad = FOES.frog; FOES.ninetail = FOES.fox;
function foe(f, t) {
  const F = S.FOE[f.kind], s = F.size || 1, still = f.stun > 0 || f.pose, bob = still ? 0 : Math.sin(t * 9 + f.ph) * 2, step = still ? 0 : Math.sin(t * 9 + f.ph), air = f.air > 0 ? Math.sin(f.air / .45 * Math.PI) * 26 : 0;
  c.save(); c.translate(f.x, f.y); if (f.hidden) c.globalAlpha = .16; c.save(); c.scale(s, s); if (F.boss) c.translate(0, -10); shadow(27, 24); c.translate(0, -air);
  if (f.hurt > 0) { c.translate(2.5, 0); c.filter = 'none'; c.globalAlpha *= .72; } if (f.biting) c.rotate(Math.sin(t * 16) * .06);
  ink(2.4); FOES[f.kind](f, t, bob, step); c.restore(); c.restore();
  if (f.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; star(f.x - 6 + Math.cos(a) * 16, f.y - 40 * s + Math.sin(a) * 5, 5, '#ffd24a'); }
  if (f.slow > 0) { ink(2, 'rgba(255,214,90,.8)'); c.beginPath(); c.arc(f.x, f.y + 24, 15 + Math.sin(t * 9) * 2, .1, Math.PI - .1); c.stroke(); }
  if (f.hp < f.mhp && !F.boss && !f.hidden) bar(f.x, f.y - 45, 34, f.hp / f.mhp, '#ff7a4a');
}
function bar(x, y, w, p, col) { c.fillStyle = 'rgba(30,26,52,.7)'; c.beginPath(); c.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7.5, 4); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(3, w * Math.max(0, p)), 4.5, 2.5); c.fill(); }
function star(x, y, r, col) { ink(1.8); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.stroke(); c.fill(); }
function fish(x, y, s, rot, gold) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); ink(2.2); const a = gold ? '#ffc93d' : '#7fb9e6', b = gold ? '#fff0b0' : '#e4f3fd';
  path([[8, 0], [13, -8, 19, -8], [16, 0, 19, 8], [13, 7, 8, 0]], a); path([[-13, 0], [-5, -9, 10, 0], [-4, 9, -13, 0]], a); path([[-12, 1], [-3, 2, 8, 1], [-4, 7.6, -12, 1]], b, false); path([[-2, -5], [2, -10, 5, -3]], a); c.lineWidth = 1.2; c.beginPath(); c.arc(-9, 0, 5, -.9, .9); c.stroke(); ell(-8, -1.3, 1.4, 1.5, INK, false); c.restore();
}
function parasol(x, y, t) {
  c.save(); c.translate(x, y); shadow(32, 26); c.rotate(Math.sin((t || 0) * 1.2 + x) * .02); ink(6.5); c.beginPath(); c.moveTo(24, 32); c.lineTo(2, -52); c.stroke(); ink(3, '#d9a35e'); c.stroke(); ink(2.4);
  c.beginPath(); c.moveTo(-40, -30); c.quadraticCurveTo(-24, -66, 0, -62); c.quadraticCurveTo(28, -66, 40, -40); for (let i = 0; i < 5; i++) c.quadraticCurveTo(32 - i * 16, -44 + i * 2, 24 - i * 16, -38 + i * 2); c.closePath(); c.fillStyle = '#e3553a'; c.fill(); c.save(); c.clip(); ink(6, '#fff1dc'); c.beginPath(); c.moveTo(-34, -36); c.quadraticCurveTo(-4, -58, 38, -46); c.stroke(); c.restore(); ink(2.4); c.stroke();
  ink(1.3, 'rgba(42,36,56,.55)'); for (const e of [-24, -8, 8, 24]) { c.beginPath(); c.moveTo(0, -62); c.quadraticCurveTo(e * .8, -56, e, -38); c.stroke(); } ink(2); ell(0, -63, 3, 3, '#ffd24a'); c.restore();
}
function yarn(x, y, r, t) { c.save(); c.translate(x, y); ink(2.2, '#ff9d7a'); c.beginPath(); c.moveTo(-r, r * .7); c.bezierCurveTo(-r * 2, r, -r * 2.6, r * .2, -r * 3.6, r * .8); c.stroke(); c.rotate(t * 7); ink(2.2); ell(0, 0, r, r, '#ef6a4c'); ink(1.6, '#ffc3ae'); for (let i = -1; i < 2; i++) { c.beginPath(); c.ellipse(0, i * r * .34, r * .86, r * .3, .5, 0, Math.PI); c.stroke(); } c.restore(); }
function bone(x, y, t, big) { c.save(); c.translate(x, y); c.rotate(t * 9); c.scale(big ? 1.3 : 1, big ? 1.3 : 1); if (big) { c.fillStyle = 'rgba(255,226,140,.5)'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); } for (const [w, col] of [[5, INK], [2.4, '#fff8ea']]) { ink(w, col); c.beginPath(); c.moveTo(-9, 0); c.lineTo(8, 0); for (const k of [-3, 1, 5]) { c.moveTo(k, -4.5); c.lineTo(k, 4.5); } c.moveTo(8, 0); c.lineTo(12, -4); c.moveTo(8, 0); c.lineTo(12, 4); c.stroke(); } ink(1.8); ell(-10, 0, 4.4, 3.8, '#fff8ea'); c.restore(); }

// ---------- painted gardens ----------
const THEME = [
  { shade: ['#2f7a68', '#3a8b74', '#266a5c'], lit: ['#b7da6c', '#cde884', '#9cc858'], flowers: ['#ffffff', '#ffc3d6', '#ffe28a'], hedge: ['#1f5a4c', '#2c6f5a', '#3b8568'], bloom: ['#ff9fbc', '#ffd3e0'], hill: ['#7fb7a8', '#4f9484'], sky: [['#ffd9c0', '#ffeeda'], ['#8fd3ea', '#dff4ee'], ['#ff9a68', '#ffd79a']] },
  { shade: ['#2c6d7a', '#37808a', '#235c69'], lit: ['#a5d48c', '#bfe4a0', '#8ac278'], flowers: ['#d9d3ff', '#a9c4ff', '#ffffff'], hedge: ['#1f5261', '#2b6872', '#3b7f82'], bloom: ['#8ea2f0', '#c3b6fa'], hill: ['#86aebb', '#54889a'], sky: [['#c3cfe0', '#e8ebf0'], ['#9dbccd', '#dfe9ea'], ['#b48fb0', '#f0c3b0']] },
  { shade: ['#5a6f4c', '#697f55', '#4b5f43'], lit: ['#edc866', '#f7da82', '#dcb04e'], flowers: ['#f0603c', '#ffab3f', '#fff0c0'], hedge: ['#8c3327', '#b8452c', '#d9662f'], bloom: ['#ff9440', '#ffc04d'], hill: ['#c98a68', '#9a5b50'], sky: [['#ffd6b0', '#fff0d6'], ['#a5d6e2', '#fbeccb'], ['#f0703c', '#ffc56e']] },
  { shade: ['#22355f', '#2a4070', '#1c2c52'], lit: ['#7d9fd0', '#94b5e0', '#6b8cc0'], flowers: ['#dbe6ff', '#a9b9f0', '#fff4c4'], hedge: ['#162446', '#1e3058', '#2a4070'], bloom: ['#8d9be0', '#cfd8ff'], hill: ['#2c3c6e', '#1d2a54'], sky: [['#2a2f66', '#5a5a96'], ['#161c48', '#3a4684'], ['#1a1c44', '#6a5a90']] }
];
const canvas = (w, h, dpr) => { const k = document.createElement('canvas'); k.width = Math.round(w * dpr); k.height = Math.round(h * dpr); const g = k.getContext('2d'); g.scale(dpr, dpr); return [k, g]; };
function garden(theme, lit, dpr, ponds, warm) {
  const [k, g] = canvas(W, H, dpr), T = THEME[theme], pal = lit ? T.lit : T.shade, old = use(g); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { g.globalAlpha = .18; g.fillStyle = pal[1 + (i & 1)]; g.beginPath(); g.ellipse(BX + rnd() * BW, BY + rnd() * BH, 30 + rnd() * 50, 14 + rnd() * 24, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if ((r + q) % 2) { g.fillStyle = lit ? 'rgba(255,255,220,.2)' : 'rgba(190,240,230,.075)'; g.beginPath(); g.roundRect(BX + q * CELL + 1, BY + r * CELL + 1, CELL - 2, CELL - 2, 13); g.fill(); }
  g.lineCap = 'round'; for (let i = 0; i < 2600; i++) { const x = BX + rnd() * BW, y = BY + 4 + rnd() * (BH - 2), h = 4 + rnd() * 6; g.strokeStyle = pal[1 + Math.floor(rnd() * 2)]; g.globalAlpha = .55; g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - h * .6, x + (rnd() - .5) * 6, y - h); g.stroke(); } g.globalAlpha = 1;
  for (let i = 0; i < 30; i++) { // little flowers sit on the square corners, out of the cats' way
    const x = BX + Math.round(rnd() * COLS) * CELL + (rnd() - .5) * 26, y = BY + Math.round(rnd() * ROWS) * CELL + (rnd() - .5) * 22, col = T.flowers[Math.floor(rnd() * 3)]; if (y < BY + 8 || y > H - 12 || x < BX + 6 || x > BX + BW - 6) continue;
    g.globalAlpha = lit ? 1 : .72; g.fillStyle = col; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + Math.cos(j * 1.257) * 3.3, y + Math.sin(j * 1.257) * 3.3, 2.5, 0, TAU); g.fill(); } g.fillStyle = '#ffc93d'; g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill();
  } g.globalAlpha = 1;
  for (const s of warm || []) { const [r, q] = s.split(',').map(Number), x = BX + q * CELL + 42, y = BY + r * CELL + 48; const gl = g.createRadialGradient(x, y, 6, x, y, 52); gl.addColorStop(0, 'rgba(255,214,110,.95)'); gl.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = gl; g.fillRect(x - 52, y - 52, 104, 104); ink(2, 'rgba(90,60,50,.6)'); ell(x, y + 6, 36, 25, '#a89a94'); ell(x - 4, y + 1, 28, 17, '#c9bcb2', false); for (const m of [-14, 0, 14]) { ink(2.4, 'rgba(255,122,48,.95)'); g.beginPath(); g.moveTo(x + m, y + 14); g.bezierCurveTo(x + m - 5, y + 8, x + m + 5, y + 4, x + m, y - 2); g.stroke(); } }
  for (const s of ponds || []) { const [r, q] = s.split(',').map(Number), x = BX + q * CELL + 42, y = BY + r * CELL + 43; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; ink(1.6, 'rgba(30,34,60,.45)'); ell(x + Math.cos(a) * 34, y + Math.sin(a) * 31, 8 + (i * 5 % 4), 6.5, ['#9aa3ad', '#b4bbc2', '#868f9c'][i % 3]); } g.beginPath(); g.ellipse(x, y, 31, 27, 0, 0, TAU); const w = g.createLinearGradient(0, y - 27, 0, y + 27); w.addColorStop(0, lit ? '#6fc8dc' : '#2d7291'); w.addColorStop(1, lit ? '#a9e6ea' : '#3f8fa6'); g.fillStyle = w; g.fill(); ink(1.6, 'rgba(255,255,255,.5)'); g.beginPath(); g.ellipse(x - 5, y - 7, 15, 5, -.2, 3.4, 5.6); g.stroke(); g.fillStyle = '#5bab62'; g.beginPath(); g.moveTo(x + 10, y + 9); g.arc(x + 10, y + 9, 10, .3, TAU - .3); g.fill(); ell(x + 6, y + 7, 3.4, 3, '#ffb6cd', false); }
  use(old); return k;
}
// everything around the lawn: distant hills, fence, veranda and hedge. The sky behind stays see-through.
function frameOf(theme, dpr) {
  const [k, g] = canvas(W, H, dpr), T = THEME[theme], night = theme === 3, old = use(g); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  T.hill.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 100); for (let x = 0; x <= W; x += 12) g.lineTo(x, 60 + i * 13 + Math.sin(x * (.006 + i * .005) + i * 2) * (13 - i * 4) + Math.sin(x * .021 + i) * 4); g.lineTo(W, 100); g.fill(); });
  for (let i = 0; i < 46; i++) { g.fillStyle = T.hedge[i % 3]; const x = 130 + rnd() * 830; g.beginPath(); g.arc(x, 92 - rnd() * 5, 7 + rnd() * 8, 0, TAU); g.fill(); }
  const bam = night ? ['#3d4a72', '#5a6890', '#26325a'] : ['#c9a25a', '#e8c77c', '#94703a']; g.fillStyle = bam[2]; g.fillRect(BX - 10, 84, W, 18); for (let x = BX - 10; x < W; x += 9) { g.fillStyle = bam[0]; g.fillRect(x, 82 + (x * 7 % 3), 7.4, 20); g.fillStyle = bam[1]; g.fillRect(x + 1.4, 82 + (x * 7 % 3), 2, 20); } g.fillStyle = bam[2]; g.fillRect(BX - 10, 88, W, 2); g.fillStyle = 'rgba(20,24,50,.24)'; g.fillRect(BX - 10, 100, BW + 20, 5);
  // hedge
  for (let i = 0; i < 230; i++) { const x = BX + BW + 12 + rnd() * 52, y = 104 + i / 230 * (H - 92); g.fillStyle = T.hedge[Math.min(2, Math.floor(rnd() * 3))]; g.beginPath(); g.ellipse(x, y, 8 + rnd() * 8, 6 + rnd() * 6, rnd() * 3, 0, TAU); g.fill(); if (i % 7 === 0) { g.fillStyle = T.bloom[i % 2]; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + Math.cos(j * 1.257) * 3.6, y + Math.sin(j * 1.257) * 3.6, 2.9, 0, TAU); g.fill(); } g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); } }
  // veranda
  const wood = night ? ['#4a4668', '#575277', '#3a3658', '#2b2a4a'] : ['#d9a772', '#e6b983', '#c08d5b', '#8a5b3a'], E = BX - 10; g.fillStyle = wood[3]; g.fillRect(0, 78, E + 4, H); 
  for (let i = 0; i < 13; i++) { const y = 96 + i * 35; g.fillStyle = wood[i % 2]; g.fillRect(0, y, E - 6, 33.5); g.strokeStyle = wood[2]; g.lineWidth = 1; for (let j = 0; j < 4; j++) { const yy = y + 5 + j * 7 + rnd() * 3; g.globalAlpha = .55; g.beginPath(); g.moveTo(rnd() * 30, yy); g.bezierCurveTo(50, yy + rnd() * 4 - 2, 90, yy + rnd() * 5 - 2, E - 12 - rnd() * 30, yy); g.stroke(); } g.globalAlpha = 1; }
  const gs = g.createLinearGradient(0, 0, 62, 0); gs.addColorStop(0, 'rgba(50,24,50,.42)'); gs.addColorStop(1, 'rgba(50,24,50,0)'); g.fillStyle = gs; g.fillRect(0, 96, 62, H);
  g.fillStyle = wood[3]; g.fillRect(E - 6, 96, 7, H); const sh = g.createLinearGradient(E + 1, 0, E + 24, 0); sh.addColorStop(0, 'rgba(16,24,44,.42)'); sh.addColorStop(1, 'rgba(16,24,44,0)'); g.fillStyle = sh; g.fillRect(E + 1, 100, 24, H);
  // drying rack
  ink(9, INK); g.beginPath(); g.moveTo(72, 100); g.lineTo(72, H + 4); g.stroke(); ink(5, night ? '#77809f' : '#a7c069'); g.stroke(); ink(1.4, 'rgba(42,36,56,.5)'); for (let y = 138; y < H; y += 84) { g.beginPath(); g.moveTo(69, y); g.lineTo(75, y); g.stroke(); }
  // roof edge
  g.fillStyle = night ? '#1f2448' : '#39415f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(160, 12); g.lineTo(0, 12); g.fill(); for (let x = 4; x < 156; x += 17) { g.fillStyle = night ? '#2b3260' : '#4c5678'; g.beginPath(); g.arc(x + 6, 12, 8, 0, Math.PI); g.fill(); }
  use(old); return k;
}
const mix = (a, b, p) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, '0')).join(''); };
const skyAt = (theme, p) => { const s = THEME[theme].sky, a = p < .4 ? 0 : 1, q = p < .4 ? p / .4 : p < .62 ? 0 : (p - .62) / .38; return [mix(s[a][0], s[a + 1][0], q), mix(s[a][1], s[a + 1][1], q)]; };
return { INK, FONT, use, cat, foe, fish, parasol, yarn, bone, bar, star, garden, frameOf, skyAt, mix, THEME };
})();

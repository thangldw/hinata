// All sound is synthesized: a generative koto-like score plus short effects. No audio files.
window.Sound = (() => {
'use strict';
let ac = null, out, music, fx, wet, timer = 0, next = 0, step = 0, phrase = [], scene = 'title';
const vol = { music: .6, sfx: .8, muted: false };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function start() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    music = ac.createGain(); fx = ac.createGain(); music.connect(out); fx.connect(out);
    const len = ac.sampleRate * 1.8, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const rev = ac.createConvolver(); rev.buffer = ir; wet = ac.createGain(); wet.gain.value = .32; wet.connect(rev); rev.connect(music);
    level(); next = ac.currentTime + .1; timer = setInterval(tick, 90);
  } catch (e) { ac = null; }
}
function level() { if (!ac) return; const t = ac.currentTime; music.gain.setTargetAtTime(vol.muted ? 0 : vol.music * .55, t, .08); fx.gain.setTargetAtTime(vol.muted ? 0 : vol.sfx, t, .02); }
function pluck(t, m, v, len) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(hz(m) * 1.012, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05); o2.frequency.value = hz(m + 12);
  f.type = 'lowpass'; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(500, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(music); g.connect(wet); o.start(t); o2.start(t); o.stop(t + len); o2.stop(t + len);
}
function pad(t, m, len) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = hz(m);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.07, t + len * .35); g.gain.linearRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(music); g.connect(wet); o.start(t); o.stop(t + len + .05);
}
function drum(t, v, low) {
  const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(low ? 130 : 900, t); o.frequency.exponentialRampToValueAtTime(low ? 48 : 620, t + .12);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + (low ? .3 : .06)); o.connect(g); g.connect(music); o.start(t); o.stop(t + .32);
}
// scale: semitones in the octave; bars walk through roots; each scene has its own tempo and mood
const SCENE = {
  title: { bpm: 76,  scale: [0, 2, 4, 7, 9], root: 62, bass: [0, 0, -3, -5], dense: .45 },
  day0:  { bpm: 92,  scale: [0, 2, 4, 7, 9], root: 62, bass: [0, -3, 5, -5], dense: .55 },
  day1:  { bpm: 80,  scale: [0, 2, 5, 7, 9], root: 60, bass: [0, -5, -7, -5], dense: .5 },
  day2:  { bpm: 88,  scale: [0, 2, 3, 7, 8], root: 62, bass: [0, -4, 5, -5], dense: .55 },
  night: { bpm: 70,  scale: [0, 1, 5, 7, 8], root: 57, bass: [0, 0, 5, -4], dense: .4 }
};
let rush = false;
function compose(s) {
  const line = () => { let d = 4 + Math.floor(Math.random() * 4); return Array.from({ length: 8 }, (_, i) => { d = Math.max(0, Math.min(11, d + Math.floor(Math.random() * 5) - 2)); return i === 0 || Math.random() < s.dense ? d : null; }); };
  const a = line(), b = line(); phrase = [a, b, a, line()];
}
function tick() {
  if (!ac || ac.state !== 'running' || document.hidden) { if (ac) next = Math.max(next, ac.currentTime + .1); return; }
  const s = SCENE[scene], beat = 60 / (s.bpm * (rush ? 1.22 : 1)) / 2;
  while (next < ac.currentTime + .25) {
    const bar = Math.floor(step / 8) % 4, i = step % 8;
    if (step % 64 === 0 || !phrase.length) compose(s);
    const n = phrase[bar][i], note = d => s.root + s.scale[d % 5] + 12 * Math.floor(d / 5);
    if (n != null) { pluck(next + Math.random() * .012, note(n), i === 0 ? .2 : .13, 1.3); if (Math.random() < .12) pluck(next + beat / 2, note(Math.min(11, n + 1)), .07, .7); }
    if (i === 0) { pluck(next, s.root - 24 + s.bass[bar], .2, 2); pad(next, s.root - 12 + s.bass[bar], beat * 8); }
    if (rush) { if (i % 4 === 0) drum(next, .4, true); if (i % 2) drum(next, .05, false); if (i === 6) drum(next, .25, true); }
    step++; next += beat;
  }
}
function beep(f, d, type, v, slide, wait) {
  if (!ac || vol.muted) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (wait || 0);
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .08, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(fx); o.start(t); o.stop(t + d + .02);
}
const run = (list, gap, d, v) => list.forEach((f, i) => beep(f, d, 'triangle', v, 0, i * gap));
const penta = [587, 659, 740, 880, 988, 1175, 1319, 1480, 1760];
const sfx = {
  coin: n => beep(penta[Math.min(n || 1, 9) - 1], .16, 'triangle', .1), gold: () => run([784, 988, 1319, 1568], .07, .2, .09),
  place: () => { beep(320, .12, 'sine', .13, 520); beep(700, .1, 'triangle', .04, 980, .06); }, pick: () => beep(520, .05, 'triangle', .05), nope: () => beep(200, .14, 'triangle', .08, 150),
  hit: () => beep(180, .08, 'square', .03, 110), stolen: () => { beep(330, .4, 'sawtooth', .07, 90); beep(220, .5, 'triangle', .1, 70, .1); },
  purr: () => { for (let i = 0; i < 5; i++) beep(95 + i % 2 * 14, .09, 'sawtooth', .035, 80, i * .075); }, move: () => beep(520, .25, 'triangle', .1, 1040),
  meow: () => beep(620, .28, 'triangle', .07, 430), hop: () => beep(210, .16, 'sine', .1, 420), bump: () => beep(110, .22, 'square', .07, 50),
  boss: () => [0, .32, .64].forEach(w => beep(92, .4, 'triangle', .28, 42, w)), cloud: () => beep(300, .7, 'sine', .06, 190),
  win: () => run([587, 740, 880, 1175, 1480], .11, .35, .1), lose: () => run([440, 392, 330, 294], .18, .4, .08), shutter: () => { beep(1800, .03, 'square', .05); beep(1200, .04, 'square', .05, 0, .07); }, badge: () => run([880, 1109, 1319], .08, .25, .08)
};
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
return { start, sfx, vol, level, scene(s, r) { if (s !== scene) { scene = s; phrase = []; step = 0; } rush = !!r; } };
})();

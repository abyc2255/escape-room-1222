// Tiny synthesized soundscape: no audio files, everything is oscillators.
let ctx = null;
let enabled = true;
let ambience = null;

export function setSound(on) {
  enabled = on;
  if (!on && ambience) { ambience.stop(); ambience = null; }
  if (on) startAmbience();
}

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, glideTo = null) {
  if (!enabled) return;
  const a = ac(), t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export function click() { tone(1400, 0.05, 'square', 0.02); }
export function pickup() { tone(660, 0.12, 'triangle', 0.06); tone(990, 0.18, 'triangle', 0.05, 0.07); }
export function denied() { tone(160, 0.22, 'sawtooth', 0.045, 0, 110); }
export function keyBeep(n) { tone(520 + n * 60, 0.09, 'square', 0.03); }
export function dialTick() { tone(2200, 0.03, 'square', 0.018); }
export function unlock() {
  tone(392, 0.16, 'triangle', 0.07);
  tone(587, 0.16, 'triangle', 0.07, 0.1);
  tone(784, 0.34, 'triangle', 0.08, 0.2);
  tone(1180, 0.1, 'square', 0.025, 0.02);
}
export function creak() { tone(90, 0.7, 'sawtooth', 0.03, 0, 55); tone(140, 0.5, 'triangle', 0.025, 0.15, 80); }
export function splash() { tone(300, 0.35, 'sine', 0.04, 0, 90); }
export function winChime() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.6, 'triangle', 0.06, i * 0.14));
}

export function startAmbience() {
  if (!enabled || ambience) return;
  const a = ac();
  const len = a.sampleRate * 3;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  const filt = a.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
  const g = a.createGain(); g.gain.value = 0.05;
  const lfo = a.createOscillator(); lfo.frequency.value = 0.09;
  const lfoG = a.createGain(); lfoG.gain.value = 0.028;
  lfo.connect(lfoG).connect(g.gain);
  src.connect(filt).connect(g).connect(a.destination);
  src.start(); lfo.start();
  ambience = { stop() { try { src.stop(); lfo.stop(); } catch { /* already stopped */ } } };
}

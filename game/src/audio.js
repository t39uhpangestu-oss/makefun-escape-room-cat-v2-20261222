// Procedural sound only — no audio files, nothing fetched. A purring cat,
// a kettle coming to the boil, lock clunks and a soft success chime, all
// synthesised with WebAudio after the player's first click.

let ctx = null;
let muted = false;
let purrNodes = null;

export function setMuted(value) {
  muted = value;
  if (muted) stopPurr();
}
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain = 0.05, freq = 1200, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.05); },
  keypad() { tone(880, 0.08, 'square', 0.03); },
  denied() { tone(180, 0.22, 'sawtooth', 0.05, 120); },
  lockOpen() { noiseBurst(0.12, 0.09, 700); tone(320, 0.18, 'triangle', 0.09, 520, 0.08); },
  pickup() { tone(523, 0.12, 'triangle', 0.07); tone(784, 0.16, 'triangle', 0.07, null, 0.09); },
  pour() { noiseBurst(0.7, 0.04, 900); },
  kettle() { noiseBurst(1.4, 0.035, 2400); tone(1560, 0.9, 'sine', 0.025, 2090, 0.5); },
  tinOpen() { noiseBurst(0.18, 0.08, 1800); tone(440, 0.1, 'triangle', 0.05, 330, 0.05); },
  mew() { tone(720, 0.35, 'sine', 0.07, 980); tone(980, 0.3, 'sine', 0.06, 640, 0.3); },
  stir() { tone(240, 0.25, 'sine', 0.06, 190); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, null, i * 0.13)); },
};

/** Biscuit's purr: a low oscillator chopped by a slow LFO, very quiet. */
export function startPurr() {
  const ac = ensure(); if (!ac || purrNodes) return;
  const osc = ac.createOscillator(); osc.type = 'sine'; osc.frequency.value = 52;
  const g = ac.createGain(); g.gain.value = 0.0;
  const lfo = ac.createOscillator(); lfo.frequency.value = 11;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(g.gain);
  g.gain.value = 0.02;
  osc.connect(g).connect(ac.destination);
  osc.start(); lfo.start();
  purrNodes = { osc, lfo, g };
}
export function stopPurr() {
  if (!purrNodes) return;
  try { purrNodes.osc.stop(); purrNodes.lfo.stop(); } catch { /* already stopped */ }
  purrNodes = null;
}

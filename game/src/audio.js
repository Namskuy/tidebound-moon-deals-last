// Tiny WebAudio synth: plucked strings, card flips, lantern chimes.
// No audio files, everything is generated. Starts on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluck(freq, when, dur = 0.35, gain = 0.16, type = 'triangle') {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(gain, when + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

function noiseBurst(when, dur = 0.09, gain = 0.1, freq = 1800) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(when);
}

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];

export const sfx = {
  unlock() { ensureContext(); },
  deal() { const ac = ensureContext(); if (ac) noiseBurst(ac.currentTime, 0.07, 0.07, 2400); },
  playCard() {
    const ac = ensureContext(); if (!ac) return;
    noiseBurst(ac.currentTime, 0.1, 0.12, 1500);
    pluck(392, ac.currentTime + 0.03, 0.2, 0.08);
  },
  flip() { const ac = ensureContext(); if (ac) noiseBurst(ac.currentTime, 0.12, 0.1, 3000); },
  winTrick(streak = 0) {
    const ac = ensureContext(); if (!ac) return;
    const base = 3 + Math.min(streak, 3);
    pluck(SCALE[base], ac.currentTime, 0.3, 0.14);
    pluck(SCALE[base + 2], ac.currentTime + 0.09, 0.4, 0.14);
  },
  loseTrick() {
    const ac = ensureContext(); if (!ac) return;
    pluck(220, ac.currentTime, 0.35, 0.12, 'sine');
    pluck(196, ac.currentTime + 0.12, 0.45, 0.12, 'sine');
  },
  eclipse() {
    const ac = ensureContext(); if (!ac) return;
    pluck(1046, ac.currentTime, 0.7, 0.1, 'sine');
    pluck(784, ac.currentTime + 0.15, 0.8, 0.1, 'sine');
    noiseBurst(ac.currentTime, 0.4, 0.05, 600);
  },
  streak() {
    const ac = ensureContext(); if (!ac) return;
    [523, 659, 784, 1046].forEach((f, i) => pluck(f, ac.currentTime + i * 0.08, 0.4, 0.13));
  },
  winMatch() {
    const ac = ensureContext(); if (!ac) return;
    [392, 523, 659, 784, 1046].forEach((f, i) => pluck(f, ac.currentTime + i * 0.14, 0.7, 0.15));
  },
  loseMatch() {
    const ac = ensureContext(); if (!ac) return;
    [392, 330, 262, 196].forEach((f, i) => pluck(f, ac.currentTime + i * 0.2, 0.7, 0.13, 'sine'));
  },
  select() { const ac = ensureContext(); if (ac) pluck(587, ac.currentTime, 0.12, 0.06); },
  denied() { const ac = ensureContext(); if (ac) pluck(147, ac.currentTime, 0.2, 0.1, 'square'); },
};

// Synthesized Web Audio: no files, no network. A soft prism pad
// under card slides, counter chimes and clash thuds.

let ctx = null;
let muted = false;
let padNodes = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  startPad();
}

export function toggleMute() {
  muted = !muted;
  if (ctx) muted ? ctx.suspend() : ctx.resume();
  return muted;
}
export function isMuted() { return muted; }

function startPad() {
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  gain.connect(ctx.destination);
  const notes = [220, 277.18, 329.63, 440];
  padNodes = notes.map((f, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 ? 'triangle' : 'sine';
    osc.frequency.value = f;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07 + i * 0.03;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
    osc.connect(gain); osc.start(); lfo.start();
    return osc;
  });
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, freq) {
  if (!ctx || muted) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start();
}

export const sfx = {
  select() { tone(660, 0.08, 'triangle', 0.08, 880); },
  slide() { noiseBurst(0.18, 0.10, 2400); tone(330, 0.16, 'sine', 0.06, 520); },
  flip() { noiseBurst(0.10, 0.12, 3600); },
  play() { tone(196, 0.22, 'triangle', 0.20, 392); noiseBurst(0.12, 0.08, 1200); },
  hit() { noiseBurst(0.16, 0.22, 700); tone(110, 0.18, 'sine', 0.22, 55); },
  counter() { tone(880, 0.14, 'triangle', 0.16); tone(1318, 0.22, 'triangle', 0.16, null, 0.07); },
  resonance() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.13, null, i * 0.06)); },
  heal() { tone(523, 0.3, 'sine', 0.12, 784); },
  death() { tone(392, 0.4, 'sawtooth', 0.07, 98); noiseBurst(0.3, 0.10, 500); },
  heroHit() { tone(87, 0.35, 'sine', 0.3, 43); noiseBurst(0.25, 0.18, 400); },
  turn() { tone(440, 0.12, 'triangle', 0.10, 587); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.45, 'triangle', 0.16, null, i * 0.11)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, null, i * 0.16)); },
};

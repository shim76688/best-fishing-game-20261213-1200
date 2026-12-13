// audio.js — every sound is synthesised with WebAudio oscillators and
// filtered noise. No files, no network. Starts on the first user gesture.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, { type = 'sine', gain = 0.22, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.3, freq = 900, q = 0.8, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, { gain: 0.12, freq: 1600, q: 2 }); tone(620, 0.3, { type: 'sine', gain: 0.05, slideTo: 240 }); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.28, { gain: big ? 0.42 : 0.24, freq: big ? 620 : 850 }); },
  nibble() { tone(880, 0.09, { type: 'triangle', gain: 0.12, slideTo: 660 }); },
  bite() { tone(1180, 0.16, { type: 'square', gain: 0.1 }); tone(1560, 0.2, { type: 'square', gain: 0.09, delay: 0.09 }); noiseBurst(0.3, { gain: 0.3, freq: 700 }); },
  hook() { tone(420, 0.18, { type: 'triangle', gain: 0.2, slideTo: 840 }); },
  reelClick() { tone(1900, 0.03, { type: 'square', gain: 0.035 }); },
  strain() { tone(150, 0.22, { type: 'sawtooth', gain: 0.05, slideTo: 190 }); },
  snap() { noiseBurst(0.16, { gain: 0.4, freq: 2400, q: 3 }); tone(900, 0.35, { gain: 0.12, slideTo: 160 }); },
  escape() { noiseBurst(0.4, { gain: 0.25, freq: 600 }); tone(520, 0.4, { type: 'triangle', gain: 0.12, slideTo: 220 }); },
  coin() { tone(1320, 0.12, { type: 'triangle', gain: 0.16 }); tone(1760, 0.22, { type: 'triangle', gain: 0.16, delay: 0.08 }); },
  buy() { tone(990, 0.1, { type: 'triangle', gain: 0.15 }); tone(1320, 0.1, { type: 'triangle', gain: 0.15, delay: 0.07 }); tone(1760, 0.24, { type: 'triangle', gain: 0.15, delay: 0.14 }); },
  denied() { tone(220, 0.18, { type: 'square', gain: 0.07 }); tone(185, 0.24, { type: 'square', gain: 0.07, delay: 0.12 }); },
  caught(rare = false) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
    notes.forEach((f, i) => tone(f, 0.34, { type: 'triangle', gain: 0.18, delay: i * 0.1 }));
    noiseBurst(0.45, { gain: 0.28, freq: 750 });
  },
  fanfare() { [392, 523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.42, { type: 'triangle', gain: 0.18, delay: i * 0.14 })); },
};

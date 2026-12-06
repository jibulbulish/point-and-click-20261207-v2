// audio.js — every sound is synthesised with WebAudio: no audio files,
// no network. Wind hums under the scene; pickups chime, the lock clunks,
// the lamp catches with a shimmer, the win plays a short fanfare.
// Audio starts only after the first gesture (the browser's autoplay rule).

let ctx = null;
let master = null;
let windNodes = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startWind();
  return ctx;
}

// The wind: looped noise through a slow-breathing low-pass filter.
function startWind() {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
  windNodes = { src, lfo };
}

function tone({ freq, freqEnd, dur, type = 'sine', vol = 0.2, when = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, vol = 0.25, freq = 800, when = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// The named sounds the game plays.
const SOUNDS = {
  blip() {
    tone({ freq: 660, dur: 0.07, vol: 0.12 });
  },
  pickup() {
    tone({ freq: 880, dur: 0.16, vol: 0.2 });
    tone({ freq: 1318, dur: 0.28, vol: 0.18, when: 0.09 });
  },
  refuse() {
    tone({ freq: 180, freqEnd: 120, dur: 0.22, type: 'triangle', vol: 0.2 });
  },
  unlock() {
    noiseBurst({ dur: 0.1, vol: 0.3, freq: 300 });
    tone({ freq: 220, freqEnd: 110, dur: 0.18, type: 'square', vol: 0.12, when: 0.05 });
  },
  lamp() {
    tone({ freq: 523, dur: 0.5, vol: 0.14 });
    tone({ freq: 784, dur: 0.6, vol: 0.14, when: 0.12 });
    tone({ freq: 1046, dur: 0.9, vol: 0.16, when: 0.24 });
    noiseBurst({ dur: 0.5, vol: 0.06, freq: 2400, when: 0.2 });
  },
  win() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((freq, i) => tone({ freq, dur: 0.35, vol: 0.18, when: i * 0.13 }));
  },
  step() {
    noiseBurst({ dur: 0.05, vol: 0.05, freq: 500 });
  },
};

export const audio = {
  // Call on the first pointer or key gesture; safe to call repeatedly.
  unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume();
  },
  play(name) {
    if (!ctx) return;
    const fn = SOUNDS[name];
    if (fn) fn();
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  isMuted() {
    return muted;
  },
};

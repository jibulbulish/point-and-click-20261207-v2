// Synthesised sound only (WebAudio, no files): wind over the bay, a click, a pickup
// chime, the lock's clunk, the lamp catching, and a small fanfare for the light.
// Audio starts on the first gesture (the browser's autoplay rule); M mutes.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let wind = null;

  function ensure() {
    if (ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      startWind();
    } catch {
      ctx = null;
    }
  }

  function startWind() {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    wind = { src, gain };
    // Slow swell, like weather coming in.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
  }

  function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    click() {
      ensure();
      tone(660, 0.08, 'triangle', 0.12);
    },
    pickup() {
      ensure();
      tone(523, 0.14, 'sine', 0.2);
      tone(784, 0.2, 'sine', 0.2, 0.09);
    },
    unlockSound() {
      ensure();
      tone(180, 0.18, 'square', 0.14, 0, 90);
      tone(320, 0.1, 'triangle', 0.12, 0.12);
    },
    ignite() {
      ensure();
      tone(220, 0.9, 'sine', 0.16, 0, 660);
      tone(440, 0.9, 'triangle', 0.1, 0.15, 880);
      tone(1046, 0.5, 'sine', 0.12, 0.6);
    },
    win() {
      ensure();
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.18, i * 0.13));
      tone(1318, 0.7, 'sine', 0.14, 0.55);
    },
    lose() {
      ensure();
      [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.16, i * 0.22));
    },
    wrong() {
      ensure();
      tone(160, 0.16, 'square', 0.1, 0, 120);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
  };
}

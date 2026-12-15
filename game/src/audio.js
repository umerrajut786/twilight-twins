// Twilight Twins — WebAudio synth sound effects. No assets, mutable (M).
// Everything is created lazily on the first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, vol = 0.16, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensure(); },
  click() { tone(660, { type: 'triangle', dur: 0.07, vol: 0.08 }); },
  found(streak = 1) {
    const base = 523 * Math.pow(1.059, Math.min(streak - 1, 7));
    tone(base, { type: 'sine', dur: 0.22, vol: 0.18 });
    tone(base * 1.5, { type: 'sine', dur: 0.3, vol: 0.16, delay: 0.07 });
    tone(base * 2, { type: 'triangle', dur: 0.34, vol: 0.1, delay: 0.14 });
  },
  wrong() {
    tone(196, { type: 'sawtooth', dur: 0.22, vol: 0.07, slide: -70 });
    tone(147, { type: 'sawtooth', dur: 0.26, vol: 0.06, delay: 0.05, slide: -40 });
  },
  hint() {
    tone(1046, { type: 'sine', dur: 0.3, vol: 0.12 });
    tone(1568, { type: 'sine', dur: 0.4, vol: 0.1, delay: 0.09 });
    tone(2093, { type: 'sine', dur: 0.5, vol: 0.07, delay: 0.18 });
  },
  tick() { tone(880, { type: 'square', dur: 0.05, vol: 0.045 }); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.42, vol: 0.16, delay: i * 0.11 }));
    tone(1568, { type: 'sine', dur: 0.7, vol: 0.12, delay: 0.58 });
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.4, vol: 0.13, delay: i * 0.16 }));
  },
};

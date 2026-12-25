// Synthesized arcade SFX using Web Audio API (zero external assets).
let ctx = null;
let noiseBuf = null;
let muted = false;

try {
  muted = localStorage.getItem('turbogoat-muted') === '1';
} catch {}

function getCtx() {
  if (muted) return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoise(c) {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.35);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function tone(c, type, f0, f1, dur, gainVal, delay = 0) {
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainVal, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const BOLT_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  try {
    localStorage.setItem('turbogoat-muted', muted ? '1' : '0');
  } catch {}
  if (!muted) getCtx();
  return muted;
}

export function unlockAudio() {
  getCtx();
}

export function playBolt(charge, inTurbo) {
  const c = getCtx();
  if (!c) return;
  const idx = inTurbo ? 5 : Math.max(0, Math.min(BOLT_SCALE.length - 1, charge - 1));
  const f = BOLT_SCALE[idx] * (inTurbo ? 1.25 : 1);
  tone(c, 'triangle', f, f * 1.45, 0.09, 0.11);
  tone(c, 'sine', f * 2, f * 2.1, 0.06, 0.05, 0.02);
}

export function playTurbo() {
  const c = getCtx();
  if (!c) return;
  tone(c, 'sawtooth', 260, 1040, 0.28, 0.09);
  tone(c, 'triangle', 523.25, 1046.5, 0.24, 0.1, 0.04);
  tone(c, 'sine', 783.99, 1567.98, 0.22, 0.08, 0.08);
}

export function playSmash() {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = getNoise(c);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2200, t0);
  filter.frequency.exponentialRampToValueAtTime(520, t0 + 0.22);
  filter.Q.value = 1.4;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.18, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t0);
  src.stop(t0 + 0.25);

  tone(c, 'triangle', 880, 1760, 0.12, 0.08);
  tone(c, 'sine', 1318.5, 2093, 0.14, 0.06, 0.04);
}

export function playHit() {
  const c = getCtx();
  if (!c) return;
  tone(c, 'sawtooth', 190, 58, 0.24, 0.14);
  tone(c, 'square', 130, 48, 0.18, 0.08, 0.02);
}

export function playWin() {
  const c = getCtx();
  if (!c) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    tone(c, 'triangle', f, f, i === 3 ? 0.34 : 0.14, 0.11, i * 0.085);
  });
}

export function playLose() {
  const c = getCtx();
  if (!c) return;
  const notes = [330, 277.18, 220, 146.83];
  notes.forEach((f, i) => {
    tone(c, 'sawtooth', f, f * 0.92, i === 3 ? 0.3 : 0.12, 0.08, i * 0.09);
  });
}

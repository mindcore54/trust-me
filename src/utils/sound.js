/**
 * Playful, polished Web Audio sound kit for "Confía en Mí" (no audio files needed).
 *
 * Anti-spy guarantee: TRUST and BETRAY both call `playVoteTap()` — the exact same
 * sound and haptic — so nobody at the table can tell a vote apart by ear.
 */

const STORAGE_KEY = 'trustme_sound_enabled';

let audioCtx = null;
let master = null;
let enabled = true;

try {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved !== null) enabled = saved === 'true';
} catch {
  // Storage unavailable
}

function ctx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
    master = audioCtx.createGain();
    master.gain.value = 0.9;
    master.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(value) {
  enabled = Boolean(value);
  try {
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // Storage unavailable
  }
  if (enabled) playTap();
}

function buzz(ms) {
  if (!enabled) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Vibration unsupported
  }
}

function tone({
  freq,
  to = null,
  type = 'sine',
  dur = 0.1,
  gain = 0.12,
  at = 0,
  attack = 0.005,
}) {
  if (!enabled) return;
  const c = ctx();
  if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function whoosh({ dur = 0.25, gain = 0.06, from = 500, to = 3200, at = 0 }) {
  if (!enabled) return;
  const c = ctx();
  if (!c) return;
  const t = c.currentTime + at;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const amp = c.createGain();
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + dur * 0.35);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start(t);
}

const seq = (notes, { type = 'triangle', step = 0.08, dur = 0.16, gain = 0.1 } = {}) =>
  notes.forEach((f, i) => tone({ freq: f, type, dur, gain, at: i * step }));

/** Generic bubbly UI pop */
export function playTap() {
  tone({ freq: 520, to: 860, type: 'sine', dur: 0.07, gain: 0.12 });
}

/** Neutral vote pop — IDENTICAL for CONFÍO and TRAICIONO */
export function playVoteTap() {
  tone({ freq: 440, to: 720, type: 'sine', dur: 0.06, gain: 0.12 });
  buzz(8);
}

export function playAddPlayer() {
  tone({ freq: 660, type: 'triangle', dur: 0.08, gain: 0.1 });
  tone({ freq: 990, type: 'triangle', dur: 0.12, gain: 0.1, at: 0.06 });
}

export function playRemovePlayer() {
  tone({ freq: 560, to: 260, type: 'sine', dur: 0.14, gain: 0.11 });
}

/** Card flip + sparkle when a player reveals their private screen */
export function playReveal() {
  whoosh({ dur: 0.22, gain: 0.05 });
  tone({ freq: 1318.5, type: 'triangle', dur: 0.12, gain: 0.06, at: 0.12 });
  tone({ freq: 1760, type: 'triangle', dur: 0.18, gain: 0.05, at: 0.18 });
}

/** Coin-style double chime when sealing votes */
export function playConfirm() {
  tone({ freq: 987.8, type: 'square', dur: 0.07, gain: 0.045 });
  tone({ freq: 1318.5, type: 'square', dur: 0.24, gain: 0.045, at: 0.07 });
  buzz(18);
}

export function playInboxPeek() {
  tone({ freq: 880, to: 1100, type: 'sine', dur: 0.06, gain: 0.08 });
}

export function playTabSwitch() {
  tone({ freq: 760, type: 'sine', dur: 0.05, gain: 0.08 });
}

export function playCountTick() {
  tone({ freq: 1200, type: 'sine', dur: 0.03, gain: 0.05 });
}

/** Mood sting for the round summary */
export function playRoundClimate(level) {
  if (level === 'peace') {
    seq([523.25, 659.25, 783.99, 1046.5], { step: 0.09, dur: 0.22, gain: 0.09 });
    return;
  }
  if (level === 'low') {
    tone({ freq: 392, type: 'triangle', dur: 0.18, gain: 0.1 });
    tone({ freq: 369.99, type: 'triangle', dur: 0.3, gain: 0.1, at: 0.16 });
    return;
  }
  if (level === 'medium') {
    tone({ freq: 220, type: 'triangle', dur: 0.22, gain: 0.14 });
    tone({ freq: 207.65, type: 'triangle', dur: 0.4, gain: 0.14, at: 0.22 });
    buzz(30);
    return;
  }
  // chaos — sad trombone "wah wah wah waaah"
  [311.13, 293.66, 277.18].forEach((f, i) =>
    tone({ freq: f, type: 'sawtooth', dur: 0.26, gain: 0.05, at: i * 0.28 })
  );
  tone({ freq: 261.63, to: 246.94, type: 'sawtooth', dur: 0.7, gain: 0.05, at: 0.84 });
  buzz(60);
}

/** Magical harp sweep for the Conciliation Round */
export function playConciliationCue() {
  seq([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5], {
    type: 'sine',
    step: 0.05,
    dur: 0.35,
    gain: 0.07,
  });
}

/** Victory fanfare when opening the vault */
export function playVaultOpen() {
  whoosh({ dur: 0.3, gain: 0.05, from: 300, to: 2000 });
  const notes = [392, 523.25, 659.25];
  notes.forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.14, gain: 0.11, at: 0.1 + i * 0.11 }));
  tone({ freq: 783.99, type: 'triangle', dur: 0.7, gain: 0.11, at: 0.45 });
  tone({ freq: 523.25, type: 'sine', dur: 0.7, gain: 0.07, at: 0.45 });
  tone({ freq: 659.25, type: 'sine', dur: 0.7, gain: 0.06, at: 0.45 });
  buzz(40);
}

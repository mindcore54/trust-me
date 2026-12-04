/**
 * Subtle Web Audio API synthesizer for "Confía en Mí".
 *
 * Anti-Spy Audio Guarantee:
 * Both TRUST and BETRAY votes MUST invoke the exact same `playVoteTap()` sound
 * with zero pitch/timbre difference so no one at the table can eavesdrop by ear.
 */

const STORAGE_KEY = 'trustme_sound_enabled';

let audioCtx = null;
let enabled = true;

try {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved !== null) enabled = saved === 'true';
} catch {
  // Ignore storage restrictions
}

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || window.webkitAudioContext || null;
  if (!AudioContextCtor) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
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
    // Ignore storage restrictions
  }
  if (enabled) {
    playTap();
  }
}

function playTone({
  freq = 440,
  endFreq = null,
  type = 'sine',
  duration = 0.08,
  gain = 0.08,
  delay = 0,
  attack = 0.006,
}) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playFilteredNoise({ duration = 0.09, gain = 0.035, filterFreq = 1200, delay = 0 }) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(1.2, now);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  source.start(now);
}

/** Crisp ceramic/wooden tactile tap for UI controls */
export function playTap() {
  playTone({ freq: 520, endFreq: 320, type: 'triangle', duration: 0.045, gain: 0.055, attack: 0.003 });
}

/**
 * Anti-spy neutral vote click — identical for both CONFÍO and TRAICIONO.
 */
export function playVoteTap() {
  playTone({ freq: 420, endFreq: 290, type: 'triangle', duration: 0.04, gain: 0.05, attack: 0.003 });
}

/** Warm wooden pluck when adding a player */
export function playAddPlayer() {
  playTone({ freq: 392, type: 'sine', duration: 0.11, gain: 0.06, delay: 0 });
  playTone({ freq: 523.25, type: 'sine', duration: 0.14, gain: 0.055, delay: 0.045 });
}

/** Soft muted descending pluck when removing a player */
export function playRemovePlayer() {
  playTone({ freq: 340, endFreq: 230, type: 'triangle', duration: 0.09, gain: 0.045 });
}

/** Paper-card veil lift when a player reveals their secret screen */
export function playReveal() {
  playFilteredNoise({ duration: 0.11, gain: 0.032, filterFreq: 1450 });
  playTone({ freq: 330, type: 'sine', duration: 0.16, gain: 0.045, delay: 0.02 });
  playTone({ freq: 493.88, type: 'sine', duration: 0.22, gain: 0.045, delay: 0.07 });
}

/** Sealed-envelope double thud + chime when locking in votes */
export function playConfirm() {
  playTone({ freq: 190, endFreq: 110, type: 'sine', duration: 0.08, gain: 0.07, attack: 0.004 });
  playTone({ freq: 440, type: 'triangle', duration: 0.14, gain: 0.045, delay: 0.05 });
  playTone({ freq: 659.25, type: 'sine', duration: 0.22, gain: 0.04, delay: 0.1 });
}

/** Delicate glass tick when toggling private inbox */
export function playInboxPeek() {
  playTone({ freq: 680, endFreq: 560, type: 'sine', duration: 0.05, gain: 0.038, attack: 0.004 });
}

/** Subtle atmospheric cue when round summary appears */
export function playRoundClimate(level) {
  if (level === 'peace') {
    // Warm serene major triad arpeggio
    playTone({ freq: 392.0, type: 'sine', duration: 0.35, gain: 0.05, delay: 0 });
    playTone({ freq: 493.88, type: 'sine', duration: 0.4, gain: 0.048, delay: 0.09 });
    playTone({ freq: 587.33, type: 'sine', duration: 0.5, gain: 0.045, delay: 0.18 });
    return;
  }

  if (level === 'chaos') {
    // Low tense obsidian chord
    playTone({ freq: 130.81, type: 'triangle', duration: 0.55, gain: 0.075, delay: 0 });
    playTone({ freq: 155.56, type: 'sine', duration: 0.5, gain: 0.055, delay: 0.04 });
    playTone({ freq: 185.0, type: 'sine', duration: 0.55, gain: 0.05, delay: 0.09 });
    return;
  }

  // Subtle intrigue minor interval for low/medium betrayal counts
  playTone({ freq: 293.66, type: 'sine', duration: 0.32, gain: 0.055, delay: 0 });
  playTone({ freq: 349.23, type: 'triangle', duration: 0.38, gain: 0.045, delay: 0.11 });
}

/** Golden ceremonial chime when entering the Conciliation Round */
export function playConciliationCue() {
  playTone({ freq: 440.0, type: 'sine', duration: 0.35, gain: 0.05, delay: 0 });
  playTone({ freq: 554.37, type: 'sine', duration: 0.38, gain: 0.048, delay: 0.09 });
  playTone({ freq: 659.25, type: 'sine', duration: 0.45, gain: 0.048, delay: 0.18 });
  playTone({ freq: 880.0, type: 'sine', duration: 0.55, gain: 0.035, delay: 0.27 });
}

/** Vault opening dramatic chord for Final Verdict */
export function playVaultOpen() {
  playFilteredNoise({ duration: 0.16, gain: 0.03, filterFreq: 900 });
  playTone({ freq: 196.0, type: 'triangle', duration: 0.65, gain: 0.065, delay: 0.03 });
  playTone({ freq: 293.66, type: 'sine', duration: 0.65, gain: 0.05, delay: 0.12 });
  playTone({ freq: 392.0, type: 'sine', duration: 0.7, gain: 0.048, delay: 0.22 });
  playTone({ freq: 493.88, type: 'sine', duration: 0.85, gain: 0.045, delay: 0.32 });
}

/** Crisp feather tick when switching Truth Matrix round tabs */
export function playTabSwitch() {
  playTone({ freq: 600, endFreq: 480, type: 'sine', duration: 0.035, gain: 0.035, attack: 0.003 });
}

"use client";

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;

const lastPlayedAt: Record<string, number> = {};

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureAudioGraph(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioCtx) {
    const AudioCtor = getAudioContextConstructor();
    if (!AudioCtor) return null;

    audioCtx = new AudioCtor();
    compressorNode = audioCtx.createDynamicsCompressor();
    compressorNode.threshold.setValueAtTime(-14, audioCtx.currentTime);
    compressorNode.knee.setValueAtTime(12, audioCtx.currentTime);
    compressorNode.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressorNode.attack.setValueAtTime(0.002, audioCtx.currentTime);
    compressorNode.release.setValueAtTime(0.08, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.24, audioCtx.currentTime);

    masterGain.connect(compressorNode);
    compressorNode.connect(audioCtx.destination);
  }

  if (!sharedNoiseBuffer && audioCtx) {
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.06));
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    sharedNoiseBuffer = buffer;
  }

  return audioCtx;
}

function isBrowserAutoplayPermitted(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    getAutoplayPolicy?: (type: string) => string;
  };
  if (typeof nav.getAutoplayPolicy === "function") {
    try {
      if (nav.getAutoplayPolicy("audiocontext") === "allowed") return true;
    } catch {
      // Ignore unsupported policy query
    }
  }
  return Boolean(
    navigator.userActivation?.isActive ||
      navigator.userActivation?.hasBeenActive
  );
}

export async function unlockAudio(fromUserGesture = false): Promise<boolean> {
  try {
    if (!audioCtx && !fromUserGesture && !isBrowserAutoplayPermitted()) {
      return false;
    }

    const ctx = ensureAudioGraph();
    if (!ctx) return false;
    if (ctx.state === "running") return true;

    const userActive = fromUserGesture || isBrowserAutoplayPermitted();

    if (ctx.state === "suspended" && userActive) {
      await ctx.resume();
    }
    return isAudioRunning();
  } catch {
    return false;
  }
}

export function isAudioRunning(): boolean {
  return Boolean(audioCtx && audioCtx.state === "running");
}

function acquireVoice(key: string, cooldownMs: number): AudioContext | null {
  if (!audioCtx || !masterGain || audioCtx.state !== "running") return null;
  const nowMs = performance.now();
  const prevMs = lastPlayedAt[key] ?? 0;
  if (cooldownMs > 0 && nowMs - prevMs < cooldownMs) {
    return null;
  }
  lastPlayedAt[key] = nowMs;
  return audioCtx;
}

/**
 * Synthesizes a 12-16ms tactile mechanical dial/ruler tick scaled by scroll velocity.
 */
export function playScrollTick(velocity = 0.3): void {
  const ctx = acquireVoice("scroll", 38);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const v = Math.min(1, Math.max(0, velocity));
  const scale = 0.18 + v * (0.34 - 0.18);
  const now = ctx.currentTime;

  // Layer 1: Ultra-short bandpass-filtered white noise burst (~10ms)
  const noise = ctx.createBufferSource();
  noise.buffer = sharedNoiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(2400, now);
  bandpass.Q.setValueAtTime(2.5, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(Math.max(0.001, scale * 0.65), now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(masterGain);

  noise.start(now);
  noise.stop(now + 0.012);

  // Layer 2: Muted triangle transient with +/-4% organic jitter (~14ms)
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  const jitter = 1 + (Math.random() * 0.08 - 0.04);
  const baseFreq = (680 + v * 380) * jitter;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.7, now + 0.014);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(Math.max(0.001, scale * 0.52), now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

  osc.connect(oscGain);
  oscGain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.016);
}

/**
 * Soft low-profile mechanical key tap (8-10ms) for CursorTypewriter.
 */
export function playTypeTick(): void {
  const ctx = acquireVoice("type", 44);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const now = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = sharedNoiseBuffer;

  const highpass = ctx.createBiquadFilter();
  highpass.type = "highpass";
  const jitter = 1 + (Math.random() * 0.16 - 0.08);
  const freq = (1600 + Math.random() * 500) * jitter;
  highpass.frequency.setValueAtTime(freq, now);
  highpass.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.009);

  noise.connect(highpass);
  highpass.connect(gain);
  gain.connect(masterGain);

  noise.start(now);
  noise.stop(now + 0.011);
}

/**
 * Subtle two-part blueprint snap (~32ms) when WireframeBoxReveal completes.
 */
export function playBoxSnap(): void {
  const ctx = acquireVoice("snap", 55);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;

  // Soft low sine pop (240Hz -> 110Hz)
  const popOsc = ctx.createOscillator();
  popOsc.type = "sine";
  popOsc.frequency.setValueAtTime(240, now);
  popOsc.frequency.exponentialRampToValueAtTime(110, now + 0.032);

  const popGain = ctx.createGain();
  popGain.gain.setValueAtTime(0.2, now);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  popOsc.connect(popGain);
  popGain.connect(masterGain);
  popOsc.start(now);
  popOsc.stop(now + 0.034);

  // Tiny crisp click (1900Hz)
  const clickOsc = ctx.createOscillator();
  clickOsc.type = "triangle";
  clickOsc.frequency.setValueAtTime(1900, now);

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.085, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01);

  clickOsc.connect(clickGain);
  clickGain.connect(masterGain);
  clickOsc.start(now);
  clickOsc.stop(now + 0.012);
}

/**
 * Feather-light airy tick (~8ms) for interactive bio keywords and skill pills.
 */
export function playHoverTick(): void {
  const ctx = acquireVoice("hover", 60);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1350, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.008);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.01);
}

/**
 * Clean tactile detent click (~22ms) for tab switches, modal open/close, and CTAs.
 */
export function playNavSwitch(): void {
  const ctx = acquireVoice("nav", 70);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.022);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.026);
}

/**
 * Pleasant 2-note micro-confirmation (580Hz -> 870Hz) when sound is activated.
 */
export function playToggleOn(): void {
  const ctx = acquireVoice("toggle", 0);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 580, start: 0, end: 0.075 },
    { freq: 870, start: 0.045, end: 0.135 },
  ];

  for (const note of notes) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(note.freq, now + note.start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + note.start);
    gain.gain.linearRampToValueAtTime(0.17, now + note.start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + note.end);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + note.start);
    osc.stop(now + note.end + 0.005);
  }
}

/**
 * Short woody/mechanical rattle tick (pair of tiny filtered clicks, 18ms).
 */
export function playHitRattle(): void {
  const ctx = acquireVoice("hit-rattle", 70);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const now = ctx.currentTime;
  const freqs = [1800, 2300];
  freqs.forEach((freq, idx) => {
    if (!sharedNoiseBuffer || !masterGain) return;
    const start = now + idx * 0.008;
    const noise = ctx.createBufferSource();
    noise.buffer = sharedNoiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, start);
    filter.Q.setValueAtTime(3.0, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.01);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start(start);
    noise.stop(start + 0.012);
  });
}

/**
 * Soft restrained elastic spring snap-back (260Hz -> 440Hz -> 340Hz over 110ms).
 */
export function playHitBoing(): void {
  const ctx = acquireVoice("hit-boing", 180);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.055);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.11);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.12);
}

/**
 * Tiny playful flinch squeak (880Hz -> 1280Hz, 35ms chirp).
 */
export function playHitPoke(): void {
  const ctx = acquireVoice("hit-poke", 120);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1280, now + 0.032);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Crisp soft wake-up pop (420Hz -> 640Hz, 45ms).
 */
export function playHitWake(): void {
  const ctx = acquireVoice("hit-wake", 200);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.04);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.007);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.046);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.05);
}

/**
 * Warm 3-note ascending chime (523Hz -> 659Hz -> 784Hz, 45ms apart) on email copy.
 */
export function playEmailCopied(): void {
  const ctx = acquireVoice("email-copied", 250);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const notes = [523, 659, 784];
  notes.forEach((freq, idx) => {
    if (!masterGain) return;
    const start = now + idx * 0.045;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + 0.115);
  });
}

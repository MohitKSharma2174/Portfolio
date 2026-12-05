"use client";

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;
let sharedDistortionCurve: Float32Array<ArrayBuffer> | null = null;

const lastPlayedAt: Record<string, number> = {};

function getDistortionCurve(): Float32Array<ArrayBuffer> {
  if (sharedDistortionCurve) return sharedDistortionCurve;
  const n = 256;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  const drive = 18;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + drive) * x * 20 * (Math.PI / 180)) / (Math.PI + drive * Math.abs(x));
  }
  sharedDistortionCurve = curve;
  return curve;
}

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
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.65));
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

/**
 * Berserker hover motif: dark low cello/steel fifth riff (D2 -> F2 -> A2) + metallic ring (~0.6s).
 */
export function playWarriorHoverBerserker(): void {
  const ctx = acquireVoice("warrior-hover-berserker", 900);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 73.42, offset: 0, dur: 0.22 },
    { freq: 87.31, offset: 0.14, dur: 0.22 },
    { freq: 110.0, offset: 0.28, dur: 0.32 },
  ];

  for (const note of notes) {
    const start = now + note.offset;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(note.freq, start);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(520, start);
    lowpass.frequency.exponentialRampToValueAtTime(190, start + note.dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.13, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + note.dur);

    osc.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + note.dur + 0.01);
  }

  // Subtle steel blade ring on final fifth
  const ringAt = now + 0.29;
  const ring = ctx.createOscillator();
  ring.type = "sine";
  ring.frequency.setValueAtTime(1760, ringAt);

  const ringGain = ctx.createGain();
  ringGain.gain.setValueAtTime(0.001, ringAt);
  ringGain.gain.linearRampToValueAtTime(0.055, ringAt + 0.01);
  ringGain.gain.exponentialRampToValueAtTime(0.001, ringAt + 0.28);

  ring.connect(ringGain);
  ringGain.connect(masterGain);
  ring.start(ringAt);
  ring.stop(ringAt + 0.29);
}

/**
 * Gunslinger hover motif: Western low twang & bass motif (E2 -> G2 -> B2 -> E3) with slight pitch bend (~0.6s).
 */
export function playWarriorHoverGunslinger(): void {
  const ctx = acquireVoice("warrior-hover-gunslinger", 900);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 82.41, offset: 0, bend: 1.03 },
    { freq: 98.0, offset: 0.13, bend: 1.04 },
    { freq: 123.47, offset: 0.26, bend: 1.03 },
    { freq: 164.81, offset: 0.39, bend: 1.05 },
  ];

  for (const note of notes) {
    const start = now + note.offset;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(note.freq * note.bend, start);
    osc.frequency.exponentialRampToValueAtTime(note.freq, start + 0.045);

    const overtone = ctx.createOscillator();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(note.freq * 2, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.13, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.001, start);
    overGain.gain.linearRampToValueAtTime(0.045, start + 0.006);
    overGain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(masterGain);
    overGain.connect(masterGain);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + 0.23);
    overtone.stop(start + 0.15);
  }
}

/**
 * Shared heavy dark-fantasy colossal greatsword synthesis:
 * 1) Massive downward air-displacement noise sweep (620Hz -> 130Hz, Q 1.4)
 * 2) Gritty dark-iron tritone blade grind (98Hz + 138.6Hz) through waveshaper + resonant LPF (850Hz -> 260Hz)
 * 3) Deep sub-bass cleave slam (110Hz -> 34Hz)
 */
function synthesizeHeavyGreatswordCleave(
  ctx: AudioContext,
  now: number,
  subPeakGain = 0.34
): void {
  if (!masterGain || !sharedNoiseBuffer) return;

  // 1. Massive Air-Displacement Whoosh (0ms -> 240ms)
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = sharedNoiseBuffer;

  const whooshBp = ctx.createBiquadFilter();
  whooshBp.type = "bandpass";
  whooshBp.frequency.setValueAtTime(620, now);
  whooshBp.frequency.exponentialRampToValueAtTime(130, now + 0.24);
  whooshBp.Q.setValueAtTime(1.4, now);

  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.001, now);
  whooshGain.gain.linearRampToValueAtTime(0.24, now + 0.032);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.245);

  whoosh.connect(whooshBp);
  whooshBp.connect(whooshGain);
  whooshGain.connect(masterGain);
  whoosh.start(now);
  whoosh.stop(now + 0.25);

  // 2. Gritty Dark-Iron Blade Grind (55ms -> 360ms): 98Hz G2 + 138.6Hz C#3 tritone
  const grindAt = now + 0.055;
  const grindEnd = now + 0.36;

  const shaper = ctx.createWaveShaper();
  shaper.curve = getDistortionCurve();
  shaper.oversample = "2x";

  const grindLpf = ctx.createBiquadFilter();
  grindLpf.type = "lowpass";
  grindLpf.frequency.setValueAtTime(850, grindAt);
  grindLpf.frequency.exponentialRampToValueAtTime(260, grindEnd);
  grindLpf.Q.setValueAtTime(2.4, grindAt);

  const grindGain = ctx.createGain();
  grindGain.gain.setValueAtTime(0.001, grindAt);
  grindGain.gain.linearRampToValueAtTime(0.16, grindAt + 0.025);
  grindGain.gain.exponentialRampToValueAtTime(0.001, grindEnd);

  const oscLow = ctx.createOscillator();
  oscLow.type = "sawtooth";
  oscLow.frequency.setValueAtTime(98.0, grindAt);
  oscLow.frequency.exponentialRampToValueAtTime(82.0, grindEnd);

  const oscTritone = ctx.createOscillator();
  oscTritone.type = "square";
  oscTritone.frequency.setValueAtTime(138.6, grindAt);
  oscTritone.frequency.exponentialRampToValueAtTime(116.0, grindEnd);

  oscLow.connect(shaper);
  oscTritone.connect(shaper);
  shaper.connect(grindLpf);
  grindLpf.connect(grindGain);
  grindGain.connect(masterGain);

  oscLow.start(grindAt);
  oscTritone.start(grindAt);
  oscLow.stop(grindEnd + 0.01);
  oscTritone.stop(grindEnd + 0.01);

  // 3. Deep Sub-Bass Cleave Slam (70ms -> 420ms)
  const slamAt = now + 0.07;
  const slamEnd = now + 0.42;
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(110, slamAt);
  sub.frequency.exponentialRampToValueAtTime(34, slamEnd);

  const subTri = ctx.createOscillator();
  subTri.type = "triangle";
  subTri.frequency.setValueAtTime(110, slamAt);
  subTri.frequency.exponentialRampToValueAtTime(42, now + 0.24);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.001, slamAt);
  subGain.gain.linearRampToValueAtTime(subPeakGain, slamAt + 0.012);
  subGain.gain.exponentialRampToValueAtTime(0.001, slamEnd);

  const subTriGain = ctx.createGain();
  subTriGain.gain.setValueAtTime(0.001, slamAt);
  subTriGain.gain.linearRampToValueAtTime(subPeakGain * 0.42, slamAt + 0.008);
  subTriGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  sub.connect(subGain);
  subTri.connect(subTriGain);
  subGain.connect(masterGain);
  subTriGain.connect(masterGain);

  sub.start(slamAt);
  subTri.start(slamAt);
  sub.stop(slamEnd + 0.01);
  subTri.stop(now + 0.26);
}

/**
 * Shared irregular high-pass glass-fracture crackle bursts over ~180ms.
 */
function synthesizeGlassFracture(ctx: AudioContext, startAt: number): void {
  if (!masterGain || !sharedNoiseBuffer) return;

  const shards = [
    { offset: 0, freq: 2600, dur: 0.048, gain: 0.2 },
    { offset: 0.036, freq: 4100, dur: 0.042, gain: 0.18 },
    { offset: 0.082, freq: 3200, dur: 0.052, gain: 0.16 },
    { offset: 0.132, freq: 5000, dur: 0.048, gain: 0.14 },
  ];

  for (const shard of shards) {
    const t = startAt + shard.offset;
    const src = ctx.createBufferSource();
    src.buffer = sharedNoiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(shard.freq, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(shard.gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + shard.dur);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(t);
    src.stop(t + shard.dur + 0.005);
  }
}

/**
 * Berserker Colossal Cleave: brutal dark-fantasy heavy greatsword synthesis.
 */
export function playWarriorAttackBerserker(): void {
  const ctx = acquireVoice("warrior-attack-berserker", 280);
  if (!ctx) return;
  synthesizeHeavyGreatswordCleave(ctx, ctx.currentTime, 0.34);
}

/**
 * Banner empty-space slash: heavy dark-fantasy greatsword arc.
 */
export function playWarriorBannerSlash(): void {
  const ctx = acquireVoice("warrior-banner-slash", 220);
  if (!ctx) return;
  synthesizeHeavyGreatswordCleave(ctx, ctx.currentTime, 0.32);
}

/**
 * Berserker banner-contained fourth-wall slash: heavy greatsword + glass-fracture crackle + anvil thud.
 */
export function playWarriorFourthWallSlash(): void {
  const ctx = acquireVoice("warrior-fourthwall-slash", 320);
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;

  synthesizeHeavyGreatswordCleave(ctx, now, 0.36);
  synthesizeGlassFracture(ctx, now + 0.075);

  // Deep anvil-like impact thud (95Hz -> 30Hz)
  const anvilAt = now + 0.08;
  const anvil = ctx.createOscillator();
  anvil.type = "triangle";
  anvil.frequency.setValueAtTime(95, anvilAt);
  anvil.frequency.exponentialRampToValueAtTime(30, anvilAt + 0.26);

  const anvilGain = ctx.createGain();
  anvilGain.gain.setValueAtTime(0.001, anvilAt);
  anvilGain.gain.linearRampToValueAtTime(0.28, anvilAt + 0.008);
  anvilGain.gain.exponentialRampToValueAtTime(0.001, anvilAt + 0.27);

  anvil.connect(anvilGain);
  anvilGain.connect(masterGain);
  anvil.start(anvilAt);
  anvil.stop(anvilAt + 0.28);
}

/**
 * Character drop onto banner floor: deep weighted floor thud (135Hz -> 48Hz) + dust rustle.
 */
export function playWarriorDrop(): void {
  const ctx = acquireVoice("warrior-drop", 120);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;
  const now = ctx.currentTime;

  const thud = ctx.createOscillator();
  thud.type = "sine";
  thud.frequency.setValueAtTime(135, now);
  thud.frequency.exponentialRampToValueAtTime(48, now + 0.13);

  const thudGain = ctx.createGain();
  thudGain.gain.setValueAtTime(0.001, now);
  thudGain.gain.linearRampToValueAtTime(0.24, now + 0.006);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  thud.connect(thudGain);
  thudGain.connect(masterGain);
  thud.start(now);
  thud.stop(now + 0.145);

  const dust = ctx.createBufferSource();
  dust.buffer = sharedNoiseBuffer;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(480, now);

  const dustGain = ctx.createGain();
  dustGain.gain.setValueAtTime(0.075, now);
  dustGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  dust.connect(lp);
  lp.connect(dustGain);
  dustGain.connect(masterGain);
  dust.start(now);
  dust.stop(now + 0.1);
}

/**
 * Gunslinger banner shot: crisp revolver crack (1450Hz -> 240Hz) + distant metallic ricochet ping.
 */
export function playWarriorBannerShoot(): void {
  const ctx = acquireVoice("warrior-banner-shoot", 110);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;
  const now = ctx.currentTime;

  const crack = ctx.createOscillator();
  crack.type = "triangle";
  crack.frequency.setValueAtTime(1450, now);
  crack.frequency.exponentialRampToValueAtTime(240, now + 0.055);

  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.001, now);
  crackGain.gain.linearRampToValueAtTime(0.2, now + 0.004);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.068);

  crack.connect(crackGain);
  crackGain.connect(masterGain);
  crack.start(now);
  crack.stop(now + 0.072);

  const snap = ctx.createBufferSource();
  snap.buffer = sharedNoiseBuffer;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(1600, now);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.14, now);
  snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

  snap.connect(hp);
  hp.connect(snapGain);
  snapGain.connect(masterGain);
  snap.start(now);
  snap.stop(now + 0.046);

  // Distant ricochet ping at +110ms
  const pingAt = now + 0.11;
  const ping = ctx.createOscillator();
  ping.type = "sine";
  ping.frequency.setValueAtTime(2400, pingAt);
  ping.frequency.exponentialRampToValueAtTime(1650, pingAt + 0.09);

  const pingGain = ctx.createGain();
  pingGain.gain.setValueAtTime(0.001, pingAt);
  pingGain.gain.linearRampToValueAtTime(0.065, pingAt + 0.005);
  pingGain.gain.exponentialRampToValueAtTime(0.001, pingAt + 0.095);

  ping.connect(pingGain);
  pingGain.connect(masterGain);
  ping.start(pingAt);
  ping.stop(pingAt + 0.1);
}

/**
 * Gunslinger banner-contained fourth-wall shot: loud close-range boom + radial glass fracture.
 */
export function playWarriorFourthWallShot(): void {
  const ctx = acquireVoice("warrior-fourthwall-shot", 320);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;
  const now = ctx.currentTime;

  const boom = ctx.createOscillator();
  boom.type = "sine";
  boom.frequency.setValueAtTime(118, now);
  boom.frequency.exponentialRampToValueAtTime(36, now + 0.18);

  const boomGain = ctx.createGain();
  boomGain.gain.setValueAtTime(0.001, now);
  boomGain.gain.linearRampToValueAtTime(0.3, now + 0.005);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  boom.connect(boomGain);
  boomGain.connect(masterGain);
  boom.start(now);
  boom.stop(now + 0.21);

  const crack = ctx.createOscillator();
  crack.type = "triangle";
  crack.frequency.setValueAtTime(1500, now);
  crack.frequency.exponentialRampToValueAtTime(220, now + 0.065);

  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.001, now);
  crackGain.gain.linearRampToValueAtTime(0.22, now + 0.004);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

  crack.connect(crackGain);
  crackGain.connect(masterGain);
  crack.start(now);
  crack.stop(now + 0.08);

  synthesizeGlassFracture(ctx, now + 0.012);
}

/**
 * Ambush elimination sequence SFX: dramatic entrance whoosh + elimination blast + weapon flourish.
 */
export function playWarriorAmbushKill(): void {
  const ctx = acquireVoice("warrior-ambush-kill", 900);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;
  const now = ctx.currentTime;

  // 1. Entrance whoosh (180ms -> 400ms)
  const enterAt = now + 0.18;
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = sharedNoiseBuffer;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(520, enterAt);
  bp.frequency.exponentialRampToValueAtTime(140, enterAt + 0.22);
  bp.Q.setValueAtTime(1.5, enterAt);

  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.001, enterAt);
  whooshGain.gain.linearRampToValueAtTime(0.2, enterAt + 0.025);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, enterAt + 0.23);

  whoosh.connect(bp);
  bp.connect(whooshGain);
  whooshGain.connect(masterGain);
  whoosh.start(enterAt);
  whoosh.stop(enterAt + 0.24);

  // 2. Heavy elimination impact explosion (+340ms)
  const hitAt = now + 0.34;
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(108, hitAt);
  sub.frequency.exponentialRampToValueAtTime(32, hitAt + 0.32);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.001, hitAt);
  subGain.gain.linearRampToValueAtTime(0.36, hitAt + 0.01);
  subGain.gain.exponentialRampToValueAtTime(0.001, hitAt + 0.34);

  sub.connect(subGain);
  subGain.connect(masterGain);
  sub.start(hitAt);
  sub.stop(hitAt + 0.35);

  const blast = ctx.createBufferSource();
  blast.buffer = sharedNoiseBuffer;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1800, hitAt);
  lp.frequency.exponentialRampToValueAtTime(220, hitAt + 0.28);

  const blastGain = ctx.createGain();
  blastGain.gain.setValueAtTime(0.001, hitAt);
  blastGain.gain.linearRampToValueAtTime(0.26, hitAt + 0.008);
  blastGain.gain.exponentialRampToValueAtTime(0.001, hitAt + 0.3);

  blast.connect(lp);
  lp.connect(blastGain);
  blastGain.connect(masterGain);
  blast.start(hitAt);
  blast.stop(hitAt + 0.31);

  // 3. Victory weapon flourish (+980ms)
  const flourishAt = now + 0.98;
  const flourish = ctx.createOscillator();
  flourish.type = "triangle";
  flourish.frequency.setValueAtTime(1650, flourishAt);
  flourish.frequency.exponentialRampToValueAtTime(1120, flourishAt + 0.14);

  const fGain = ctx.createGain();
  fGain.gain.setValueAtTime(0.001, flourishAt);
  fGain.gain.linearRampToValueAtTime(0.08, flourishAt + 0.006);
  fGain.gain.exponentialRampToValueAtTime(0.001, flourishAt + 0.15);

  flourish.connect(fGain);
  fGain.connect(masterGain);
  flourish.start(flourishAt);
  flourish.stop(flourishAt + 0.16);
}

/**
 * Gunslinger Revolver Fan: 3 rapid crisp revolver cracks (1350Hz -> 240Hz, 110ms apart) + high brass shell clink.
 */
export function playWarriorAttackRevolver(): void {
  const ctx = acquireVoice("warrior-attack-revolver", 260);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const now = ctx.currentTime;
  const shots = [0, 0.11, 0.22];

  shots.forEach((offset, idx) => {
    if (!masterGain || !sharedNoiseBuffer) return;
    const start = now + offset;

    // Sharp revolver transient
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1350, start);
    osc.frequency.exponentialRampToValueAtTime(240, start + 0.052);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.001, start);
    oscGain.gain.linearRampToValueAtTime(0.18, start + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.001, start + 0.06);

    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start(start);
    osc.stop(start + 0.065);

    // Crisp gunpowder snap
    const snap = ctx.createBufferSource();
    snap.buffer = sharedNoiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1500, start);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.12, start);
    snapGain.gain.exponentialRampToValueAtTime(0.001, start + 0.032);

    snap.connect(hp);
    hp.connect(snapGain);
    snapGain.connect(masterGain);
    snap.start(start);
    snap.stop(start + 0.035);

    // High brass shell casing clink bouncing off border
    const clinkAt = start + 0.16;
    const clink = ctx.createOscillator();
    clink.type = "sine";
    clink.frequency.setValueAtTime(3800 + idx * 220, clinkAt);

    const clinkGain = ctx.createGain();
    clinkGain.gain.setValueAtTime(0.001, clinkAt);
    clinkGain.gain.linearRampToValueAtTime(0.075, clinkAt + 0.003);
    clinkGain.gain.exponentialRampToValueAtTime(0.001, clinkAt + 0.038);

    clink.connect(clinkGain);
    clinkGain.connect(masterGain);
    clink.start(clinkAt);
    clink.stop(clinkAt + 0.042);
  });
}

/**
 * Gunslinger Double-Barrel Shotgun Blast: low-passed noise boom + 95Hz -> 36Hz sub-punch + pump-click at 240ms.
 */
export function playWarriorAttackShotgun(): void {
  const ctx = acquireVoice("warrior-attack-shotgun", 320);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const now = ctx.currentTime;

  // Low-passed white noise blast
  const noise = ctx.createBufferSource();
  noise.buffer = sharedNoiseBuffer;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(2200, now);
  lowpass.frequency.exponentialRampToValueAtTime(280, now + 0.22);

  const blastGain = ctx.createGain();
  blastGain.gain.setValueAtTime(0.001, now);
  blastGain.gain.linearRampToValueAtTime(0.24, now + 0.008);
  blastGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

  noise.connect(lowpass);
  lowpass.connect(blastGain);
  blastGain.connect(masterGain);
  noise.start(now);
  noise.stop(now + 0.24);

  // Heavy 95Hz -> 36Hz sub-punch
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(95, now);
  sub.frequency.exponentialRampToValueAtTime(36, now + 0.16);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.24, now + 0.006);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  sub.connect(subGain);
  subGain.connect(masterGain);
  sub.start(now);
  sub.stop(now + 0.185);

  // Mechanical shotgun breach/pump click 240ms later
  const clickAt = now + 0.24;
  const clickA = ctx.createOscillator();
  clickA.type = "triangle";
  clickA.frequency.setValueAtTime(1850, clickAt);
  clickA.frequency.exponentialRampToValueAtTime(1100, clickAt + 0.025);

  const clickAGain = ctx.createGain();
  clickAGain.gain.setValueAtTime(0.11, clickAt);
  clickAGain.gain.exponentialRampToValueAtTime(0.001, clickAt + 0.028);

  clickA.connect(clickAGain);
  clickAGain.connect(masterGain);
  clickA.start(clickAt);
  clickA.stop(clickAt + 0.032);
}

/**
 * Tag-out swap sound: snappy arcade tag-out whoosh + heavy landing impact.
 */
export function playWarriorSwap(): void {
  const ctx = acquireVoice("warrior-swap", 400);
  if (!ctx || !masterGain || !sharedNoiseBuffer) return;

  const now = ctx.currentTime;

  const noise = ctx.createBufferSource();
  noise.buffer = sharedNoiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(1800, now);
  bandpass.frequency.exponentialRampToValueAtTime(360, now + 0.17);
  bandpass.Q.setValueAtTime(1.8, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.16, now + 0.018);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(masterGain);
  noise.start(now);
  noise.stop(now + 0.185);

  const thudAt = now + 0.19;
  const thud = ctx.createOscillator();
  thud.type = "triangle";
  thud.frequency.setValueAtTime(125, thudAt);
  thud.frequency.exponentialRampToValueAtTime(52, thudAt + 0.13);

  const thudGain = ctx.createGain();
  thudGain.gain.setValueAtTime(0.001, thudAt);
  thudGain.gain.linearRampToValueAtTime(0.19, thudAt + 0.008);
  thudGain.gain.exponentialRampToValueAtTime(0.001, thudAt + 0.15);

  thud.connect(thudGain);
  thudGain.connect(masterGain);
  thud.start(thudAt);
  thud.stop(thudAt + 0.16);
}

/**
 * Crisp two-note upward holographic shimmer (587Hz D5 -> 880Hz A5, 130ms) on name hover morph.
 */
export function playNameMorph(): void {
  const ctx = acquireVoice("name-morph", 140);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 587.33, type: "triangle" as OscillatorType, start: 0, end: 0.075, gain: 0.2 },
    { freq: 880.0, type: "sine" as OscillatorType, start: 0.045, end: 0.13, gain: 0.19 },
  ];

  for (const note of notes) {
    const startAt = now + note.start;
    const endAt = now + note.end;
    const osc = ctx.createOscillator();
    osc.type = note.type;
    osc.frequency.setValueAtTime(note.freq, startAt);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.linearRampToValueAtTime(note.gain, startAt + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, endAt);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(startAt);
    osc.stop(endAt + 0.005);
  }
}

/**
 * Soft downward settle chime (740Hz -> 523Hz C5, 100ms) when cursor leaves name.
 */
export function playNameReturn(): void {
  const ctx = acquireVoice("name-return", 140);
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(740, now);
  osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.095);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.105);
}

// Small interaction sounds, made with the Web Audio API: no audio file.
// Browsers keep audio silent until the visitor clicks or presses a key, so
// nothing plays before that first gesture.

export type SoundName =
  | 'hover'
  | 'pen'
  | 'glass'
  | 'leaves'
  | 'stamp'
  | 'refused'
  | 'string'
  | 'paper';

const MASTER = 0.5;

let unlocked = false;
if (typeof window !== 'undefined') {
  const unlock = () => {
    unlocked = true;
  };
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
}

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;

function audio() {
  if (typeof window === 'undefined' || !unlocked) return undefined;
  const Context = globalThis.AudioContext;
  if (!Context) return undefined;
  context ??= new Context();
  if (context.state === 'suspended') void context.resume();
  return context;
}

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function noiseSource(ctx: AudioContext) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  return source;
}

function envelope(
  ctx: AudioContext,
  at: number,
  level: number,
  attack: number,
  release: number,
) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level * MASTER, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);
  gain.connect(ctx.destination);
  return gain;
}

interface Filter {
  type: BiquadFilterType;
  frequency: number;
  q: number;
}

function rustle(
  ctx: AudioContext,
  at: number,
  filter: Filter,
  level: number,
  attack: number,
  release: number,
) {
  const source = noiseSource(ctx);
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter.type;
  biquad.frequency.setValueAtTime(filter.frequency, at);
  biquad.Q.setValueAtTime(filter.q, at);
  source.connect(biquad);
  biquad.connect(envelope(ctx, at, level, attack, release));
  source.start(at);
  source.stop(at + attack + release + 0.05);
}

function thud(
  ctx: AudioContext,
  at: number,
  from: number,
  to: number,
  level: number,
  release: number,
) {
  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + release);
  oscillator.connect(envelope(ctx, at, level, 0.004, release));
  oscillator.start(at);
  oscillator.stop(at + release + 0.05);
}

/** A partial of a struck glass: a pure tone that dies away. */
function ring(
  ctx: AudioContext,
  at: number,
  frequency: number,
  level: number,
  release: number,
) {
  const oscillator = ctx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, at);
  oscillator.connect(envelope(ctx, at, level, 0.002, release));
  oscillator.start(at);
  oscillator.stop(at + release + 0.05);
}

const VOICES: Record<
  SoundName,
  (ctx: AudioContext, at: number, pitch: number) => void
> = {
  /** A pen going round a word, in two strokes. */
  pen(ctx, at) {
    for (const [offset, frequency, level] of [
      [0, 3100, 0.13],
      [0.17, 2500, 0.16],
    ])
      rustle(
        ctx,
        at + offset,
        { type: 'bandpass', frequency, q: 1.8 },
        level,
        0.07,
        0.17,
      );
  },
  /** A fingernail on a bottle. Each bottle has its own pitch. */
  glass(ctx, at, pitch) {
    const note = 1250 * pitch;
    ring(ctx, at, note, 0.09, 0.55);
    ring(ctx, at, note * 2.32, 0.05, 0.32);
    ring(ctx, at, note * 4.25, 0.025, 0.14);
    rustle(
      ctx,
      at,
      { type: 'highpass', frequency: 5000, q: 0.7 },
      0.05,
      0.002,
      0.02,
    );
  },
  /** Leaves moved by a hand. */
  leaves(ctx, at) {
    for (const [offset, frequency] of [
      [0, 4200],
      [0.09, 5200],
      [0.2, 3600],
    ])
      rustle(
        ctx,
        at + offset,
        { type: 'bandpass', frequency, q: 0.8 },
        0.07,
        0.04,
        0.16,
      );
  },
  /** A paper tick when the pointer reaches a button or a card. */
  hover(ctx, at) {
    rustle(
      ctx,
      at,
      { type: 'bandpass', frequency: 2600, q: 1.4 },
      0.24,
      0.006,
      0.05,
    );
  },
  /** The rubber stamp hitting the paper. */
  stamp(ctx, at) {
    thud(ctx, at, 120, 52, 0.7, 0.13);
    rustle(
      ctx,
      at,
      { type: 'lowpass', frequency: 1100, q: 0.7 },
      0.3,
      0.003,
      0.07,
    );
  },
  /** A heavier hit for INTERDIT. */
  refused(ctx, at) {
    thud(ctx, at, 96, 40, 1, 0.22);
    rustle(
      ctx,
      at,
      { type: 'lowpass', frequency: 1500, q: 0.7 },
      0.45,
      0.003,
      0.11,
    );
  },
  /** The flap lifted off the paper. */
  paper(ctx, at) {
    rustle(
      ctx,
      at,
      { type: 'bandpass', frequency: 1900, q: 0.6 },
      0.2,
      0.12,
      0.34,
    );
  },
  /** The cord rubbing as it is unwound, three turns. */
  string(ctx, at) {
    for (const [offset, level] of [
      [0, 0.13],
      [0.85, 0.15],
      [1.7, 0.13],
    ])
      rustle(
        ctx,
        at + offset,
        { type: 'bandpass', frequency: 3400, q: 0.9 },
        level,
        0.22,
        0.42,
      );
  },
};

export const sounds = {
  /** Set to true to keep the site silent. */
  muted: false,
  /** Plays a sound, `delayMs` from now. Silent before the first gesture. */
  play(name: SoundName, delayMs = 0, pitch = 1) {
    if (sounds.muted || reducedMotion()) return;
    const ctx = audio();
    if (ctx) VOICES[name](ctx, ctx.currentTime + delayMs / 1000, pitch);
  },
};

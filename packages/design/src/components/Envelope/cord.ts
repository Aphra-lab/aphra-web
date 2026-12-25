import { CORD_RECORDING } from './cord-data';

/** Timeline of the opening, in milliseconds from the click on OUI. */
export const CORD_TIMING = {
  grab: 300,
  flap: 2960,
  flapMs: 600,
  settle: 4200,
} as const;

/** Without the cord there is nothing to untie: the flap opens this much sooner. */
export const NO_CORD_LEAD_MS = 2810;

export interface CordPoint {
  x: number;
  y: number;
  lift?: number;
}

export interface CordState {
  cord: CordPoint[];
  from: number;
  tied: boolean;
  behind: boolean;
}

const TOP_EYELET = { x: 280.5, y: 167.5 };
const EYE = { x: 283, y: 386.5, distance: 1200 };
const FOLLOW_LENGTH = 180;
const SHADOW = { x: -0.1, y: 0.14, highest: 260 };

const { fps, count, points, unit, data } = CORD_RECORDING;
const STRIDE = (points + 1) * 3;

let frames: Int16Array | undefined;

function decode() {
  if (frames) return frames;
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const values = new Int16Array(bytes.buffer);
  for (let i = STRIDE; i < values.length; i++) values[i] += values[i - STRIDE];
  frames = values;
  return values;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function sample(time: number, index: number): CordPoint {
  const values = decode();
  const frame = Math.min(Math.max(0, (time / 1000) * fps), count - 1);
  const base = Math.min(Math.floor(frame), count - 2);
  const mix = frame - base;
  const a = base * STRIDE + index * 3;
  const b = a + STRIDE;
  const at = (offset: number) =>
    (values[a + offset] + (values[b + offset] - values[a + offset]) * mix) /
    unit;
  return { x: at(0), y: at(1), lift: at(2) };
}

function easePaper(t: number) {
  const bezier = (s: number, p1: number, p2: number) =>
    3 * p1 * s * (1 - s) ** 2 + 3 * p2 * s * s * (1 - s) + s ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2;
    if (bezier(mid, 0.65, 0.35) < t) low = mid;
    else high = mid;
  }
  return bezier((low + high) / 2, 0, 1);
}

function flapAngle(time: number) {
  return (
    Math.PI * easePaper(clamp01((time - CORD_TIMING.flap) / CORD_TIMING.flapMs))
  );
}

function project(point: CordPoint) {
  const scale = EYE.distance / (EYE.distance - (point.lift ?? 0));
  return {
    x: EYE.x + (point.x - EYE.x) * scale,
    y: EYE.y + (point.y - EYE.y) * scale,
  };
}

function topEyelet(time: number) {
  const angle = flapAngle(time);
  const lift = TOP_EYELET.y * Math.sin(angle);
  return {
    ...project({ x: TOP_EYELET.x, y: TOP_EYELET.y * Math.cos(angle), lift }),
    scale: EYE.distance / (EYE.distance - lift),
  };
}

const EDGE_ANGLE = Math.atan2(EYE.distance, EYE.y);

function squash(time: number) {
  return (
    Math.abs(Math.sin(EDGE_ANGLE - flapAngle(time))) / Math.sin(EDGE_ANGLE)
  );
}

const FLAP_EDGE_TIME = (() => {
  let low: number = CORD_TIMING.flap;
  let high: number = CORD_TIMING.flap + CORD_TIMING.flapMs;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (flapAngle(mid) < EDGE_ANGLE) low = mid;
    else high = mid;
  }
  return high;
})();

/** Where the cord is at a given time of the opening. */
export function cordAt(time: number): CordState {
  const t = Math.min(Math.max(0, time), CORD_TIMING.settle);
  const cord = Array.from({ length: points }, (_, i) => sample(t, i));
  if (t <= CORD_TIMING.flap)
    return { cord, from: 0, tied: true, behind: false };

  const eyelet = topEyelet(t);
  const radius = 41 * eyelet.scale;
  const flat = squash(t);
  const inside = (p: CordPoint) =>
    flat > 0.02 &&
    Math.hypot((p.x - eyelet.x) / radius, (p.y - eyelet.y) / (radius * flat)) <
      1;

  let travelled = 0;
  const lifted = cord.map((point, i) => {
    if (i > 0) {
      const previous = cord[i - 1];
      travelled += Math.hypot(point.x - previous.x, point.y - previous.y);
    }
    const k = clamp01(1 - travelled / FOLLOW_LENGTH);
    const weight = k * k * (3 - 2 * k);
    const target = project(point);
    return {
      x: point.x + (target.x - point.x) * weight,
      y: point.y + (target.y - point.y) * weight,
      lift: point.lift,
    };
  });

  let first = 0;
  while (first < points - 2 && inside(lifted[first + 1])) first++;
  if (inside(lifted[first])) {
    const a = lifted[first];
    const b = lifted[first + 1];
    let low = 0;
    let high = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2;
      if (inside({ x: a.x + (b.x - a.x) * mid, y: a.y + (b.y - a.y) * mid }))
        low = mid;
      else high = mid;
    }
    lifted[first] = {
      x: a.x + (b.x - a.x) * high,
      y: a.y + (b.y - a.y) * high,
      lift: (a.lift ?? 0) + ((b.lift ?? 0) - (a.lift ?? 0)) * high,
    };
  }

  return {
    cord: lifted,
    from: Math.min(first, points - 2),
    tied: false,
    behind: t >= FLAP_EDGE_TIME,
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A smooth path through the points, from index `from` to `to`. */
export function cordPath(
  cord: CordPoint[],
  from = 0,
  to = cord.length - 1,
): string {
  const at = (i: number) => cord[Math.min(cord.length - 1, Math.max(0, i))];
  if (to <= from) return '';
  let d = `M${round(at(from).x)} ${round(at(from).y)}`;
  for (let i = from; i < to; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(p2.x)} ${round(p2.y)}`;
  }
  return d;
}

/** The stretches of cord lifted off the paper, drawn over the eyelets. */
export function raisedPath({ cord, from }: CordState): string {
  let d = '';
  let start = -1;
  for (let i = from; i <= cord.length; i++) {
    const up = i < cord.length && (cord[i].lift ?? 0) > 13;
    if (up && start < 0) start = i;
    if (!up && start >= 0) {
      d += cordPath(
        cord,
        Math.max(from, start - 1),
        Math.min(cord.length - 1, i),
      );
      start = -1;
    }
  }
  return d;
}

/** The cord's shadow, offset by how high each point is lifted. */
export function shadowPath({ cord, from }: CordState): string {
  const height = (p: CordPoint) =>
    Math.min(SHADOW.highest, Math.max(0, (p.lift ?? 3) - 3));
  return cordPath(
    cord.map((p) => ({
      x: p.x + SHADOW.x * height(p),
      y: p.y + SHADOW.y * height(p),
    })),
    from,
  );
}

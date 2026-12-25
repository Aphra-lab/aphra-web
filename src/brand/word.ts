import { WORDMARK } from '@aphralab/design';

const { ink } = WORDMARK;
const WIDTH = ink.right - ink.left;

export const MIDDLE = {
  x: (ink.left + ink.right) / 2,
  y: (ink.top + ink.bottom) / 2,
};

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where the wordmark stands on the first and on the last screen: the same
 * place, so that the page can start again without a jump.
 */
export function cover(w: number, h: number) {
  return {
    x: w / 2,
    y: h * 0.47,
    scale: Math.min(w * 0.76, h * 1.15, 1150) / WIDTH,
  };
}

/** Where it stays while the two texts scroll past: beside it, or under it. */
export function centre(w: number, h: number) {
  return w >= 1024
    ? { x: w / 2, y: h * 0.54, scale: Math.min(w * 0.38, h * 0.95) / WIDTH }
    : { x: w / 2, y: h * 0.34, scale: Math.min(w * 0.78, h * 0.6) / WIDTH };
}

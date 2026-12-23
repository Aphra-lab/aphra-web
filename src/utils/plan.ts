import type { CSSProperties } from 'react';

/** The header takes the first 153 px of every screen of the plan. */
export const PLAN_TOP = 153;

/** A box of the plan, in its pixels, for `plan-at` (see src/index.css). */
export function at(
  x: number,
  y: number,
  w?: number,
  h?: number,
): CSSProperties {
  return {
    '--x': x,
    '--y': y,
    ...(w !== undefined && { '--w': w }),
    ...(h !== undefined && { '--h': h }),
  } as CSSProperties;
}

/**
 * A line of DM Mono whose first baseline sits at `base`, for `plan-at
 * plan-text`. DM Mono rises 0.992 em above the baseline and drops 0.310 em.
 */
export function line(
  x: number,
  base: number,
  size: number,
  lineHeight = size * 1.2,
  w?: number,
): CSSProperties {
  const y = base - lineHeight / 2 - (size * (0.992 - 0.31)) / 2;
  return { ...at(x, y, w), '--s': size, '--l': lineHeight } as CSSProperties;
}

/** Any other variable the plan styles read. */
export function vars(values: Record<string, string | number>): CSSProperties {
  return values;
}

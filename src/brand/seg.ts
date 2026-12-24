import type { CSSProperties } from 'react';

import { vars } from '../utils/plan';

/** Plays an element between two moments of its scene (`b-seg`). */
export function seg(
  from: number,
  to: number,
  more: Record<string, string | number> = {},
): CSSProperties {
  return vars({ '--a': from, '--b': to, ...more });
}

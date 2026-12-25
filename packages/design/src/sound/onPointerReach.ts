import type { PointerEvent } from 'react';

import { sounds, type SoundName } from './sounds';

/** Crossing several things at once makes one sound, not a clatter. */
const GAP_MS = 70;
let last = -Infinity;

/**
 * An `onPointerEnter` that plays a sound when the mouse reaches something.
 * A finger makes none: it does not hover.
 */
export function onPointerReach<T extends Element>(
  name: SoundName,
  then?: (event: PointerEvent<T>) => void,
  pitch = 1,
) {
  return (event: PointerEvent<T>) => {
    then?.(event);
    const now = performance.now();
    if (event.pointerType === 'touch' || now - last < GAP_MS) return;
    last = now;
    sounds.play(name, 0, pitch);
  };
}

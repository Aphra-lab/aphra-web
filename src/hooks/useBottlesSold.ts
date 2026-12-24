import { useSyncExternalStore } from 'react';

import { BOTTLES_SOLD } from '../content/site';

const listeners = new Set<() => void>();
let count: number = BOTTLES_SOLD;
let timer: ReturnType<typeof setTimeout> | undefined;

/** One more bottle after 20 to 30 seconds, never at a regular beat. */
function wait() {
  timer = setTimeout(
    () => {
      count += 1;
      for (const listener of listeners) listener();
      wait();
    },
    20_000 + Math.random() * 10_000,
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) wait();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearTimeout(timer);
    timer = undefined;
  };
}

/**
 * The counter of the header. DEMONSTRATION FIGURE: it starts from a made-up
 * number and grows on its own. Wire the real sales here before the site goes
 * live; visitors must not be shown invented sales.
 */
export function useBottlesSold() {
  return useSyncExternalStore(subscribe, () => count);
}

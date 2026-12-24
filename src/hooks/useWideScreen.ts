import { useSyncExternalStore } from 'react';

/** The width from which the pages follow the site plan (`xl`, src/plan.css). */
const WIDE = '(width >= 80rem)';

const query = () =>
  typeof window.matchMedia === 'function' ? window.matchMedia(WIDE) : undefined;

function subscribe(listener: () => void) {
  const media = query();
  media?.addEventListener('change', listener);
  return () => media?.removeEventListener('change', listener);
}

export function useWideScreen() {
  return useSyncExternalStore(subscribe, () => query()?.matches ?? true);
}

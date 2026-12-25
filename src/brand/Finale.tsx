import { useCallback, type ReactNode } from 'react';

import { WORDMARK } from '@aphralab/design';

import { Scene } from './Scene';
import { MIDDLE, clamp, cover, ease } from './word';

const { heart } = WORDMARK;

/**
 * The screen is full of ink; it was a stroke of the wordmark, which draws back
 * to its place on the first screen.
 */
export function Finale({ children }: { children: ReactNode }) {
  const paint = useCallback((p: number, node: HTMLElement) => {
    const pin = node.firstElementChild as HTMLElement | null;
    const word = node.querySelector('[data-word]');
    if (!pin || !word) return;
    const t = clamp((1 - p - 0.04) / 0.9);
    const { clientWidth: w, clientHeight: h } = pin;
    const rest = cover(w, h);
    const full = (Math.hypot(w, h) / 2 / heart.radius) * 1.2;
    const scale = rest.scale * (full / rest.scale) ** ease(t);
    // The heart of the stroke slides from the middle back to its place.
    const slide = 1 - (1 - t) ** 3;
    const restX = rest.x + (heart.x - MIDDLE.x) * rest.scale;
    const restY = rest.y + (heart.y - MIDDLE.y) * rest.scale;
    const x = restX + (w / 2 - restX) * slide;
    const y = restY + (h / 2 - restY) * slide;
    word.setAttribute(
      'transform',
      `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${-heart.x} ${-heart.y})`,
    );
    pin.style.setProperty('--away', clamp(t * 6).toFixed(3));
    pin.dataset.full = String(t >= 1);
  }, []);

  return (
    <Scene chapter="" screens={3} paint={paint} className="b-zoom">
      <svg aria-hidden="true" className="b-fill">
        <path data-word d={WORDMARK.d} fill="currentColor" />
      </svg>
      <div className="b-zoom-page">{children}</div>
    </Scene>
  );
}

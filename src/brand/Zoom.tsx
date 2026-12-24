import { useCallback, type ReactNode } from 'react';

import { WORDMARK } from '@aphralab/design';

import { Scene } from './Scene';

const { ink, heart } = WORDMARK;
const INK_WIDTH = ink.right - ink.left;

const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * The wordmark grows until one of its strokes fills the screen: the paper has
 * become ink. Backwards, the last scene comes out of the ink the same way.
 */
export function Zoom({
  chapter,
  backwards = false,
  children,
}: {
  chapter: string;
  backwards?: boolean;
  /** What stands on the page beside the wordmark. */
  children: ReactNode;
}) {
  const paint = useCallback(
    (p: number, node: HTMLElement) => {
      const pin = node.firstElementChild as HTMLElement | null;
      const word = node.querySelector('[data-word]');
      if (!pin || !word) return;
      const t = Math.min(
        1,
        Math.max(0, ((backwards ? 1 - p : p) - 0.04) / 0.9),
      );
      const { clientWidth: w, clientHeight: h } = pin;
      const rest = Math.min(w * 0.76, h * 1.15, 1150) / INK_WIDTH;
      const full = (Math.hypot(w, h) / 2 / heart.radius) * 1.2;
      const scale = rest * (full / rest) ** ease(t);
      // The heart of the stroke slides from its place to the middle.
      const slide = 1 - (1 - t) ** 3;
      const restX = w / 2 + (heart.x - (ink.left + ink.right) / 2) * rest;
      const restY = h * 0.47 + (heart.y - (ink.top + ink.bottom) / 2) * rest;
      const x = restX + (w / 2 - restX) * slide;
      const y = restY + (h / 2 - restY) * slide;
      word.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${-heart.x} ${-heart.y})`,
      );
      pin.style.setProperty('--away', Math.min(1, t * 6).toFixed(3));
      pin.dataset.full = String(t >= 1);
    },
    [backwards],
  );

  return (
    <Scene
      chapter={chapter}
      screens={backwards ? 3 : 3.2}
      paint={paint}
      className="b-zoom"
    >
      <svg aria-hidden="true" className="b-fill">
        <path data-word d={WORDMARK.d} fill="currentColor" />
      </svg>
      <div className="b-zoom-page">{children}</div>
    </Scene>
  );
}

import { useCallback, type ReactNode } from 'react';

import { WORDMARK } from '@aphralab/design';

import { LOGOTYPE } from './content';
import { Scene, Words } from './Scene';
import { seg } from './seg';
import { MIDDLE, centre, clamp, cover, ease, mix } from './word';

const { heart } = WORDMARK;

/** The dashed guides between the letters (page 3), in units of the wordmark. */
const GUIDES = [130, 316, 434, 543, 632, 738];

/** The corners the magnifier visits; the first one is that of page 3. */
const CORNERS = [
  [734, 264],
  [577, 272],
  [236, 99],
  [153, 273],
  [335, 301],
  [453, 103],
] as const;
/** From the corner to the middle of the lens, and the radius of the lens. */
const ARM = { x: 96, y: -128 };
const LENS = 88;
const POWER = 3.6;

/** The moments of the scene. */
const MOVE = [0.02, 0.17] as const;
const LOOK = [0.28, 0.8] as const;
const OPEN = [0.88, 0.998] as const;

const during = (p: number, [from, to]: readonly [number, number]) =>
  clamp((p - from) / (to - from));

function corner(t: number) {
  const step = Math.min(0.9999, t) * (CORNERS.length - 1);
  const i = Math.floor(step);
  const e = ease(step - i);
  return {
    x: mix(CORNERS[i][0], CORNERS[i + 1][0], e),
    y: mix(CORNERS[i][1], CORNERS[i + 1][1], e),
  };
}

/**
 * Chapter 1 in one screen. The wordmark goes from the cover to the middle of
 * the page; the guides and the magnifier come around it while the two texts
 * scroll past in their frames. Then the lens opens on the ink, and the next
 * scene starts on that ground.
 */
export function Logotype({ children }: { children: ReactNode }) {
  const paint = useCallback((p: number, node: HTMLElement) => {
    const pin = node.firstElementChild as HTMLElement | null;
    if (!pin) return;
    const set = (name: string, values: Record<string, number | string>) => {
      const target = node.querySelector(`[data-logo="${name}"]`);
      for (const [key, value] of Object.entries(values))
        target?.setAttribute(key, String(value));
    };
    const { clientWidth: w, clientHeight: h } = pin;

    const moved = ease(during(p, MOVE));
    const from = cover(w, h);
    const to = centre(w, h);
    const place = {
      x: mix(from.x, to.x, moved),
      y: mix(from.y, to.y, moved),
      scale: mix(from.scale, to.scale, moved),
    };
    set('word', {
      transform: `translate(${place.x.toFixed(2)} ${place.y.toFixed(2)}) scale(${place.scale.toFixed(4)}) translate(${-MIDDLE.x} ${-MIDDLE.y})`,
    });

    // The lens walks along the corners, then opens until it is the screen.
    const at = corner(during(p, LOOK));
    const opened = during(p, OPEN);
    const slide = ease(clamp(opened * 1.6));
    // On a phone the edge of the screen holds it back.
    const edge = MIDDLE.x + (w - 12 - place.x) / place.scale - LENS;
    const lens = { x: Math.min(at.x + ARM.x, edge), y: at.y + ARM.y };
    const cx = mix(lens.x, MIDDLE.x + (w / 2 - place.x) / place.scale, slide);
    const cy = mix(lens.y, MIDDLE.y + (h / 2 - place.y) / place.scale, slide);
    const screen = (Math.hypot(w, h) / 2 / place.scale) * 1.05;
    const r = LENS * (screen / LENS) ** ease(opened);
    // Seen through it at the end: nothing but the heart of the stroke.
    const power = POWER * ((r * 1.15) / heart.radius / POWER) ** slide;
    const seen = { x: mix(at.x, heart.x, slide), y: mix(at.y, heart.y, slide) };
    set('clip', { cx, cy, r });
    set('page', { cx, cy, r });
    set('rim', { cx, cy, r });
    set('inside', {
      transform: `translate(${cx} ${cy}) scale(${power}) translate(${-seen.x} ${-seen.y})`,
    });
    const arm = { x: lens.x - at.x, y: lens.y - at.y };
    const reach = Math.hypot(arm.x, arm.y);
    set('arm', {
      x1: at.x,
      y1: at.y,
      x2: at.x + arm.x * (1 - LENS / reach),
      y2: at.y + arm.y * (1 - LENS / reach),
      opacity: 1 - clamp(opened * 8),
    });
    set('point', { cx: at.x, cy: at.y, opacity: 1 - clamp(opened * 8) });

    pin.style.setProperty('--away', clamp(moved * 2.5).toFixed(3));
    pin.dataset.full = String(opened >= 1);
  }, []);

  return (
    <Scene
      chapter="1.Logotype"
      screens={8}
      paint={paint}
      className="b-zoom b-logotype"
    >
      <svg
        role="img"
        aria-label="Le logotype Aphra, ses lettres séparées par des repères, et une loupe sur ses angles arrondis."
        className="b-fill"
      >
        <defs>
          <clipPath id="lens">
            <circle data-logo="clip" />
          </clipPath>
        </defs>
        <g data-logo="word">
          {GUIDES.map((x, i) => (
            <path
              key={x}
              d={`M${x} 10V420M${x + 9} 10V420`}
              className="b-seg b-guide"
              style={seg(0.12 + i * 0.02, 0.24 + i * 0.02)}
            />
          ))}
          <path d={WORDMARK.d} fill="currentColor" />
          <g className="b-seg b-fade" style={seg(0.22, 0.28)}>
            <line data-logo="arm" className="b-line" />
            <circle data-logo="point" r={4} className="b-line" />
            <circle data-logo="page" className="b-page" />
            <g clipPath="url(#lens)">
              <path data-logo="inside" d={WORDMARK.d} fill="currentColor" />
            </g>
            <circle data-logo="rim" className="b-line" />
          </g>
        </g>
      </svg>
      <div className="b-zoom-page">{children}</div>
      <div className="b-lane">
        <div className="b-seg b-box" style={seg(0.17, 0.6)}>
          <Words from={0.27} to={0.4} className="b-box-text">
            {LOGOTYPE[0]}
          </Words>
        </div>
        <div className="b-seg b-box b-box-right" style={seg(0.47, 0.9)}>
          <Words from={0.57} to={0.7} className="b-box-text">
            {LOGOTYPE[1]}
          </Words>
        </div>
      </div>
    </Scene>
  );
}

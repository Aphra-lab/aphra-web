import { useCallback } from 'react';

import { WORDMARK } from '@aphralab/design';

import {
  COLOURS,
  LOGOMARK,
  LOGOTYPE,
  OPACITIES,
  PROTECTION,
  VARIANTS,
} from './content';
import { Ink, Scene, Words } from './Scene';
import { seg } from './seg';
import { cn } from '../utils/cn';
import { vars } from '../utils/plan';

export function LogotypeStory() {
  return (
    <Scene chapter="1.Logotype" screens={2.6} tone="dark" className="b-centre">
      <Words from={0.05} to={0.85} className="b-statement">
        {LOGOTYPE[0]}
      </Words>
    </Scene>
  );
}

/** Where the magnifier stops: corners of the wordmark, in its own units. */
const CORNERS = [
  [153, 273],
  [236, 99],
  [335, 301],
  [453, 103],
  [577, 272],
  [734, 264],
] as const;
/** The dashed guides between the letters (page 3). */
const GUIDES = [130, 316, 434, 543, 632, 738];
const LENS = 88;

function along(p: number) {
  const step = Math.min(0.9999, Math.max(0, p)) * (CORNERS.length - 1);
  const i = Math.floor(step);
  const t = step - i;
  const e = t * t * (3 - 2 * t);
  const [ax, ay] = CORNERS[i];
  const [bx, by] = CORNERS[i + 1];
  return { x: ax + (bx - ax) * e, y: ay + (by - ay) * e };
}

export function Magnifier() {
  const paint = useCallback((p: number, node: HTMLElement) => {
    const { x, y } = along((p - 0.22) / 0.7);
    const cx = x + 96;
    const cy = y - 128;
    const set = (name: string, values: Record<string, number | string>) => {
      const target = node.querySelector(`[data-lens="${name}"]`);
      for (const [key, value] of Object.entries(values))
        target?.setAttribute(key, String(value));
    };
    set('clip', { cx, cy });
    set('rim', { cx, cy });
    set('point', { cx: x, cy: y });
    const reach = Math.hypot(96, 128);
    set('line', {
      x1: x,
      y1: y,
      x2: cx - (96 / reach) * LENS,
      y2: cy + (128 / reach) * LENS,
    });
    set('inside', {
      transform: `translate(${cx} ${cy}) scale(3.6) translate(${-x} ${-y})`,
    });
  }, []);

  return (
    <Scene chapter="1.Logotype" screens={3.4} paint={paint} className="b-stack">
      <svg
        role="img"
        aria-label="Le logotype Aphra, ses lettres séparées par des repères, et une loupe sur ses angles arrondis."
        viewBox="60 -110 800 500"
        className="b-magnifier"
      >
        <defs>
          <clipPath id="lens">
            <circle data-lens="clip" r={LENS} />
          </clipPath>
        </defs>
        {GUIDES.map((x, i) => (
          <g
            key={x}
            className="b-seg b-guide"
            style={seg(i * 0.025, 0.12 + i * 0.025)}
          >
            <path d={`M${x} 40V390M${x + 6} 40V390`} />
          </g>
        ))}
        <path d={WORDMARK.d} fill="currentColor" />
        <g className="b-seg b-fade" style={seg(0.12, 0.2)}>
          <line data-lens="line" className="b-line" />
          <circle data-lens="point" r={4} className="b-line" />
          <g clipPath="url(#lens)">
            <rect
              x="-200"
              y="-300"
              width="1300"
              height="900"
              className="b-page"
            />
            <path data-lens="inside" d={WORDMARK.d} fill="currentColor" />
          </g>
          <circle data-lens="rim" r={LENS} className="b-line" />
        </g>
      </svg>
      <Words from={0.2} to={0.9} className="b-lead">
        {LOGOTYPE[1]}
      </Words>
    </Scene>
  );
}

export function Moonrise() {
  return (
    <Scene
      chapter="1.Logomark"
      screens={3.6}
      tone="dark"
      className="b-moonrise"
    >
      <div className="b-seg b-moon-aside" style={seg(0.42, 0.62)}>
        <div className="b-seg b-moon-rise" style={seg(0, 0.44)}>
          <Ink name="lune" ratio={1} />
        </div>
      </div>
      <div className="b-seg b-fade b-moon-text" style={seg(0.5, 0.6)}>
        <Words from={0.55} to={0.95} className="b-lead">
          {LOGOMARK}
        </Words>
      </div>
    </Scene>
  );
}

/** Half the moon, the distance nothing may enter (page 5). */
const HALF = 60;
const BOX = { left: 150, right: 838, top: 150, bottom: 452 };

export function Protection() {
  const { left, right, top, bottom } = BOX;
  const lines = [
    { d: `M${left} 0V600`, from: '-420px, 0' },
    { d: `M${left - HALF} 0V600`, from: '-420px, 0' },
    { d: `M${right} 0V600`, from: '420px, 0' },
    { d: `M${right + HALF} 0V600`, from: '420px, 0' },
    { d: `M0 ${top}H990`, from: '0, -420px' },
    { d: `M0 ${top - HALF}H990`, from: '0, -420px' },
    { d: `M0 ${bottom}H990`, from: '0, 420px' },
    { d: `M0 ${bottom + HALF}H990`, from: '0, 420px' },
  ];
  const moons = [
    { x: left, y: 330, clip: `M${left - HALF} 0h${HALF}v600h-${HALF}Z` },
    { x: right, y: 380, clip: `M${right} 0h${HALF}v600h-${HALF}Z` },
    { x: 470, y: top, clip: `M0 ${top - HALF}h990v${HALF}H0Z` },
    { x: 430, y: bottom, clip: `M0 ${bottom}h990v${HALF}H0Z` },
  ];
  return (
    <Scene chapter="1.Logomark" screens={2.8} className="b-stack">
      <svg
        role="img"
        aria-label="Le logotype et son logomark, entourés d’une zone de protection large d’un demi-visage."
        viewBox="0 0 990 600"
        className="b-protection"
      >
        {moons.map(({ x, y, clip }, i) => (
          <g key={clip}>
            <clipPath id={`zone-${i}`}>
              <path d={clip} />
            </clipPath>
            <g clipPath={`url(#zone-${i})`}>
              <g transform={`translate(${x} ${y})`}>
                <image
                  href="/images/marque/lune.webp"
                  x={-HALF}
                  y={-HALF}
                  width={HALF * 2}
                  height={HALF * 2}
                  className="b-seg b-roll-in"
                  style={seg(0.42 + i * 0.05, 0.62 + i * 0.05)}
                />
              </g>
            </g>
          </g>
        ))}
        {lines.map(({ d, from }, i) => (
          <path
            key={d}
            d={d}
            className="b-seg b-close-in b-dash"
            style={seg(0.05 + (i % 2) * 0.12, 0.4 + (i % 2) * 0.12, {
              '--from-x': from.split(',')[0],
              '--from-y': from.split(',')[1],
            })}
          />
        ))}
        <path
          d={WORDMARK.d}
          fill="currentColor"
          transform={`translate(${left - WORDMARK.ink.left} ${bottom - WORDMARK.ink.bottom})`}
        />
        <image
          href="/images/marque/lune.webp"
          x={right - 120}
          y={top}
          width={120}
          height={120}
        />
      </svg>
      <div>
        <h3 className="b-seg b-rise b-kicker" style={seg(0.45, 0.55)}>
          Zones de protection
        </h3>
        <Words from={0.5} to={0.95} className="b-note">
          {PROTECTION}
        </Words>
      </div>
    </Scene>
  );
}

/** Width over height of the sixteen versions of the logo, in page order. */
const LOGOS = [
  2.53, 2.39, 3.48, 2.4, 2.25, 1, 1.64, 1.07, 1.08, 1.99, 1.99, 1, 1, 1.85,
  1.85, 1,
];
const TURNING = new Set([12, 15]);

export function Variants() {
  const track = (from: number) =>
    LOGOS.slice(from, from + 8).map((ratio, i) => (
      <Ink
        key={from + i}
        name={`logo-${from + i + 1}`}
        ratio={ratio}
        className={cn(TURNING.has(from + i) && 'b-turning')}
      />
    ));
  return (
    <Scene chapter="1.Logotype/Logomark" screens={4.2} className="b-variants">
      <p className="b-lead">{VARIANTS}</p>
      <div className="b-track">{track(0)}</div>
      <div className="b-track b-track-back">{track(8)}</div>
    </Scene>
  );
}

export function Opacities() {
  return (
    <Scene chapter="1.Logotype/Logomark" screens={3} className="b-opacities">
      <div className="b-seg b-phases" style={seg(0.02, 0.5)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Ink key={i} name="lune" ratio={1} style={vars({ '--i': i })} />
        ))}
      </div>
      <div className="b-columns">
        {OPACITIES.map((text, i) => (
          <Words
            key={text}
            from={0.4 + i * 0.2}
            to={0.62 + i * 0.32}
            className="b-note"
          >
            {text}
          </Words>
        ))}
      </div>
    </Scene>
  );
}

export function Colours() {
  const step = 1 / COLOURS.length;
  return (
    <Scene chapter="2.Couleurs" screens={7} tone="dark" className="b-colours">
      {COLOURS.map(({ hex, cmyk, rgb, token }, i) => (
        <div
          key={hex}
          className={cn(
            'b-seg b-colour',
            token === 'yellow' && 'b-colour-light',
          )}
          style={seg(i * step - (i ? 0.02 : 0), i * step + 0.09, {
            '--colour': `var(--color-${token})`,
          })}
        >
          <Ink name="lune" ratio={1} />
          <h3>{hex}</h3>
          <dl>
            <div>
              <dt>CMJN</dt>
              <dd>{cmyk}</dd>
            </div>
            <div>
              <dt>RVB</dt>
              <dd>{rgb}</dd>
            </div>
          </dl>
        </div>
      ))}
    </Scene>
  );
}

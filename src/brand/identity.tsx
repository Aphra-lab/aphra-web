import { WORDMARK } from '@aphralab/design';

import { COLOURS, LOGOMARK, OPACITIES, PROTECTION, VARIANTS } from './content';
import { Ink, Scene, Words } from './Scene';
import { seg } from './seg';
import { cn } from '../utils/cn';
import { vars } from '../utils/plan';

export function Moonrise() {
  return (
    <Scene
      chapter="1.Logomark"
      screens={3.6}
      tone="dark"
      className="b-moonrise"
    >
      <div className="b-seg b-moon-aside" style={seg(0.42, 0.62)}>
        <div className="b-seg b-moon-rise" style={seg(-0.4, 0.4)}>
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

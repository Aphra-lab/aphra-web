import {
  useEffect,
  useId,
  useRef,
  type AnimationEventHandler,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react';

import eyeletBottom from '../../../assets/envelope-eyelet-bottom.webp?url';
import eyeletTop from '../../../assets/envelope-eyelet-top.webp?url';
import { sounds } from '../../sound/sounds';
import { cn } from '../../utils/cn';
import { Logomark } from '../Logomark/Logomark';
import { ENVELOPE_CARD as card } from './card';
import {
  CORD_TIMING,
  NO_CORD_LEAD_MS,
  cordAt,
  cordPath,
  raisedPath,
  shadowPath,
  type CordState,
} from './cord';

export type EnvelopeState = 'closed' | 'opening';

export interface EnvelopeProps {
  state: EnvelopeState;
  children?: ReactNode;
  onCardAnimationEnd?: AnimationEventHandler<HTMLDivElement>;
  /** The card has left the envelope: it is drawn elsewhere (EnvelopeReveal). */
  cardTaken?: boolean;
  /**
   * `letter` holds an A4 sheet in place of the small card: it lies under the
   * flap and slides out when the envelope opens. Its content is `letter`.
   */
  holds?: 'card' | 'letter';
  letter?: ReactNode;
  /** Moves the letter out of the pocket (EnvelopeReveal). */
  letterStyle?: CSSProperties;
  /** false leaves the cord out: the flap opens at once. */
  cord?: boolean;
}

const WIDTH = 566;
const HEIGHT = 773;
const FLAP = 228;
const FLAP_PATH = `M0.5 0.5 H${WIDTH - 0.5} V${FLAP - 28} Q${WIDTH - 0.5} ${FLAP - 0.5} ${WIDTH - 28} ${FLAP - 0.5} H28 Q0.5 ${FLAP - 0.5} 0.5 ${FLAP - 28} Z`;
const PAPER = {
  flap: '#ccc9c0',
  pocket: '#c8c5b9',
  back: '#c1bdb1',
  inside: '#a7a08e',
};
const CORD = {
  edge: '#6b6252',
  body: '#bfb9ad',
  light: '#ddd8cf',
  twist: '#7d7464',
};
const EDGE = { className: 'stroke-ink', strokeOpacity: 0.3, strokeWidth: 1 };
const MIRROR = `translate(${WIDTH} 0) scale(-1 1)`;
const BOX = {
  eyeletTop: { x: 236, y: 123, width: 89, height: 89 },
  eyeletBottom: { x: 236, y: 284, width: 87, height: 87 },
};
const WIDE = {
  x: -WIDTH,
  y: 0,
  width: 3 * WIDTH,
  height: 2 * HEIGHT,
  viewBox: `-${WIDTH} 0 ${3 * WIDTH} ${2 * HEIGHT}`,
};
const TIED = cordAt(0);

function Grain({ id, y, height }: { id: string; y: number; height: number }) {
  return (
    <>
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={3}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect
        x={0}
        y={y}
        width={WIDTH}
        height={height}
        filter={`url(#${id})`}
        opacity={0.06}
      />
    </>
  );
}

function Eyelet({
  href,
  box,
  ...props
}: {
  href: string;
  box: (typeof BOX)[keyof typeof BOX];
} & ComponentProps<'image'>) {
  return <image href={href} {...box} {...props} />;
}

function Cord({ d, ...props }: { d: string } & ComponentProps<'g'>) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path
        d={d}
        stroke={CORD.edge}
        strokeOpacity={0.6}
        strokeWidth={6.2}
        transform="translate(-0.8 0.7)"
      />
      <path d={d} stroke={CORD.body} strokeWidth={5.6} />
      <path
        d={d}
        stroke={CORD.light}
        strokeWidth={3}
        transform="translate(0.8 -0.5)"
      />
      <path
        d={d}
        stroke={CORD.twist}
        strokeOpacity={0.22}
        strokeWidth={5}
        strokeDasharray="0.8 2.4"
        strokeLinecap="butt"
      />
    </g>
  );
}

function setPaths(root: Element, name: string, d: string) {
  for (const path of root.querySelectorAll(`[data-cord="${name}"] path`))
    path.setAttribute('d', d);
}

function drawCord(svg: SVGSVGElement, state: CordState) {
  for (const layer of svg.querySelectorAll('[data-cord="front"]'))
    layer.setAttribute('overflow', state.behind ? 'hidden' : 'visible');
  const behind = svg.parentElement?.querySelector(
    '[data-part="string-behind"]',
  );
  if (behind) {
    behind.setAttribute('display', state.behind ? 'inline' : 'none');
    setPaths(behind, 'behind', state.behind ? cordPath(state.cord) : '');
  }
  setPaths(svg, 'string', cordPath(state.cord, state.from));
  setPaths(svg, 'raised', raisedPath(state));
  svg
    .querySelector('[data-cord="shadow"]')
    ?.setAttribute('d', shadowPath(state));
  svg
    .querySelector('[data-cord="over-top"]')
    ?.setAttribute('display', state.tied ? 'inline' : 'none');
}

function clockTime(svg: SVGSVGElement) {
  if (typeof svg.getAnimations !== 'function') return null;
  const clock = svg
    .getAnimations()
    .find(
      (animation) =>
        'animationName' in animation &&
        animation.animationName === 'cord-clock',
    );
  return typeof clock?.currentTime === 'number' ? clock.currentTime : null;
}

/** Moves the cord along its recording while the envelope opens. */
function useCord(opening: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (
      !opening ||
      !svg ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const start = performance.now();
    let frame = 0;
    let last = -1;
    const tick = () => {
      const clock = clockTime(svg);
      const time = clock ?? performance.now() - start;
      if (time !== last) drawCord(svg, cordAt(time));
      last = time;
      if (clock !== null || time < CORD_TIMING.settle)
        frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [opening]);
  return ref;
}

export function Envelope({
  state,
  children,
  onCardAnimationEnd,
  cardTaken = false,
  holds = 'card',
  letter,
  letterStyle,
  cord = true,
}: EnvelopeProps) {
  const grainId = `aphra-grain-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const opening = state === 'opening';
  const cordRef = useCord(opening && cord);
  const early = cord ? 0 : NO_CORD_LEAD_MS;

  useEffect(() => {
    if (opening)
      sounds.play(
        cord ? 'string' : 'paper',
        cord ? CORD_TIMING.grab : CORD_TIMING.flap - NO_CORD_LEAD_MS,
      );
  }, [opening, cord]);

  return (
    <div
      data-part="envelope"
      className="relative aspect-[566/773] w-full perspective-distant"
    >
      {opening && cord && (
        <svg
          data-part="string-behind"
          aria-hidden="true"
          display="none"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible motion-reduce:hidden"
        >
          <Cord data-cord="behind" d="" />
        </svg>
      )}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute inset-0 size-full"
      >
        <rect
          x={0.5}
          y={0.5}
          width={WIDTH - 1}
          height={HEIGHT - 1}
          fill={PAPER.back}
          {...EDGE}
        />
        <Grain id={`${grainId}-back`} y={0} height={HEIGHT} />
      </svg>

      <div
        data-part="card"
        aria-hidden="true"
        onAnimationEnd={onCardAnimationEnd}
        className={cn(
          'absolute',
          holds === 'letter'
            ? 'top-[6%] left-[6%] aspect-[210/297] w-[88%] overflow-hidden'
            : 'top-[33%] left-[8.92%] aspect-[465/165] w-[82.16%]',
          opening &&
            (holds === 'letter'
              ? 'motion-safe:animate-letter-front motion-reduce:animate-fade-in'
              : 'motion-safe:animate-card-rise motion-reduce:-translate-y-[113%] motion-reduce:animate-fade-in'),
          cardTaken && 'invisible',
        )}
        style={
          opening
            ? {
                animationDelay:
                  holds === 'letter'
                    ? `${3300 - early}ms`
                    : `${3440 - early}ms`,
                ...letterStyle,
              }
            : undefined
        }
      >
        {holds === 'letter' ? (
          letter
        ) : (
          <img src={card} alt="" className="size-full" />
        )}
      </div>

      {/* The pocket, the stamp and the cord stay in front of whatever slides out. */}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute inset-0 z-20 size-full"
      >
        <rect
          x={0.5}
          y={FLAP}
          width={WIDTH - 1}
          height={HEIGHT - FLAP - 0.5}
          fill={PAPER.pocket}
          {...EDGE}
        />
        <Grain id={`${grainId}-pocket`} y={FLAP} height={HEIGHT - FLAP} />
        <Eyelet href={eyeletBottom} box={BOX.eyeletBottom} />
      </svg>

      <div
        data-part="stamp"
        aria-hidden="true"
        className="absolute inset-x-0 top-[29.5%] bottom-0 z-20 overflow-hidden text-ink"
      >
        <Logomark
          face="stamp"
          decorative
          className="absolute -top-[15.23%] left-[63.25%] w-[27.92%]"
        />
      </div>

      <div
        data-part="flap"
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-0 h-[29.5%] origin-top [transform-style:preserve-3d]',
          opening && 'motion-safe:animate-flap-open motion-reduce:hidden',
        )}
        style={
          opening
            ? { animationDelay: `${CORD_TIMING.flap - early}ms` }
            : undefined
        }
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${FLAP}`}
          className="absolute inset-0 size-full overflow-visible [backface-visibility:hidden]"
        >
          <path d={FLAP_PATH} fill={PAPER.flap} {...EDGE} />
          <Eyelet href={eyeletTop} box={BOX.eyeletTop} />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden text-ink [backface-visibility:hidden] [transform:translateZ(0.5px)]"
        >
          <Logomark
            face="stamp"
            decorative
            className="absolute top-[63.6%] left-[63.25%] w-[27.92%]"
          />
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${FLAP}`}
          className="absolute inset-0 size-full overflow-visible [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <path d={FLAP_PATH} fill={PAPER.inside} {...EDGE} />
          <g transform={MIRROR}>
            <Eyelet href={eyeletTop} box={BOX.eyeletTop} />
          </g>
        </svg>
      </div>

      {cord && (
        <svg
          ref={cordRef}
          data-part="string"
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={cn(
            'pointer-events-none absolute inset-0 z-30 size-full overflow-visible',
            opening && 'motion-safe:animate-cord-clock motion-reduce:hidden',
          )}
        >
          <svg data-cord="front" overflow="visible" {...WIDE}>
            <path
              data-cord="shadow"
              d={shadowPath(TIED)}
              fill="none"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity={0.26}
              className="stroke-black blur-[2px]"
            />
            <Cord data-cord="string" d={cordPath(TIED.cord, TIED.from)} />
          </svg>
          <Eyelet
            data-cord="over-bottom"
            href={eyeletBottom}
            box={BOX.eyeletBottom}
          />
          <Eyelet data-cord="over-top" href={eyeletTop} box={BOX.eyeletTop} />
          <svg data-cord="front" overflow="visible" {...WIDE}>
            <Cord data-cord="raised" d={raisedPath(TIED)} />
          </svg>
        </svg>
      )}

      {children && (
        <div className="absolute inset-x-[12%] bottom-[8%] z-30">
          {children}
        </div>
      )}
    </div>
  );
}

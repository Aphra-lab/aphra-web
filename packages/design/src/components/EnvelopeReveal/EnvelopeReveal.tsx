import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
} from 'react';

import { CORD_TIMING, NO_CORD_LEAD_MS } from '../Envelope/cord';
import { Envelope } from '../Envelope/Envelope';
import { FitWidth, LetterSheet } from './LetterSheet';
import { letterSlice, type Slice } from './slice';

/** The page is copied onto the sheet just before the flap opens. */
export const COPY_AT_MS = 2600;
/** Without the cord the flap opens at once: the page is copied at once too. */
export const COPY_AT_NO_CORD_MS = 30;
/** The flap is open and the envelope has settled: the letter can come out. */
export const OPEN_MS = CORD_TIMING.flap + CORD_TIMING.flapMs + 20;
export const OPEN_NO_CORD_MS = OPEN_MS - NO_CORD_LEAD_MS;
/** The envelope drops while the letter comes out of it, in one movement. */
export const LEAVE_MS = 800;
/** The letter grows until it lies exactly on the page it is a copy of. */
export const ZOOM_MS = 850;
// With the cord the three steps end 5.3 s after OUI; leave a margin.
export const REVEAL_FALLBACK_MS = 7000;

const PLACE_MS = 20;
// The letter is still moving when the zoom takes over: no pause between them.
const LEAVE_EASE = 'cubic-bezier(0.35, 0, 0.8, 0.7)';
const ZOOM_EASE = 'cubic-bezier(0.4, 0, 0.15, 1)';

interface Sheet {
  page: HTMLElement;
  slice: Slice;
}

interface Flight {
  /** Where the letter lies once it is out: the centre of the screen. */
  left: number;
  top: number;
  width: number;
  /** How far the envelope drops, in pixels of the screen. */
  drop: number;
  /** What the letter does inside the envelope to end at the centre. */
  inside: { x: number; y: number };
}

/** opening → leaving → zooming; `placed` lays the letter above the page first. */
type Phase = 'opening' | 'leaving' | 'placed' | 'zooming';

export interface EnvelopeRevealProps {
  onDone: () => void;
  /**
   * The page behind the gate, mounted but still hidden. Its letter column comes
   * out of the envelope as an A4 sheet, then grows until it lies on the page.
   * Without it the small card comes out and the reveal ends there.
   */
  page?: () => HTMLElement | null;
  /** false: an envelope without its cord, whose flap opens at once. */
  cord?: boolean;
}

const reducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The letter once it has left the envelope, drawn above everything. */
function FlyingLetter({
  sheet,
  flight,
  phase,
}: {
  sheet: Sheet;
  flight: Flight;
  phase: Phase;
}) {
  const { slice } = sheet;
  const zooming = phase === 'zooming';
  const transform = zooming
    ? `translate(${slice.left - flight.left}px, ${-flight.top}px) scale(1)`
    : `scale(${flight.width / slice.width})`;

  return (
    <div
      data-part="flight"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* The colour behind the envelope gives way to the paper of the page. */}
      <div
        className="absolute inset-0 bg-paper"
        style={{
          opacity: zooming ? 1 : 0,
          transition: `opacity ${ZOOM_MS}ms ${ZOOM_EASE}`,
        }}
      />
      <div
        data-part="sheet"
        className="absolute origin-top-left"
        style={{
          left: flight.left,
          top: flight.top,
          transform,
          transition: zooming
            ? `transform ${ZOOM_MS}ms ${ZOOM_EASE}`
            : undefined,
        }}
      >
        <LetterSheet page={sheet.page} slice={slice} />
      </div>
    </div>
  );
}

export function EnvelopeReveal({
  onDone,
  page,
  cord = true,
}: EnvelopeRevealProps) {
  const callbacks = useRef({ onDone, page });
  const finished = useRef(false);
  const [withLetter] = useState(() => page !== undefined && !reducedMotion());
  const [sheet, setSheet] = useState<Sheet>();
  const copied = useRef(false);
  const [phase, setPhase] = useState<Phase>('opening');
  const [flight, setFlight] = useState<Flight>();
  const envelope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    callbacks.current = { onDone, page };
  });

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    callbacks.current.onDone();
  }, []);

  useEffect(() => {
    const skipOnKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === 'Escape') finish();
    };
    const fallback = window.setTimeout(finish, REVEAL_FALLBACK_MS);
    window.addEventListener('keydown', skipOnKey);
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener('keydown', skipOnKey);
    };
  }, [finish]);

  // Copy the page late: by then it has settled, and the flap is still closed.
  useEffect(() => {
    if (!withLetter) return;
    const timer = window.setTimeout(
      () => {
        const element = callbacks.current.page?.();
        const slice = element ? letterSlice(element) : undefined;
        if (!element || !slice) return;
        copied.current = true;
        setSheet({ page: element, slice });
      },
      cord ? COPY_AT_MS : COPY_AT_NO_CORD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [withLetter, cord]);

  const leave = useCallback(() => {
    const card =
      envelope.current?.querySelector<HTMLElement>('[data-part="card"]');
    if (!copied.current || !card) {
      finish();
      return;
    }
    const from = card.getBoundingClientRect();
    const left = (window.innerWidth - from.width) / 2;
    const top = (window.innerHeight - from.height) / 2;
    // Just enough for the open flap to clear the bottom of the screen.
    const flap = envelope.current?.querySelector('[data-part="flap"]');
    const highest = flap?.getBoundingClientRect().top ?? 0;
    const drop = window.innerHeight - highest + 10;
    // The envelope is drawn smaller once open: its own pixels are not the screen's.
    const scale = from.width / (card.offsetWidth || from.width);
    setFlight({
      left,
      top,
      width: from.width,
      drop,
      inside: {
        x: (left - from.left) / scale,
        y: (top - from.top - drop) / scale,
      },
    });
    setPhase('leaving');
  }, [finish]);

  // The envelope opens, the letter comes out as the envelope drops, it grows.
  useEffect(() => {
    if (!withLetter) return;
    const steps = {
      opening: [cord ? OPEN_MS : OPEN_NO_CORD_MS, leave],
      leaving: [LEAVE_MS, () => setPhase('placed')],
      placed: [PLACE_MS, () => setPhase('zooming')],
      zooming: [ZOOM_MS, finish],
    } as const;
    const [wait, next] = steps[phase];
    const timer = window.setTimeout(next, wait);
    return () => window.clearTimeout(timer);
  }, [withLetter, cord, phase, leave, finish]);

  const onCardEnd = (event: AnimationEvent<HTMLDivElement>) => {
    // The small card ends the reveal; the letter goes on to the page.
    if (event.target === event.currentTarget && !withLetter) finish();
  };

  const left = phase !== 'opening' && flight ? flight : undefined;
  const move = `transform ${LEAVE_MS}ms ${LEAVE_EASE}`;

  return (
    <>
      <div
        ref={envelope}
        data-part="envelope-exit"
        className="w-full max-w-[min(566px,calc((100dvh-190px)*0.732))] cursor-pointer"
        style={
          left && {
            transform: `translateY(${left.drop}px)`,
            transition: move,
          }
        }
        onClick={finish}
      >
        <div
          data-part="reveal"
          className="relative w-full origin-bottom motion-safe:animate-envelope-settle"
          style={
            cord
              ? undefined
              : { animationDelay: `${CORD_TIMING.flap - NO_CORD_LEAD_MS}ms` }
          }
        >
          <Envelope
            state="opening"
            cord={cord}
            onCardAnimationEnd={onCardEnd}
            cardTaken={phase === 'placed' || phase === 'zooming'}
            letterStyle={
              left && {
                transform: `translate(${left.inside.x}px, ${left.inside.y}px)`,
                transition: move,
              }
            }
            holds={withLetter ? 'letter' : 'card'}
            letter={
              sheet && (
                <FitWidth width={sheet.slice.width}>
                  <LetterSheet page={sheet.page} slice={sheet.slice} />
                </FitWidth>
              )
            }
          />
        </div>
        <p role="status" className="sr-only">
          Ouverture de l'enveloppe
        </p>
      </div>
      {sheet && flight && (phase === 'placed' || phase === 'zooming') && (
        <FlyingLetter sheet={sheet} flight={flight} phase={phase} />
      )}
    </>
  );
}

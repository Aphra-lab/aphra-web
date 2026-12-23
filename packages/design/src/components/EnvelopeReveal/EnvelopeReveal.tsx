import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
} from 'react';

import { cn } from '../../utils/cn';
import { CORD_TIMING, NO_CORD_LEAD_MS } from '../Envelope/cord';
import { Envelope } from '../Envelope/Envelope';
import { FitWidth, LetterSheet } from './LetterSheet';
import { letterSlice, type Slice } from './slice';

/** The page is copied onto the sheet just before the flap opens. */
export const COPY_AT_MS = 2600;
/** Without the cord the flap opens at once: the page is copied at once too. */
export const COPY_AT_NO_CORD_MS = 30;
/** The envelope drops out of the screen while the letter glides to the centre. */
export const LEAVE_MS = 650;
/** The letter grows until it lies exactly on the page it is a copy of. */
export const ZOOM_MS = 850;
// The letter is out 4.3 s after OUI, then come the two steps above; leave a margin.
export const REVEAL_FALLBACK_MS = 7000;

const PLACE_MS = 40;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

interface Sheet {
  page: HTMLElement;
  slice: Slice;
}

interface Flight {
  left: number;
  top: number;
  width: number;
  height: number;
  viewport: { width: number; height: number };
}

type Phase = 'opening' | 'placed' | 'leaving' | 'zooming';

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
  const scale = flight.width / slice.width;
  const dx = flight.viewport.width / 2 - (flight.left + flight.width / 2);
  const dy = flight.viewport.height / 2 - (flight.top + flight.height / 2);
  const zooming = phase === 'zooming';
  const transform = zooming
    ? `translate(${slice.left - flight.left}px, ${-flight.top}px) scale(1)`
    : phase === 'leaving'
      ? `translate(${dx}px, ${dy}px) scale(${scale})`
      : `scale(${scale})`;
  const duration = zooming ? ZOOM_MS : LEAVE_MS;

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
          transition: `opacity ${ZOOM_MS}ms ${EASE}`,
        }}
      />
      <div
        data-part="sheet"
        className="absolute origin-top-left"
        style={{
          left: flight.left,
          top: flight.top,
          transform,
          transition:
            phase === 'placed' ? undefined : `transform ${duration}ms ${EASE}`,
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
  const [phase, setPhase] = useState<Phase>('opening');
  const [flight, setFlight] = useState<Flight>();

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
        if (element && slice) setSheet({ page: element, slice });
      },
      cord ? COPY_AT_MS : COPY_AT_NO_CORD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [withLetter, cord]);

  // placed → leaving → zooming → done, each step on its own timer.
  useEffect(() => {
    if (phase === 'opening') return;
    const step = () => {
      if (phase === 'placed') setPhase('leaving');
      else if (phase === 'leaving') setPhase('zooming');
      else finish();
    };
    const wait = { placed: PLACE_MS, leaving: LEAVE_MS, zooming: ZOOM_MS };
    const timer = window.setTimeout(step, wait[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, finish]);

  const onCardEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || phase !== 'opening') return;
    // The letter has a second, instant animation that only brings it forward.
    if (event.animationName === 'letter-front') return;
    if (finished.current) return;
    if (!sheet) {
      finish();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setFlight({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    setPhase('placed');
  };

  const leaving = phase === 'leaving' || phase === 'zooming';

  return (
    <>
      <div
        data-part="envelope-exit"
        className={cn(
          'w-full max-w-[min(566px,calc((100dvh-190px)*0.732))] cursor-pointer',
          leaving &&
            'translate-y-[130vh] transition-transform duration-[650ms] ease-in',
        )}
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
            cardTaken={phase !== 'opening'}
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
      {sheet && flight && phase !== 'opening' && (
        <FlyingLetter sheet={sheet} flight={flight} phase={phase} />
      )}
    </>
  );
}

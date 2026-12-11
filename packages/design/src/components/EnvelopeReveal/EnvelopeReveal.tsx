import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from 'react';

import { cn } from '../../utils/cn';
import { ENVELOPE_CARD } from '../Envelope/card';
import { Envelope } from '../Envelope/Envelope';
import { Logo } from '../Logo/Logo';

/** The envelope drops out of the screen while the card glides to the centre. */
export const LEAVE_MS = 650;
/** The card grows until it fills the screen and its logo lands on the page's. */
export const ZOOM_MS = 850;
// The card is out 4.16 s after OUI, then come the two steps above; leave a margin.
export const REVEAL_FALLBACK_MS = 7000;

const PLACE_MS = 40;
// Where the wordmark sits on the card image, as a share of the card.
const CARD_LOGO = { left: 0.2035, top: 0.1556, width: 0.5803, height: 0.7445 };
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Flight {
  card: Box;
  viewport: { width: number; height: number };
}

type Phase = 'opening' | 'placed' | 'leaving' | 'zooming';

export interface EnvelopeRevealProps {
  onDone: () => void;
  /** The envelope starts to leave: mount, still hidden, the page the card lands on. */
  onLanding?: () => void;
  /** Where the logo of that page is; the logo of the card lands exactly on it. */
  logoTarget?: () => Box | undefined;
}

const reducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function box(left: number, top: number, width: number, height: number) {
  return { left, top, width, height };
}

/** The card and its logo, drawn above everything once they leave the envelope. */
function FlyingCard({
  flight,
  phase,
  target,
}: {
  flight: Flight;
  phase: Phase;
  target?: Box;
}) {
  const { card, viewport } = flight;
  const moved = phase !== 'placed';
  const zooming = phase === 'zooming';
  const dx = viewport.width / 2 - (card.left + card.width / 2);
  const dy = viewport.height / 2 - (card.top + card.height / 2);
  const cover =
    1.04 *
    Math.max(
      viewport.width / (card.width || 1),
      viewport.height / (card.height || 1),
    );
  const duration = zooming ? ZOOM_MS : LEAVE_MS;
  const transition = moved
    ? `transform ${duration}ms ${EASE}, opacity ${duration}ms ${EASE}`
    : undefined;

  const logo = box(
    card.left + card.width * CARD_LOGO.left,
    card.top + card.height * CARD_LOGO.top,
    card.width * CARD_LOGO.width,
    card.height * CARD_LOGO.height,
  );
  const lands = zooming && target !== undefined && target.height > 0;
  const logoStyle: CSSProperties = {
    ...logo,
    transition,
    transform: lands
      ? `translate(${target.left - logo.left}px, ${target.top - logo.top}px) scale(${target.height / (logo.height || 1)})`
      : moved
        ? `translate(${dx}px, ${dy}px)`
        : undefined,
    opacity: zooming && !lands ? 0 : 1,
  };

  return (
    <div
      data-part="flight"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div
        data-part="sheet"
        className="absolute"
        style={{
          ...card,
          transition,
          transform: moved
            ? `translate(${dx}px, ${dy}px) scale(${zooming ? cover : 1})`
            : undefined,
        }}
      >
        <div className="absolute inset-x-[0.6%] inset-y-[1.6%] bg-paper" />
        <img
          src={ENVELOPE_CARD}
          alt=""
          className="absolute inset-0 size-full"
          // The kraft card turns into the paper of the page on its way to the centre.
          style={{ transition, opacity: moved ? 0 : 1 }}
        />
      </div>
      <div
        data-part="flying-logo"
        className="absolute origin-top-left text-ink"
        style={logoStyle}
      >
        <Logo variant="wordmark" className="block size-full" />
      </div>
    </div>
  );
}

export function EnvelopeReveal({
  onDone,
  onLanding,
  logoTarget,
}: EnvelopeRevealProps) {
  const callbacks = useRef({ onDone, onLanding, logoTarget });
  const finished = useRef(false);
  const [phase, setPhase] = useState<Phase>('opening');
  const [flight, setFlight] = useState<Flight>();
  const [target, setTarget] = useState<Box>();

  useEffect(() => {
    callbacks.current = { onDone, onLanding, logoTarget };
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

  // placed → leaving → zooming → done, each step on its own timer.
  useEffect(() => {
    if (phase === 'opening') return;
    const step = () => {
      if (phase === 'placed') setPhase('leaving');
      else if (phase === 'leaving') {
        const rect = callbacks.current.logoTarget?.();
        if (rect) setTarget(box(rect.left, rect.top, rect.width, rect.height));
        setPhase('zooming');
      } else finish();
    };
    const wait = { placed: PLACE_MS, leaving: LEAVE_MS, zooming: ZOOM_MS };
    const timer = window.setTimeout(step, wait[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, finish]);

  const onCardEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || phase !== 'opening') return;
    if (finished.current) return;
    if (reducedMotion()) {
      finish();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setFlight({
      card: box(rect.left, rect.top, rect.width, rect.height),
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    setPhase('placed');
    callbacks.current.onLanding?.();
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
        >
          <Envelope
            state="opening"
            onCardAnimationEnd={onCardEnd}
            cardTaken={phase !== 'opening'}
          />
        </div>
        <p role="status" className="sr-only">
          Ouverture de l'enveloppe
        </p>
      </div>
      {flight && phase !== 'opening' && (
        <FlyingCard flight={flight} phase={phase} target={target} />
      )}
    </>
  );
}

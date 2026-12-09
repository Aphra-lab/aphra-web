import { useCallback, useEffect, useRef, type AnimationEvent } from 'react';

import { Envelope } from '../Envelope/Envelope';

// The card stops rising 4.16 s after OUI; leave a margin before forcing the end.
export const REVEAL_FALLBACK_MS = 5200;

export interface EnvelopeRevealProps {
  onDone: () => void;
}

export function EnvelopeReveal({ onDone }: EnvelopeRevealProps) {
  const onDoneRef = useRef(onDone);
  const finished = useRef(false);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDoneRef.current();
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

  const onCardEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) finish();
  };

  return (
    <div
      className="w-full max-w-[min(566px,calc((100dvh-190px)*0.732))] cursor-pointer"
      onClick={finish}
    >
      <div
        data-part="reveal"
        className="relative w-full origin-bottom motion-safe:animate-envelope-settle"
      >
        <Envelope state="opening" onCardAnimationEnd={onCardEnd} />
      </div>
      <p role="status" className="sr-only">
        Ouverture de l'enveloppe
      </p>
    </div>
  );
}

import {
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { ArrivalContext } from './arrival';
import { hideText, type TypedText } from './typedText';

/** The whole text is typed in this time at most, however long it is. */
export const TYPING_MS = 7000;
/** One letter every 16 ms, when that is shorter. */
export const LETTER_MS = 16;
/** The page fades in first, then the first letter is struck. */
export const TYPING_DELAY_MS = 350;

const reducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface TypewriterProps {
  children: ReactNode;
}

/**
 * Types its content letter by letter when the page comes out of the envelope.
 * The text keeps its place from the start, so nothing moves while it is typed.
 * A click or a key shows it all. On any other visit the text is simply there.
 */
export function Typewriter({ children }: TypewriterProps) {
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<TypedText>(undefined);
  const arrival = useContext(ArrivalContext);
  const [waits] = useState(() => arrival === 'hidden' && !reducedMotion());
  const started = arrival !== 'hidden';

  useLayoutEffect(() => {
    if (!waits || !root.current) return;
    const typed = hideText(root.current);
    text.current = typed;
    return () => typed.restore();
  }, [waits]);

  useLayoutEffect(() => {
    const typed = text.current;
    if (!waits || !started || !typed) return;
    typed.start();
    const pace = Math.min(LETTER_MS, TYPING_MS / Math.max(1, typed.length));
    const start = performance.now() + TYPING_DELAY_MS;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', showAll);
      window.removeEventListener('keydown', finish);
    };
    const finish = () => {
      stop();
      typed.restore();
    };
    // The letter under the pointer must stay until the click is over: taking it
    // out between press and release would cancel the click on a link.
    const showAll = () => {
      stop();
      typed.show(typed.length);
      window.addEventListener(
        'pointerup',
        () => setTimeout(() => typed.restore(), 50),
        { once: true },
      );
    };
    const tick = (now: number) => {
      const count = Math.floor((now - start) / pace);
      if (count >= typed.length) return finish();
      if (count > 0) typed.show(count);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener('pointerdown', showAll);
    window.addEventListener('keydown', finish);
    return stop;
  }, [waits, started]);

  return (
    <div ref={root} data-part="typewriter" className="contents">
      {children}
    </div>
  );
}

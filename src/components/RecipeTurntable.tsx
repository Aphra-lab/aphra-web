import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { Link } from 'react-router';

import { Handwriting, sounds } from '@aphralab/design';

import { SITE_RECIPES } from '../content/recipes';
import { cn } from '../utils/cn';
import { vars } from '../utils/plan';
import { Face } from './Face';
import {
  bottleStyle,
  faceStyle,
  front,
  landing,
  offset,
  wordsStyle,
} from './turntable';

const COUNT = SITE_RECIPES.length;
/** The part of the card a finger crosses to bring the next bottle. */
const QUARTER_TURN = 0.6;
/** Under this many pixels it is a tap, not a swipe. */
const SLOP = 7;
/** The spring that brings the bottle to the front, with a hint of overshoot. */
const STIFFNESS = 110;
const DAMPING = 17;

/** The bottle left in front, found again when coming back from its recipe. */
const last = { index: 0, hinted: false };

const reducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The card of the plan at any height: its notches keep their shape. */
function Ticket() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 bottom-[calc(var(--foot)*0.7+1.25rem)] border-x border-t border-ink" />
      <div className="absolute inset-x-0 bottom-0 h-[calc(var(--foot)*0.7-1.25rem)] border-x border-b border-ink" />
      {['left-0', 'right-0 -scale-x-100'].map((side) => (
        <svg
          key={side}
          viewBox="0 0 25 40"
          className={cn(
            'absolute bottom-[calc(var(--foot)*0.7-1.25rem)] h-10 w-[1.5625rem] overflow-visible fill-none stroke-ink',
            side,
          )}
        >
          <path d="M.5 0a24 20 0 0 1 0 40" />
        </svg>
      ))}
    </div>
  );
}

/**
 * One card that stays, four bottles on a turntable inside it. A swipe turns
 * them; the face, the name and the degree follow. A tap opens the recipe.
 */
export function RecipeTurntable() {
  const stage = useRef<HTMLDivElement>(null);
  const position = useRef(last.index);
  const target = useRef(last.index);
  const speed = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{
    x: number;
    y: number;
    from: number;
    at: number;
    lastX: number;
    moving: boolean;
  }>(undefined);
  const swiped = useRef(false);
  const [active, setActive] = useState(last.index);
  const [landed, setLanded] = useState(true);
  const recipe = SITE_RECIPES[active];

  const paint = useCallback(() => {
    const p = position.current;
    stage.current
      ?.querySelectorAll<HTMLElement>('[data-turn]')
      .forEach((node) => {
        const d = offset(Number(node.dataset.recipe), p, COUNT);
        const style =
          node.dataset.turn === 'bottle'
            ? bottleStyle(d)
            : node.dataset.turn === 'face'
              ? faceStyle(d)
              : wordsStyle(d);
        Object.assign(node.style, style);
      });
    const index = front(p, COUNT);
    last.index = index;
    setActive(index);
  }, []);

  const settle = useCallback(
    (to: number) => {
      if (front(to, COUNT) !== front(target.current, COUNT))
        sounds.play('glass', 60, SITE_RECIPES[front(to, COUNT)].pitch);
      target.current = to;
      cancelAnimationFrame(frame.current);
      if (reducedMotion()) {
        position.current = to;
        paint();
        setLanded(true);
        return;
      }
      setLanded(false);
      let before = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.032, Math.max(0, now - before) / 1000);
        before = now;
        const gap = target.current - position.current;
        speed.current += (gap * STIFFNESS - speed.current * DAMPING) * dt;
        position.current += speed.current * dt;
        const done = Math.abs(gap) < 0.002 && Math.abs(speed.current) < 0.02;
        if (done) {
          position.current = target.current;
          speed.current = 0;
        }
        paint();
        if (done) setLanded(true);
        else frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [paint],
  );

  useLayoutEffect(() => {
    paint();
    return () => cancelAnimationFrame(frame.current);
  }, [paint]);

  // The first time, once the envelope is gone, the turntable moves a little by
  // itself: there is something to swipe.
  useEffect(() => {
    if (last.hinted || reducedMotion()) return;
    const timer = window.setInterval(() => {
      if (stage.current?.closest('[inert]')) return;
      window.clearInterval(timer);
      if (last.hinted) return;
      last.hinted = true;
      speed.current = 3.2;
      settle(target.current);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [settle]);

  const turn = (by: number) => {
    last.hinted = true;
    settle(target.current + by);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    swiped.current = false;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      from: position.current,
      at: performance.now(),
      lastX: event.clientX,
      moving: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const hold = drag.current;
    const card = stage.current;
    if (!hold || !card) return;
    const dx = event.clientX - hold.x;
    if (!hold.moving) {
      if (Math.abs(dx) < SLOP) return;
      if (Math.abs(dx) < Math.abs(event.clientY - hold.y)) {
        drag.current = undefined;
        return;
      }
      hold.moving = true;
      swiped.current = true;
      last.hinted = true;
      hold.from = position.current;
      hold.x = event.clientX;
      cancelAnimationFrame(frame.current);
      setLanded(false);
      card.setPointerCapture(event.pointerId);
      return;
    }
    const width = card.clientWidth * QUARTER_TURN || 1;
    const now = performance.now();
    const elapsed = Math.max(1, now - hold.at) / 1000;
    const instant = (hold.lastX - event.clientX) / width / elapsed;
    speed.current = speed.current * 0.5 + instant * 0.5;
    hold.at = now;
    hold.lastX = event.clientX;
    position.current = hold.from - dx / width;
    paint();
  };

  const onPointerEnd = () => {
    const hold = drag.current;
    drag.current = undefined;
    if (!hold?.moving) return;
    // The finger stopped before leaving: no throw.
    if (performance.now() - hold.at > 90) speed.current = 0;
    settle(landing(position.current, speed.current, target.current));
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (swiped.current) {
      event.preventDefault();
      event.stopPropagation();
      swiped.current = false;
      return;
    }
    // A tap on the bottle waiting on a side brings it to the front.
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (event.detail === 0 || y < 0.4 || (x > 0.24 && x < 0.76)) return;
    event.preventDefault();
    event.stopPropagation();
    turn(x < 0.5 ? -1 : 1);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') turn(1);
    else if (event.key === 'ArrowLeft') turn(-1);
    else return;
    event.preventDefault();
  };

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="Recettes"
      className="mx-auto flex w-full max-w-md flex-1 flex-col font-mono text-black"
      onKeyDown={onKeyDown}
    >
      <div
        ref={stage}
        data-part="turntable"
        className="relative min-h-62 flex-1 touch-pan-y [container-type:size] select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClick}
        onDragStart={(event) => event.preventDefault()}
      >
        {/* --foot: the part of the card under the bottle; --head: above it. */}
        <div
          className="absolute inset-0 [--foot:clamp(5.25rem,26cqh,11rem)] [--head:clamp(2.25rem,7.5cqh,3.5rem)]"
          style={vars({ '--u': '0.85px' })}
        >
          <Ticket />
          <div
            aria-hidden="true"
            className="absolute inset-0 overflow-clip perspective-[60rem]"
          >
            {SITE_RECIPES.map(({ slug, bottle }, i) => (
              <div
                key={slug}
                data-turn="bottle"
                data-recipe={i}
                className="absolute inset-x-0 bottom-[var(--foot)] flex h-[min(100cqh-var(--foot)-var(--head),125cqw)] origin-bottom justify-center will-change-transform"
              >
                <img
                  src={bottle}
                  width={486}
                  height={1575}
                  alt=""
                  draggable={false}
                  className="h-full w-auto max-w-none"
                />
              </div>
            ))}
          </div>
          <div aria-hidden="true">
            <span className="absolute top-3.5 left-4 text-caption">
              {recipe.volume}
            </span>
            {SITE_RECIPES.map(({ slug, name, tagline, degree, face }, i) => (
              <div key={slug}>
                <div
                  data-turn="words"
                  data-recipe={i}
                  className="absolute top-2.5 right-3"
                >
                  <Handwriting word={degree} />
                </div>
                <div
                  data-turn="face"
                  data-recipe={i}
                  className="absolute top-[14.5cqh] -right-1.5 w-[min(24cqw,21cqh)]"
                >
                  <Face
                    face={face}
                    alive={landed && i === active ? 'landed' : 'still'}
                  />
                </div>
                <div
                  data-turn="words"
                  data-recipe={i}
                  className="absolute inset-x-8 bottom-[calc(var(--foot)*0.7)] translate-y-1/2 text-center text-nav leading-none whitespace-nowrap uppercase"
                >
                  <span className="absolute inset-x-0 -translate-y-1/2">
                    {name}
                  </span>
                </div>
                <div
                  data-turn="words"
                  data-recipe={i}
                  className="absolute inset-x-4 bottom-[calc(var(--foot)*0.42)] text-center text-caption leading-none whitespace-nowrap"
                >
                  <span className="absolute inset-x-0 -translate-y-1/2">
                    {tagline}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Link
            to={`/recettes/${recipe.slug}`}
            aria-label={`${recipe.name}, ${recipe.degree}, ${recipe.tagline}`}
            draggable={false}
            className="absolute inset-0 z-30 outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        </div>
      </div>
      <div className="flex justify-center">
        {SITE_RECIPES.map(({ slug, name }, i) => (
          <button
            key={slug}
            type="button"
            aria-label={name}
            aria-current={i === active}
            onClick={() => turn(offset(i, target.current, COUNT))}
            className="group p-3 outline-none"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 14 14"
              className="block size-3.5 stroke-ink group-focus-visible:stroke-2"
            >
              <circle
                cx="7"
                cy="7"
                r="6"
                className={i === active ? 'fill-ink' : 'fill-none'}
              />
            </svg>
          </button>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { cn } from '../utils/cn';
import { vars } from '../utils/plan';
import { addScene, type SceneEntry, type Tone } from './engine';
import { seg } from './seg';

/** Less makes the whole page shorter to scroll. */
const PACE = 0.72;

export interface SceneProps {
  /** Shown on the side tab, as on the pages of the brandbook. */
  chapter: string;
  /** How many screens it takes to scroll through it, at a pace of 1. */
  screens: number;
  tone?: Tone;
  paint?: SceneEntry['paint'];
  className?: string;
  children: ReactNode;
}

/** A pinned screen that plays as the page is scrolled. */
export function Scene({
  chapter,
  screens,
  tone = 'paper',
  paint,
  className,
  children,
}: SceneProps) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!section.current) return;
    return addScene({
      node: section.current,
      chapter,
      tone,
      paint,
      p: 0,
      near: false,
    });
  }, [chapter, tone, paint]);

  return (
    <section
      ref={section}
      data-part="scene"
      className="b-scene"
      style={{ height: `${(1 + (screens - 1) * PACE) * 100}vh` }}
    >
      <div
        className={cn(
          'b-pin',
          tone === 'dark' ? 'b-dark' : 'b-paper',
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** A text whose words light up one after the other. */
export function Words({
  children,
  from,
  to,
  className,
}: {
  children: string;
  from: number;
  to: number;
  className?: string;
}) {
  const words = children.split(' ');
  return (
    <p className={cn('b-seg b-words', className)} style={seg(from, to)}>
      {words.map((word, i) => (
        <span
          key={`${i}-${word}`}
          style={vars({ '--i': i, '--n': words.length })}
        >
          {word}{' '}
        </span>
      ))}
    </p>
  );
}

const ROOT = '/images/marque/';

/** A photograph of the brandbook. */
export function Photo({
  name,
  alt = '',
  className,
  style,
}: {
  name: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <img
      src={`${ROOT}${name}.webp`}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={className}
      style={style}
    />
  );
}

/** A drawing of the brandbook in the colour of the text around it. */
export function Ink({
  name,
  ratio,
  className,
  style,
}: {
  name: string;
  /** Width over height. */
  ratio: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('b-ink-mask', className)}
      style={{
        aspectRatio: ratio,
        maskImage: `url(${ROOT}${name}.webp)`,
        ...style,
      }}
    />
  );
}

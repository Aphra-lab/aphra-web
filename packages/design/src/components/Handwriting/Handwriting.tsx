import type { CSSProperties } from 'react';

import { cn } from '../../utils/cn';
import { HANDWRITTEN, PEN_STROKES } from './words';

export type HandwrittenWord = keyof typeof HANDWRITTEN;
export type PenStroke = keyof typeof PEN_STROKES;

interface Drawing {
  width: number;
  height: number;
  d: string;
}

function Outline({
  drawing: { width, height, d },
  className,
  style,
}: {
  drawing: Drawing;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: `calc(${width} * var(--u, 1px))`, ...style }}
      className={cn(
        'pointer-events-none block h-auto max-w-none overflow-visible',
        className,
      )}
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

export interface HandwritingProps {
  word: HandwrittenWord;
  className?: string;
  style?: CSSProperties;
}

/**
 * A word in the brand's handwriting, drawn from the designer's outlines: it
 * looks the same on every address, with no font file to serve. It is drawn at
 * the plan's size; a page that scales the plan sets `--u`, one plan pixel.
 */
export function Handwriting({ word, ...props }: HandwritingProps) {
  return (
    <>
      <span className="sr-only">{word}</span>
      <Outline drawing={HANDWRITTEN[word]} {...props} />
    </>
  );
}

/** The pen strokes that circle the phone number and the mail address. */
export function PenCircle({
  stroke,
  ...props
}: {
  stroke: PenStroke;
  className?: string;
  style?: CSSProperties;
}) {
  return <Outline drawing={PEN_STROKES[stroke]} {...props} />;
}

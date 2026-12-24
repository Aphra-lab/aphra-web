import { cn } from '../../utils/cn';
import { ELLIPSES, type CircledLinkShape } from './ellipses';

export interface EllipseProps {
  shape: CircledLinkShape;
  /** `hover` draws it, as with a pen, when the `group` around it is reached. */
  reveal: 'always' | 'hover';
  /** It also draws itself now and then. */
  nudge?: boolean;
  /** Where it stands around the word. */
  className?: string;
}

const TURN = {
  1: '[--turn:2s]',
  2: '[--turn:6s]',
  3: '[--turn:10s]',
};

/** The pen ellipse around a link. The link is a positioned `group`. */
export function Ellipse({
  shape,
  reveal,
  nudge = false,
  className = '-inset-x-5 -inset-y-4',
}: EllipseProps) {
  return (
    // The mask turns around the word and uncovers the line as it goes.
    <span
      aria-hidden="true"
      data-part="ellipse"
      className={cn(
        'pointer-events-none absolute',
        reveal === 'hover' &&
          '[mask-image:conic-gradient(from_-70deg,black_var(--drawn),transparent_0)] transition-[--drawn] duration-500 ease-in-out group-hover:[--drawn:360deg] group-focus-visible:[--drawn:360deg] group-active:[--drawn:360deg] motion-reduce:transition-none',
        nudge &&
          'group-hover:animate-none group-focus-visible:animate-none motion-safe:animate-circle-itself motion-reduce:[--drawn:360deg]',
        nudge && TURN[shape],
        className,
      )}
    >
      <svg
        viewBox="0 0 130 40"
        preserveAspectRatio="none"
        className="absolute inset-2 size-[calc(100%-1rem)] overflow-visible"
      >
        <path
          d={ELLIPSES[shape]}
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-ink stroke-1 group-focus-visible:stroke-2"
        />
      </svg>
    </span>
  );
}

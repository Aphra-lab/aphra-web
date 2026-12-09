import { cn } from '../utils/cn';

export interface RingProps {
  filled?: boolean;
  className?: string;
}

/** A drawn circle: letter rings, marker dots and the custom cursor share it. */
export function Ring({ filled = false, className }: RingProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={cn('pointer-events-none', className)}
    >
      <circle
        cx={10}
        cy={10}
        r={9.5}
        vectorEffect="non-scaling-stroke"
        className={cn('stroke-ink', filled ? 'fill-ink' : 'fill-none')}
        strokeWidth={1}
      />
    </svg>
  );
}

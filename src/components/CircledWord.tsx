import { cn } from '../utils/cn';
import { Ring } from './Ring';

export interface CircledWordProps {
  children: string;
  as?: 'h1' | 'h2' | 'p';
  className?: string;
}

/** A title with each letter in its own ring, as in the site plan. */
export function CircledWord({
  children,
  as: Tag = 'h2',
  className,
}: CircledWordProps) {
  return (
    <Tag
      aria-label={children}
      className={cn('flex justify-center font-mono text-ink', className)}
    >
      {[...children.toUpperCase()].map((letter, i) => (
        <span
          key={`${letter}-${i}`}
          aria-hidden="true"
          className="relative flex size-[1.6em] items-center justify-center"
        >
          <Ring className="absolute inset-0 size-full" />
          {letter}
        </span>
      ))}
    </Tag>
  );
}

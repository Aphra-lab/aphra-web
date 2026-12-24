import { cn } from '../../utils/cn';
import { Ring } from './Ring';

export interface RingedWordProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
}

/** A title with each letter in its own ring. It is read as one word. */
export function RingedWord({
  children,
  as: Tag = 'h2',
  className,
}: RingedWordProps) {
  return (
    <Tag
      aria-label={children}
      className={cn('flex font-mono text-nav font-light text-black', className)}
    >
      {[...children.toUpperCase()].map((letter, i) => (
        <span
          key={`${letter}-${i}`}
          aria-hidden="true"
          className="relative flex size-[1.325em] items-center justify-center pt-[0.06em] leading-none"
        >
          <Ring className="absolute inset-0 size-full" />
          {letter}
        </span>
      ))}
    </Tag>
  );
}

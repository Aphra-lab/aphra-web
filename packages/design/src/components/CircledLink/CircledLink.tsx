import type { AnchorHTMLAttributes } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import { cn } from '../../utils/cn';
import { ELLIPSES } from './ellipses';
import type { CircledLinkShape } from './ellipses';

export type { CircledLinkShape };

export interface CircledLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
  shape?: CircledLinkShape;
  /** `hover` draws the ellipse, as with a pen, under the pointer or the focus. */
  reveal?: 'always' | 'hover';
  /**
   * The word jumps a little every few seconds, to show that it can be clicked.
   * Visitors who ask for less motion get the ellipse instead.
   */
  nudge?: boolean;
}

const NUDGE_DELAY = {
  1: '[animation-delay:1s]',
  2: '[animation-delay:1.4s]',
  3: '[animation-delay:1.8s]',
};

export function CircledLink({
  asChild = false,
  shape = 1,
  reveal = 'always',
  nudge = false,
  className,
  children,
  ...props
}: CircledLinkProps) {
  const Component = asChild ? Slot : 'a';

  return (
    <Component
      className={cn(
        'group relative inline-block text-ink outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink',
        nudge &&
          'motion-safe:animate-nudge hover:animate-none focus-visible:animate-none',
        // The words do not jump together.
        nudge && NUDGE_DELAY[shape],
        className,
      )}
      {...props}
    >
      <Slottable>{children}</Slottable>
      {/* The mask turns around the word and uncovers the line as it goes. */}
      <span
        aria-hidden="true"
        data-part="ellipse"
        className={cn(
          'pointer-events-none absolute -inset-x-5 -inset-y-4',
          reveal === 'hover' &&
            '[mask-image:conic-gradient(from_-70deg,black_var(--drawn),transparent_0)] transition-[--drawn] duration-500 ease-in-out group-hover:[--drawn:360deg] group-focus-visible:[--drawn:360deg] group-active:[--drawn:360deg] motion-reduce:transition-none',
          reveal === 'hover' && nudge && 'motion-reduce:[--drawn:360deg]',
        )}
      >
        <svg
          viewBox="0 0 130 40"
          preserveAspectRatio="none"
          className="absolute inset-x-2 inset-y-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] overflow-visible"
        >
          <path
            d={ELLIPSES[shape]}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-ink stroke-1 group-focus-visible:stroke-2"
          />
        </svg>
      </span>
    </Component>
  );
}

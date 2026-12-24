import type { AnchorHTMLAttributes } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import { cn } from '../../utils/cn';
import { onPointerReach } from '../../sound/onPointerReach';
import { Ellipse } from './Ellipse';
import type { CircledLinkShape } from './ellipses';

export type { CircledLinkShape };

export interface CircledLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
  shape?: CircledLinkShape;
  /** `hover` draws the ellipse, as with a pen, under the pointer or the focus. */
  reveal?: 'always' | 'hover';
  /**
   * The word jumps a little and circles itself now and then, to show that it
   * can be clicked.
   * Visitors who ask for less motion get the ellipse instead.
   */
  nudge?: boolean;
}

const NUDGE_DELAY = {
  1: '[--turn:2s]',
  2: '[--turn:6s]',
  3: '[--turn:10s]',
};

export function CircledLink({
  asChild = false,
  shape = 1,
  reveal = 'always',
  nudge = false,
  className,
  children,
  onPointerEnter,
  ...props
}: CircledLinkProps) {
  const Component = asChild ? Slot : 'a';

  return (
    <Component
      className={cn(
        'group relative inline-block text-ink outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink',
        nudge &&
          'motion-safe:animate-nudge hover:animate-none focus-visible:animate-none',
        // The words take turns.
        nudge && NUDGE_DELAY[shape],
        className,
      )}
      {...props}
      onPointerEnter={onPointerReach(
        reveal === 'hover' ? 'pen' : 'hover',
        onPointerEnter,
      )}
    >
      <Slottable>{children}</Slottable>
      <Ellipse shape={shape} reveal={reveal} nudge={nudge} />
    </Component>
  );
}

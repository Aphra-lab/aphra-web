import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import { onPointerReach } from '../../sound/onPointerReach';
import { cn } from '../../utils/cn';
import { Ellipse } from '../CircledLink/Ellipse';
import type { CircledLinkShape } from '../CircledLink/ellipses';

export interface MenuProps {
  id?: string;
  label?: string;
  children: ReactNode;
  className?: string;
}

/** The boxed list of pages that opens from the MENU button. */
export function Menu({ id, label = 'Menu', children, className }: MenuProps) {
  return (
    <nav
      id={id}
      aria-label={label}
      className={cn('border border-ink bg-paper', className)}
    >
      <ul>{children}</ul>
    </nav>
  );
}

const ROW =
  'block px-3 py-1.5 font-mono text-nav uppercase xl:px-[1.1875rem] xl:pt-[0.875rem] xl:pb-[0.71875rem] xl:text-title';

export interface MenuItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
  /** The pen ellipse drawn around the word under the pointer. */
  shape?: CircledLinkShape;
  /** A page that does not exist yet: shown, without a link. */
  disabled?: boolean;
}

export function MenuItem({
  asChild = false,
  shape = 1,
  disabled = false,
  className,
  children,
  onPointerEnter,
  ...props
}: MenuItemProps) {
  const Component = asChild ? Slot : 'a';

  return (
    <li className="overflow-x-clip border-b border-ink last:border-b-0">
      {disabled ? (
        <span
          aria-disabled="true"
          title="Page à venir"
          className={cn(ROW, 'text-ink/40', className)}
        >
          {children}
        </span>
      ) : (
        <Component
          className={cn(
            ROW,
            // The link is as wide as its word, for the ellipse; `before` makes
            // the whole row clickable.
            'group relative w-fit text-black outline-none before:absolute before:inset-y-0 before:left-0 before:w-60 aria-[current=page]:underline aria-[current=page]:underline-offset-4',
            className,
          )}
          {...props}
          onPointerEnter={onPointerReach('pen', onPointerEnter)}
        >
          <Slottable>{children}</Slottable>
          <Ellipse
            shape={shape}
            reveal="hover"
            className="-inset-x-2 -inset-y-1 xl:-inset-y-0.5"
          />
        </Component>
      )}
    </li>
  );
}

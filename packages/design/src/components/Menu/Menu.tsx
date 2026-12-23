import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { Slot } from '@radix-ui/react-slot';

import { cn } from '../../utils/cn';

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
  /** A page that does not exist yet: shown, without a link. */
  disabled?: boolean;
}

export function MenuItem({
  asChild = false,
  disabled = false,
  className,
  children,
  ...props
}: MenuItemProps) {
  const Component = asChild ? Slot : 'a';

  return (
    <li className="border-b border-ink last:border-b-0">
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
            'text-black outline-none hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper aria-[current=page]:underline aria-[current=page]:underline-offset-4',
            className,
          )}
          {...props}
        >
          {children}
        </Component>
      )}
    </li>
  );
}

import { cloneElement, type ReactElement, type ReactNode } from 'react';

import { cn } from '../../utils/cn';
import { BottleCounter } from '../BottleCounter/BottleCounter';
import { Logo } from '../Logo/Logo';
import { Text } from '../Text/Text';
import { TAGLINE } from './tagline';

export interface HeaderProps {
  menuOpen: boolean;
  onMenuToggle: () => void;
  bottlesSold?: number;
  /** The menu itself, shown beside the MENU button while `menuOpen`. */
  menu?: ReactNode;
  /** The id of the menu element, for `aria-controls`. */
  menuId?: string;
  /** A page title under the logo. Without it the tagline shows. */
  title?: string;
  /** An empty link to the home page; the logo is placed inside it. */
  home?: ReactElement;
  className?: string;
}

export function Header({
  menuOpen,
  onMenuToggle,
  bottlesSold,
  menu,
  menuId,
  title,
  home,
  className,
}: HeaderProps) {
  // The card of the envelope lands its own logo on this one (EnvelopeReveal).
  const logo = (
    <span data-part="header-logo" className="inline-flex">
      <Logo variant="wordmark" className="h-12 md:h-20" />
    </span>
  );

  return (
    <header
      className={cn(
        'grid grid-cols-[1fr_auto_1fr] items-start gap-4 pt-12',
        className,
      )}
    >
      <div className="relative justify-self-start pt-6 md:pt-10">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={onMenuToggle}
          className="font-mono text-nav text-ink outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          MENU
        </button>
        {menu && menuOpen && (
          <div className="absolute top-full left-0 z-30 mt-2 w-44 xl:top-4 xl:right-[calc(100%+1.25rem)] xl:left-auto xl:mt-0">
            {menu}
          </div>
        )}
      </div>
      <div className="flex flex-col items-center gap-4">
        {home ? cloneElement(home, undefined, logo) : logo}
        {title ? (
          <Text as="h1" variant="caption" className="text-center uppercase">
            {title}
          </Text>
        ) : (
          <Text variant="caption" className="text-center">
            {TAGLINE[0]}
            <br />
            {TAGLINE[1]}
          </Text>
        )}
      </div>
      <BottleCounter
        value={bottlesSold}
        className="justify-self-end pt-6 md:pt-10"
      />
    </header>
  );
}

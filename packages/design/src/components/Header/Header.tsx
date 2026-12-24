import { cloneElement, type ReactElement, type ReactNode } from 'react';

import { onPointerReach } from '../../sound/onPointerReach';
import { sounds } from '../../sound/sounds';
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
  const logo = (
    <Logo variant="wordmark" className="block h-14 md:h-[5.65rem]" />
  );

  return (
    <header
      className={cn(
        // From md up, the exact heights of the site plan (1920 x 1080).
        'grid grid-cols-[1fr_auto_1fr] items-start gap-4 pt-8 text-black md:h-[9.5625rem] md:gap-0 md:pt-0',
        className,
      )}
    >
      <div className="relative justify-self-start pt-4 md:pt-[3.375rem]">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onPointerEnter={onPointerReach('hover')}
          onClick={() => {
            sounds.play('paper');
            onMenuToggle();
          }}
          className="block font-mono text-sm text-black md:text-title outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          MENU
        </button>
        {menu && menuOpen && (
          <div className="absolute top-full left-0 z-30 mt-2 w-44 xl:top-[1.5625rem] xl:right-[calc(100%+2.875rem)] xl:left-auto xl:mt-0 xl:w-[14.9375rem]">
            {menu}
          </div>
        )}
      </div>
      <div className="relative flex flex-col items-center gap-4 md:right-0.5 md:pt-[1.075rem]">
        {home ? cloneElement(home, undefined, logo) : logo}
        {title ? (
          <h1 className="text-center font-mono text-nav whitespace-nowrap uppercase md:absolute md:top-[8.09375rem] md:text-title">
            {title}
          </h1>
        ) : (
          <Text
            variant="caption"
            className="text-center whitespace-nowrap md:absolute md:top-[7.25rem]"
          >
            {TAGLINE[0]}
            <br />
            {TAGLINE[1]}
          </Text>
        )}
      </div>
      <BottleCounter
        value={bottlesSold}
        className="justify-self-end pt-4 text-sm text-black md:pt-[3.375rem] md:text-title"
      />
    </header>
  );
}

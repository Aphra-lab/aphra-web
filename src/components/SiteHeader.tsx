import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

import { BottleCounter, Logo, Text } from '@aphralab/design';

import { BOTTLES_SOLD, MENU_ITEMS } from '../content/site';
import { cn } from '../utils/cn';

const FOCUS =
  'outline-none focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ink';

export interface SiteHeaderProps {
  title?: string;
  titleTo?: string;
}

export function SiteHeader({ title, titleTo }: SiteHeaderProps) {
  const { pathname } = useLocation();
  // The menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpenOn(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <header className="mx-auto flex w-full max-w-letter flex-col items-center gap-6 px-4 pt-8 md:pt-10">
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4 md:px-10">
        <div ref={root} className="relative justify-self-start">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen(!open)}
            className={cn('font-mono text-nav text-ink uppercase', FOCUS)}
          >
            Menu
          </button>
          <nav
            id={menuId}
            aria-label="Menu"
            hidden={!open}
            className="absolute top-8 left-0 z-30 w-44 border border-ink bg-paper lg:top-[-0.75rem] lg:right-[calc(100%+1.5rem)] lg:left-auto"
          >
            <ul>
              {MENU_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className="border-b border-ink last:border-b-0"
                >
                  {item.to ? (
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'block px-3 py-1.5 font-mono text-nav text-ink uppercase hover:bg-ink hover:text-paper',
                          isActive && 'underline underline-offset-4',
                          FOCUS,
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ) : (
                    <span
                      aria-disabled="true"
                      title="Page à venir"
                      className="block px-3 py-1.5 font-mono text-nav text-ink/40 uppercase"
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <Link to="/" aria-label="Aphra, accueil" className={FOCUS}>
          <Logo className="h-10 md:h-12" />
        </Link>
        <BottleCounter value={BOTTLES_SOLD} className="justify-self-end" />
      </div>
      {title &&
        (titleTo ? (
          <Link
            to={titleTo}
            className={cn('font-mono text-caption text-ink uppercase', FOCUS)}
          >
            {title}
          </Link>
        ) : (
          <Text as="h1" variant="caption" className="text-ink uppercase">
            {title}
          </Text>
        ))}
    </header>
  );
}

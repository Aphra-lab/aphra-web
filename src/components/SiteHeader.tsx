import { useEffect, useId, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

import { Header, Menu, MenuItem } from '@aphralab/design';

import { MENU_ITEMS } from '../content/site';
import { useBottlesSold } from '../hooks/useBottlesSold';

const SHAPES = [1, 2, 3] as const;

export interface SiteHeaderProps {
  /** The page title under the logo. The home page shows the tagline. */
  title?: string;
  className?: string;
}

/** The kit header and menu, wired to the site's routes. */
export function SiteHeader({ title, className }: SiteHeaderProps) {
  const bottlesSold = useBottlesSold();
  const { pathname } = useLocation();
  // The menu belongs to the page it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest('nav, button[aria-expanded]')) setOpenOn(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div className={className}>
      <Header
        menuOpen={open}
        onMenuToggle={() => setOpenOn(open ? null : pathname)}
        menuId={menuId}
        bottlesSold={bottlesSold}
        title={title}
        home={<Link to="/" aria-label="Aphra, accueil" />}
        menu={
          <Menu id={menuId}>
            {MENU_ITEMS.map((item, i) =>
              item.to ? (
                <MenuItem
                  key={item.label}
                  asChild
                  shape={SHAPES[i % SHAPES.length]}
                >
                  <NavLink to={item.to} end={item.to === '/'}>
                    {item.label}
                  </NavLink>
                </MenuItem>
              ) : (
                <MenuItem key={item.label} disabled>
                  {item.label}
                </MenuItem>
              ),
            )}
          </Menu>
        }
      />
    </div>
  );
}

import type { ReactNode } from 'react';

import { HealthWarning, Typewriter } from '@aphralab/design';

import { cn } from '../utils/cn';
import { vars } from '../utils/plan';
import { SiteHeader } from './SiteHeader';

export interface PageShellProps {
  title: string;
  children: ReactNode;
  /** Height of the body on the site plan, header left out. */
  height: number;
  /** Plan width that must fit the window. Less than 1920 keeps text larger. */
  fit?: number;
  /**
   * The page never scrolls: the plan's screen also shrinks with the height of
   * the window, and below xl the body takes the height that is left.
   */
  oneScreen?: boolean;
  /**
   * What comes after the plan's screen, in the normal flow. On one screen it
   * must be 2.5rem high.
   */
  after?: ReactNode;
  className?: string;
}

/** An inner page: the kit header with the page title, then a plan screen. */
export function PageShell({
  title,
  children,
  height,
  fit = 1920,
  after,
  oneScreen = false,
  className,
}: PageShellProps) {
  return (
    <div
      className={cn(
        'flex flex-col overflow-x-clip bg-paper text-black',
        oneScreen ? 'h-dvh min-h-fit' : 'min-h-screen',
      )}
    >
      <SiteHeader
        title={title}
        className="mx-auto w-full max-w-letter px-4 md:px-[4.6875rem]"
      />
      <main className={cn('w-full flex-1', oneScreen && 'flex flex-col')}>
        <Typewriter>
          <div
            className={cn(
              'plan px-4 md:px-12 xl:p-0',
              oneScreen ? 'py-2' : 'py-12',
              className,
            )}
            style={vars({
              '--h': height,
              '--fit': fit,
              ...(oneScreen && {
                '--tall': height,
                '--after': after ? '2.5rem' : '0px',
              }),
            })}
          >
            {children}
          </div>
          {after}
        </Typewriter>
      </main>
      <footer className={cn('px-4 md:px-12', oneScreen ? 'py-4' : 'pt-6 pb-8')}>
        <HealthWarning className="text-center" />
      </footer>
    </div>
  );
}

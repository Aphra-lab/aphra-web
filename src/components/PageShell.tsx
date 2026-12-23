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
  /** What comes after the plan's screen, in the normal flow. */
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
  className,
}: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-paper text-black">
      <SiteHeader
        title={title}
        className="mx-auto w-full max-w-letter px-4 md:px-[4.6875rem]"
      />
      <main className="w-full flex-1">
        <Typewriter>
          <div
            className={cn('plan px-4 py-12 md:px-12 xl:p-0', className)}
            style={vars({ '--h': height, '--fit': fit })}
          >
            {children}
          </div>
          {after}
        </Typewriter>
      </main>
      <footer className="px-4 pt-6 pb-8 md:px-12">
        <HealthWarning className="text-center" />
      </footer>
    </div>
  );
}

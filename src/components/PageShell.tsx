import type { ReactNode } from 'react';

import { HealthWarning } from '@aphralab/design';

import { cn } from '../utils/cn';
import { SiteHeader } from './SiteHeader';

export interface PageShellProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/** An inner page: the kit header with the page title, then a wide body. */
export function PageShell({ title, children, className }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader
        title={title}
        className="mx-auto w-full max-w-letter px-4 md:px-20"
      />
      <main
        className={cn(
          'mx-auto w-full max-w-[90rem] flex-1 px-4 py-12 md:px-12',
          className,
        )}
      >
        {children}
      </main>
      <footer className="px-4 pb-8 md:px-12">
        <HealthWarning className="text-center" />
      </footer>
    </div>
  );
}

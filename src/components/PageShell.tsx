import type { ReactNode } from 'react';

import { HealthWarning } from '@aphralab/design';

import { cn } from '../utils/cn';
import { SiteHeader, type SiteHeaderProps } from './SiteHeader';

export interface PageShellProps extends SiteHeaderProps {
  children: ReactNode;
  className?: string;
}

export function PageShell({
  title,
  titleTo,
  children,
  className,
}: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader title={title} titleTo={titleTo} />
      <main
        className={cn(
          'mx-auto w-full max-w-[90rem] flex-1 px-4 py-10 md:px-12',
          className,
        )}
      >
        {children}
      </main>
      <footer className="px-4 pb-6 md:px-12">
        <HealthWarning className="text-center" />
      </footer>
    </div>
  );
}

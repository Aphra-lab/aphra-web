import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';
import { HealthWarning } from '../HealthWarning/HealthWarning';
import { Typewriter } from '../Typewriter/Typewriter';

export interface LetterPageProps {
  header?: ReactNode;
  children: ReactNode;
  signOff?: ReactNode;
  address?: ReactNode;
  className?: string;
}

const TEXT = 'w-full font-mono text-body text-black';

export function LetterPage({
  header,
  children,
  signOff,
  address,
  className,
}: LetterPageProps) {
  return (
    <div className={cn('min-h-screen bg-paper text-ink', className)}>
      {/* The sheet that comes out of the envelope is a copy of this column (EnvelopeReveal). */}
      <div
        data-part="letter-sheet"
        className="mx-4 flex min-h-screen flex-col border-x border-ink px-4 md:mx-auto md:max-w-letter md:px-[4.6875rem]"
      >
        {header}
        <Typewriter>
          {/* First line, gaps and sign-off sit where the site plan has them. */}
          <main
            className={cn(
              TEXT,
              'max-w-measure space-y-[1lh] pt-16 md:pt-[6.9375rem]',
            )}
          >
            {children}
          </main>
          {signOff && <div className={cn(TEXT, 'mt-[0.91rem]')}>{signOff}</div>}
          {address && (
            <address
              className={cn(TEXT, 'mt-14 pl-1.5 not-italic md:mt-[3.4875rem]')}
            >
              {address}
            </address>
          )}
        </Typewriter>
        <footer className={cn(TEXT, 'mt-auto max-w-measure pt-16 pb-8')}>
          <HealthWarning />
        </footer>
      </div>
    </div>
  );
}

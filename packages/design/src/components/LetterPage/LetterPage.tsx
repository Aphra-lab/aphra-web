import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';
import { HealthWarning } from '../HealthWarning/HealthWarning';
import { Typewriter } from '../Typewriter/Typewriter';

export interface LetterPageProps {
  header?: ReactNode;
  children: ReactNode;
  signOff?: ReactNode;
  address?: ReactNode;
  /**
   * Fills the height left under the address on tablets; phones leave it out.
   * Its content must adapt to it.
   */
  pictures?: ReactNode;
  /**
   * The letter never scrolls: it takes the height of the window. The page then
   * sets `--letter-size` (text) and `--letter-gap` (one pixel of the plan's
   * gaps), which shrink with the window.
   */
  oneScreen?: boolean;
  className?: string;
}

const TEXT =
  'w-full shrink-0 font-mono text-[length:var(--letter-size,var(--text-body))]/[1.1675] text-black';

export function LetterPage({
  header,
  children,
  signOff,
  address,
  pictures,
  oneScreen = false,
  className,
}: LetterPageProps) {
  return (
    <div
      className={cn(
        'bg-paper text-ink',
        oneScreen ? 'h-dvh min-h-fit' : 'min-h-screen',
        className,
      )}
    >
      {/* The sheet that comes out of the envelope is a copy of this column (EnvelopeReveal). */}
      <div
        data-part="letter-sheet"
        className={cn(
          // Phones have neither the two rules nor the pictures: only the letter.
          'flex flex-col border-ink px-6 md:mx-auto md:border-x md:max-w-letter md:px-[4.6875rem]',
          oneScreen ? 'h-full min-h-fit' : 'min-h-screen',
        )}
      >
        {header}
        <Typewriter>
          {/* First line, gaps and sign-off sit where the site plan has them. */}
          <main
            className={cn(
              TEXT,
              'max-w-measure space-y-[1lh] pt-[calc(64*var(--letter-gap,1px))] md:pt-[calc(111*var(--letter-gap,1px))]',
            )}
          >
            {children}
          </main>
          {signOff && (
            <div className={cn(TEXT, 'mt-[calc(34.4*var(--letter-gap,1px))]')}>
              {signOff}
            </div>
          )}
          {address && (
            <address
              className={cn(
                TEXT,
                '-mt-[3lh] not-italic md:mt-[calc(55.8*var(--letter-gap,1px))] md:pl-1.5',
              )}
            >
              {address}
            </address>
          )}
          {pictures && (
            <div className="relative mt-4 hidden min-h-10 flex-1 md:block xl:hidden">
              {pictures}
            </div>
          )}
        </Typewriter>
        <footer
          className={cn(
            'mt-auto w-full max-w-measure shrink-0 font-mono text-body',
            oneScreen ? 'pt-3 pb-4' : 'pt-16 pb-8',
          )}
        >
          <HealthWarning />
        </footer>
      </div>
    </div>
  );
}

import { Logomark, type LogomarkFace } from '@aphralab/design';

import { cn } from '../utils/cn';

export interface FaceProps {
  face: LogomarkFace;
  /** Sets the diameter of the moon, for example `size-14`. */
  className?: string;
}

/**
 * A moon face of the kit, cropped to the moon itself and laid on a paper
 * disc so it can sit across a border, as on the site plan.
 */
export function Face({ face, className }: FaceProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none inline-block', className)}
    >
      <span className="relative block size-full overflow-hidden">
        <svg viewBox="0 0 20 20" className="absolute inset-0 size-full">
          <circle cx={10} cy={10} r={10} className="fill-paper" />
        </svg>
        {/* The moon is about half the mark's height, centred in it. */}
        <Logomark
          face={face}
          decorative
          className="absolute top-1/2 left-1/2 h-[200%] -translate-1/2 text-ink"
        />
      </span>
    </span>
  );
}

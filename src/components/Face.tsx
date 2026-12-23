import type { CSSProperties } from 'react';

import { FACES, type FaceName } from '../content/faces';
import { cn } from '../utils/cn';

export interface FaceProps {
  face: FaceName;
  /** Sets the diameter of the moon, for example `w-14`. */
  className?: string;
  style?: CSSProperties;
}

/** A moon face of the site plan. It leans and lets lines show through, as there. */
export function Face({ face, className, style }: FaceProps) {
  return (
    <img
      {...FACES[face]}
      alt=""
      style={style}
      className={cn('pointer-events-none -rotate-9', className)}
    />
  );
}

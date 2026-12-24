import type { CSSProperties } from 'react';

import { FACES, type FaceName } from '../content/faces';
import { cn } from '../utils/cn';

/** Under the tongue of `langue`, the animated frames are 48 px taller. */
const FRAME_MARGIN = 48;

export interface FaceProps {
  face: FaceName;
  /**
   * `hover` plays the face when the `group` around it is reached; without a
   * mouse it plays now and then. `sometimes` always plays now and then.
   */
  alive?: 'hover' | 'sometimes';
  /** Sets the diameter of the moon, for example `w-14`. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A moon face of the site plan. It leans and lets lines show through, as there.
 * Alive, it blinks, winks, gapes or wags its tongue: 16 frames made by bending
 * Clément's engraving (scripts/animate-faces.py), in one strip.
 */
export function Face({ face, alive, className, style }: FaceProps) {
  const { src, width, height } = FACES[face];
  if (!alive)
    return (
      <img
        src={src}
        width={width}
        height={height}
        alt=""
        style={style}
        className={cn('pointer-events-none -rotate-9', className)}
      />
    );

  const onHover = alive === 'hover';
  return (
    <span
      style={style}
      className={cn(
        'pointer-events-none relative block -rotate-9 transition-transform duration-500 ease-out',
        onHover &&
          'motion-safe:group-hover:scale-112 motion-safe:group-hover:-rotate-3 motion-safe:group-focus-visible:scale-112',
        className,
      )}
    >
      <img
        src={src}
        width={width}
        height={height}
        alt=""
        className={cn(
          'block h-auto w-full',
          onHover
            ? 'motion-safe:group-hover:opacity-0 motion-safe:group-focus-visible:opacity-0 motion-safe:[@media(hover:none)]:opacity-0'
            : 'motion-safe:opacity-0',
        )}
      />
      <span
        aria-hidden="true"
        data-part="alive"
        style={{
          backgroundImage: `url(${src.replace('.webp', '-anime.webp')})`,
          aspectRatio: width / (height + FRAME_MARGIN),
        }}
        className={cn(
          'absolute inset-x-0 top-0 block bg-size-[1600%_100%] motion-reduce:hidden',
          onHover
            ? 'opacity-0 group-hover:animate-face group-hover:opacity-100 group-focus-visible:animate-face group-focus-visible:opacity-100 [@media(hover:none)]:animate-face-sometimes [@media(hover:none)]:opacity-100'
            : 'animate-face-sometimes',
        )}
      />
    </span>
  );
}

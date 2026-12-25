import { useEffect, useState, type CSSProperties } from 'react';

import { FACES, type FaceName } from '../content/faces';
import { cn } from '../utils/cn';

/** Under the tongue of `langue`, the animated frames are 48 px taller. */
const FRAME_MARGIN = 48;

/** When the still drawing leaves its place to the frames. */
const STILL = {
  hover:
    'motion-safe:group-hover:opacity-0 motion-safe:group-focus-visible:opacity-0 motion-safe:[@media(hover:none)]:opacity-0',
  sometimes: 'motion-safe:opacity-0',
  landed: 'motion-safe:opacity-0',
  still: '',
};

const FRAMES = {
  hover:
    'opacity-0 group-hover:animate-face group-hover:opacity-100 group-focus-visible:animate-face group-focus-visible:opacity-100 [@media(hover:none)]:animate-face-sometimes [@media(hover:none)]:opacity-100',
  sometimes: 'animate-face-sometimes',
  landed: 'animate-face-landed',
  still: 'opacity-0',
};

export interface FaceProps {
  face: FaceName;
  /**
   * `hover` plays the face when the `group` around it is reached; without a
   * mouse it plays now and then. `sometimes` always plays now and then.
   * `landed` plays at once, then now and then; `still` waits for it, with its
   * frames ready.
   */
  alive?: 'hover' | 'sometimes' | 'landed' | 'still';
  /** Sets the diameter of the moon, for example `w-14`. */
  className?: string;
  style?: CSSProperties;
}

/** Whether an image has arrived. */
function useLoaded(src: string | undefined) {
  const [loaded, setLoaded] = useState<string>();
  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.onload = () => {
      setLoaded(src);
    };
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);
  return src !== undefined && loaded === src;
}

/**
 * A moon face of the site plan. It leans and lets lines show through, as there.
 * Alive, it blinks, winks, gapes or wags its tongue: 16 frames made by bending
 * Clément's engraving (scripts/animate-faces.py), in one strip.
 */
export function Face({ face, alive, className, style }: FaceProps) {
  const { src, width, height } = FACES[face];
  const frames = src.replace('.webp', '-anime.webp');
  const loaded = useLoaded(alive ? frames : undefined);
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

  // The drawing stays until its frames are there: never a hole in the card.
  const shown = loaded ? alive : 'still';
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
        className={cn('block h-auto w-full', STILL[shown])}
      />
      <span
        aria-hidden="true"
        data-part="alive"
        style={{
          backgroundImage: `url(${frames})`,
          aspectRatio: width / (height + FRAME_MARGIN),
        }}
        className={cn(
          'absolute inset-x-0 top-0 block bg-size-[1600%_100%] motion-reduce:hidden',
          FRAMES[shown],
        )}
      />
    </span>
  );
}

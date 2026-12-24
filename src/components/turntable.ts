/** How far recipe `i` stands from the front, in quarter turns, from -2 to 2. */
export function offset(i: number, position: number, count: number) {
  const d = (((i - position) % count) + count) % count;
  return d >= count / 2 ? d - count : d;
}

/** The recipe in front. */
export function front(position: number, count: number) {
  return ((Math.round(position) % count) + count) % count;
}

/**
 * Where a bottle stands on the turntable: in front it is whole and in colour,
 * on the sides it is small, grey and turned away, behind it is hidden.
 */
export function bottleStyle(d: number) {
  const angle = (d * Math.PI) / 2;
  const depth = Math.cos(angle);
  const scale = depth >= 0 ? 0.52 + 0.48 * depth : 0.52 + 0.14 * depth;
  const opacity =
    depth >= 0 ? 0.5 + 0.5 * depth : Math.max(0, 0.5 + 0.9 * depth);
  return {
    transform: `translate(${(Math.sin(angle) * 38).toFixed(3)}cqw, ${((depth - 1) * 2.5).toFixed(3)}cqh) scale(${scale.toFixed(4)}) rotateY(${(d * -32).toFixed(2)}deg)`,
    opacity: opacity.toFixed(3),
    filter: `grayscale(${Math.min(1, Math.abs(d) * 1.4).toFixed(3)})`,
    zIndex: String(Math.round((depth + 1) * 10)),
  };
}

/** The face spins like a coin: the next one shows once it is edge on. */
export function faceStyle(d: number) {
  const seen = Math.abs(d) < 0.5;
  return {
    transform: `scaleX(${seen ? Math.cos(d * Math.PI).toFixed(4) : '0'})`,
    opacity: seen ? '1' : '0',
  };
}

/** The words slide a little and change halfway. */
export function wordsStyle(d: number) {
  return {
    transform: `translateX(${(d * 28).toFixed(2)}px)`,
    opacity: Math.max(0, 1 - Math.abs(d) * 2.2).toFixed(3),
  };
}

/** Where the turntable stops when the finger leaves it at `speed` turns/s. */
export function landing(position: number, speed: number, from: number) {
  const target = Math.round(position + speed * 0.16);
  // One swipe, one bottle; a long drag may pass more.
  const reach = Math.max(1, Math.round(Math.abs(position - from)));
  return Math.min(from + reach, Math.max(from - reach, target));
}

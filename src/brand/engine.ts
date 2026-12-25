/**
 * One clock for the whole page. Every scene is a tall section whose content is
 * pinned; how far it has been scrolled, 0 to 1, is written on it as `--p`, and
 * src/brand/brand.css draws everything from there. The value follows the
 * scroll with a little inertia, so that a mouse wheel does not jerk.
 */
export type Tone = 'paper' | 'dark';

export interface SceneEntry {
  node: HTMLElement;
  chapter: string;
  tone: Tone;
  /** For what CSS cannot draw alone. */
  paint?: (p: number, node: HTMLElement) => void;
  p: number;
  near: boolean;
}

const scenes = new Set<SceneEntry>();
const watchers = new Set<(scene: SceneEntry) => void>();
let frame = 0;
let before = 0;
let current: SceneEntry | undefined;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const calm = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function write(scene: SceneEntry) {
  scene.node.style.setProperty('--p', scene.p.toFixed(4));
  scene.paint?.(scene.p, scene.node);
}

function tick(now: number) {
  frame = requestAnimationFrame(tick);
  const height = window.innerHeight;
  // Same feel at 60 and 120 images a second.
  const follow = calm() ? 1 : 1 - Math.exp(-Math.min(64, now - before) / 90);
  before = now;
  let seen: SceneEntry | undefined;
  for (const scene of scenes) {
    const box = scene.node.getBoundingClientRect();
    if (box.top <= height / 2 && box.bottom > height / 2) seen = scene;
    const near = box.bottom > -height / 2 && box.top < height * 1.5;
    const arrives = near && !scene.near;
    scene.near = near;
    if (!near) continue;
    const span = box.height - height;
    const target = clamp(span > 1 ? -box.top / span : 0);
    if (!arrives && target === scene.p) continue;
    const next = scene.p + (target - scene.p) * follow;
    scene.p = arrives || Math.abs(target - next) < 0.0005 ? target : next;
    write(scene);
  }
  if (seen && seen !== current) {
    current = seen;
    for (const watcher of watchers) watcher(seen);
  }
  loop();
}

/**
 * The last scene ends on the very picture the first one starts with. Once it is
 * there, the page goes back to its top, and nobody sees it: the brandbook goes
 * on for ever.
 */
function loop() {
  if (calm() || scenes.size < 2) return;
  const ordered = [...scenes];
  const [first] = ordered;
  const last = ordered[ordered.length - 1];
  const end = document.documentElement.scrollHeight - window.innerHeight;
  if (end < 100 || window.scrollY < end - 2 || last.p < 0.998) return;
  first.p = 0;
  first.near = true;
  write(first);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function addScene(scene: SceneEntry) {
  scenes.add(scene);
  write(scene);
  if (scenes.size === 1) {
    before = performance.now();
    frame = requestAnimationFrame(tick);
  }
  return () => {
    scenes.delete(scene);
    if (scenes.size > 0) return;
    cancelAnimationFrame(frame);
    current = undefined;
  };
}

export function watchScene(watcher: (scene: SceneEntry) => void) {
  watchers.add(watcher);
  return () => {
    watchers.delete(watcher);
  };
}

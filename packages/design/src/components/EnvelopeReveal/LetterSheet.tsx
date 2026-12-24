import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { sheetHeight, type Slice } from './slice';

/**
 * An A4 sheet that shows a still copy of the page's letter column, at the size
 * it has on the page. Whoever places it scales it. It is a picture: nothing in
 * it can be read aloud, focused or clicked.
 */
export function LetterSheet({
  page,
  slice,
}: {
  page: HTMLElement;
  slice: Slice;
}) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = holder.current;
    if (!target) return;
    target.replaceChildren(
      ...Array.from(page.childNodes, (node) => node.cloneNode(true)),
    );
    for (const element of target.querySelectorAll('[id]'))
      element.removeAttribute('id');
    // Only the letter itself is on the sheet: what the page shows beside or
    // across its column (photos) comes later, with the rest of the page.
    const column = target.querySelector('[data-part="letter-sheet"]');
    for (let node = column; node && node !== target; node = node.parentElement)
      for (const sibling of node.parentElement?.children ?? [])
        if (sibling !== node && sibling instanceof HTMLElement)
          sibling.style.visibility = 'hidden';
    // The sheet comes out with its heading only: the text is typed on the page.
    for (const footer of target.querySelectorAll<HTMLElement>('footer'))
      footer.style.visibility = 'hidden';
    return () => target.replaceChildren();
  }, [page]);

  return (
    <div
      data-part="letter"
      aria-hidden="true"
      inert
      className="overflow-hidden bg-paper"
      style={{ width: slice.width, height: sheetHeight(slice) }}
    >
      <div
        ref={holder}
        style={{
          width: slice.page,
          transform: `translateX(${-slice.left}px)`,
        }}
      />
    </div>
  );
}

/** Scales content laid out `width` px wide to the width of its parent. */
export function FitWidth({
  width,
  children,
}: {
  width: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const fit = () => setScale(parent.clientWidth / width);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [width]);

  return (
    <div
      ref={ref}
      className="origin-top-left"
      style={{ width, transform: `scale(${scale})` }}
    >
      {children}
    </div>
  );
}

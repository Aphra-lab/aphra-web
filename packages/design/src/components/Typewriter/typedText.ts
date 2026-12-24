export interface TypedText {
  /** How many strikes it takes to type everything. */
  length: number;
  /** Lets the frames and lines show; every strike is still hidden. */
  start: () => void;
  /** Shows the first `count` strikes. */
  show: (count: number) => void;
  /** Puts the original text back, all of it visible. */
  restore: () => void;
}

/**
 * Hides every letter and picture under `root` without moving anything. Each
 * letter, and each picture, is one strike, in reading order.
 */
export function hideText(root: HTMLElement): TypedText {
  const strikes: (HTMLElement | SVGElement)[] = [];
  const swaps: { text: Text; letters: HTMLElement }[] = [];
  const pictures: (HTMLElement | SVGElement)[] = [];

  const visit = (node: Node) => {
    if (node instanceof SVGElement || node instanceof HTMLImageElement) {
      pictures.push(node);
      strikes.push(node);
    } else if (node instanceof Text) {
      if (!node.data.trim()) return;
      const letters = document.createElement('span');
      for (const letter of node.data) {
        const span = document.createElement('span');
        span.textContent = letter;
        letters.append(span);
        strikes.push(span);
      }
      swaps.push({ text: node, letters });
    } else for (const child of Array.from(node.childNodes)) visit(child);
  };
  visit(root);

  for (const { text, letters } of swaps) text.replaceWith(letters);
  for (const strike of strikes) strike.style.visibility = 'hidden';
  root.style.visibility = 'hidden';

  let shown = 0;
  return {
    length: strikes.length,
    start() {
      root.style.visibility = '';
    },
    show(count) {
      for (; shown < Math.min(count, strikes.length); shown++)
        strikes[shown].style.visibility = '';
    },
    restore() {
      root.style.visibility = '';
      for (const picture of pictures) picture.style.visibility = '';
      for (const { text, letters } of swaps)
        if (letters.isConnected) letters.replaceWith(text);
    },
  };
}

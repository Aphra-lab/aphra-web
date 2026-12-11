const A4 = 297 / 210;
const LETTER_WIDTH = 738; // --container-letter, for pages without a LetterPage
const MARGIN = 16;

/** The strip of the page that the sheet shows: the letter column, at full size. */
export interface Slice {
  left: number;
  width: number;
  /** The width the page is laid out at. */
  page: number;
}

export function sheetHeight(slice: Slice) {
  return slice.width * A4;
}

/** Finds the letter column of the page, or its centre strip when it has none. */
export function letterSlice(page: HTMLElement): Slice | undefined {
  const pageWidth = page.clientWidth;
  if (pageWidth <= 0) return undefined;
  const column = page.querySelector<HTMLElement>('[data-part="letter-sheet"]');
  if (column && column.clientWidth > 0) {
    const left =
      column.getBoundingClientRect().left -
      page.getBoundingClientRect().left +
      column.clientLeft;
    return { left, width: column.clientWidth, page: pageWidth };
  }
  const width = Math.min(LETTER_WIDTH, pageWidth - 2 * MARGIN);
  return { left: (pageWidth - width) / 2, width, page: pageWidth };
}

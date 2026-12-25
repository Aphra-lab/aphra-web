import { render } from '@testing-library/react';

import {
  FitWidth,
  LetterSheet,
} from '../../src/components/EnvelopeReveal/LetterSheet';
import { letterSlice } from '../../src/components/EnvelopeReveal/slice';

function size(element: Element, values: Record<string, number>) {
  for (const [key, value] of Object.entries(values))
    Object.defineProperty(element, key, { value, configurable: true });
}

function pageWithColumn() {
  const page = document.createElement('div');
  page.innerHTML =
    '<div class="home"><div class="letter-page"><div data-part="letter-sheet">La lettre</div></div><img class="photo" alt="" /></div>';
  size(page, { clientWidth: 1440 });
  page.getBoundingClientRect = () => ({ left: 0 }) as DOMRect;
  const column = page.querySelector('[data-part="letter-sheet"]');
  if (!column) throw new Error('column not found');
  size(column, { clientWidth: 736, clientLeft: 1 });
  column.getBoundingClientRect = () => ({ left: 351 }) as DOMRect;
  return page;
}

describe('letterSlice', () => {
  it('takes the letter column, inside its two lines', () => {
    expect(letterSlice(pageWithColumn())).toEqual({
      left: 352,
      width: 736,
      page: 1440,
    });
  });

  it('takes the centre strip of a page that has no letter column', () => {
    const wide = document.createElement('div');
    size(wide, { clientWidth: 1440 });
    expect(letterSlice(wide)).toEqual({ left: 351, width: 738, page: 1440 });

    const phone = document.createElement('div');
    size(phone, { clientWidth: 390 });
    expect(letterSlice(phone)).toEqual({ left: 16, width: 358, page: 390 });
  });

  it('gives nothing for a page that is not laid out', () => {
    expect(letterSlice(document.createElement('div'))).toBeUndefined();
  });
});

describe('LetterSheet', () => {
  it('shows only the letter: what lies beside its column is hidden', () => {
    const page = pageWithColumn();
    const { container } = render(
      <LetterSheet page={page} slice={{ left: 352, width: 736, page: 1440 }} />,
    );

    const sheet = container.querySelector('[data-part="letter"]');
    expect(sheet).toHaveTextContent('La lettre');
    expect(sheet?.querySelector<HTMLElement>('.photo')?.style.visibility).toBe(
      'hidden',
    );
    expect(
      sheet?.querySelector<HTMLElement>('.letter-page')?.style.visibility,
    ).toBe('');
    // The page itself is untouched.
    expect(page.querySelector<HTMLElement>('.photo')?.style.visibility).toBe(
      '',
    );
  });
});

describe('FitWidth', () => {
  it('scales its content to the width of its parent', () => {
    const parent = document.createElement('div');
    size(parent, { clientWidth: 369 });
    document.body.append(parent);

    render(<FitWidth width={738}>lettre</FitWidth>, { container: parent });

    const scaled = parent.firstElementChild as HTMLElement;
    expect(scaled.style.width).toBe('738px');
    expect(scaled.style.transform).toBe('scale(0.5)');
    parent.remove();
  });
});

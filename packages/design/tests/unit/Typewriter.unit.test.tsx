import { act, fireEvent, render, screen } from '@testing-library/react';

import { Typewriter } from '@aphralab/design';

import {
  ArrivalContext,
  type Arrival,
} from '../../src/components/Typewriter/arrival';
import {
  LETTER_MS,
  TYPING_DELAY_MS,
} from '../../src/components/Typewriter/Typewriter';

function reduceMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce, media: query })),
  );
}

function letter(arrival: Arrival) {
  return (
    <ArrivalContext value={arrival}>
      <Typewriter>
        <p data-testid="text">Bienvenue</p>
        <img alt="Livre" />
      </Typewriter>
    </ArrivalContext>
  );
}

/** The letters that can be read now. */
function typed() {
  return Array.from(screen.getByTestId('text').querySelectorAll('span span'))
    .filter((span) => (span as HTMLElement).style.visibility !== 'hidden')
    .map((span) => span.textContent)
    .join('');
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('Typewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    reduceMotion(false);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('leaves the text alone on an ordinary visit', () => {
    const { container } = render(letter('settled'));

    expect(container.querySelector('p')?.innerHTML).toBe('Bienvenue');
  });

  it('hides everything while the envelope opens', () => {
    const { container } = render(letter('hidden'));
    advance(5000);

    expect(typed()).toBe('');
    expect(container.querySelector('img')).not.toBeVisible();
    expect(screen.getByTestId('text')).toHaveTextContent('Bienvenue');
  });

  it('types letter by letter, then puts the original text back', () => {
    const { container, rerender } = render(letter('hidden'));
    rerender(letter('arriving'));

    advance(TYPING_DELAY_MS + 4 * LETTER_MS + 20);
    expect('Bienvenue'.startsWith(typed())).toBe(true);
    expect(typed().length).toBeGreaterThan(2);
    expect(typed().length).toBeLessThan(9);

    // The page is settled before the last letter: the typing goes on.
    rerender(letter('settled'));
    expect(typed().length).toBeLessThan(9);

    advance(2000);
    expect(container.querySelector('p')?.innerHTML).toBe('Bienvenue');
    expect(container.querySelector('img')).toBeVisible();
  });

  it('shows it all on a click or a key', () => {
    const { container, rerender } = render(letter('hidden'));
    rerender(letter('arriving'));

    fireEvent.keyDown(window, { key: 'a' });

    expect(container.querySelector('p')?.innerHTML).toBe('Bienvenue');
  });

  it('keeps the pressed letter in place until the click is over', () => {
    const { container, rerender } = render(letter('hidden'));
    rerender(letter('arriving'));
    const pressed = container.querySelector('p span span');

    fireEvent.pointerDown(window);
    expect(typed()).toBe('Bienvenue');
    expect(pressed?.isConnected).toBe(true);

    fireEvent.pointerUp(window);
    advance(60);
    expect(container.querySelector('p')?.innerHTML).toBe('Bienvenue');
  });

  it('types nothing under reduced motion', () => {
    reduceMotion(true);
    const { container } = render(letter('hidden'));

    expect(container.querySelector('p')?.innerHTML).toBe('Bienvenue');
  });
});

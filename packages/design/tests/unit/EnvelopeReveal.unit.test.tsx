import { act, fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { EnvelopeReveal } from '@aphralab/design';

import {
  COPY_AT_MS,
  COPY_AT_NO_CORD_MS,
  LEAVE_MS,
  OPEN_NO_CORD_MS,
  REVEAL_FALLBACK_MS,
  ZOOM_MS,
} from '../../src/components/EnvelopeReveal/EnvelopeReveal';

function part(container: HTMLElement, name: string) {
  const element = container.querySelector(`[data-part="${name}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`${name} not found`);
  return element;
}

function reduceMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce, media: query })),
  );
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('EnvelopeReveal', () => {
  it('ends when the card is out, when there is no page to land on', () => {
    const onDone = vi.fn();
    const { container } = render(<EnvelopeReveal onDone={onDone} />);

    fireEvent.animationEnd(part(container, 'card'));

    expect(onDone).toHaveBeenCalledOnce();
    expect(part(container, 'card').querySelector('img')).not.toBeNull();
  });

  /** A page 1000 px wide with no letter column: the sheet is its centre strip. */
  function hiddenPage() {
    const page = document.createElement('div');
    page.innerHTML = '<header id="top">Aphra</header><p>Bienvenue</p>';
    Object.defineProperty(page, 'clientWidth', { value: 1000 });
    return page;
  }

  it('puts a copy of the page in the envelope as an A4 letter', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    const page = hiddenPage();
    const { container } = render(
      <EnvelopeReveal onDone={vi.fn()} page={() => page} />,
    );
    const slot = part(container, 'card');
    expect(slot).toHaveClass(
      'aspect-[210/297]',
      'motion-safe:animate-letter-front',
    );
    expect(slot.querySelector('[data-part="letter"]')).toBeNull();

    advance(COPY_AT_MS);

    const letter = part(slot, 'letter');
    expect(letter).toHaveAttribute('inert');
    expect(letter).toHaveAttribute('aria-hidden', 'true');
    expect(letter).toHaveTextContent('AphraBienvenue');
    expect(letter.querySelector('[id]')).toBeNull();
    expect(letter.style.width).toBe('738px');
    expect(parseFloat(letter.style.height)).toBeCloseTo(738 * (297 / 210), 1);
    expect((letter.firstElementChild as HTMLElement).style.transform).toBe(
      'translateX(-131px)',
    );
  });

  it('goes in three beats: open, letter out as the envelope drops, zoom', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    vi.stubGlobal('innerWidth', 1000);
    vi.stubGlobal('innerHeight', 800);
    const onDone = vi.fn();
    const page = hiddenPage();
    const { container } = render(
      <EnvelopeReveal cord={false} onDone={onDone} page={() => page} />,
    );
    const slot = part(container, 'card');
    slot.getBoundingClientRect = () =>
      ({ left: 400, top: 200, width: 369, height: 522 }) as DOMRect;
    part(container, 'flap').getBoundingClientRect = () =>
      ({ top: 50 }) as DOMRect;
    Object.defineProperty(slot, 'offsetWidth', { value: 738 });

    advance(OPEN_NO_CORD_MS - 10);
    expect(part(container, 'envelope-exit').style.transform).toBe('');

    // Both start together, last as long and share the same curve.
    advance(10);
    const exit = part(container, 'envelope-exit');
    expect(exit.style.transform).toBe('translateY(760px)');
    // Drawn at half size: 315.5 - 400 and 139 - 200 - 760, doubled.
    expect(slot.style.transform).toBe('translate(-169px, -1642px)');
    expect(exit.style.transition).toContain(`${LEAVE_MS}ms`);
    expect(slot.style.transition).toBe(exit.style.transition);
    expect(container.querySelector('[data-part="flight"]')).toBeNull();

    // The zoom follows at once, from where the letter stopped.
    advance(LEAVE_MS);
    const sheet = part(container, 'sheet');
    expect(slot).toHaveClass('invisible');
    expect(sheet.style.left).toBe('315.5px');
    expect(sheet.style.top).toBe('139px');
    expect(sheet.style.transform).toBe('scale(0.5)');

    advance(20);
    expect(sheet.style.transform).toBe('translate(-184.5px, -139px) scale(1)');
    expect(onDone).not.toHaveBeenCalled();

    advance(ZOOM_MS);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('keeps the small card and no zoom for visitors who ask for reduced motion', () => {
    reduceMotion(true);
    const onDone = vi.fn();
    const { container } = render(
      <EnvelopeReveal onDone={onDone} page={() => hiddenPage()} />,
    );

    expect(part(container, 'card')).not.toHaveClass('aspect-[210/297]');
    fireEvent.animationEnd(part(container, 'card'));

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('opens at once without a cord, and copies the page at once', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    const page = hiddenPage();
    const { container } = render(
      <EnvelopeReveal cord={false} onDone={vi.fn()} page={() => page} />,
    );

    expect(container.querySelector('[data-cord]')).toBeNull();
    expect(part(container, 'flap').style.animationDelay).toBe('150ms');
    expect(part(container, 'card').style.animationDelay).toBe('490ms');

    advance(COPY_AT_NO_CORD_MS);
    expect(part(container, 'letter')).toHaveTextContent('AphraBienvenue');
  });

  it('ignores the end of the flap animation', () => {
    const onDone = vi.fn();
    const { container } = render(<EnvelopeReveal onDone={onDone} />);

    fireEvent.animationEnd(part(container, 'flap'));

    expect(onDone).not.toHaveBeenCalled();
  });

  it.each(['Enter', 'Escape'])('skips to the end with %s', async (key) => {
    const onDone = vi.fn();
    render(<EnvelopeReveal onDone={onDone} />);

    await userEvent.keyboard(`{${key}}`);

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('skips to the end on click', async () => {
    const onDone = vi.fn();
    const { container } = render(<EnvelopeReveal onDone={onDone} />);

    await userEvent.click(part(container, 'card'));

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('calls onDone once when several triggers arrive', async () => {
    const onDone = vi.fn();
    const { container } = render(<EnvelopeReveal onDone={onDone} />);

    fireEvent.animationEnd(part(container, 'card'));
    await userEvent.keyboard('{Enter}');

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('ends by itself when no animation end arrives', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<EnvelopeReveal onDone={onDone} />);

    vi.advanceTimersByTime(REVEAL_FALLBACK_MS - 1);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('fades instead of moving for visitors who ask for reduced motion', () => {
    const { container } = render(<EnvelopeReveal onDone={vi.fn()} />);

    expect(part(container, 'card')).toHaveClass(
      'motion-reduce:animate-fade-in',
    );
    expect(part(container, 'flap')).toHaveClass('motion-reduce:hidden');
  });
});

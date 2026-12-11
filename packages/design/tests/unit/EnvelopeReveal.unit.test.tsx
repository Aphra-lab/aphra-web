import { act, fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { EnvelopeReveal } from '@aphralab/design';

import {
  LEAVE_MS,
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
  it('lets the envelope leave, zooms on the card, then calls onDone', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    const onDone = vi.fn();
    const onLanding = vi.fn();
    const { container } = render(
      <EnvelopeReveal onDone={onDone} onLanding={onLanding} />,
    );
    expect(container.querySelector('[data-part="flight"]')).toBeNull();

    fireEvent.animationEnd(part(container, 'card'));

    expect(onLanding).toHaveBeenCalledOnce();
    expect(part(container, 'card')).toHaveClass('invisible');
    expect(part(container, 'flight')).toHaveAttribute('aria-hidden', 'true');
    expect(part(container, 'envelope-exit')).not.toHaveClass(
      'translate-y-[130vh]',
    );

    advance(50);
    expect(part(container, 'envelope-exit')).toHaveClass('translate-y-[130vh]');
    expect(part(container, 'sheet').style.transform).not.toContain('scale(1.');

    advance(LEAVE_MS);
    expect(onDone).not.toHaveBeenCalled();

    advance(ZOOM_MS);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('lands the logo of the card on the logo of the page', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    const logoTarget = vi.fn(() => ({
      left: 600,
      top: 48,
      width: 176,
      height: 80,
    }));
    const { container } = render(
      <EnvelopeReveal onDone={vi.fn()} logoTarget={logoTarget} />,
    );
    const card = part(container, 'card');
    card.getBoundingClientRect = () =>
      ({ left: 400, top: 300, width: 400, height: 142 }) as DOMRect;

    fireEvent.animationEnd(card);
    advance(50);
    expect(logoTarget).not.toHaveBeenCalled();
    advance(LEAVE_MS);

    const logo = part(container, 'flying-logo');
    // The logo starts 105.7 px tall on the card and ends 80 px tall in the header.
    expect(logo.style.transform).toMatch(
      /^translate\(118\.6\d*px, -274\.\d+px\) scale\(0\.75\d*\)$/,
    );
    expect(logo.style.opacity).toBe('1');
  });

  it('fades the logo of the card when the page shows none', () => {
    vi.useFakeTimers();
    reduceMotion(false);
    const { container } = render(<EnvelopeReveal onDone={vi.fn()} />);

    fireEvent.animationEnd(part(container, 'card'));
    advance(50);
    advance(LEAVE_MS);

    expect(part(container, 'flying-logo').style.opacity).toBe('0');
  });

  it('goes straight to the page for visitors who ask for reduced motion', () => {
    reduceMotion(true);
    const onDone = vi.fn();
    const onLanding = vi.fn();
    const { container } = render(
      <EnvelopeReveal onDone={onDone} onLanding={onLanding} />,
    );

    fireEvent.animationEnd(part(container, 'card'));

    expect(onDone).toHaveBeenCalledOnce();
    expect(onLanding).not.toHaveBeenCalled();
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

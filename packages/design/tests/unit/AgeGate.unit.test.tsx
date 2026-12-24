import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  AGE_CONSENT_KEY,
  AGE_DECLARATION,
  AgeGate,
  HEALTH_WARNING,
} from '@aphralab/design';

import { ARRIVE_MS, REFUSAL_MS } from '../../src/components/AgeGate/AgeGate';
import { leaveSite } from '../../src/consent/leaveSite';
import { REVEAL_FALLBACK_MS } from '../../src/components/EnvelopeReveal/EnvelopeReveal';
import { sounds } from '../../src/sound/sounds';

vi.mock('../../src/consent/leaveSite', () => ({ leaveSite: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(leaveSite).mockClear();
  window.localStorage.clear();
});

function renderGate(exitUrl?: string) {
  return render(
    <AgeGate exitUrl={exitUrl}>
      <p>Le site</p>
    </AgeGate>,
  );
}

describe('AgeGate', () => {
  it('asks for the legal age and renders no site content before consent', () => {
    renderGate();

    expect(
      screen.getByRole('dialog', { name: AGE_DECLARATION }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Le site')).toBeNull();
    // Nothing is outlined or circled before the visitor moves.
    expect(screen.getByRole('dialog')).toHaveFocus();
    expect(screen.getByText(HEALTH_WARNING)).toHaveClass('text-paper');
  });

  it('keeps the health warning inside the age dialog', () => {
    renderGate();

    expect(
      within(screen.getByRole('dialog', { name: AGE_DECLARATION })).getByText(
        HEALTH_WARNING,
      ),
    ).toBeInTheDocument();
  });

  it('plays the envelope reveal after OUI, then shows the site', () => {
    vi.useFakeTimers();
    const { container } = renderGate();

    fireEvent.click(screen.getByRole('button', { name: 'OUI' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(
      "Ouverture de l'enveloppe",
    );
    // The page is there for the letter to copy, but nobody can reach it yet.
    const site = container.querySelector('[data-part="site"]');
    expect(site).toHaveAttribute('inert');
    expect(site).toHaveAttribute('aria-hidden', 'true');
    expect(site).toHaveClass('opacity-0');
    expect(screen.getByText(HEALTH_WARNING)).toBeInTheDocument();
    expect(window.localStorage.getItem(AGE_CONSENT_KEY)).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(REVEAL_FALLBACK_MS);
    });

    expect(site).not.toHaveAttribute('inert');
    expect(site).not.toHaveAttribute('aria-hidden');
    expect(screen.getByText('Le site')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('shows the site at once when consent is stored', () => {
    window.localStorage.setItem(AGE_CONSENT_KEY, '2026-09-30T10:00:00.000Z');
    renderGate();

    expect(screen.getByText('Le site')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('stamps INTERDIT on NON, then leaves the site', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderGate('https://example.org/');

    await userEvent.click(screen.getByRole('button', { name: 'NON' }));

    expect(screen.getByRole('status')).toHaveTextContent('INTERDIT');
    expect(screen.getByRole('button', { name: 'OUI' })).toBeDisabled();
    expect(leaveSite).not.toHaveBeenCalled();

    vi.advanceTimersByTime(REFUSAL_MS);

    expect(leaveSite).toHaveBeenCalledWith('https://example.org/');
    expect(screen.queryByText('Le site')).toBeNull();
    vi.useRealTimers();
  });

  it('circles OUI and NON with the kit ellipse, shown on hover', () => {
    renderGate();

    for (const name of ['OUI', 'NON']) {
      const ellipse = screen
        .getByRole('button', { name })
        .querySelector('[data-part="ellipse"]');
      expect(ellipse).toHaveClass('group-hover:[--drawn:360deg]');
    }
  });

  it('shows the envelope on every arrival when it must not remember', async () => {
    window.localStorage.setItem(AGE_CONSENT_KEY, '2026-09-30T10:00:00.000Z');
    render(
      <AgeGate remember={false}>
        <p>Le site</p>
      </AgeGate>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    window.localStorage.clear();
    await userEvent.click(screen.getByRole('button', { name: 'OUI' }));

    expect(window.localStorage.getItem(AGE_CONSENT_KEY)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/Ouverture/);
  });

  it('plays the stamp, the pen on hover, the cord and the refusal', async () => {
    const play = vi.spyOn(sounds, 'play').mockImplementation(() => undefined);
    const { unmount } = renderGate();
    expect(play).toHaveBeenCalledWith('stamp', expect.any(Number));

    // Later than the sounds of the tests before: two at once make one.
    const now = vi.spyOn(performance, 'now').mockReturnValue(1e9);
    fireEvent.pointerEnter(screen.getByRole('button', { name: 'OUI' }));
    expect(play).toHaveBeenCalledWith('pen', 0, 1);
    now.mockRestore();

    await userEvent.click(screen.getByRole('button', { name: 'OUI' }));
    expect(play).toHaveBeenCalledWith('string', expect.any(Number));

    unmount();
    window.localStorage.clear();
    renderGate();
    await userEvent.click(screen.getByRole('button', { name: 'NON' }));
    expect(play).toHaveBeenCalledWith('refused', expect.any(Number));
  });

  it('lies on the solid colour it is given', () => {
    render(
      <AgeGate backdrop="ink">
        <p>Le site</p>
      </AgeGate>,
    );

    expect(screen.getByRole('dialog')).toHaveClass('bg-ink');
    expect(screen.getByText(HEALTH_WARNING)).toHaveClass('text-paper');
  });

  it('lets the page appear above the gate, then removes the gate', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { container } = renderGate();
    await userEvent.click(screen.getByRole('button', { name: 'OUI' }));
    const site = container.querySelector('[data-part="site"]');
    expect(site).toHaveClass('fixed', 'opacity-0');
    expect(screen.getByText(HEALTH_WARNING)).not.toHaveClass('invisible');

    await userEvent.keyboard('{Enter}');

    expect(site).toHaveClass('fixed', 'z-50', 'motion-safe:animate-site-in');
    expect(site).not.toHaveClass('opacity-0');
    expect(container.querySelector('[data-part="gate"]')).not.toBeNull();
    expect(screen.getByText(HEALTH_WARNING)).toHaveClass('invisible');

    act(() => {
      vi.advanceTimersByTime(ARRIVE_MS);
    });

    expect(container.querySelector('[data-part="gate"]')).toBeNull();
    expect(site).not.toHaveClass('fixed');
    expect(screen.getByText('Le site')).toBeInTheDocument();
    vi.useRealTimers();
  });

  // Last: jsdom keeps the blocked storage after this test.
  it('still works when storage is blocked', async () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    renderGate();

    await userEvent.click(screen.getByRole('button', { name: 'OUI' }));
    await userEvent.keyboard('{Enter}');

    expect(screen.getByText('Le site')).toBeInTheDocument();
  });
});

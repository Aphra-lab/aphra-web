import { render, screen } from '@testing-library/react';

import { Envelope } from '../../src/components/Envelope/Envelope';

function part(container: HTMLElement, name: string) {
  const element = container.querySelector(`[data-part="${name}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`${name} not found`);
  return element;
}

describe('Envelope', () => {
  it('is decorative and keeps its content accessible', () => {
    const { container } = render(
      <Envelope state="closed">
        <button type="button">OUI</button>
      </Envelope>,
    );

    expect(screen.getByRole('button', { name: 'OUI' })).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(part(container, 'card')).toHaveAttribute('aria-hidden', 'true');
    expect(part(container, 'flap')).toHaveAttribute('aria-hidden', 'true');
  });

  it('animates only when opening', () => {
    const { container, rerender } = render(<Envelope state="closed" />);
    expect(part(container, 'flap').className).not.toContain('animate-');

    rerender(<Envelope state="opening" />);
    expect(part(container, 'flap')).toHaveClass(
      'motion-safe:animate-flap-open',
    );
    expect(part(container, 'card')).toHaveClass(
      'motion-safe:animate-card-rise',
    );
  });

  it('gives the flap a front face and an inner face, each with its eyelet', () => {
    const { container } = render(<Envelope state="opening" />);

    const faces = part(container, 'flap').querySelectorAll('svg');
    expect(faces).toHaveLength(2);
    expect(faces[0]?.querySelectorAll('image')).toHaveLength(1);
    expect(faces[1]?.querySelectorAll('image')).toHaveLength(1);
  });

  it('ties the cord round both eyelets while closed', () => {
    const { container } = render(<Envelope state="closed" />);

    const cord = container.querySelector('[data-part="string"]');
    expect(cord?.getAttribute('class')).not.toContain('animate-');
    const path = cord?.querySelector('[data-cord="string"] path');
    expect(path?.getAttribute('d')).toMatch(/^M[\d.-]+ [\d.-]+C/);
  });

  it('runs the cord clock only when opening', () => {
    const { container } = render(<Envelope state="opening" />);

    expect(
      container.querySelector('[data-part="string"]')?.getAttribute('class'),
    ).toContain('motion-safe:animate-cord-clock');
  });

  it('gives each envelope its own grain filter id', () => {
    const { container } = render(
      <>
        <Envelope state="closed" />
        <Envelope state="closed" />
      </>,
    );

    const ids = [...container.querySelectorAll('filter')].map(
      (filter) => filter.id,
    );
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('holds an A4 letter under the flap when asked, in place of the card', () => {
    const { container } = render(
      <Envelope state="opening" holds="letter" letter={<p>La lettre</p>} />,
    );

    const slot = part(container, 'card');
    expect(slot).toHaveClass(
      'top-[6%]',
      'aspect-[210/297]',
      'motion-safe:animate-letter-front',
    );
    expect(slot).toHaveTextContent('La lettre');
    expect(slot.querySelector('img')).toBeNull();
  });

  it('keeps the pocket, the stamp and the cord in front of what slides out', () => {
    const { container } = render(<Envelope state="opening" holds="letter" />);

    expect(part(container, 'stamp')).toHaveClass('z-20');
    expect(
      container.querySelector('[data-part="string"]')?.getAttribute('class'),
    ).toContain('z-30');
  });
});

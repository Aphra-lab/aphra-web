import { render, screen } from '@testing-library/react';

import { Handwriting, PenCircle } from '@aphralab/design';

describe('Handwriting', () => {
  it('draws the word and keeps its text for screen readers', () => {
    const { container } = render(<Handwriting word="14% vol." />);

    expect(screen.getByText('14% vol.')).toHaveClass('sr-only');
    const drawing = container.querySelector('svg');
    expect(drawing).toHaveAttribute('aria-hidden', 'true');
    expect(drawing?.querySelector('path')).toHaveAttribute('d');
  });

  it('draws a pen stroke that never catches the pointer', () => {
    const { container } = render(<PenCircle stroke="long" />);

    expect(container.querySelector('svg')).toHaveClass('pointer-events-none');
  });
});

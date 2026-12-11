import { render, screen } from '@testing-library/react';

import { MarkerScale, RingedWord } from '@aphralab/design';

describe('RingedWord', () => {
  it('reads as one word and draws one ring per letter', () => {
    render(<RingedWord>Procédé</RingedWord>);

    const heading = screen.getByRole('heading', { level: 2, name: 'Procédé' });
    expect(heading.querySelectorAll('svg')).toHaveLength(7);
    expect(heading).toHaveTextContent('PROCÉDÉ');
  });

  it('takes the heading level it is given', () => {
    render(<RingedWord as="h1">Contact</RingedWord>);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Contact' }),
    ).toBeInTheDocument();
  });
});

describe('MarkerScale', () => {
  it('inks as many rings as the value and says it in words', () => {
    render(
      <MarkerScale
        markers={[
          { label: 'Acidité', value: 3 },
          { label: 'Fraîcheur', value: 5 },
        ]}
      />,
    );

    const acidity = screen.getByText('Acidité').nextElementSibling;
    expect(acidity).toHaveTextContent('3 sur 5');
    expect(acidity?.querySelectorAll('svg')).toHaveLength(5);
    expect(acidity?.querySelectorAll('.fill-ink')).toHaveLength(3);
  });
});

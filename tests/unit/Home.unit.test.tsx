import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { HEALTH_WARNING } from '@aphralab/design';

import Home from '../../src/pages/Home';

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe('Home', () => {
  it('shows the welcome letter of the site plan', () => {
    renderHome();

    expect(
      screen.getByText(/Vous êtes sur le site internet d’Aphra/),
    ).toBeInTheDocument();
    expect(screen.getByText('Sobrement,')).toBeInTheDocument();
    expect(screen.getByText(/23-31 impasse Prudhon/)).toBeInTheDocument();
  });

  it('shows the three photos with a text alternative', () => {
    renderHome();

    for (const image of screen.getAllByRole('img')) {
      if (image.tagName === 'IMG' && image.getAttribute('alt') === '') continue;
      expect(image).toHaveAccessibleName();
    }
    expect(
      screen.getAllByRole('img', { name: /massif de grandes feuilles/ }),
    ).not.toHaveLength(0);
  });

  it('shows the health warning', () => {
    renderHome();

    expect(screen.getByText(HEALTH_WARNING)).toBeInTheDocument();
  });
});

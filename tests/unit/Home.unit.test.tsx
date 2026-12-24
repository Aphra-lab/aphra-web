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

  it('links the three words of the letter, circled on hover only', () => {
    renderHome();

    for (const [name, href] of [
      ['technique', '/technique'],
      ['recettes', '/recettes'],
      ['contacter', '/contact'],
    ]) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      expect(link.querySelector('svg path')).not.toBeNull();
      expect(link).toHaveClass('motion-safe:animate-nudge');
    }
    expect(screen.queryByRole('link', { name: 'partenaires' })).toBeNull();
  });

  it('lets the three words take turns', () => {
    renderHome();

    const turns = ['technique', 'recettes', 'contacter'].map(
      (name) =>
        /\[--turn:(\d+)s\]/.exec(
          screen.getByRole('link', { name }).className,
        )?.[1],
    );
    expect(turns).toEqual(['2', '6', '10']);
  });

  it('uses the kit header, with its tagline', () => {
    renderHome();

    expect(screen.getByRole('button', { name: 'MENU' })).toBeInTheDocument();
    expect(screen.getByText(/BOISSON DU XVIIe/)).toBeInTheDocument();
  });

  it('gives each photo a text alternative', () => {
    renderHome();

    expect(
      screen.getAllByRole('img', { name: /massif de grandes feuilles/ }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole('img', { name: /vieux livre/ }),
    ).not.toHaveLength(0);
  });

  it('shows the health warning', () => {
    renderHome();

    expect(screen.getByText(HEALTH_WARNING)).toBeInTheDocument();
  });
});

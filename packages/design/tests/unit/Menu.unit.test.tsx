import { render, screen, within } from '@testing-library/react';

import { Menu, MenuItem } from '@aphralab/design';

describe('Menu', () => {
  it('lists the pages in a labelled navigation', () => {
    render(
      <Menu id="menu">
        <MenuItem href="/" aria-current="page">
          Accueil
        </MenuItem>
        <MenuItem href="/recettes">Recettes</MenuItem>
      </Menu>,
    );

    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(menu).toHaveAttribute('id', 'menu');
    expect(within(menu).getAllByRole('listitem')).toHaveLength(2);
    expect(
      within(menu).getByRole('link', { name: 'Recettes' }),
    ).toHaveAttribute('href', '/recettes');
    expect(within(menu).getByRole('link', { name: 'Accueil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows a page that does not exist yet without a link', () => {
    render(
      <Menu>
        <MenuItem disabled>Partenaires</MenuItem>
      </Menu>,
    );

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Partenaires')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('merges into a router link with asChild', () => {
    render(
      <Menu>
        <MenuItem asChild>
          <a data-router="true" href="/contact">
            Contact
          </a>
        </MenuItem>
      </Menu>,
    );

    const link = screen.getByRole('link', { name: 'Contact' });
    expect(link).toHaveAttribute('data-router', 'true');
    expect(link).toHaveClass('uppercase');
  });
});

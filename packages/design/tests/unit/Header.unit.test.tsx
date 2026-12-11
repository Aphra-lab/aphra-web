import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Header } from '@aphralab/design';

describe('Header', () => {
  it('shows the menu button, the logo, the tagline and the counter', () => {
    render(
      <Header menuOpen={false} onMenuToggle={vi.fn()} bottlesSold={450} />,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'MENU' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByRole('img', { name: 'Aphra' })).toBeInTheDocument();
    expect(screen.getByText(/BOISSON DU XVIIe/)).toHaveTextContent(
      'BOISSON DU XVIIeREPENSÉE POUR LE XXIe',
    );
    expect(screen.getByText('000450')).toBeInTheDocument();
  });

  it('reports the menu state and toggles it', async () => {
    const onMenuToggle = vi.fn();
    render(<Header menuOpen onMenuToggle={onMenuToggle} />);

    const menu = screen.getByRole('button', { name: 'MENU' });
    expect(menu).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(menu);

    expect(onMenuToggle).toHaveBeenCalledOnce();
  });

  it('shows the counter placeholder until the number arrives', () => {
    render(<Header menuOpen={false} onMenuToggle={vi.fn()} />);

    expect(screen.getByText('——————')).toBeInTheDocument();
  });

  it('shows a page title in place of the tagline', () => {
    render(
      <Header menuOpen={false} onMenuToggle={vi.fn()} title="La technique" />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'La technique' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/BOISSON DU XVIIe/)).toBeNull();
  });

  it('shows the menu only while it is open', () => {
    const menu = <nav aria-label="Menu" id="m" />;
    const { rerender } = render(
      <Header menuOpen={false} onMenuToggle={vi.fn()} menu={menu} menuId="m" />,
    );
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByRole('button', { name: 'MENU' })).toHaveAttribute(
      'aria-controls',
      'm',
    );

    rerender(<Header menuOpen onMenuToggle={vi.fn()} menu={menu} menuId="m" />);

    expect(
      screen.getByRole('navigation', { name: 'Menu' }),
    ).toBeInTheDocument();
  });

  it('puts the logo inside the home link', () => {
    render(
      <Header
        menuOpen={false}
        onMenuToggle={vi.fn()}
        home={<a href="/" aria-label="Aphra, accueil" />}
      />,
    );

    const home = screen.getByRole('link', { name: 'Aphra, accueil' });
    expect(home).toHaveAttribute('href', '/');
    expect(home.querySelector('[role="img"], img, svg, span')).not.toBeNull();
  });

  it('marks its logo, so the card of the envelope can land on it', () => {
    const { container } = render(
      <Header menuOpen={false} onMenuToggle={vi.fn()} />,
    );

    const anchor = container.querySelector('[data-part="header-logo"]');
    expect(anchor?.querySelector('[role="img"]')).toHaveAccessibleName('Aphra');
  });
});

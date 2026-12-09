import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';

import { HEALTH_WARNING } from '@aphralab/design';

import { CircledWord } from '../../src/components/CircledWord';
import { SiteHeader } from '../../src/components/SiteHeader';
import { SITE_RECIPES } from '../../src/content/recipes';
import { TECHNIQUE_TOPICS } from '../../src/content/technique';
import Articles from '../../src/pages/Articles';
import Contact from '../../src/pages/Contact';
import Recipe from '../../src/pages/Recipe';
import Recipes from '../../src/pages/Recipes';
import Technique from '../../src/pages/Technique';

function at(path: string, element: React.ReactNode, pattern = path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={pattern} element={element} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SiteHeader', () => {
  it('opens the menu with every page, Partenaires without a link', async () => {
    at('/', <SiteHeader />);
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(screen.queryByRole('navigation')).toBeNull();

    await userEvent.click(button);

    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    for (const name of ['Accueil', 'Technique', 'Recettes', 'Contact'])
      expect(within(menu).getByRole('link', { name })).toBeInTheDocument();
    expect(
      within(menu).queryByRole('link', { name: 'Partenaires' }),
    ).toBeNull();
    expect(within(menu).getByText('Partenaires')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('closes the menu with Escape', async () => {
    at('/', <SiteHeader />);
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('shows the bottle counter of the site plan', () => {
    at('/', <SiteHeader />);

    expect(screen.getByText('450 bouteilles vendues')).toBeInTheDocument();
  });
});

describe('CircledWord', () => {
  it('reads as one word and draws one ring per letter', () => {
    render(<CircledWord>Procédé</CircledWord>);

    const heading = screen.getByRole('heading', { name: 'Procédé' });
    expect(heading.querySelectorAll('svg')).toHaveLength(7);
  });
});

describe('Technique', () => {
  it('links to its three topics', () => {
    at('/technique', <Technique />);

    for (const topic of TECHNIQUE_TOPICS)
      expect(
        screen.getByRole('link', { name: new RegExp(topic.title) }),
      ).toHaveAttribute('href', `/technique/${topic.slug}`);
    expect(screen.getByText(HEALTH_WARNING)).toBeInTheDocument();
  });
});

describe('Recipes', () => {
  it('lists the four recipes with degree and tagline', () => {
    at('/recettes', <Recipes />);

    for (const recipe of SITE_RECIPES) {
      const link = screen.getByRole('link', { name: new RegExp(recipe.name) });
      expect(link).toHaveAttribute('href', `/recettes/${recipe.slug}`);
      expect(link).toHaveTextContent(recipe.degree);
      expect(link).toHaveTextContent(recipe.tagline);
    }
  });

  it('links to the articles', () => {
    at('/recettes', <Recipes />);

    expect(screen.getByRole('link', { name: 'ARTICLES' })).toHaveAttribute(
      'href',
      '/articles',
    );
  });
});

describe('Recipe', () => {
  it('shows the card of the site plan with its markers', () => {
    at('/recettes/vodka-tomate', <Recipe />, '/recettes/:slug');

    expect(
      screen.getByRole('heading', { level: 1, name: /Vodka tomate/ }),
    ).toBeInTheDocument();
    for (const ingredient of ['tomate', 'poivron', 'céleri'])
      expect(screen.getByText(ingredient)).toBeInTheDocument();
    expect(screen.getByText('lait de soja')).toBeInTheDocument();
    const markers = screen.getByRole('region', { name: 'Marqueurs' });
    expect(within(markers).getByText('Acidité').nextSibling).toHaveTextContent(
      '3 sur 5',
    );
    expect(screen.getByText('7/8')).toBeInTheDocument();
    expect(screen.getByText('8/8')).toBeInTheDocument();
  });

  it('links to the previous and next recipes, round the list', () => {
    at('/recettes/vodka-tomate', <Recipe />, '/recettes/:slug');

    const nav = screen.getByRole('navigation', { name: 'Autres recettes' });
    expect(
      within(nav).getByRole('link', { name: /CALVA CAFÉ/ }),
    ).toHaveAttribute('href', '/recettes/calva-cafe');
    expect(
      within(nav).getByRole('link', { name: /GIN CONCOMBRE/ }),
    ).toHaveAttribute('href', '/recettes/gin-concombre');
  });
});

describe('Articles', () => {
  it('shows eight empty frames until the articles exist', () => {
    const { container } = at('/articles', <Articles />);

    expect(container.querySelectorAll('main li')).toHaveLength(8);
    expect(
      screen.getByText('Les articles arrivent bientôt.'),
    ).toBeInTheDocument();
  });
});

describe('Contact', () => {
  it('links the phone number and the mail address', () => {
    at('/contact', <Contact />);

    expect(screen.getByRole('link', { name: '0624511404' })).toHaveAttribute(
      'href',
      'tel:+33624511404',
    );
    expect(
      screen.getByRole('link', { name: 'contact@aphralab.com' }),
    ).toHaveAttribute('href', 'mailto:contact@aphralab.com');
    expect(screen.getByText(HEALTH_WARNING)).toBeInTheDocument();
  });
});

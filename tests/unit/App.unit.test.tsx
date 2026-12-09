import { render, screen } from '@testing-library/react';

import { AGE_CONSENT_KEY } from '@aphralab/design';

import App from '../../src/App';

function visit(path: string, { consent = true } = {}) {
  if (consent) window.localStorage.setItem(AGE_CONSENT_KEY, '2026-12-09');
  window.history.pushState({}, '', path);
  return render(<App />);
}

describe('App routes', () => {
  afterEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('asks for the legal age before showing the site', () => {
    visit('/', { consent: false });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText(/Bienvenue/)).toBeNull();
  });

  it('renders the letter on /', () => {
    visit('/');

    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
  });

  it.each([
    ['/technique', 'La technique'],
    ['/recettes', 'Recettes'],
    ['/articles', 'Articles'],
  ])('renders %s', (path, title) => {
    visit(path);

    expect(
      screen.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible();
  });

  it('renders a recipe page', () => {
    visit('/recettes/vodka-tomate');

    expect(
      screen.getByRole('heading', { level: 1, name: /Vodka tomate/ }),
    ).toBeInTheDocument();
  });

  it('renders a technique topic', () => {
    visit('/technique/procede');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Procédé' }),
    ).toBeInTheDocument();
  });

  it('renders the contact page', () => {
    visit('/contact');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Contact' }),
    ).toBeInTheDocument();
  });

  it('sends unknown paths to /', () => {
    visit('/boutique');

    expect(window.location.pathname).toBe('/');
    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
  });

  it('sends unknown recipes and topics back to their list', () => {
    visit('/recettes/whisky');
    expect(window.location.pathname).toBe('/recettes');
  });

  it('sends unknown technique topics back to the technique page', () => {
    visit('/technique/inconnu');
    expect(window.location.pathname).toBe('/technique');
  });
});

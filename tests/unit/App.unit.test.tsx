import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AGE_CONSENT_KEY } from '@aphralab/design';

import App from '../../src/App';

/** Arrives on a path, answers OUI, skips the envelope, then the typing. */
async function visit(path: string) {
  window.history.pushState({}, '', path);
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'OUI' }));
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard('{Escape}');
}

describe('App routes', () => {
  afterEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('asks for the legal age before showing the site', () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText(/Bienvenue/)).toBeNull();
  });

  it('shows the envelope on every arrival, even after a first OUI', () => {
    window.localStorage.setItem(AGE_CONSENT_KEY, '2026-12-09');
    window.history.pushState({}, '', '/recettes');
    render(<App />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Recettes' })).toBeNull();
  });

  it('renders the letter on /', async () => {
    await visit('/');

    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
    expect(window.localStorage.getItem(AGE_CONSENT_KEY)).toBeNull();
  });

  it.each([
    ['/technique', 'La technique'],
    ['/recettes', 'Recettes'],
    ['/articles', 'Articles'],
    ['/contact', 'Contact'],
    ['/recettes/vodka-tomate', 'Recettes'],
    ['/technique/procede', 'La technique'],
  ])('renders %s', async (path, title) => {
    await visit(path);

    expect(
      screen.getByRole('heading', { level: 1, name: title }),
    ).toBeInTheDocument();
  });

  it('renders a recipe page', async () => {
    await visit('/recettes/vodka-tomate');

    expect(
      screen.getByRole('heading', { level: 2, name: /Vodka tomate/ }),
    ).toBeInTheDocument();
  });

  it('renders a technique topic', async () => {
    await visit('/technique/procede');

    expect(
      screen.getByRole('heading', { level: 2, name: 'Procédé' }),
    ).toBeInTheDocument();
  });

  it('sends unknown paths to /', async () => {
    await visit('/boutique');

    expect(window.location.pathname).toBe('/');
    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
  });

  it('sends unknown recipes back to the list', async () => {
    await visit('/recettes/whisky');

    expect(window.location.pathname).toBe('/recettes');
  });

  it('sends unknown technique topics back to the technique page', async () => {
    await visit('/technique/inconnu');

    expect(window.location.pathname).toBe('/technique');
  });
});

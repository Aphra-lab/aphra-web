import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AGE_CONSENT_KEY } from '@aphralab/design';

import App from '../../src/App';

describe('App integration', () => {
  afterEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('goes through the gate, then browses with the menu', async () => {
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'OUI' }));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Escape}');
    expect(window.localStorage.getItem(AGE_CONSENT_KEY)).toBeNull();
    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'MENU' }));
    await userEvent.click(screen.getByRole('link', { name: 'Recettes' }));

    expect(window.location.pathname).toBe('/recettes');
    expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull();

    await userEvent.click(screen.getByRole('link', { name: /Calva café/ }));
    expect(window.location.pathname).toBe('/recettes/calva-cafe');
    expect(screen.getByText('5/8')).toBeInTheDocument();
  });
});

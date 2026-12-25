import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { sounds } from '@aphralab/design';

import { RecipeTurntable } from '../../src/components/RecipeTurntable';

const card = () => screen.getByRole('link');
const show = () =>
  render(
    <MemoryRouter>
      <RecipeTurntable />
    </MemoryRouter>,
  );

describe('RecipeTurntable', () => {
  const play = vi.spyOn(sounds, 'play').mockImplementation(() => undefined);
  beforeEach(() => {
    play.mockClear();
    // Reduced motion: the bottle is there at once.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps one card and turns the recipes with the arrows and the rings', () => {
    const { unmount } = show();
    expect(card()).toHaveAttribute('href', '/recettes/gin-concombre');
    expect(card()).toHaveAccessibleName(
      'Gin concombre, 14% vol., fraîcheur végétale',
    );

    fireEvent.keyDown(card(), { key: 'ArrowRight' });
    expect(card()).toHaveAttribute('href', '/recettes/rhum-ananas');
    expect(play).toHaveBeenCalledExactlyOnceWith('glass', 60, 1);

    // Round the turntable, both ways.
    fireEvent.keyDown(card(), { key: 'ArrowLeft' });
    fireEvent.keyDown(card(), { key: 'ArrowLeft' });
    expect(card()).toHaveAttribute('href', '/recettes/vodka-tomate');

    const calva = screen.getByRole('button', { name: 'Calva café' });
    fireEvent.click(calva);
    expect(card()).toHaveAttribute('href', '/recettes/calva-cafe');
    expect(calva).toHaveAttribute('aria-current', 'true');

    // The same bottle waits when coming back from its recipe.
    unmount();
    show();
    expect(card()).toHaveAttribute('href', '/recettes/calva-cafe');
  });
});

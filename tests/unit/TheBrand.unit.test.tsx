import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { addScene, watchScene, type SceneEntry } from '../../src/brand/engine';
import { SiteRoutes } from '../../src/App';
import TheBrand from '../../src/pages/TheBrand';

const WARNING =
  "L'abus d'alcool est dangereux pour la santé, à consommer avec modération.";

describe('The Brand', () => {
  const page = () =>
    render(
      <MemoryRouter initialEntries={['/the-brand']}>
        <TheBrand />
      </MemoryRouter>,
    );

  it('goes through the chapters of the brandbook, in its order', () => {
    page();
    const titles = screen
      .getAllByRole('heading', { level: 3 })
      .map((node) => node.textContent);
    const order = [
      'Zones de protection',
      '#374036',
      'TYPOGRAPHIEPRINCIPALEDM MONO',
      'typographiecourantedm mono',
      'Typographie secondaire : Magnolia',
      'Botanique',
      'Hédonisme',
      'Naturel',
      'Artistique',
    ].map((title) => titles.indexOf(title));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    for (const recipe of [1, 2, 3, 4])
      expect(screen.getByText(`Recette ${recipe}`)).toBeInTheDocument();
  });

  it('shows the health warning, and nothing the brandbook keeps private', () => {
    const { container } = page();
    expect(screen.getAllByText(WARNING).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/confidentiel/i);
    expect(container.textContent).not.toMatch(/bon pour la santé/i);
    expect(container.textContent).not.toMatch(/followers|abonnés/i);
  });

  it('has one main title and the site header', () => {
    page();
    expect(
      within(screen.getByRole('main')).getByRole('heading', { level: 1 }),
    ).toHaveTextContent('The Brand');
    expect(screen.getByRole('button', { name: 'MENU' })).toBeInTheDocument();
  });
});

it('sends whoever arrives on its address to the home page', () => {
  render(
    <MemoryRouter initialEntries={['/the-brand']}>
      <SiteRoutes />
    </MemoryRouter>,
  );
  expect(document.querySelector('[data-part="scene"]')).toBeNull();
  expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
});

describe('the clock of the scenes', () => {
  const HEIGHT = 1000;
  let frames: FrameRequestCallback[] = [];
  let removers: (() => void)[] = [];

  const scene = (top: number, height: number, chapter: string) => {
    const node = document.createElement('section');
    let y = top;
    node.getBoundingClientRect = () =>
      ({ top: y, height, bottom: y + height }) as DOMRect;
    const entry: SceneEntry = {
      node,
      chapter,
      tone: 'paper',
      p: 0,
      near: false,
    };
    removers.push(addScene(entry));
    return { node, move: (to: number) => (y = to) };
  };
  const play = (count = 1) => {
    act(() => {
      for (let i = 0; i < count; i += 1) {
        const due = frames;
        frames = [];
        for (const frame of due) frame(performance.now() + i * 16);
      }
    });
  };

  beforeEach(() => {
    vi.stubGlobal('innerHeight', HEIGHT);
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) =>
      frames.push(run),
    );
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
  });
  afterEach(() => {
    for (const remove of removers) remove();
    removers = [];
    frames = [];
    vi.unstubAllGlobals();
  });

  it('writes how far a scene has been scrolled, from 0 to 1', () => {
    const { node, move } = scene(0, 3000, 'a');
    play();
    expect(node.style.getPropertyValue('--p')).toBe('0.0000');
    move(-1000);
    play(200);
    expect(node.style.getPropertyValue('--p')).toBe('0.5000');
    move(-5000);
    play(2);
    move(-2000);
    play(200);
    expect(node.style.getPropertyValue('--p')).toBe('1.0000');
  });

  it('follows the scroll with a little delay', () => {
    const { node, move } = scene(0, 3000, 'a');
    play(2);
    move(-1000);
    play(3);
    const p = Number(node.style.getPropertyValue('--p'));
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(0.5);
  });

  it('tells which scene is on the screen', () => {
    const seen: string[] = [];
    removers.push(watchScene(({ chapter }) => seen.push(chapter)));
    const first = scene(0, 3000, 'one');
    const second = scene(3000, 3000, 'two');
    play();
    first.move(-3000);
    second.move(0);
    play();
    expect(seen).toEqual(['one', 'two']);
  });
});

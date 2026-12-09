import { expect, test, type Page } from '@playwright/test';

const WARNING =
  "L'abus d'alcool est dangereux pour la santé, à consommer avec modération.";
const CONSENT_KEY = 'aphra.age-consent';

async function enter(page: Page, path = '/') {
  await page.goto('/');
  await page.evaluate((key) => localStorage.setItem(key, 'e2e'), CONSENT_KEY);
  await page.goto(path);
}

test.describe('Site', () => {
  test('opens the envelope after OUI and shows the letter', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Aphra');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(WARNING)).toBeVisible();

    await page.getByRole('button', { name: 'OUI' }).click();

    await expect(page.getByText(/Bienvenue/)).toBeVisible({ timeout: 8000 });
  });

  test('keeps the whole envelope on a short laptop screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    const box = await page
      .getByRole('dialog')
      .locator('> div')
      .first()
      .boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(720);
  });

  test('browses every page from the menu', async ({ page }) => {
    await enter(page);

    for (const [name, path] of [
      ['Technique', '/technique'],
      ['Recettes', '/recettes'],
      ['Contact', '/contact'],
      ['Accueil', '/'],
    ]) {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page
        .getByRole('navigation', { name: 'Menu' })
        .getByRole('link', { name })
        .click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(path);
      await expect(page.getByText(WARNING)).toBeVisible();
    }
  });

  test('loads the images of the site plan', async ({ page }) => {
    await enter(page, '/recettes');

    const bottles = page.getByRole('img', { name: /Bouteille Aphra/ });
    await expect(bottles).toHaveCount(4);
    for (const bottle of await bottles.all())
      await expect
        .poll(() =>
          bottle.evaluate((img: HTMLImageElement) => img.naturalWidth),
        )
        .toBeGreaterThan(0);
  });

  test('sends unknown paths to the home page', async ({ page }) => {
    await enter(page, '/boutique');

    await expect.poll(() => new URL(page.url()).pathname).toBe('/');
    await expect(page.getByText(/Bienvenue/)).toBeVisible();
  });

  for (const path of [
    '/',
    '/technique',
    '/recettes',
    '/recettes/gin-concombre',
    '/contact',
  ]) {
    test(`fits a phone screen without horizontal scroll on ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await enter(page, path);

      await expect(page.getByText(WARNING)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });
  }

  test('declares the link preview metadata', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://aphralab.com/aphra-hello.jpg',
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Aphra',
    );
  });

  test('styles the health warning with the design kit tokens', async ({
    page,
  }) => {
    await enter(page);

    const warning = page.getByText(WARNING);
    await expect(warning).toHaveCSS('font-size', '12px');
    await expect(warning).toHaveCSS('color', 'rgb(55, 64, 54)');
    await expect(warning).toHaveCSS('font-family', /DM Mono/);
    expect(
      await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].some(
          (face) =>
            face.family.replace(/["']/g, '') === 'DM Mono' &&
            face.status === 'loaded',
        );
      }),
    ).toBe(true);
  });
});

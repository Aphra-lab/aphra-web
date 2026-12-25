import { expect, test, type Locator, type Page } from '@playwright/test';

const WARNING =
  "L'abus d'alcool est dangereux pour la santé, à consommer avec modération.";

/** Arrives on a path, answers OUI and skips the opening of the envelope. */
async function enter(page: Page, path = '/') {
  await page.goto(path);
  await page.getByRole('button', { name: 'OUI' }).click();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-part="gate"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'MENU' })).toBeVisible();
}

/** How much of the ellipse around a link is drawn, in degrees. */
function ellipse(link: Locator) {
  return link
    .locator('[data-part="ellipse"]')
    .evaluate((node) =>
      parseFloat(getComputedStyle(node).getPropertyValue('--drawn')),
    );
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

    await expect(page.locator('[data-part="gate"]')).toHaveCount(0, {
      timeout: 10000,
    });
    await expect(page.getByText(/Bienvenue/)).toBeVisible();
  });

  test('grows the letter of the envelope exactly onto the page', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'OUI' }).click();

    // The page fades in above the letter for half a second once the letter lies
    // on it: every box is read in the same frame.
    const boxes = await page.waitForFunction(() => {
      if (!document.querySelector('[data-part="site"].z-50')) return null;
      const box = (selector: string) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect ? [rect.x, rect.y, rect.width, rect.height] : [];
      };
      return ['header [role="img"]', 'main p'].map((selector) => ({
        copy: box(`[data-part="flight"] ${selector}`),
        real: box(`[data-part="site"] ${selector}`),
      }));
    });
    for (const { copy, real } of (await boxes.jsonValue()) ?? []) {
      expect(copy).toHaveLength(4);
      copy.forEach((value, i) => {
        expect(Math.abs(value - real[i])).toBeLessThan(1);
      });
    }
    await expect(page.locator('[data-part="gate"]')).toHaveCount(0);
    await expect(page.getByText(/Bienvenue/)).toBeVisible();
  });

  test('shows an empty letter under its heading, then types it', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('[data-cord]')).toHaveCount(0);
    await page.getByRole('button', { name: 'OUI' }).click();

    const sheet = page.locator('[data-part="card"] [data-part="letter"]');
    await expect(sheet.locator('header [role="img"]')).toBeVisible();
    await expect(sheet.locator('main p').first()).toBeHidden();

    // The first line can be read while the last one is still hidden.
    const typed = page.locator('[data-part="site"] main p').first();
    await expect(typed.locator('span span').first()).toBeVisible({
      timeout: 10000,
    });
    await expect(
      page.locator('[data-part="site"] address span span').last(),
    ).toBeHidden();

    await page.keyboard.press('Escape');
    await expect(page.locator('[data-part="site"] address')).toContainText(
      '94200 Ivry sur Seine',
    );
    await expect(typed.locator('span span')).toHaveCount(0);
  });

  // x, y, width and height on Clément's plan, in its own pixels.
  const plan: [string, string, number[]][] = [
    ['/', 'address', [700.7, 803.7, 518.1, 59.6]],
    ['/', 'img[src*="plantes"] >> nth=-1', [1421.2, 633.8, 366, 264]],
    ['/recettes', 'a[href$="gin-concombre"]', [105.7, 208.9, 408.4, 755.6]],
    ['/recettes', 'a[href$="vodka-tomate"]', [1405.7, 208.9, 408.4, 755.6]],
    ['/recettes/gin-concombre', 'article', [429, 218.9, 1067.6, 770.5]],
    ['/recettes/gin-concombre', 'dl >> nth=0', [1066, 396.5, 290.7, 313.2]],
    ['/recettes/calva-cafe', 'h2', [1078.5, 341.1, 290.4, 42.4]],
    ['/contact', 'main img', [1061.2, 206.4, 539.2, 787.5]],
  ];
  for (const [path, selector, box] of plan)
    test(`matches the site plan at 1920 x 1080: ${path} ${selector}`, async ({
      page,
    }) => {
      // The photos drift from their place on the plan: hold them still.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1920, height: 1080 });
      await enter(page, path);
      const real = await page
        .locator(`[data-part="site"] ${selector}`)
        .boundingBox();
      const found = [real?.x, real?.y, real?.width, real?.height];
      box.forEach((value, i) => {
        expect(
          Math.abs((found[i] ?? 0) - value),
          JSON.stringify(real),
        ).toBeLessThan(1.5);
      });
    });

  test('shows the envelope again on every arrival', async ({ page }) => {
    await enter(page);

    await page.reload();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/Bienvenue/)).toBeHidden();
  });

  test('leaves OUI bare until the pointer reaches it', async ({ page }) => {
    await page.goto('/');
    const oui = page.getByRole('button', { name: 'OUI' });
    await expect(page.getByRole('dialog')).toBeFocused();
    await expect(oui).toHaveCSS('outline-style', 'none');
    const drawn = () => ellipse(oui);
    expect(await drawn()).toBe(0);

    await oui.hover();

    await expect.poll(drawn).toBe(360);
    await expect(page.locator('html')).toHaveCSS('cursor', /svg/);
    await expect(oui).toHaveCSS('cursor', /svg.*pointer/);
  });

  test('circles the links of the letter under the pointer only', async ({
    page,
  }) => {
    await enter(page);

    const link = page.getByRole('link', { name: 'recettes', exact: true });
    expect(await ellipse(link)).toBeLessThan(360);
    await link.hover();
    await expect.poll(() => ellipse(link)).toBe(360);
    await link.click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/recettes');
  });

  test('keeps the whole envelope on a short laptop screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    const box = await page.locator('[data-part="envelope"]').boundingBox();
    expect(box).not.toBeNull();
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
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
      await page.getByRole('button', { name: 'MENU' }).click();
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

  test('colours a bottle under the pointer only', async ({ page }) => {
    await enter(page, '/recettes');
    const bottle = page.getByRole('img', { name: /Gin/ });
    await page.mouse.move(0, 0);
    await expect(bottle).toHaveCSS('filter', 'grayscale(1)');

    await bottle.hover();

    await expect(bottle).toHaveCSS('filter', 'grayscale(0)');
  });

  test('lets the words of the letter circle themselves in turn', async ({
    page,
  }) => {
    await enter(page);
    await page.mouse.move(0, 0);

    const starts = await page
      .locator('[data-part="site"] main [data-part="ellipse"]')
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const style = getComputedStyle(node);
          return `${style.animationName} ${style.animationDelay}`;
        }),
      );

    expect(starts).toEqual([
      'circle-itself 2s',
      'circle-itself 6s',
      'circle-itself 10s',
    ]);
  });

  test('circles the pages of the menu under the pointer', async ({ page }) => {
    await enter(page);
    await page.getByRole('button', { name: 'MENU' }).click();
    const item = page
      .getByRole('navigation', { name: 'Menu' })
      .getByRole('link', { name: 'Recettes' });
    expect(await ellipse(item)).toBe(0);

    // Anywhere on the row, not only on the word.
    const row = await item.locator('..').boundingBox();
    await page.mouse.move(
      (row?.x ?? 0) + (row?.width ?? 0) - 6,
      (row?.y ?? 0) + (row?.height ?? 0) / 2,
    );
    await expect.poll(() => ellipse(item)).toBe(360);
  });

  test('brings the face of a recipe to life with its bottle', async ({
    page,
  }) => {
    await enter(page, '/recettes');
    const card = page.locator('a[href$="vodka-tomate"]');
    const face = card.locator('[data-part="alive"]');
    await page.mouse.move(0, 0);
    await expect(face).toHaveCSS('opacity', '0');

    await card.hover();

    await expect(face).toHaveCSS('opacity', '1');
    await expect(face).toHaveCSS('animation-name', 'face');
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

  test('shows phones the letter alone, on the lines of the plan', async ({
    page,
  }) => {
    const photos: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/images/accueil-'))
        photos.push(request.url());
    });
    await page.setViewportSize({ width: 375, height: 667 });
    await enter(page);

    const site = page.locator('[data-part="site"]');
    await expect(site.locator('[data-part="letter-sheet"]')).toHaveCSS(
      'border-left-width',
      '0px',
    );
    for (const photo of await site.locator('img[src*="accueil-"]').all())
      await expect(photo).toBeHidden();
    expect(photos).toEqual([]);

    // Five lines, as written: none wraps on its own.
    const lines = await site
      .locator('main p')
      .first()
      .evaluate(
        (p) =>
          p.getBoundingClientRect().height /
          parseFloat(getComputedStyle(p).lineHeight),
      );
    expect(Math.round(lines)).toBe(5);
  });

  test('turns the bottles under the finger, in a card that stays', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 659 });
    await enter(page, '/recettes');
    const stage = page.locator('[data-part="turntable"]');
    const card = stage.getByRole('link');
    const bottle = stage.locator('[data-turn="bottle"][data-recipe="1"]');
    await expect(card).toHaveAttribute('href', '/recettes/gin-concombre');
    await expect(bottle).toHaveCSS('filter', 'grayscale(1)');

    const box = await stage.boundingBox();
    if (!box) throw new Error('no card');
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.8, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, y, { steps: 8 });
    await page.mouse.up();

    // The next bottle comes to the front, in colour. Nothing opens.
    await expect(card).toHaveAttribute('href', '/recettes/rhum-ananas');
    await expect(bottle).toHaveCSS('filter', 'grayscale(0)');
    expect(new URL(page.url()).pathname).toBe('/recettes');
    expect(await stage.boundingBox()).toEqual(box);

    // A tap opens the recipe in front.
    await page.mouse.click(box.x + box.width / 2, y);
    await expect
      .poll(() => new URL(page.url()).pathname)
      .toBe('/recettes/rhum-ananas');
  });

  // Windows as browsers leave them: MacBook Air and Pro in Chrome and Safari,
  // with and without bookmarks, then a laptop, tablets and phones, bars shown.
  for (const [width, height] of [
    [1920, 950],
    [1728, 1000],
    [1512, 860],
    [1512, 770],
    [1470, 800],
    [1440, 790],
    [1440, 715],
    [1366, 650],
    [1280, 665],
    [1280, 600],
    [1024, 768],
    [820, 1180],
    [768, 1024],
    [430, 932],
    [393, 852],
    [393, 659],
    [375, 667],
    [375, 553],
    [360, 640],
  ])
    test(`shows home, recipes and contact without scrolling at ${width} x ${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await enter(page, '/');
      const extra = () =>
        page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        );
      expect(await extra(), 'home').toBeLessThanOrEqual(0);
      // The last line of the letter stays above the health warning.
      const address = await page
        .locator('[data-part="site"] address')
        .boundingBox();
      const warning = await page
        .locator('[data-part="site"] footer')
        .boundingBox();
      expect((address?.y ?? 0) + (address?.height ?? 0)).toBeLessThan(
        warning?.y ?? 0,
      );

      await enter(page, '/recettes');
      expect(await extra(), 'recipes').toBeLessThanOrEqual(0);

      await enter(page, '/contact');
      expect(await extra(), 'contact').toBeLessThanOrEqual(0);
      const photo = await page.locator('main img').boundingBox();
      expect(photo?.height ?? 0).toBeGreaterThan(100);
    });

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

test.describe('The Brand', () => {
  /** The only way in: the menu. */
  async function openBrand(page: Page) {
    await enter(page);
    await page.getByRole('button', { name: 'MENU' }).click();
    await page.getByRole('link', { name: 'The Brand' }).click();
    await expect(page).toHaveURL(/the-brand$/);
  }

  test('is never the page behind the envelope', async ({ page }) => {
    await enter(page, '/the-brand');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(/Bienvenue/)).toBeVisible();
  });

  const progress = (page: Page, index: number) =>
    page
      .locator('[data-part="scene"]')
      .nth(index)
      .evaluate((node) => Number(node.style.getPropertyValue('--p')));

  test('opens from the menu and unrolls as the page is scrolled', async ({
    page,
  }) => {
    await openBrand(page);
    await expect(page.getByText(WARNING).first()).toBeVisible();

    expect(await progress(page, 0)).toBe(0);
    await page.evaluate(() => {
      window.scrollTo(0, window.innerHeight);
    });
    await expect.poll(() => progress(page, 0)).toBeGreaterThan(0.1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test('keeps the wordmark in the middle while its two texts scroll past', async ({
    page,
  }) => {
    await openBrand(page);
    const scene = page.locator('[data-part="scene"]').first();
    /** The middle of the wordmark and the tops of both texts, at `share`. */
    const look = async (share: number) => {
      await scene.evaluate((node, at) => {
        window.scrollTo(
          0,
          (node.getBoundingClientRect().height - window.innerHeight) * at,
        );
      }, share);
      await expect.poll(() => progress(page, 0)).toBeCloseTo(share, 2);
      return scene.evaluate((node) => {
        const word = node.querySelector(
          '[data-logo="word"] > path:not(.b-guide)',
        );
        const box = word?.getBoundingClientRect() ?? new DOMRect();
        return {
          word: (box.left + box.right) / 2 / window.innerWidth,
          texts: [...node.querySelectorAll('.b-box')].map(
            (text) => text.getBoundingClientRect().top,
          ),
        };
      });
    };
    const first = await look(0.35);
    const second = await look(0.68);
    expect(first.word).toBeCloseTo(0.5, 1);
    expect(second.word).toBeCloseTo(first.word, 2);
    expect(second.texts[0]).toBeLessThan(first.texts[0]);
    expect(second.texts[1]).toBeLessThan(first.texts[1]);
    // One after the other.
    expect(first.texts[0]).toBeLessThan(first.texts[1]);
  });

  test('starts again from the top once the end is reached', async ({
    page,
  }) => {
    await openBrand(page);
    await expect(page.locator('[data-part="scene"]').first()).toBeVisible();
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('stays at its end for visitors who ask for less movement', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openBrand(page);
    await expect(page.locator('[data-part="scene"]').first()).toBeVisible();
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  });
});

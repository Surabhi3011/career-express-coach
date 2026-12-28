import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const kit = ['Specialist', 'A promotion', 'This month', 'On my own', 'Under $100'];

async function openFinder(page: Page) {
  await page.goto('./');
  const finder = page.locator('#route');
  await finder.scrollIntoViewIfNeeded();
  await expect(finder.locator('astro-island')).not.toHaveAttribute('ssr');
  return finder;
}

async function answer(page: Page, answers: string[]) {
  for (const name of answers) await page.getByRole('button', { name, exact: true }).click();
}

test.describe('with motion turned off', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('the page is labelled as a sample and stays out of search', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await page.keyboard.press('End');
    await expect(page.getByText('Sample site by Surabhi Gupta')).toBeInViewport();
  });

  test('keyboard alone answers, goes back and reaches the offer', async ({ page }) => {
    const finder = await openFinder(page);
    const press = async (name: string) => {
      await finder.getByRole('button', { name, exact: true }).focus();
      await page.keyboard.press('Enter');
    };
    await press('Specialist');
    await expect(finder.getByRole('heading', { name: 'What do you want next?' })).toBeFocused();
    await expect(finder.getByRole('list', { name: 'Question 2 of 5' })).toBeVisible();
    await press('Back');
    await expect(finder.getByRole('heading', { name: 'Where are you now?' })).toBeFocused();
    await expect(finder.getByRole('button', { name: 'Specialist' })).toHaveAttribute('aria-pressed', 'true');
    for (const name of kit) await press(name);

    await expect(finder.getByRole('heading', { name: 'Your route' })).toBeFocused();
    await expect(finder.getByRole('status')).toHaveText(/Your route goes to The Promotion Case Kit, \$39\. You want a promotion/);
    await expect(finder.getByRole('heading', { name: 'The Promotion Case Kit' })).toBeVisible();
    await expect(finder.getByRole('button', { name: 'Skip the ride' })).toHaveCount(0);
    await press('See the whole network');
    await expect(finder.getByRole('button', { name: 'Back to my route' })).toBeFocused();
    await finder.getByRole('link', { name: 'See this offer' }).press('Enter');
    await expect(page).toHaveURL(/\/shop\/case-kit\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'The Promotion Case Kit' })).toBeVisible();
  });

  test('nothing is saved, and starting again clears the answers', async ({ page }) => {
    const finder = await openFinder(page);
    await answer(page, kit);
    await finder.getByRole('button', { name: 'Start again' }).click();
    await expect(finder.locator('[aria-pressed=true]')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  });

  test('passes axe at the start, at the result and with links in place', async ({ page }) => {
    await openFinder(page);
    const scan = async () => {
      await page.evaluate(() => scrollTo(0, 0));
      expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    };
    await scan();
    await answer(page, kit);
    await scan();
  });

  test('every link on the page goes somewhere', async ({ page }) => {
    await page.goto('./');
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('a[href*="#"]')].map((a) => a.getAttribute('href')?.split('#')[1] ?? '').filter((id) => id && !document.getElementById(id)));
    expect(missing).toEqual([]);
  });

  test('no sideways scrolling, and quiz buttons are at least 44 px', async ({ page }) => {
    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const finder = await openFinder(page);
      for (const box of await finder.getByRole('button').evaluateAll((all) => all.map((b) => b.getBoundingClientRect().height))) {
        expect(box).toBeGreaterThanOrEqual(43.9);
      }
      await answer(page, kit);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    }
  });

  test('map labels never touch each other, a line or another station', async ({ page }) => {
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');
      await page.evaluate(() => document.fonts.ready);
      const clashes = await page.evaluate(() => {
        const svg = [...document.querySelectorAll<SVGSVGElement>('.hero .map')].find((m) => m.getClientRects().length > 0);
        if (!svg) return ['no map'];
        const matrix = svg.getScreenCTM();
        const labels = [...svg.querySelectorAll('[data-label]')].map((el) => ({ name: el.textContent ?? '', box: el.getBoundingClientRect() }));
        const found: string[] = [];
        const frame = svg.getBoundingClientRect();
        labels.forEach(({ name, box }, i) => {
          if (box.left < Math.max(0, frame.left) || box.right > Math.min(innerWidth, frame.right)) found.push(`${name} is cut off`);
          for (const other of labels.slice(i + 1)) {
            if (box.left < other.box.right && other.box.left < box.right && box.top < other.box.bottom && other.box.top < box.bottom) found.push(`${name} / ${other.name}`);
          }
          for (const circle of svg.querySelectorAll('[data-station] circle')) {
            const c = circle.getBoundingClientRect();
            if (box.left < c.right && c.left < box.right && box.top < c.bottom && c.top < box.bottom) found.push(`${name} / station`);
          }
        });
        for (const line of svg.querySelectorAll<SVGPathElement>('.line')) {
          for (let at = 0; at < line.getTotalLength(); at += 4) {
            const p = line.getPointAtLength(at).matrixTransform(matrix ?? undefined);
            for (const { name, box } of labels) {
              if (p.x > box.left && p.x < box.right && p.y > box.top && p.y < box.bottom) found.push(`${name} / line`);
            }
          }
        }
        // The words above the map must stay clear of it too.
        const words = document.querySelector('.hero .words .actions')?.getBoundingClientRect();
        for (const { name, box } of labels) if (words && box.top < words.bottom && box.left < words.right) found.push(`${name} / words`);
        return [...new Set(found)];
      });
      expect(clashes, `${width}px`).toEqual([]);
    }
  });

  test('the result never sits on top of its route', async ({ page }) => {
    const sets = [kit, ['Informal lead', 'A promotion', 'In 3 months', 'With a group', 'Up to $1,500'], ['Between roles', 'A better salary', 'In 3 months', 'One-to-one', 'More, for close support']];
    for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const set of sets) {
        const finder = await openFinder(page);
        await answer(page, set);
        const clear = await finder.evaluate((root) => {
          const words = root.querySelector('[data-offer]')?.getBoundingClientRect();
          const ride = [...root.querySelectorAll('[data-ride]')].find((r) => r.getClientRects().length > 0);
          const boxes = [...(ride?.querySelectorAll('[data-stop]') ?? [])].map((s) => s.getBoundingClientRect());
          return words !== undefined && boxes.length > 3 && boxes.every((b) => b.top >= words.bottom || b.bottom <= words.top || b.left >= words.right);
        });
        expect(clear, `${width}px ${set[3]}`).toBe(true);
      }
    }
  });
});

test('the ride finishes in under three seconds', async ({ page }) => {
  const finder = await openFinder(page);
  await answer(page, kit);
  const start = Date.now();
  await expect(finder.getByRole('heading', { name: 'The Promotion Case Kit' })).toBeVisible();
  await expect(finder.getByRole('button', { name: 'Skip the ride' })).toHaveCount(0);
  expect(Date.now() - start).toBeLessThan(3000);
});

test('the ride can be skipped', async ({ page }) => {
  const finder = await openFinder(page);
  await answer(page, kit);
  await finder.getByRole('button', { name: 'Skip the ride' }).click();
  await expect(finder.getByRole('link', { name: 'See this offer' })).toBeVisible({ timeout: 300 });
  const stops = finder.locator('[data-ride]').filter({ visible: true }).locator('[data-stop]');
  await expect(stops).toHaveCount(5);
  expect(await stops.evaluateAll((all) => all.map((el) => getComputedStyle(el).opacity))).toEqual(['1', '1', '1', '1', '1']);
});

test('the words, map and offers still show without JavaScript', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto(baseURL ?? '');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Map of the three lines' }).filter({ visible: true })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Manager Track' })).toBeVisible();
});

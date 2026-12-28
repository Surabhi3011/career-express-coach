import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const paths = ['./', './shop/', './shop/case-kit/', './shop/bundle/', './manager-track/', './private/', './checkout/', './nowhere/'];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

/** Keeps scrolling to the next sleeping island until every one is awake. */
async function wake(page: Page) {
  await expect.poll(() => page.evaluate(() => {
    const asleep = [...document.querySelectorAll('astro-island[ssr]')];
    // The island itself has no box, so scroll to what is inside it.
    [...(asleep[0]?.children ?? [])].find((el) => el.getClientRects().length > 0)?.scrollIntoView({ block: 'center' });
    return asleep.length;
  }), { timeout: 15000 }).toBe(0);
  await page.evaluate(() => scrollTo(0, 0));
}

test('every page passes axe, is labelled, and never scrolls sideways', async ({ page }) => {
  test.slow();
  for (const path of paths) {
    await page.goto(path);
    await wake(page);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.getByText('Sample site by Surabhi Gupta', { exact: true })).toBeInViewport();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations, path).toEqual([]);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} ${width}px`).toBeLessThanOrEqual(width);
    }
  }
});

test('shop to checkout: cart survives a refresh, hints once, sends nothing', async ({ page }) => {
  const add = async (id: string, name: string) => {
    await page.goto(`./shop/${id}/`);
    await wake(page);
    await page.getByRole('button', { name: `Add to cart: ${name}` }).click();
  };
  await add('case-kit', 'The Promotion Case Kit');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Cart (1)' })).toBeVisible();
  await add('first-90', 'First 90 Days Planner');
  await page.getByRole('link', { name: 'Go to checkout' }).click();
  await page.reload();
  const main = page.getByRole('main');
  await expect(main.getByText('$84')).toBeVisible();
  await expect(main.getByText('All three cost $89 together.')).toHaveCount(1);

  const requests: string[] = [];
  page.on('request', (r) => requests.push(`${r.method()} ${r.url()}`));
  await page.getByRole('button', { name: 'Review order' }).click();
  await expect(page.getByLabel('Email')).toBeFocused();
  await expect(page.getByText('Enter an email address')).toBeVisible();
  await page.getByLabel('Email').fill('zephyr@example.com');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Check your order' })).toBeFocused();
  await expect(page.locator('input')).toHaveCount(0); // no card fields, anywhere
  await page.getByRole('button', { name: 'Remove First 90 Days Planner' }).click();
  await expect(main.getByText('$39')).toHaveCount(2);
  await page.getByRole('button', { name: 'Finish demo' }).click();
  await expect(page.getByText('nothing was charged')).toBeVisible();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Cart', exact: true })).toBeVisible();
  expect(requests.filter((r) => /zephyr|POST/i.test(r))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('zephyr');
});

test('an empty or damaged cart is handled', async ({ page }) => {
  await page.goto('./checkout/');
  await expect(page.getByRole('heading', { name: 'Your cart is empty.' })).toBeVisible();
  await page.evaluate(() => localStorage.setItem('career-express-cart', '["nope", 3]'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your cart is empty.' })).toBeVisible();
});

test('says when the bundle already covers something in the cart', async ({ page }) => {
  await page.goto('./checkout/');
  await page.evaluate(() => localStorage.setItem('career-express-cart', '["case-kit","bundle"]'));
  await page.reload();
  await expect(page.getByText('All three already includes The Promotion Case Kit.')).toBeVisible();
});

test('sample PDFs open', async ({ request }) => {
  for (const file of ['career-map', 'promotion-case-kit-preview']) {
    const response = await request.get(`./samples/${file}.pdf`);
    expect(response.ok()).toBe(true);
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('application, call and map forms check answers and keep nothing', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(`${r.method()} ${r.url()}`));

  await page.goto('./manager-track/');
  await wake(page);
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByRole('radio', { name: 'Informal lead' })).toBeFocused();
  await expect(page.getByText('Choose one to continue.')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.getByLabel('First name').fill('Zephyr');
  await page.getByLabel('Email').fill('zephyr@example.com');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Application finished' })).toBeFocused();

  await page.goto('./private/');
  await wake(page);
  await expect(page.getByRole('group', { name: 'Which day?' }).getByRole('radio')).toHaveCount(10);
  await page.getByRole('group', { name: 'Which day?' }).getByRole('radio').first().check({ force: true });
  await page.getByRole('radio', { name: '12:30 pm' }).check({ force: true });
  await page.getByLabel('First name').fill('Zephyr');
  await page.getByRole('button', { name: 'Book the call' }).click();
  await expect(page.getByText('nothing was booked')).toBeVisible();

  await page.goto('./');
  await wake(page);
  await page.getByLabel('Email').fill('zephyr@example.com');
  await page.getByRole('button', { name: 'Send me the map' }).click();
  await expect(page.getByRole('link', { name: 'Open the Career Map (PDF)' })).toBeVisible();

  expect(requests.filter((r) => /zephyr|POST/i.test(r))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage) + document.cookie)).not.toContain('ephyr');
});

test('pitch mode: the name survives every page and the invented coach disappears', async ({ page }) => {
  const name = "Dr. O'Neil & Co";
  const check = async () => {
    await expect(page.getByText(`Concept for ${name} by Surabhi Gupta. Not their official website.`)).toBeInViewport();
    await expect(page.getByRole('banner').getByRole('link', { name, exact: true })).toBeVisible();
    await expect(page.locator('body')).not.toContainText('Career Express');
    await expect(page.locator('body')).not.toContainText('Tessa');
  };
  await page.goto(`./?for=${encodeURIComponent(name)}`);
  await wake(page);
  await check();
  await page.getByRole('banner').getByRole('link', { name: 'Shop' }).click();
  await check();
  await page.getByRole('link', { name: 'Salary Talk Scripts' }).click();
  await wake(page);
  await check();
  await page.getByRole('button', { name: /^Add to cart/ }).click();
  await page.getByRole('link', { name: 'Go to checkout' }).click();
  await check();
  await page.goto(`./manager-track/?for=${encodeURIComponent(name)}`);
  await check();
});

test('a bad pitch name falls back, and the longest fits a small phone', async ({ page }) => {
  await page.goto(`./?for=${encodeURIComponent('<img src=x onerror=alert(1)>')}`);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Career Express' })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['./', './checkout/']) {
    await page.goto(`${path}?for=${'W'.repeat(40)}`);
    await expect(page.getByRole('banner').getByRole('link', { name: 'W'.repeat(40) })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

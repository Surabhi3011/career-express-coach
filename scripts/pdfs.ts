// Prints the sample pages on the built site to PDF. Run `npm run build` first, then `npm run pdfs`.
import { chromium } from '@playwright/test';
import { preview } from 'astro';
import { pdfs } from '../src/data/sheets.ts';

const server = await preview({ root: '.', server: { port: 4399 }, logLevel: 'error' });
const browser = await chromium.launch();
for (const { file, title, sheets, page: path } of pdfs) {
  const page = await browser.newPage();
  await page.goto(`http://localhost:4399/career-express-coach${path}`);
  await page.evaluate(({ ids, title }) => {
    const found = ids.map((id) => document.querySelector<HTMLElement>(`[data-sheet="${id}"]`));
    document.body.replaceChildren(...found.filter((el) => el !== null));
    document.title = title;
    for (const el of found) if (el) el.style.cssText = 'width:8.5in;height:10.99in;outline:0;break-after:page';
  }, { ids: sheets, title });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `public/samples/${file}`, width: '8.5in', height: '11in', printBackground: true, tagged: true });
  await page.close();
}
await browser.close();
await server.stop();

# Career Express

A sample website for a **fictional** career coach, designed and built by Surabhi Gupta.

**Live:** https://surabhi3011.github.io/career-express-coach/

![A transit map with three lines, one for each kind of offer](docs/desktop.png)

Each offer is a line and each milestone is a station. Answer five questions and your route draws itself to the offer that fits, within your budget.

<img src="docs/phone.png" alt="A finished route on a phone" width="300">

## What is real and what is not

- The coach, offers and prices are placeholders. Nothing can be bought, and no result is promised.
- Checkout, application, call and email forms are demos. Nothing typed is sent or saved. Only the cart is remembered, in your own browser.
- The sample PDFs are real and free to use for yourself.

## How it is built

Astro, React for the interactive parts, GSAP, and plain CSS. It is a static site on GitHub Pages with no backend or analytics. Offers, the map, the quiz and its scoring are all data in `src/data/`.

```bash
npm install
npm run dev        # local server
npm run check      # types
npm test           # logic, including all 432 quiz answers
npm run build && npm run test:e2e   # Chromium and WebKit, with accessibility checks
npm run pdfs       # remake the sample PDFs after a build
```

Sources and licences are in [CREDITS.md](CREDITS.md).

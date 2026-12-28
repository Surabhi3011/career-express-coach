# ARCHITECTURE.md: Career Express

## 1. Overview

A static Astro site with a few React islands, hosted on GitHub Pages at `https://surabhi3011.github.io/career-express-coach/`.

```
src/data/*.ts ──► Astro pages (static HTML) ──► GitHub Pages
      │
      └────────► React islands: route finder, map, cart, checkout
                        │
                 nanostores (answers, cart) ──► localStorage (cart only)
```

No server, no database, no analytics, no third-party embeds. Quiz answers stay in memory and disappear on refresh.

## 2. Stack

Checked on 28 December 2026: this combination installs, type-checks and builds together with a GitHub Pages base path.

| Need | Choice |
|---|---|
| Site | Astro 7 (Node 22.23.4 or newer; use 24 in CI) |
| Interactive parts | React 19 via `@astrojs/react` |
| Animation | GSAP 3.15 with `@gsap/react`, ScrollTrigger, DrawSVG and MotionPath (free under GSAP's standard licence) |
| Shared state | `nanostores`, `@nanostores/react` |
| Fonts | `@fontsource-variable/hanken-grotesk`, `@fontsource/overpass-mono` (self-hosted, OFL) |
| Tests | Vitest, Playwright, `@axe-core/playwright` |
| Types | **TypeScript 6.** `@astrojs/check` does not accept 7 yet |

## 3. The sample business

**Career Express**, run by the fictional coach **Tessa Marlowe**, for experienced specialists moving into management. Contact: `hello@example.com`. Prices are samples in USD.

| Line | Offer | Price | Format |
|---|---|---:|---|
| **S** Self-paced (blue) | The Promotion Case Kit | $39 | Workbook + templates |
| | Salary Talk Scripts | $29 | 24-page guide |
| | First 90 Days Planner | $45 | Notion + PDF planner |
| | All three | $89 | Bundle (saves $24) |
| **G** Group (red) | Manager Track | $1,200 | 8 weeks, small group, live |
| **P** Private (green) | Private Route | $3,500 | 12 weeks, 1:1 |
| Free | Where Am I? Career Map | Free | One-page PDF |

## 4. Pages

| Route | Content |
|---|---|
| `/` | Map hero, route finder, the three lines, how it works, about, free map |
| `/shop/` | Digital products and bundle |
| `/shop/[slug]/` | Product page with a real preview of the pages inside |
| `/manager-track/` | Group programme: week-by-week line, who it is for, who it is not for, FAQ |
| `/private/` | 1:1 coaching and demo call booking |
| `/checkout/` | Demo checkout |
| `/404.html` | "This station is closed" |

### Home page, top to bottom

1. **Header:** name, Shop, Manager Track, Private, cart.
2. **Hero:** "You're good at the job. Here's the way to the next one." The full network is drawn behind and beside the text, with "You are here" in amber. Main button: "Find my route". Second: "See the shop".
3. **Route finder** (section 5), in the page and not in a pop-up.
4. **Three lines.** One band per offer, with its price, length and stops. Different layouts, not three equal cards.
5. **Look inside.** A flip-through preview of four real sample pages from the Promotion Case Kit.
6. **About Tessa.** Short, with one portrait-shaped graphic or licensed photo.
7. **Proof placeholder.** "Your client stories go here, with permission."
8. **Free Career Map** sign-up (demo).

On wide screens, a small train moves along a line at the left edge as the visitor reads. It is hidden on small screens and from screen readers.

## 5. Route finder

Five questions, one at a time, with Back always available:

1. **Where are you now?** Specialist · Informal lead · New manager · Between roles
2. **What do you want next?** A promotion · A better salary · To settle into a new role · To work out what's next
3. **How soon?** This month · In 3 months · In 6 months or more
4. **How do you like to work?** On my own · With a group · One-to-one
5. **What would you like to spend?** Under $100 · Up to $1,500 · More for close support

**Scoring** is a table in `src/data/quiz.ts`, not `if` statements. Each answer adds points to offers, then these rules apply in order:

1. Budget is a ceiling: never recommend an offer above it.
2. Highest score wins. Ties go to the **cheaper** offer.
3. "Work out what's next" with a budget under $100 goes to the free map first.

```ts
interface RouteResult {
  primary: OfferId;
  reasons: [string, string];            // built from the visitor's own answers
  alternative: OfferId | null;          // always the next cheaper suitable option
  stations: StationId[];                // 4-6 stops from "You are here"
}
```

**The result:** the camera moves to "You are here", the route draws station by station in the offer's colour, then the offer appears with its two reasons and price. "See the whole network" zooms back out.

The result is also plain text and announced politely, so it works with no animation and with a screen reader.

## 6. The map

```ts
interface Station { id: string; label: string; x: number; y: number; lines: LineId[]; labelSide: 'l' | 'r' | 't' | 'b' }
interface Line { id: LineId; letter: 'S' | 'G' | 'P'; name: string; colour: string; path: StationId[] }
```

- Lines run at 0, 45 and 90 degrees with rounded corners, generated from station positions by one tested function.
- About 16 stations: You are here, Name the goal, Collect evidence, Write the case, Ask, Practise the talk, Agree the number, First week, First one-to-one, First hard call, and so on.
- **Two layouts from the same data model:** wide for desktop and tall for phones. Do not shrink the wide one.
- Stations linked to an offer are real links with visible focus.

## 7. Shop and checkout

- Digital products only in the cart, quantity one each. The programme and 1:1 use "Apply" and "Book a call".
- If two or more single products are in the cart, say once: "All three cost $89 together". Never swap it automatically.
- **Checkout:** email, then a review step. **There are no card fields at all.** The final button is "Finish demo".
- **Confirmation:** "This is a sample site, so nothing was charged. On your site the download would arrive by email now." Link to a real sample PDF of four pages, the same four shown on the home page.
- Pure, tested functions: `scoreQuiz`, `buildRoute`, `linePath`, `cartTotal`, `bundleHint`, `formatMoney`.

## 8. Demo and pitch mode

- **Concept ribbon** on every page: "Sample site by Surabhi Gupta · Want one for your coaching business?" linking to `mailto:surabhi@surabhigeo.com`.
- **Personal preview:** `?for=Name` swaps the displayed brand and makes the ribbon read "Concept for [Name] by Surabhi Gupta. Not their official website."
  - Letters, numbers, spaces and `&'.-` only, 40 characters maximum, inserted as text and never as HTML.
  - Kept across internal links. The ribbon cannot be dismissed in this mode.
  - The fictional coach's name changes to "Your coach", so no invented person is linked to a real business.
- `<meta name="robots" content="noindex">` on every page.

## 9. Quality targets

| Area | Target |
|---|---|
| Lighthouse mobile | Performance 90+, accessibility 100 |
| LCP / CLS | Under 2.5 s / under 0.05 |
| JavaScript on home | Under 160 KB gzipped (React's client is about 66 KB of that) |
| Accessibility | WCAG 2.2 AA, full keyboard use, touch targets 44 px |
| Widths | 360, 390, 768, 1024, 1440 with no sideways scrolling |

## 10. Folder layout

```
src/
├── pages/        index, shop/, manager-track, private, checkout, 404
├── layouts/      Base.astro
├── sections/     Hero, Lines, LookInside, About, FreeMap (.astro)
├── islands/      RouteFinder, NetworkMap, Cart, Checkout, CallBooking (.tsx)
├── data/         site.ts, offers.ts, map.ts, quiz.ts, faq.ts
├── lib/          quiz.ts, route.ts, linePath.ts, cart.ts, money.ts, pitch.ts, withBase.ts
├── stores/       cart.ts, answers.ts
└── styles/       tokens.css, global.css
public/samples/   career-map.pdf, promotion-case-kit-preview.pdf
```

## 11. Deployment

GitHub Actions on push to `main`: install, check, unit tests, build, end-to-end tests against the preview, deploy to Pages. In `astro.config.mjs`: `site: 'https://surabhi3011.github.io'`, `base: '/career-express-coach'`, `trailingSlash: 'always'`.

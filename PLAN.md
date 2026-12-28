# PLAN.md: Career Express

Work top to bottom. Tick a box only when its "done when" is true. Rules are in `CLAUDE.md`, details in `ARCHITECTURE.md`.

## Phase 0: Surabhi, before coding

- [x] Create a public GitHub repo named `career-express-coach`, add these three files, and set Pages to deploy from GitHub Actions.
- [ ] Optional: pick one licensed portrait for the fictional coach (Unsplash or Pexels), someone in a plain setting looking natural. Add the link to `CREDITS.md`. Without it, the build uses a graphic portrait.

## Phase 1: Foundation

- [x] **P1.1 Scaffold.** Astro, React, GSAP, nanostores, fonts, tests, strict TypeScript 6, `withBase()`, deploy workflow.
  - *Done when:* a styled placeholder page is live on GitHub Pages and its links work.
- [x] **P1.2 Design tokens and base layout.** Colours, type scale, line badges (S, G, P), stations, buttons, header, footer, concept ribbon.
  - *Done when:* a visitor can tell which offer a section is about without reading its heading.
- [x] **P1.3 Offers and cart logic.** All offers, totals and the bundle hint, with tests.

## Phase 2: The big idea

- [x] **P2.1 Map data and drawing.** Stations, lines and the path function, with separate desktop and phone layouts. Static first.
  - *Done when:* no labels overlap at 360, 390, 768 and 1440 px, and it does not resemble a real city's network.
- [x] **P2.2 Quiz scoring.** The scoring table and rules, built test-first.
  - *Done when:* tests run **every possible combination of answers** and prove that nothing exceeds the chosen budget, every offer can be reached, and every result has two sensible reasons.
- [x] **P2.3 Route finder screens.** Five questions, Back, progress as stations, keyboard and screen-reader support.
- [x] **P2.4 Route drawing.** Move to the start, draw the route, reveal the offer, zoom back out.
  - *Done when:* it takes under 3 seconds, can be skipped, and reads correctly with motion turned off.
- [x] **P2.5 Hero** using the same map component.

**CHECKPOINT:** stop and show Surabhi the hero and route finder on a phone. This is the part that sells. Improve it before moving on.

## Phase 3: Complete the site

- [x] **P3.1 Rest of the home page:** three lines, look inside, about, proof placeholder, free map, reading-progress train.
- [x] **P3.2 Sample PDFs.** Design a one-page Career Map and a four-page kit preview, the same four pages the home page shows, that are useful in their own right.
- [x] **P3.3 Shop and product pages.**
- [x] **P3.4 Cart and demo checkout.** No card fields.
- [x] **P3.5 Manager Track and Private pages** with demo application and call booking.
- [x] **P3.6 Pitch mode** (`?for=`) and the 404 page.
  - *Done when:* `?for=<script>` shows plain text or falls back, and a real name survives moving between pages.

## Phase 4: Finish

- [x] **P4.1 Motion pass.** Remove anything that delays reading or buying. Check reduced motion.
- [x] **P4.2 Copy pass.** Cut every line another coach could also say. Limit the transit wordplay.
- [x] **P4.3 Test.** Every quiz path, cart after refresh, empty checkout, invalid email, long pitch names, 360 px, keyboard only, axe, Lighthouse targets.
- [x] **P4.4 Launch.** README, screenshots, a social preview image, and a live check in a private window.

## If time is short, cut in this order

Reading-progress train → flip-through preview (show still pages) → call booking calendar (use a simple form) → separate product pages.
**Never cut:** the route finder, the phone map, quiz tests, the ribbon.

## How to use it in a pitch

1. Send the link with their name: `…/career-express-coach/?for=Their+Brand`.
2. Point to one thing: "Take the five-question quiz and watch it pick an offer."
3. Then say what it does for them: visitors who are unsure get sent to the right product instead of leaving.

**Adapts easily:** the map, quiz and offers are data, so a business, writing or design coach needs new content rather than new code.

**A real version would need:** their offers, voice and photos, a payment and delivery tool (such as Stripe, Gumroad or Kajabi), an email list connection, permissioned testimonials, refund and privacy pages, and their domain.

## First prompt for Claude Code

> Read CLAUDE.md, ARCHITECTURE.md and PLAN.md. Start at P1.1. Before each task, tell me in two lines what you will do. After each task, run the checks, take phone and desktop screenshots, look at them critically, commit, and tick the box. Stop at the checkpoint after P2.5 and show me the live link. If anything is unclear, ask me instead of guessing.

# CLAUDE.md: Career Express

Read this first in every session, then `ARCHITECTURE.md`, then the next open task in `PLAN.md`.

## What this is

A sample website for a **fictional** career coach who sells digital products, a group programme and 1:1 coaching. Surabhi Gupta uses it to pitch coaches and digital product sellers. The person to convince is the **coach**, who thinks about one thing: does this turn followers into buyers?

They should think: "It guides people to the right offer, sells the small product and the big one, and looks like nobody else's site."

**The one idea:** a career is a transit map. Each offer is a line, each milestone a station. Answer five questions and your own route draws itself to the right offer.

## Hard rules

1. **Fictional and labelled.** The concept ribbon (ARCHITECTURE §8) stays visible on every page. Pages are `noindex`.
2. **No real payments, sign-ups or bookings.** Every flow ends in a clear demo confirmation. Nothing typed is sent anywhere.
3. **No fake proof.** No invented testimonials, client counts, income claims, "as seen in" logos or credentials. Show proof sections as labelled placeholders.
4. **No pressure tricks.** No countdown timers, fake scarcity, pre-ticked extras or guilt-trip buttons. No promises of a raise, job or income.
5. **All content lives in `src/data/`,** including the map, quiz and scoring. No prices or copy inside components.
6. **Static only.** GitHub Pages, no backend, no API keys, no paid services, no domain.
7. **An original map.** Do not copy the London, New York or any real network: no roundels, real line names, official typefaces or recognisable layouts.
8. Images need a source and licence in `CREDITS.md`. Ask before adding a dependency that is not in ARCHITECTURE §2.

## Design rules

**Feel:** clear, confident, graphic. Wayfinding signs, not a wellness blog.

| Token | Value | Use |
|---|---|---|
| `--white` | `#FFFFFF` | Main background |
| `--ink` | `#101319` | Text, station outlines |
| `--panel` | `#F1F3F6` | Quiet sections |
| `--grey` | `#5A616E` | Secondary text |
| `--blue` | `#1747D1` | **Self-paced line** (products) and main buttons |
| `--red` | `#C8102E` | **Group line** (programme) |
| `--green` | `#0A7A4B` | **Private line** (1:1) |
| `--amber` | `#FFB81C` | "You are here" marker only, with ink text |

- A line colour always means that offer, everywhere on the site. Always pair it with the line's name or letter (S, G, P), never colour alone.
- **Font:** Hanken Grotesk for everything. Large, tight headings; numbers and station codes in Overpass Mono.
- Layout: strong left edge, thick lines running between sections, generous white space, square corners with round stations.
- **Avoid:** purple gradients, beige-and-script "coach" branding, floating blobs, a big portrait with a signature, glowing cards, centred everything.

## Motion rules

- Precise and directional: lines draw, trains glide, stations click on. No bouncing.
- One big moment (the route drawing after the quiz) and one steady companion (a train that follows reading progress).
- Animate `stroke-dashoffset`, `transform` and `opacity` only.
- With `prefers-reduced-motion`, routes appear complete and the train jumps between stations.
- Never take over scrolling.

## Code rules

- TypeScript strict, no `any`. Quiz scoring, cart totals and route building are pure and tested.
- Plain CSS with custom properties. No Tailwind, no UI kit.
- React only for the quiz, map, cart and checkout. Everything else is Astro.
- Every internal link and asset goes through `withBase()`; the site is served from `/career-express-coach/`.
- Money is stored as integer cents.

## Copy rules

Direct and useful, like a smart former boss. Say what someone gets, how long it takes and who it is not for. No "unlock your potential", "level up", "transform your life", "10x", or "it's not X, it's Y". Use the transit theme lightly: labels and headings yes, puns in every sentence no.

## Commands

```bash
npm run dev
npm run check     # astro check
npm test          # vitest
npm run test:e2e  # Playwright + axe
npm run build && npm run preview
```

## How to work

- Say in one or two lines what you will do, then do it.
- One task per commit, with the task ID: `P2.2: quiz scoring`.
- After any visual task, take screenshots at 390 px and 1440 px, **look at them**, and fix what is wrong before ticking the box.
- If a rule here conflicts with a task, ask.

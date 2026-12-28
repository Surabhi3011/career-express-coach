import { describe, expect, test } from 'vitest';
import { lines, stations, tall, wide, type StationId } from '../src/data/map';
import { offers, singles, type OfferId } from '../src/data/offers';
import { questions } from '../src/data/quiz';
import * as home from '../src/data/home';
import * as pages from '../src/data/pages';
import { sheets } from '../src/data/sheets';
import * as site from '../src/data/site';
import { isEmail, nextWeekdays } from '../src/lib/form';
import { parsePitchName, pitchQuery } from '../src/lib/pitch';
import { alreadyInBundle, bundleHint, cartTotal, parseCart } from '../src/lib/cart';
import { corners, linePath, stopFractions } from '../src/lib/linePath';
import { formatMoney } from '../src/lib/money';
import { scoreQuiz, type Answers } from '../src/lib/quiz';
import { buildRoute } from '../src/lib/route';

const offerIds = Object.keys(offers) as OfferId[];

/** Every possible set of answers. */
const everyAnswer = questions.reduce<Partial<Answers>[]>(
  (sets, q) => sets.flatMap((set) => q.choices.map((c) => ({ ...set, [q.id]: c.id }))),
  [{}],
) as Answers[];

describe('quiz, over every combination of answers', () => {
  const results = everyAnswer.map((answers) => ({ answers, result: scoreQuiz(answers) }));

  test('covers all 432', () => expect(results).toHaveLength(4 * 4 * 3 * 3 * 3));

  test('never goes over the chosen budget', () => {
    const ceiling: Record<string, number> = { 'under-100': 9999, 'to-1500': 150000, more: Infinity };
    for (const { answers, result } of results) {
      expect(offers[result.primary].priceCents, JSON.stringify(answers)).toBeLessThanOrEqual(ceiling[answers.budget] ?? 0);
    }
  });

  test('can reach every offer', () => {
    expect(new Set(results.map((r) => r.result.primary))).toEqual(new Set(offerIds));
  });

  test('always gives two different reasons, the first about what they want or how they work', () => {
    for (const { answers, result } of results) {
      expect(new Set(result.reasons).size, JSON.stringify(answers)).toBe(2);
      for (const reason of result.reasons) expect(reason).toMatch(/^(You|It) .+\.$/);
      expect(result.reasons[0]).toMatch(/^You /);
    }
  });

  test('the alternative is always cheaper', () => {
    for (const { result } of results) {
      if (result.alternative) expect(offers[result.alternative].priceCents).toBeLessThan(offers[result.primary].priceCents);
      else expect(result.primary).toBe('career-map');
    }
  });

  test('every route has four to six stops from "You are here"', () => {
    for (const { result } of results) {
      expect(result.stations[0]).toBe('here');
      expect(result.stations.length).toBeGreaterThanOrEqual(4);
      expect(result.stations.length).toBeLessThanOrEqual(6);
    }
  });

  test('sensible people get sensible answers', () => {
    const ask = (now: string, want: string, soon: string, style: string, budget: string) =>
      scoreQuiz({ now, want, soon, style, budget }).primary;
    expect(ask('specialist', 'promotion', 'month', 'alone', 'under-100')).toBe('case-kit');
    expect(ask('specialist', 'salary', 'month', 'alone', 'under-100')).toBe('salary-scripts');
    expect(ask('new', 'settle', 'month', 'alone', 'under-100')).toBe('first-90');
    expect(ask('informal', 'promotion', 'quarter', 'group', 'to-1500')).toBe('manager-track');
    expect(ask('informal', 'promotion', 'quarter', 'one', 'more')).toBe('private-route');
    expect(ask('between', 'explore', 'later', 'one', 'under-100')).toBe('career-map');
    expect(ask('specialist', 'promotion', 'later', 'alone', 'to-1500')).toBe('bundle');
  });

  test('a tie goes to the cheaper offer', () => {
    // Free map and Manager Track both score 8 here.
    expect(scoreQuiz({ now: 'specialist', want: 'explore', soon: 'month', style: 'group', budget: 'to-1500' }).primary).toBe('career-map');
  });

  test('refuses a missing answer', () => {
    expect(() => scoreQuiz({ now: 'nope', want: 'salary', soon: 'month', style: 'one', budget: 'more' })).toThrow();
  });
});

describe('lines', () => {
  test.each([wide, tall])('$id: every run is flat, upright or 45 degrees, and visits its stations in order', (layout) => {
    for (const line of lines) {
      const stops = line.path.map((id) => layout.places[id]);
      const all = corners(stops);
      expect(all.filter((p) => stops.includes(p as (typeof stops)[number]))).toEqual(stops);
      all.slice(1).forEach((p, i) => {
        const from = all[i];
        if (!from) return;
        const [dx, dy] = [Math.abs(p.x - from.x), Math.abs(p.y - from.y)];
        expect(dx === 0 || dy === 0 || Math.abs(dx - dy) < 0.01, `${line.id} ${i}`).toBe(true);
      });
    }
  });

  test('rounds bends but not stations', () => {
    expect(linePath([{ x: 0, y: 0 }, { x: 100, y: 0 }], 10)).toBe('M0 0 L100 0');
    expect(linePath([{ x: 0, y: 0 }, { x: 100, y: 40 }], 10)).toBe('M0 0 L20 0 Q30 0 37.07 7.07 L62.93 32.93 Q70 40 80 40 L100 40');
    expect(linePath([{ x: 0, y: 0 }, { x: 0, y: 50 }, { x: 50, y: 50 }], 10)).not.toContain('Q');
  });

  test('stop fractions run from 0 to 1', () => {
    expect(stopFractions([{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 120, y: 0 }])).toEqual([0, 0.25, 1]);
  });

  test('every offer has a drawable route with its stops in order', () => {
    for (const id of offerIds) {
      for (const layout of [wide, tall]) {
        const route = buildRoute(id, layout);
        expect(route.stops.map((s) => s.id)).toEqual(offers[id].stops);
        expect(route.stops[0]?.at).toBe(0);
        expect(route.stops.at(-1)?.at).toBe(1);
      }
    }
  });

  test('every station is on a line, and every offer has a linked station except the bundle', () => {
    const onLines = new Set(lines.flatMap((l) => l.path));
    expect((Object.keys(stations) as StationId[]).filter((id) => !onLines.has(id))).toEqual([]);
    const linked = Object.values(stations).flatMap((s) => s.offer ?? []);
    expect(offerIds.filter((id) => !linked.includes(id))).toEqual(['bundle']);
  });
});

describe('cart', () => {
  test('totals', () => {
    expect(cartTotal([])).toBe(0);
    expect(cartTotal(singles)).toBe(11300);
    expect(cartTotal(singles) - offers.bundle.priceCents).toBe(2400);
  });

  test('mentions the bundle at two single products, and never beside the bundle', () => {
    expect(bundleHint([])).toBe(false);
    expect(bundleHint(['case-kit'])).toBe(false);
    expect(bundleHint(['case-kit', 'first-90'])).toBe(true);
    expect(bundleHint(singles)).toBe(true);
    expect(bundleHint(['case-kit', 'first-90', 'bundle'])).toBe(false);
  });

  test('formats money', () => {
    expect(formatMoney(3900)).toBe('$39');
    expect(formatMoney(120000)).toBe('$1,200');
    expect(formatMoney(3950)).toBe('$39.50');
    expect(formatMoney(0)).toBe('Free');
  });
});

test('no banned phrase or promise appears in the data', () => {
  const banned = /unlock your|level up|transform your|10x|guarantee|\bdream job|limited time|only \d+ (left|spots)|last chance/gi;
  expect(JSON.stringify([offers, stations, questions, home, pages, sheets, site]).match(banned)).toBeNull();
});

describe('saved cart', () => {
  test('drops anything unknown, repeated, damaged or not sold in the shop', () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('not json')).toEqual([]);
    expect(parseCart('{"a":1}')).toEqual([]);
    expect(parseCart('["first-90","case-kit","case-kit","manager-track","nope",7]')).toEqual(['case-kit', 'first-90']);
  });

  test('spots products the bundle already covers', () => {
    expect(alreadyInBundle(['case-kit'])).toEqual([]);
    expect(alreadyInBundle(['case-kit', 'bundle'])).toEqual(['case-kit']);
  });
});

test('email check catches slips', () => {
  for (const good of ['a@b.co', ' name.last+tag@mail.example.com ']) expect(isEmail(good), good).toBe(true);
  for (const bad of ['', 'name', 'name@', '@b.co', 'a@b', 'a b@c.co', 'a@b.', 'a@@b.co']) expect(isEmail(bad), bad).toBe(false);
});

test('call days are ten weekdays, starting after today', () => {
  const days = nextWeekdays(new Date(2027, 0, 1, 23, 59)); // a Friday, late
  expect(days).toHaveLength(10);
  expect(days[0]).toBe('Monday, January 4');
  expect(days.at(-1)).toBe('Friday, January 15');
  expect(days.join()).not.toMatch(/Saturday|Sunday/);
});

test('pitch names: real ones pass, anything else falls back', () => {
  expect(parsePitchName(pitchQuery("Dr. O'Neil & Co"))).toBe("Dr. O'Neil & Co");
  expect(pitchQuery(null)).toBe('');
  for (const bad of ['', '?for=', '?for=<script>', `?for=${'a'.repeat(41)}`]) expect(parsePitchName(bad), bad).toBeNull();
});

import { offers, type OfferId } from '../data/offers';
import { budgetReason, questions, type QuestionId } from '../data/quiz';
import type { StationId } from '../data/map';
import { formatMoney } from './money';

export type Answers = Record<QuestionId, string>;

export interface RouteResult {
  primary: OfferId;
  reasons: [string, string];
  /** The next cheaper offer that also suits what they want, if there is one. */
  alternative: OfferId | null;
  stations: StationId[];
}

const ids = Object.keys(offers) as OfferId[];

export function scoreQuiz(answers: Answers): RouteResult {
  const chosen = questions.map((question) => {
    const choice = question.choices.find((c) => c.id === answers[question.id]);
    if (!choice) throw new Error(`No answer for "${question.id}"`);
    return { question: question.id, ...choice };
  });
  const ceiling = Math.max(...chosen.map((c) => c.ceilingCents ?? 0));
  const price = (id: OfferId) => offers[id].priceCents;
  const points = (id: OfferId) => chosen.reduce((sum, c) => sum + (c.scores[id]?.points ?? 0), 0);

  // 1. Budget is a ceiling. 2. Highest score wins, and a tie goes to the cheaper offer.
  const [best] = ids.filter((id) => price(id) <= ceiling).sort((a, b) => points(b) - points(a) || price(a) - price(b));
  if (!best) throw new Error('No offer fits the budget');
  // 3. Still exploring on a small budget: the free map comes first.
  const primary = answers.want === 'explore' && answers.budget === 'under-100' ? 'career-map' : best;

  const [first, second] = [
    ...chosen
      .flatMap((c) => c.scores[primary] ?? [])
      .sort((a, b) => b.points - a.points)
      .map((s) => s.because),
    price(primary) === 0 ? budgetReason.free : budgetReason.paid.replace('{price}', formatMoney(price(primary))),
  ];
  if (!first || !second) throw new Error(`Too few reasons for "${primary}"`);

  const want = chosen.find((c) => c.question === 'want');
  const [alternative] = ids
    .filter((id) => price(id) < price(primary) && want?.scores[id])
    .sort((a, b) => price(b) - price(a));

  return { primary, reasons: [first, second], alternative: alternative ?? null, stations: offers[primary].stops };
}

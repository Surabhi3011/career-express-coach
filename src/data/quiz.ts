import type { OfferId } from './offers';

export type QuestionId = 'now' | 'want' | 'soon' | 'style' | 'budget';

/** Points an answer gives an offer, and the reason shown if that offer wins. */
type Scores = Partial<Record<OfferId, { points: number; because: string }>>;

export interface Choice {
  id: string;
  label: string;
  scores: Scores;
  /** Budget answers only: the most a recommended offer may cost, in cents. */
  ceilingCents?: number;
}

export interface Question {
  id: QuestionId;
  title: string;
  choices: Choice[];
}

const tonight = 'You want this done within a month, and you can start on your own tonight.';
const alone = 'You like to work on your own, and this waits for nobody.';

export const questions: Question[] = [
  {
    id: 'now', title: 'Where are you now?',
    choices: [
      { id: 'specialist', label: 'Specialist', scores: {
        'case-kit': { points: 1, because: 'You are a specialist today, and this turns that track record into evidence.' } } },
      { id: 'informal', label: 'Informal lead', scores: {
        'case-kit': { points: 1, because: 'You already lead informally, and this puts that work on paper.' },
        'manager-track': { points: 1, because: 'You already lead informally, and this gives you weekly feedback on how.' } } },
      { id: 'new', label: 'New manager', scores: {
        'first-90': { points: 2, because: 'You are newly in charge, and this plans your first three months week by week.' },
        'manager-track': { points: 1, because: 'You are newly in charge, so each week\u2019s practice goes straight to your own team.' } } },
      { id: 'between', label: 'Between roles', scores: {
        'private-route': { points: 1, because: 'You are between roles, and this can bend around interviews and start dates.' },
        'career-map': { points: 1, because: 'You are between roles, so it helps to see the whole route first.' } } },
    ],
  },
  {
    id: 'want', title: 'What do you want next?',
    choices: [
      { id: 'promotion', label: 'A promotion', scores: {
        'case-kit': { points: 6, because: 'You want a promotion, and this builds the written case for one.' },
        'manager-track': { points: 3, because: 'You want a promotion, and this lets you practice the job before you hold it.' },
        'private-route': { points: 3, because: 'You want a promotion, and this works on your case, your manager and your timing.' },
        bundle: { points: 2, because: 'You want a promotion, and this covers the case, the pay talk and the first weeks.' },
        'career-map': { points: 1, because: 'You want a promotion, and this shows the stops on the way.' } } },
      { id: 'salary', label: 'A better salary', scores: {
        'salary-scripts': { points: 6, because: 'You want a better salary, and this gives you words for that conversation.' },
        'private-route': { points: 3, because: 'You want a better salary, and here you rehearse that exact conversation.' },
        bundle: { points: 2, because: 'You want a better salary, and this pairs the scripts with the evidence behind them.' },
        'manager-track': { points: 1, because: 'You want a better salary, and one week of this is spent on the pay conversation.' },
        'career-map': { points: 1, because: 'You want a better salary, and this shows what usually comes before the ask.' } } },
      { id: 'settle', label: 'To settle into a new role', scores: {
        'first-90': { points: 6, because: 'You want to settle into a new role, and this tells you what can wait.' },
        'manager-track': { points: 3, because: 'You want to settle into a new role, and everyone here is doing the same.' },
        'private-route': { points: 3, because: 'You want to settle into a new role, and this deals with your team by name.' },
        bundle: { points: 2, because: 'You want to settle into a new role, and the planner is ready for the first week.' },
        'career-map': { points: 1, because: 'You want to settle into a new role, and this shows what comes after the first week.' } } },
      { id: 'explore', label: 'To work out what\u2019s next', scores: {
        'career-map': { points: 8, because: 'You want to work out what\u2019s next, and this is one page made for that.' },
        'private-route': { points: 3, because: 'You want to work out what\u2019s next, and that is easier out loud with one person.' },
        'manager-track': { points: 1, because: 'You want to work out what\u2019s next, and eight weeks will show whether managing suits you.' } } },
    ],
  },
  {
    id: 'soon', title: 'How soon?',
    choices: [
      { id: 'month', label: 'This month', scores: {
        'case-kit': { points: 1, because: tonight },
        'salary-scripts': { points: 1, because: tonight },
        'first-90': { points: 1, because: tonight },
        'private-route': { points: 1, because: 'You want this soon, and a private plan starts with the most urgent part.' } } },
      { id: 'quarter', label: 'In 3 months', scores: {
        'manager-track': { points: 2, because: 'You have about three months, and this takes eight weeks.' },
        'private-route': { points: 1, because: 'You have about three months, and this takes twelve weeks.' } } },
      { id: 'later', label: 'In 6 months or more', scores: {
        bundle: { points: 3, because: 'You have six months or more, which is time to take all three in order.' },
        'manager-track': { points: 1, because: 'You have six months or more, so there is room for eight weeks of practice.' } } },
    ],
  },
  {
    id: 'style', title: 'How do you like to work?',
    choices: [
      { id: 'alone', label: 'On my own', scores: {
        'case-kit': { points: 2, because: alone },
        'salary-scripts': { points: 2, because: alone },
        'first-90': { points: 2, because: alone },
        bundle: { points: 3, because: alone },
        'career-map': { points: 1, because: alone } } },
      { id: 'group', label: 'With a group', scores: {
        'manager-track': { points: 5, because: 'You like working with a group, and this one is small and live.' } } },
      { id: 'one', label: 'One-to-one', scores: {
        'private-route': { points: 5, because: 'You like working one-to-one, and every session here is.' } } },
    ],
  },
  {
    id: 'budget', title: 'What would you like to spend?',
    choices: [
      { id: 'under-100', label: 'Under $100', ceilingCents: 9999, scores: {} },
      { id: 'to-1500', label: 'Up to $1,500', ceilingCents: 150000, scores: {
        'manager-track': { points: 2, because: 'You have set aside enough for live teaching, and this stays inside it.' },
        bundle: { points: 2, because: 'You have room to buy more than one, and this leaves most of it unspent.' } } },
      { id: 'more', label: 'More, for close support', ceilingCents: Infinity, scores: {
        'private-route': { points: 4, because: 'You are ready to spend more for close support, and this is the closest there is.' },
        'manager-track': { points: 1, because: 'You are ready to spend more for support, and this gives you eight live weeks.' } } },
    ],
  },
];

/** Used when an offer has fewer than two scored reasons. `{price}` is filled in. */
export const budgetReason = {
  paid: 'It costs {price}, which is inside what you would like to spend.',
  free: 'It is free, so you can decide about spending later.',
};

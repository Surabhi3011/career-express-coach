import type { StationId } from './map';

export type LineId = 'S' | 'G' | 'P';
export type OfferId = 'case-kit' | 'salary-scripts' | 'first-90' | 'bundle' | 'manager-track' | 'private-route' | 'career-map';

export interface Offer {
  id: OfferId;
  /** Null: the free map belongs to no line and is drawn in ink. */
  line: LineId | null;
  name: string;
  /** Sample prices, US cents. */
  priceCents: number;
  format: string;
  summary: string;
  notFor: string;
  /** Stops on the way, starting at "You are here". The route runs through any station it skips. */
  stops: StationId[];
}

export const offers: Record<OfferId, Offer> = {
  'case-kit': {
    id: 'case-kit', line: 'S', name: 'The Promotion Case Kit', priceCents: 3900, format: 'Workbook and templates',
    summary: 'Turn a year of work into two pages your manager can take upstairs.',
    notFor: 'If your company has no opening this year, start with the free map.',
    stops: ['here', 'goal', 'evidence', 'case', 'ask'],
  },
  'salary-scripts': {
    id: 'salary-scripts', line: 'S', name: 'Salary Talk Scripts', priceCents: 2900, format: '24-page guide',
    summary: 'What to say, what to leave out, and what to do when they go quiet.',
    notFor: 'If your pay is set by a fixed scale, the Case Kit will help more.',
    stops: ['here', 'goal', 'practice', 'ask', 'number'],
  },
  'first-90': {
    id: 'first-90', line: 'S', name: 'First 90 Days Planner', priceCents: 4500, format: 'Notion and PDF planner',
    summary: 'Thirteen weeks of who to meet, what to ask and what to leave alone.',
    notFor: 'If you have managed the same team for a year, you are past this one.',
    stops: ['here', 'goal', 'first-week', 'one-to-one', 'day-90'],
  },
  bundle: {
    id: 'bundle', line: 'S', name: 'All three', priceCents: 8900, format: 'Bundle',
    summary: 'The kit, the scripts and the planner, in the order you will use them.',
    notFor: 'If you only need one of them this month, buy one.',
    stops: ['here', 'evidence', 'case', 'number', 'first-week', 'day-90'],
  },
  'manager-track': {
    id: 'manager-track', line: 'G', name: 'Manager Track', priceCents: 120000, format: '8 weeks, small group, live',
    summary: 'Practice the hard parts of managing with people who are also new to it.',
    notFor: 'If you cannot make a live session most weeks, choose a self-paced option.',
    stops: ['here', 'group', 'handover', 'one-to-one', 'hard-talk', 'team'],
  },
  'private-route': {
    id: 'private-route', line: 'P', name: 'Private Route', priceCents: 350000, format: '12 weeks, one-to-one',
    summary: 'One plan, built around your company, your manager and your timing.',
    notFor: 'If you mostly need a template and a deadline, the kit costs far less.',
    stops: ['here', 'stock', 'plan', 'ask', 'offer', 'new-role'],
  },
  'career-map': {
    id: 'career-map', line: null, name: 'Where Am I? Career Map', priceCents: 0, format: 'One-page PDF',
    summary: 'One page to mark where you are and pick the next stop.',
    notFor: 'If you already know your next step, go straight to it.',
    stops: ['here', 'goal', 'evidence', 'case'],
  },
};

/** The three products that make up the bundle. */
export const singles: OfferId[] = ['case-kit', 'salary-scripts', 'first-90'];

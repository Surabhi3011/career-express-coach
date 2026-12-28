import type { LineId, OfferId } from './offers';

export type StationId =
  | 'here' | 'goal' | 'evidence' | 'case' | 'practice' | 'ask' | 'number' | 'first-week' | 'one-to-one' | 'day-90'
  | 'group' | 'handover' | 'hard-talk' | 'team'
  | 'stock' | 'plan' | 'offer' | 'new-role';

export type Side = 'l' | 'r' | 't' | 'b';

export interface Station {
  label: string;
  /** Stations at the end of an offer link to it. */
  offer?: OfferId;
}

export interface Line {
  id: LineId;
  name: string;
  color: string;
  path: StationId[];
}

export interface Place {
  x: number;
  y: number;
  side: Side;
  /** Raises the label clear of a line running past it. */
  lift?: number;
  /** Label for this layout only. A line break splits it. */
  label?: string;
}

export interface Layout {
  id: 'wide' | 'tall';
  width: number;
  height: number;
  labelSize: number;
  /** Where each line's letter sits, just past its last station. */
  letters: Record<LineId, { x: number; y: number }>;
  places: Record<StationId, Place>;
}

export const stations: Record<StationId, Station> = {
  here: { label: 'You are here' },
  goal: { label: 'Name the goal', offer: 'career-map' },
  evidence: { label: 'Collect evidence' },
  case: { label: 'Write the case', offer: 'case-kit' },
  practice: { label: 'Practice the talk' },
  ask: { label: 'Ask' },
  number: { label: 'Agree the number', offer: 'salary-scripts' },
  'first-week': { label: 'First week' },
  'one-to-one': { label: 'First one-to-one' },
  'day-90': { label: 'Day 90', offer: 'first-90' },
  group: { label: 'Meet your group' },
  handover: { label: 'Hand over work' },
  'hard-talk': { label: 'First hard talk' },
  team: { label: 'Run the team', offer: 'manager-track' },
  stock: { label: 'Take stock' },
  plan: { label: 'Plan the move' },
  offer: { label: 'Weigh the offer' },
  'new-role': { label: 'New role', offer: 'private-route' },
};

export const lines: Line[] = [
  { id: 'P', name: 'Private', color: 'var(--green)', path: ['here', 'stock', 'plan', 'ask', 'offer', 'new-role'] },
  { id: 'G', name: 'Group', color: 'var(--red)', path: ['here', 'group', 'handover', 'one-to-one', 'hard-talk', 'team'] },
  { id: 'S', name: 'Self-paced', color: 'var(--blue)', path: ['here', 'goal', 'evidence', 'case', 'practice', 'ask', 'number', 'first-week', 'one-to-one', 'day-90'] },
];

/** Leaves the top left empty for words. */
export const wide: Layout = {
  id: 'wide', width: 1440, height: 760, labelSize: 18,
  letters: { S: { x: 1412, y: 610 }, G: { x: 1412, y: 705 }, P: { x: 1250, y: 46 } },
  places: {
    here: { x: 90, y: 590, side: 'r' },
    goal: { x: 260, y: 590, side: 'b' },
    evidence: { x: 420, y: 590, side: 't' },
    case: { x: 580, y: 590, side: 'b' },
    practice: { x: 706, y: 590, side: 't', label: 'Practice\nthe talk' },
    ask: { x: 870, y: 480, side: 'b' },
    number: { x: 1030, y: 480, side: 'b' },
    'first-week': { x: 1190, y: 480, side: 'r' },
    'one-to-one': { x: 1190, y: 610, side: 'r', lift: 30 },
    'day-90': { x: 1360, y: 610, side: 'b' },
    group: { x: 90, y: 700, side: 'b' },
    handover: { x: 360, y: 700, side: 'b' },
    'hard-talk': { x: 1190, y: 705, side: 'l' },
    team: { x: 1360, y: 705, side: 'b' },
    stock: { x: 90, y: 480, side: 't' },
    plan: { x: 330, y: 480, side: 't' },
    offer: { x: 1050, y: 300, side: 'r' },
    'new-role': { x: 1250, y: 100, side: 'r' },
  },
};

export const tall: Layout = {
  id: 'tall', width: 400, height: 950, labelSize: 15,
  letters: { S: { x: 299, y: 780 }, G: { x: 379, y: 912 }, P: { x: 105, y: 602 } },
  places: {
    here: { x: 185, y: 50, side: 't' },
    goal: { x: 185, y: 120, side: 'r' },
    evidence: { x: 185, y: 182, side: 'r' },
    case: { x: 185, y: 244, side: 'r' },
    practice: { x: 185, y: 306, side: 'r' },
    ask: { x: 105, y: 386, side: 'r' },
    number: { x: 185, y: 466, side: 'r' },
    'first-week': { x: 185, y: 528, side: 'r' },
    'one-to-one': { x: 340, y: 700, side: 'l' },
    'day-90': { x: 260, y: 780, side: 'l' },
    group: { x: 340, y: 50, side: 't' },
    handover: { x: 340, y: 151, side: 'l' },
    'hard-talk': { x: 340, y: 850, side: 'l' },
    team: { x: 340, y: 912, side: 'l' },
    stock: { x: 60, y: 50, side: 't' },
    plan: { x: 60, y: 150, side: 'r', label: 'Plan\nthe move' },
    offer: { x: 105, y: 476, side: 'l', label: 'Weigh\nthe offer' },
    'new-role': { x: 105, y: 560, side: 'l' },
  },
};

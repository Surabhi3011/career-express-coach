import type { OfferId } from './offers';

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'checks'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][]; blank: number }
  | { kind: 'fill'; prompt: string; lines: number }
  | { kind: 'say'; label: string; text: string }
  | { kind: 'stops'; items: { name: string; here: string; next: string }[] };

export interface Sheet {
  id: string;
  document: string;
  title: string;
  blocks: Block[];
}

const kit = 'The Promotion Case Kit';

/** Pages people can use as they are. The site and the PDFs are both made from these. */
export const sheets = {
  kit1: {
    id: 'kit1', document: kit, title: 'Find the evidence',
    blocks: [
      { kind: 'text', text: 'You have done more this year than you remember. Spend 25 minutes looking in these places and write down anything that changed because of you.' },
      { kind: 'checks', items: [
        'Your calendar: meetings you ran that you did not run last year',
        'Your sent mail: questions people now bring to you first',
        'Finished projects: what stopped going wrong afterward',
        'Your days off: what waited for you, or broke, while you were away',
        'New starters: who you showed the ropes, and what they do now',
        'Thank-you notes: copy the sentence, the name and the date',
      ] },
      { kind: 'fill', prompt: 'The things I had forgotten:', lines: 9 },
    ],
  },
  kit2: {
    id: 'kit2', document: kit, title: 'Turn it into proof',
    blocks: [
      { kind: 'text', text: 'A task says what you did. Proof says what changed, and who can confirm it. Fill one row for each thing you found.' },
      { kind: 'table', head: ['What I did', 'What changed', 'Who saw it'], blank: 9, rows: [
        ['Rewrote the handover notes', 'Night shift stopped calling us', 'Shift lead'],
        ['Took over the Monday planning call', 'It ends on time, with owners', 'The whole team'],
      ] },
      { kind: 'text', text: 'Stuck on the middle column? Ask: what would start going wrong again if I stopped?' },
    ],
  },
  kit3: {
    id: 'kit3', document: kit, title: 'Write the case',
    blocks: [
      { kind: 'text', text: 'Keep it to one side. Your manager may have to repeat this to someone who has never met you.' },
      { kind: 'fill', prompt: 'For the past ___ months I have already been doing this part of the next role:', lines: 2 },
      { kind: 'fill', prompt: 'Because of that, this changed (pick your two strongest rows):', lines: 5 },
      { kind: 'fill', prompt: 'The role I am asking for, and from when:', lines: 1 },
      { kind: 'fill', prompt: 'What I would hand over, and to whom:', lines: 3 },
      { kind: 'text', text: 'Read it aloud. Cut every word you would not say to your manager across a table.' },
    ],
  },
  kit4: {
    id: 'kit4', document: kit, title: 'Ask, then listen',
    blocks: [
      { kind: 'say', label: 'To open', text: 'I would like to talk about moving into the lead role. I have put the case on one page. Can I walk you through it?' },
      { kind: 'say', label: 'If they say yes', text: 'Thank you. What happens next, who decides, and when should I check in?' },
      { kind: 'say', label: 'If they say not yet', text: 'What would you need to see, and by when, for this to be a yes?' },
      { kind: 'say', label: 'If they say no', text: 'I appreciate a straight answer. Is that about the role, the timing or me?' },
      { kind: 'fill', prompt: 'What they said, in their words. Write it down the same day:', lines: 8 },
    ],
  },
  scripts1: {
    id: 'scripts1', document: 'Salary Talk Scripts', title: 'When they go quiet',
    blocks: [
      { kind: 'text', text: 'You have said your number. Nobody is speaking. This is the moment most people talk themselves down.' },
      { kind: 'say', label: 'Do this', text: 'Nothing. Count to seven in your head and look at your notes.' },
      { kind: 'say', label: 'If the silence goes on', text: 'I am happy to show you how I arrived at that.' },
      { kind: 'say', label: 'If they say it is high', text: 'Which part feels high: the number, or doing it this year?' },
      { kind: 'say', label: 'Do not say', text: 'But I am flexible. Or: whatever you think is fair.' },
      { kind: 'fill', prompt: 'My number, and the one sentence that explains it:', lines: 3 },
    ],
  },
  planner1: {
    id: 'planner1', document: 'First 90 Days Planner', title: 'Week one: listen',
    blocks: [
      { kind: 'text', text: 'The only goal this week is to learn how things work today. Change nothing you do not have to.' },
      { kind: 'table', head: ['Who to meet', 'What to ask', 'Done'], blank: 2, rows: [
        ['Each person on the team', 'What should I not touch?', ''],
        ['Your manager', 'What would worry you by day 30?', ''],
        ['Whoever did this before', 'What do you wish you had known?', ''],
      ] },
      { kind: 'checks', items: ['One-to-ones booked with everyone', 'One small annoyance fixed', 'A list of things to leave alone for now'] },
      { kind: 'fill', prompt: 'What surprised me:', lines: 3 },
    ],
  },
  map1: {
    id: 'map1', document: 'Where Am I? Career Map', title: 'Mark your station',
    blocks: [
      { kind: 'text', text: 'Read down the line. Stop at the first station that is not true yet. That is where you are, and it is the only thing to work on this month.' },
      { kind: 'stops', items: [
        { name: 'Name the goal', here: 'I can say the role I want in one sentence.', next: 'Write that sentence. Say it to one person you trust.' },
        { name: 'Collect evidence', here: 'I have five examples of what changed because of me.', next: 'Go through your calendar for 25 minutes.' },
        { name: 'Write the case', here: 'It fits on one page, and a stranger would follow it.', next: 'Fill one side. Cut a third of it.' },
        { name: 'Practice the talk', here: 'I have said it aloud to someone who pushed back.', next: 'Book 20 minutes with a blunt friend.' },
        { name: 'Ask', here: 'My manager knows what I want, and by when.', next: 'Put 30 minutes in their calendar this week.' },
      ] },
      { kind: 'fill', prompt: 'My next stop, and the date I will get there:', lines: 2 },
    ],
  },
} satisfies Record<string, Sheet>;

export type SheetId = keyof typeof sheets;

/** The pages shown for each offer. */
export const previews: Partial<Record<OfferId, SheetId[]>> = {
  'case-kit': ['kit1', 'kit2', 'kit3', 'kit4'],
  'salary-scripts': ['scripts1'],
  'first-90': ['planner1'],
  bundle: ['kit3', 'scripts1', 'planner1'],
};

/** Files made by `npm run pdfs`. */
export const pdfs: { file: string; title: string; sheets: SheetId[]; page: string }[] = [
  { file: 'career-map.pdf', title: 'Where Am I? Career Map (sample)', sheets: ['map1'], page: '/' },
  { file: 'promotion-case-kit-preview.pdf', title: 'The Promotion Case Kit (sample pages)', sheets: ['kit1', 'kit2', 'kit3', 'kit4'], page: '/' },
];

export const sheetNote = 'Sample page from a fictional business. Free to use for yourself.';

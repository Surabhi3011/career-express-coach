import type { Field } from './pages';

export const hero = {
  title: 'You\u2019re good at the job. Here\u2019s the way to the next one.',
  lead: 'Workbooks, a group program and private coaching for specialists moving into management.',
  primary: 'Find my route',
  secondary: 'See the offers',
};

export const finder = {
  title: 'Find my route',
  privacy: 'Your answers stay on this page and disappear when you leave it.',
  back: 'Back',
  resultTitle: 'Your route',
  skip: 'Skip the ride',
  open: 'See this offer',
  cheaper: 'Costs less, still fits:',
  network: 'See the whole network',
  route: 'Back to my route',
  restart: 'Start again',
};

export const linesSection = {
  title: 'Three lines, one direction',
  S: { heading: 'Go at your own pace', text: 'Buy one, finish it this week, use it for years.' },
  G: { heading: 'Go with a group', text: 'Eight live weeks. You bring a real situation, practice it, and try it at work before the next session.' },
  P: { heading: 'Go one-to-one', text: 'Twelve weeks on your own situation, with notes between sessions.' },
  notFor: 'Who it isn\u2019t for',
  open: { G: 'See the eight weeks', P: 'See how it works' },
};

export const lookInside = {
  title: 'Look inside the kit',
  text: 'These four pages come from The Promotion Case Kit. Print them and use them tonight.',
  file: 'Open these pages as a PDF',
  previous: 'Previous page',
  next: 'Next page',
};

export const about = {
  before: 'I\u2019m ',
  after: '.',
  text: [
    'Most people are handed a team and a new job title on the same day, and instructions for neither.',
    'I teach the parts that arrive without warning: asking for things, handing work over, and saying the hard sentence kindly. You practice them here, where a mistake costs nothing.',
  ],
};

export const proof = {
  title: 'Your client stories go here, with permission',
  text: 'A real story needs a name, a role, what changed and a yes in writing. Until then this space stays empty on purpose.',
  slots: ['Name and role', 'What changed for them', 'Date, and written permission'],
};

export const freeMap = {
  title: 'Not ready to buy anything?',
  text: 'Take the one-page map. Mark where you are, pick the next stop, and leave it on your desk.',
  form: {
    fields: [{ id: 'map-email', label: 'Email', kind: 'email' }] satisfies Field[],
    submit: 'Send me the map',
    doneTitle: 'Here is your map',
    done: 'This is a sample site, so nothing was sent and your email was not kept. On your site it would join your list and the map would arrive by email.',
    link: { label: 'Open the Career Map (PDF)', href: '/samples/career-map.pdf' },
  },
};

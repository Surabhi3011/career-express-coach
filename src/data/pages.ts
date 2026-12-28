import type { OfferId } from './offers';

export interface Field {
  id: string;
  label: string;
  /** `day` offers the next ten weekdays. */
  kind: 'text' | 'email' | 'choice' | 'day';
  options?: string[];
}

export const shop = {
  title: 'Shop',
  line: 'Self-paced',
  back: 'All products',
  intro: 'Three documents you can use this week. Each one does a single job.',
  inside: 'A page from inside',
  insideMany: 'Pages from inside',
  whatYouGet: 'What you get',
  notFor: 'Who it isn\u2019t for',
  add: 'Add to cart',
  added: 'In your cart',
  checkout: 'Go to checkout',
};

export const contents: Partial<Record<OfferId, string[]>> = {
  'case-kit': ['A 25-minute search for evidence you have forgotten', 'A table that turns tasks into proof', 'A one-page case your manager can pass on', 'Words for asking, and for each of three answers'],
  'salary-scripts': ['Opening lines for a raise, a promotion and a new offer', 'What to say when they go quiet, or say it is high', 'How to work out a number you can explain', 'A page to fill in the night before'],
  'first-90': ['Thirteen weekly pages, each with one goal', 'Who to meet first, and what to ask them', 'A list for things to leave alone for now', 'A 30, 60 and 90 day check-in with your manager'],
  bundle: ['The Promotion Case Kit', 'Salary Talk Scripts', 'First 90 Days Planner', 'All three for $24 less than buying them one at a time'],
};

export const checkout = {
  title: 'Checkout',
  empty: 'Your cart is empty.',
  shop: 'Go to the shop',
  remove: 'Remove',
  hint: 'All three cost $89 together.',
  hintLink: 'See the bundle',
  double: 'All three already includes',
  total: 'Total',
  emailTitle: 'Where should we send it?',
  emailLabel: 'Email',
  emailError: 'Enter an email address, like name@example.com.',
  noCard: 'There is no card field here, because this is a demo.',
  toReview: 'Review order',
  reviewTitle: 'Check your order',
  sendTo: 'Download goes to',
  change: 'Change',
  finish: 'Finish demo',
  doneTitle: 'That\u2019s the whole checkout',
  done: 'This is a sample site, so nothing was charged. On your site the download would arrive by email now.',
  file: { label: 'Open the sample pages (PDF)', href: '/samples/promotion-case-kit-preview.pdf' },
};

export const track = {
  lead: 'Eight live weeks. Each one is a thing you will have to do as a manager anyway, practiced first with people who will tell you the truth.',
  weeksTitle: 'Eight weeks, eight stops',
  weeks: [
    { title: 'Meet your group', text: 'Say what you are responsible for, and what you avoid.' },
    { title: 'Hand over one task', text: 'Give away something you are good at. Watch what happens.' },
    { title: 'First one-to-ones', text: 'Questions that get past \u201call fine\u201d.' },
    { title: 'Feedback in the same week', text: 'Small, specific, and before it becomes a big talk.' },
    { title: 'First hard talk', text: 'Practice yours aloud, twice, with someone playing them.' },
    { title: 'Pay and promotion', text: 'Yours, and your team\u2019s.' },
    { title: 'Saying no upward', text: 'How to refuse work without sounding like you refuse work.' },
    { title: 'Run the team', text: 'Lead a real meeting plan and get notes on it.' },
  ],
  forTitle: 'Who it is for',
  forList: ['You lead people already, or will within the year', 'You can make a 90-minute live session most weeks', 'You will bring a real situation, not a hypothetical one'],
  notTitle: 'Who it isn\u2019t for',
  notList: ['You want a certificate. There isn\u2019t one', 'You would rather read than speak. Choose a self-paced option', 'Your company needs a workshop for a whole department'],
  faqTitle: 'Before you apply',
  faq: [
    { q: 'What if I miss a week?', a: 'You get the notes and a partner to catch up with. If you expect to miss more than two, wait for the next group.' },
    { q: 'Is it recorded?', a: 'No. People talk about real colleagues here.' },
    { q: 'I am not a manager yet. Too early?', a: 'Not if you lead work already. If you don\u2019t, start with the Promotion Case Kit.' },
    { q: 'Will it get me promoted?', a: 'Nobody can promise that. It will give you practice in the parts of the job that are hard to practice at work.' },
    { q: 'Can my company pay?', a: 'Often, yes. On a real site there would be a one-page request to send to your manager here.' },
  ],
  form: {
    title: 'Apply',
    text: 'Three questions. On a real site, your coach would read and answer each one.',
    fields: [
      { id: 'apply-now', label: 'Where are you now?', kind: 'choice', options: ['Informal lead', 'New manager', 'Manager for a while'] },
      { id: 'apply-name', label: 'First name', kind: 'text' },
      { id: 'apply-email', label: 'Email', kind: 'email' },
    ] satisfies Field[],
    submit: 'Send application',
    doneTitle: 'Application finished',
    done: 'This is a sample site, so nothing was sent or kept. On your site it would arrive in your inbox.',
  },
};

export const privateRoute = {
  lead: 'Twelve weeks on one situation: yours. We work on the case, the people and the timing, in whatever order they turn up.',
  stepsTitle: 'How the twelve weeks run',
  steps: [
    { title: 'Weeks 1 to 2', text: 'Take stock. What you have done, who knows, and what you want instead.' },
    { title: 'Weeks 3 to 5', text: 'Plan the move. Who decides, what they worry about, and when to ask.' },
    { title: 'Weeks 6 to 9', text: 'Ask. Rehearse it, do it, and work with the answer you get.' },
    { title: 'Weeks 10 to 12', text: 'Weigh the offer, or settle in to the role.' },
  ],
  getTitle: 'What you get',
  get: ['A one-hour session each week', 'Written notes the same day', 'Messages answered between sessions on weekdays'],
  notTitle: 'Who it isn\u2019t for',
  form: {
    title: 'Book a call',
    text: 'Twenty minutes to see whether this is the right thing. If a $39 kit would do, you will hear that.',
    fields: [
      { id: 'call-day', label: 'Which day?', kind: 'day' },
      { id: 'call-time', label: 'What time? (Eastern Time)', kind: 'choice', options: ['9:00 am', '12:30 pm', '4:00 pm'] },
      { id: 'call-name', label: 'First name', kind: 'text' },
    ] satisfies Field[],
    submit: 'Book the call',
    doneTitle: 'Call chosen',
    done: 'This is a sample site, so nothing was booked. On your site this would go to your calendar.',
  },
};

export const formErrors = {
  text: 'Add your first name.',
  email: 'Enter an email address, like name@example.com.',
  choice: 'Choose one to continue.',
};

export const notFound = {
  title: 'This station is closed',
  text: 'The page has moved or never opened. Services are running to these stops.',
};

/** Catches slips, not every invalid address. A real site would confirm by sending an email. */
export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value.trim());

const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

/** The next ten weekdays after `today`, written out. */
export function nextWeekdays(today: Date, count = 10): string[] {
  const result: string[] = [];
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  while (result.length < count) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() % 6 !== 0) result.push(dayFormat.format(date));
  }
  return result;
}

import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { formErrors, type Field } from '../data/pages';
import { isEmail, nextWeekdays } from '../lib/form';
import { withBase } from '../lib/withBase';
import styles from './Form.module.css';

interface Props {
  fields: Field[];
  submit: string;
  doneTitle: string;
  done: string;
  link?: { label: string; href: string };
}

const problem = ({ kind }: Field, value: string): string => {
  if (kind === 'email') return isEmail(value) ? '' : formErrors.email;
  if (kind === 'text') return value.trim() ? '' : formErrors.text;
  return value ? '' : formErrors.choice;
};

/** Every form on the site. Typed values stay in this component: they are never sent, saved or put in an address. */
export default function DemoForm({ fields, submit, doneTitle, done, link }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [days, setDays] = useState<string[]>([]);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // The page is built ahead of time, so today is only known in the browser.
  useEffect(() => setDays(nextWeekdays(new Date())), []);
  useEffect(() => {
    if (finished) heading.current?.focus();
  }, [finished]);

  const send = (event: SubmitEvent) => {
    event.preventDefault();
    const found = Object.fromEntries(fields.map((f) => [f.id, problem(f, values[f.id] ?? '')]).filter(([, message]) => message));
    setErrors(found);
    const first = fields.find((f) => found[f.id]);
    if (first) form.current?.querySelector<HTMLElement>(`[data-field="${first.id}"] input`)?.focus();
    else setFinished(true);
  };

  if (finished) {
    return (
      <div className={styles.done}>
        <h3 ref={heading} tabIndex={-1}>{doneTitle}</h3>
        <p>{done}</p>
        {link && <a className="button" href={withBase(link.href)}>{link.label}</a>}
      </div>
    );
  }

  return (
    <form ref={form} className={styles.form} onSubmit={send} noValidate autoComplete="off">
      {fields.map((field) => {
        const { id, label, kind } = field;
        const value = values[id] ?? '';
        const error = errors[id];
        const errorId = `${id}-error`;
        const set = (next: string) => setValues({ ...values, [id]: next });
        const message = error && <p id={errorId} className={styles.error}>{error}</p>;
        if (kind === 'text' || kind === 'email') {
          return (
            <div key={id} data-field={id} className={styles.field}>
              <label htmlFor={`field-${id}`}>{label}</label>
              <input id={`field-${id}`} type={kind} maxLength={80} value={value} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(e) => set(e.target.value)} />
              {message}
            </div>
          );
        }
        return (
          <fieldset key={id} data-field={id} className={styles.field} aria-describedby={error ? errorId : undefined}>
            <legend>{label}</legend>
            <div className={styles.options}>
              {(kind === 'day' ? days : field.options ?? []).map((option) => (
                <label key={option}>
                  <input type="radio" name={id} value={option} checked={value === option} onChange={() => set(option)} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {message}
          </fieldset>
        );
      })}
      <button type="submit" className="button">{submit}</button>
    </form>
  );
}

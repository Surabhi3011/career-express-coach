import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useStore } from '@nanostores/react';
import { checkout as copy } from '../data/pages';
import { offers, type OfferId } from '../data/offers';
import { alreadyInBundle, bundleHint, cartTotal } from '../lib/cart';
import { isEmail } from '../lib/form';
import { formatMoney } from '../lib/money';
import { offerLink } from '../lib/offerLink';
import { withBase } from '../lib/withBase';
import { cart } from '../stores/cart';
import styles from './Checkout.module.css';
import form from './Form.module.css';

type Step = 'email' | 'review' | 'done';

export default function Checkout() {
  const ids = [...useStore(cart)];
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  const inBundle = alreadyInBundle(ids);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, ids.length === 0]);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
  };

  const remove = (id: OfferId) => {
    moved.current = true;
    cart.set(ids.filter((other) => other !== id));
    heading.current?.focus();
  };

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const valid = isEmail(email);
    setError(!valid);
    if (valid) go('review');
    else input.current?.focus();
  };

  if (step === 'done') {
    return (
      <div className={form.done}>
        <h2 ref={heading} tabIndex={-1}>{copy.doneTitle}</h2>
        <p className={styles.lead}>{copy.done}</p>
        <a className="button" href={withBase(copy.file.href)}>{copy.file.label}</a>
      </div>
    );
  }

  if (ids.length === 0) {
    return (
      <div className={form.done}>
        <h2 ref={heading} tabIndex={-1}>{copy.empty}</h2>
        <a className="button" href={withBase('/shop/')}>{copy.shop}</a>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <section aria-label="Your cart">
        <ul className={styles.items}>
          {ids.map((id) => (
            <li key={id}>
              <a href={offerLink(id)}>{offers[id].name}</a>
              <span className={styles.price}>{formatMoney(offers[id].priceCents)}</span>
              <button type="button" aria-label={`${copy.remove} ${offers[id].name}`} onClick={() => remove(id)}>{copy.remove}</button>
            </li>
          ))}
        </ul>
        <p className={styles.total}><span>{copy.total}</span><span className={styles.price}>{formatMoney(cartTotal(ids))}</span></p>
        <div role="status">
          {bundleHint(ids) && <p className={styles.hint}>{copy.hint} <a href={offerLink('bundle')}>{copy.hintLink}</a></p>}
          {inBundle.length > 0 && <p className={styles.hint}>{copy.double} {inBundle.map((id) => offers[id].name).join(' and ')}.</p>}
        </div>
      </section>

      {step === 'email' ? (
        <form className={form.form} onSubmit={submit} noValidate autoComplete="off">
          <h2 ref={heading} tabIndex={-1}>{copy.emailTitle}</h2>
          <div className={form.field}>
            <label htmlFor="checkout-email">{copy.emailLabel}</label>
            <input ref={input} id="checkout-email" type="email" maxLength={80} value={email} aria-invalid={error} aria-describedby={error ? 'email-error' : undefined} onChange={(e) => setEmail(e.target.value)} />
            {error && <p id="email-error" className={form.error}>{copy.emailError}</p>}
          </div>
          <p>{copy.noCard}</p>
          <button type="submit" className="button">{copy.toReview}</button>
        </form>
      ) : (
        <section className={form.done}>
          <h2 ref={heading} tabIndex={-1}>{copy.reviewTitle}</h2>
          <p className={styles.lead}>{copy.sendTo} <strong>{email.trim()}</strong>. <button type="button" className={styles.link} onClick={() => go('email')}>{copy.change}</button></p>
          <p>{copy.noCard}</p>
          <button type="button" className="button" onClick={() => { go('done'); cart.set([]); }}>{copy.finish}</button>
        </section>
      )}
    </div>
  );
}

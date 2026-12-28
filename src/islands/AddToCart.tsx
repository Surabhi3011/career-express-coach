import { useStore } from '@nanostores/react';
import { shop } from '../data/pages';
import type { OfferId } from '../data/offers';
import { withBase } from '../lib/withBase';
import { cart } from '../stores/cart';

export default function AddToCart({ id, name }: { id: OfferId; name: string }) {
  const inCart = useStore(cart, { ssr: 'initial' }).includes(id);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <button type="button" className={inCart ? 'button plain' : 'button'} aria-label={`${inCart ? shop.added : shop.add}: ${name}`} aria-disabled={inCart} onClick={() => !inCart && cart.set([...cart.get(), id])}>
        {inCart ? shop.added : shop.add}
      </button>
      {inCart && <a className="button" href={withBase('/checkout/')}>{shop.checkout}</a>}
    </div>
  );
}

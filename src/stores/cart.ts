import { atom } from 'nanostores';
import type { OfferId } from '../data/offers';
import { parseCart } from '../lib/cart';

const KEY = 'career-express-cart';

export const cart = atom<OfferId[]>([]);

// Private windows and full disks can refuse storage. The cart still works for this page.
if (typeof window !== 'undefined') {
  try {
    cart.set(parseCart(localStorage.getItem(KEY)));
  } catch {
    // Start empty.
  }
  cart.listen((ids) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      // Not saved.
    }
  });
}

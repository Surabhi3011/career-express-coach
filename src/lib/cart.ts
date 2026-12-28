import { offers, singles, type OfferId } from '../data/offers';

export const cartTotal = (ids: OfferId[]): number => ids.reduce((sum, id) => sum + offers[id].priceCents, 0);

/** True when the bundle is worth mentioning: two or more single products, and no bundle yet. */
export const bundleHint = (ids: OfferId[]): boolean =>
  !ids.includes('bundle') && ids.filter((id) => singles.includes(id)).length >= 2;

/** Single products already covered by a bundle in the same cart. */
export const alreadyInBundle = (ids: OfferId[]): OfferId[] =>
  ids.includes('bundle') ? ids.filter((id) => singles.includes(id)) : [];

export const sellable: OfferId[] = [...singles, 'bundle'];

/** Reads a saved cart. Anything unknown, repeated or not for sale here is dropped. */
export function parseCart(saved: string | null): OfferId[] {
  try {
    const value: unknown = JSON.parse(saved ?? '[]');
    return Array.isArray(value) ? sellable.filter((id) => value.includes(id)) : [];
  } catch {
    return [];
  }
}

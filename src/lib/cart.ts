import { offers, singles, type OfferId } from '../data/offers';

export const cartTotal = (ids: OfferId[]): number => ids.reduce((sum, id) => sum + offers[id].priceCents, 0);

/** True when the bundle is worth mentioning: two or more single products, and no bundle yet. */
export const bundleHint = (ids: OfferId[]): boolean =>
  !ids.includes('bundle') && ids.filter((id) => singles.includes(id)).length >= 2;

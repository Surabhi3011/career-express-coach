import { offers, type OfferId } from '../data/offers';
import { withBase } from './withBase';

export function offerLink(id: OfferId): string {
  const { line } = offers[id];
  if (line === 'S') return withBase(`/shop/${id}/`);
  if (line === 'G') return withBase('/manager-track/');
  if (line === 'P') return withBase('/private/');
  return withBase('/#free-map');
}

import { lines, type Layout, type StationId } from '../data/map';
import { offers, type OfferId } from '../data/offers';
import { linePath, stopFractions } from './linePath';

export const BEND = 26;

export interface Route {
  d: string;
  color: string;
  /** The offer's stops, and how far along the drawn line each one is. */
  stops: { id: StationId; at: number }[];
  /** Stations the route runs through without stopping. */
  passes: StationId[];
}

/** The part of a line an offer runs along, from "You are here" to its last stop. */
export function buildRoute(offerId: OfferId, layout: Layout): Route {
  const offer = offers[offerId];
  const line = lines.find((l) => l.id === (offer.line ?? 'S'));
  const last = offer.stops.at(-1);
  if (!line || !last) throw new Error(`No line for "${offerId}"`);
  const run = line.path.slice(0, line.path.indexOf(last) + 1);
  const points = run.map((id) => layout.places[id]);
  const at = stopFractions(points);
  return {
    d: linePath(points, BEND),
    color: offer.line ? line.color : 'var(--ink)',
    passes: run.filter((id) => !offer.stops.includes(id)),
    stops: run.flatMap((id, i) => (offer.stops.includes(id) ? [{ id, at: at[i] ?? 0 }] : [])),
  };
}

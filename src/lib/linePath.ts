export interface Point {
  x: number;
  y: number;
}

/** Station positions joined only by horizontal, vertical and 45 degree runs. Any diagonal sits mid-way, so stations stay on straights. */
export function corners(stops: Point[]): Point[] {
  return stops.flatMap((to, i) => {
    const from = stops[i - 1];
    if (!from) return [to];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const diagonal = Math.min(Math.abs(dx), Math.abs(dy));
    const straight = (Math.max(Math.abs(dx), Math.abs(dy)) - diagonal) / 2;
    if (diagonal === 0 || straight === 0) return [to];
    const along = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
    const a = { x: from.x + along.x * straight, y: from.y + along.y * straight };
    const b = { x: to.x - along.x * straight, y: to.y - along.y * straight };
    return [a, b, to];
  });
}

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

/** An SVG path through the stops. Bends between stations are rounded; stations themselves are always on the line. */
export function linePath(stops: Point[], radius: number): string {
  const all = corners(stops);
  return all
    .map((p, i) => {
      const before = all[i - 1];
      const after = all[i + 1];
      if (!before) return `M${p.x} ${p.y}`;
      if (!after || stops.includes(p)) return `L${p.x} ${p.y}`;
      const toward = (q: Point) => {
        const k = Math.min(radius, distance(p, q) / 2) / distance(p, q);
        return `${+(p.x + (q.x - p.x) * k).toFixed(2)} ${+(p.y + (q.y - p.y) * k).toFixed(2)}`;
      };
      return `L${toward(before)} Q${p.x} ${p.y} ${toward(after)}`;
    })
    .join(' ');
}

/** How far along the line each stop sits, from 0 to 1. */
export function stopFractions(stops: Point[]): number[] {
  let run = 0;
  let last: Point | undefined;
  const at = new Map<Point, number>();
  for (const p of corners(stops)) {
    if (last) run += distance(last, p);
    at.set(p, run);
    last = p;
  }
  return stops.map((s) => (run === 0 ? 0 : (at.get(s) ?? 0) / run));
}

import type { Point } from './linePath';

export interface View {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export interface Pad {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Moves and scales the map so the padded points sit centered in the view, never closer than `max`. */
export function fitCamera(points: Point[], view: View, pad: Pad, max: number): Camera {
  const left = Math.min(...points.map((p) => p.x)) - pad.left;
  const right = Math.max(...points.map((p) => p.x)) + pad.right;
  const top = Math.min(...points.map((p) => p.y)) - pad.top;
  const bottom = Math.max(...points.map((p) => p.y)) + pad.bottom;
  const scale = Math.min(max, view.width / (right - left), view.height / (bottom - top));
  return {
    x: view.x + view.width / 2 - ((left + right) / 2) * scale,
    y: view.y + view.height / 2 - ((top + bottom) / 2) * scale,
    scale,
  };
}

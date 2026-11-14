import type { Point, SignBin } from '@gradika/shared';
import { fraction, type SlopeValue } from './fraction';

export interface Delta {
  dx: number;
  dy: number;
}

/** Δx dan Δy dengan titik 2 sebagai "titik di depan". */
export function delta(p1: Point, p2: Point): Delta {
  return { dx: p2[0] - p1[0], dy: p2[1] - p1[1] };
}

export function slope(p1: Point, p2: Point): SlopeValue {
  const { dx, dy } = delta(p1, p2);
  return fraction(dy, dx);
}

export type Direction = 'naik' | 'turun' | 'datar' | 'tegak';

/** Arah garis dibaca dari kiri ke kanan (TW-3). */
export function direction(p1: Point, p2: Point): Direction {
  const { dx, dy } = delta(p1, p2);
  if (dx === 0) return 'tegak';
  if (dy === 0) return 'datar';
  return dy / dx > 0 ? 'naik' : 'turun';
}

/** Kelompok tanda gradien sebuah garis (M2, TW-3). */
export function signOf(p1: Point, p2: Point): SignBin {
  const d = direction(p1, p2);
  return d === 'naik'
    ? 'positive'
    : d === 'turun'
      ? 'negative'
      : d === 'datar'
        ? 'zero'
        : 'undefined';
}

export function clampToGrid(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(v)));
}

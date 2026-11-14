import { describe, expect, it } from 'vitest';
import { latticePointsOnLine, snapToLine } from './lattice';
import { equals } from './fraction';
import { slope } from './geometry';

describe('latticePointsOnLine', () => {
  const pts = latticePointsOnLine([-4, -2], [2, 1], 6);
  it('menemukan semua titik kisi pada garis m = 1/2', () => {
    expect(pts).toHaveLength(7); // x = −6, −4, …, 6
    expect(pts).toContainEqual([0, 0]);
    expect(pts).toContainEqual([6, 3]);
  });
  it('setiap pasangan titik memberi gradien yang sama (M3-S3)', () => {
    const m = slope([-4, -2], [2, 1]);
    for (const a of pts)
      for (const b of pts) if (a !== b) expect(equals(slope(a, b), m)).toBe(true);
  });
  it('snapToLine memilih titik terdekat dan menghindari titik lain', () => {
    expect(snapToLine([1, 1], pts, [6, 3])).toEqual([2, 1]);
    expect(snapToLine([2, 1], pts, [2, 1])).not.toEqual([2, 1]);
  });
});

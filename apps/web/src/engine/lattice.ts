// Titik kisi pada sebuah garis — dipakai eksplorasi "titik mana pun, gradiennya sama" (M3-S3).
import type { Point } from '@gradika/shared';

/** Semua titik bilangan bulat dalam rentang yang terletak tepat pada garis p1–p2. */
export function latticePointsOnLine(p1: Point, p2: Point, range: number): Point[] {
  const out: Point[] = [];
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  for (let x = -range; x <= range; x++)
    for (let y = -range; y <= range; y++)
      if ((x - x1) * (y2 - y1) === (y - y1) * (x2 - x1)) out.push([x, y]);
  return out;
}

/** Titik kisi pada garis yang paling dekat dengan `target`, selain `avoid`. */
export function snapToLine(target: Point, candidates: Point[], avoid: Point): Point | null {
  let best: Point | null = null;
  let bestD = Infinity;
  for (const c of candidates) {
    if (c[0] === avoid[0] && c[1] === avoid[1]) continue;
    const d = (c[0] - target[0]) ** 2 + (c[1] - target[1]) ** 2;
    if (d < bestD) {
      best = c;
      bestD = d;
    }
  }
  return best;
}

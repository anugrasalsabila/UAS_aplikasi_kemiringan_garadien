// Penilai jawaban soal dua titik (architecture.md §6.4). Fungsi murni.
import type { MisconceptionId, Point } from '@gradika/shared';
import { equals, fraction, negate, type SlopeValue } from './fraction';
import { slope } from './geometry';

export interface TwoPointAnswer {
  dy: number | null;
  dx: number | null;
  m: SlopeValue | null;
}

export interface GradeResult {
  status: 'correct' | 'wrong' | 'invalid';
  misconceptionId: MisconceptionId | null;
  /** 0 = langkah Δy, 1 = langkah Δx, 2 = langkah m. */
  wrongStepIndex: number | null;
}

const correct: GradeResult = { status: 'correct', misconceptionId: null, wrongStepIndex: null };
const wrong = (id: MisconceptionId | null, step: number | null): GradeResult => ({
  status: 'wrong',
  misconceptionId: id,
  wrongStepIndex: step,
});

/**
 * Mode `graph` (M3): siswa menghitung kotak dari titik kiri ● ke titik kanan ■.
 * Tanda yang terbalik di sana berarti arah garis salah dibaca (`sign-direction`, TW-3),
 * bukan urutan pengurangan yang tidak konsisten (`inconsistent-order`, TW-5).
 */
export function gradeSlopeAnswer(
  p1: Point,
  p2: Point,
  a: TwoPointAnswer,
  mode: 'two_point' | 'graph' = 'two_point',
): GradeResult {
  const r = gradeTwoPoint(p1, p2, a);
  if (mode === 'graph' && r.misconceptionId === 'inconsistent-order') {
    return wrong('sign-direction', r.wrongStepIndex === 2 ? 2 : 0);
  }
  return r;
}

export function gradeTwoPoint(p1: Point, p2: Point, a: TwoPointAnswer): GradeResult {
  if (a.m === null) return { status: 'invalid', misconceptionId: null, wrongStepIndex: null };

  const key = slope(p1, p2);
  const dyAB = p2[1] - p1[1];
  const dxAB = p2[0] - p1[0];

  // 1) Periksa langkah Δy dan Δx (bila diisi). Urutan B−A dan A−B sama-sama sah.
  if (a.dy !== null && Math.abs(a.dy) !== Math.abs(dyAB)) return wrong('neg-subtraction', 0);
  if (a.dx !== null && Math.abs(a.dx) !== Math.abs(dxAB)) return wrong('neg-subtraction', 1);
  if (a.dy !== null && a.dx !== null && (dyAB !== 0 || dxAB !== 0)) {
    const orderOfDy = dyAB === 0 ? null : a.dy === dyAB ? 'AB' : 'BA';
    const orderOfDx = dxAB === 0 ? null : a.dx === dxAB ? 'AB' : 'BA';
    if (orderOfDy && orderOfDx && orderOfDy !== orderOfDx) return wrong('inconsistent-order', 1);
  }

  // 2) Periksa nilai m.
  if (equals(a.m, key)) return correct;

  const isZero = (v: SlopeValue) => v !== 'undefined_slope' && v.num === 0;
  if ((key === 'undefined_slope' && isZero(a.m)) || (isZero(key) && a.m === 'undefined_slope'))
    return wrong('zero-undefined-swap', 2);
  if (dyAB !== 0 && equals(a.m, fraction(dxAB, dyAB))) return wrong('swap-dx-dy', 2);
  if (equals(a.m, negate(key))) return wrong('inconsistent-order', 2);
  // Δy dan Δx benar tetapi pembagian keliru.
  if (a.dy !== null && a.dx !== null) return wrong(null, 2);
  return wrong(null, null);
}

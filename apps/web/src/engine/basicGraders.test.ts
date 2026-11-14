import { describe, expect, it } from 'vitest';
import type { SignLine } from '@gradika/shared';
import { gradeClassification, gradeCompare, gradePoint, gradeSubtraction } from './basicGraders';

describe('gradeCompare (M1, TW-2)', () => {
  // a: naik 4 maju 2 (m = 2); b: naik 5 maju 5 (m = 1) — b ujungnya lebih tinggi tetapi lebih landai.
  const lines: [SignLine, SignLine] = [
    { id: 'a', p1: [0, 0], p2: [2, 4] },
    { id: 'b', p1: [0, 0], p2: [5, 5] },
  ];
  it('garis & alasan benar', () => {
    expect(gradeCompare(lines, 'a', true).status).toBe('correct');
  });
  it('memilih garis yang naiknya lebih tinggi → compare-dy-only di langkah 1', () => {
    expect(gradeCompare(lines, 'b', true)).toMatchObject({
      misconceptionId: 'compare-dy-only',
      wrongStepIndex: 0,
    });
  });
  it('garis benar tetapi alasan salah → langkah 2', () => {
    expect(gradeCompare(lines, 'a', false).wrongStepIndex).toBe(1);
  });
  it('belum memilih → invalid', () => {
    expect(gradeCompare(lines, null, true).status).toBe('invalid');
  });
});

describe('gradePoint (M0)', () => {
  it('titik tepat → benar', () => {
    expect(gradePoint([-3, 2], [-3, 2]).status).toBe('correct');
  });
  it('x dan y tertukar → swap-xy', () => {
    expect(gradePoint([-3, 2], [2, -3]).misconceptionId).toBe('swap-xy');
  });
  it('tanda terbalik → coordinate-sign', () => {
    expect(gradePoint([-3, 2], [3, 2]).misconceptionId).toBe('coordinate-sign');
    expect(gradePoint([4, -1], [4, 1]).misconceptionId).toBe('coordinate-sign');
  });
  it('salah lain → tanpa miskonsepsi; belum diletakkan → invalid', () => {
    expect(gradePoint([1, 1], [4, 5])).toMatchObject({ status: 'wrong', misconceptionId: null });
    expect(gradePoint([1, 1], null).status).toBe('invalid');
  });
});

describe('gradeSubtraction (M0)', () => {
  it('3 − (−4) = 7', () => {
    expect(gradeSubtraction(3, -4, 7).status).toBe('correct');
    expect(gradeSubtraction(3, -4, -1).misconceptionId).toBe('neg-subtraction');
  });
  it('−2 − 3 = −5; jawaban 1 → subtract-as-add', () => {
    expect(gradeSubtraction(-2, 3, -5).status).toBe('correct');
    expect(gradeSubtraction(-2, 3, 1).misconceptionId).toBe('subtract-as-add');
  });
  it('masukan kosong → invalid', () => {
    expect(gradeSubtraction(1, 2, null).status).toBe('invalid');
  });
});

describe('gradeClassification (M2, TW-3)', () => {
  const lines: SignLine[] = [
    { id: 'a', p1: [-3, -1], p2: [3, 4] }, // positif
    { id: 'b', p1: [-2, 4], p2: [3, -3] }, // negatif
    { id: 'c', p1: [-4, -1], p2: [4, -1] }, // nol
    { id: 'd', p1: [-1, -4], p2: [-1, 3] }, // tidak terdefinisi
  ];
  const right = { a: 'positive', b: 'negative', c: 'zero', d: 'undefined' } as const;
  it('semua benar', () => {
    expect(gradeClassification(lines, right).status).toBe('correct');
  });
  it('positif ↔ negatif tertukar → sign-direction + daftar garis salah', () => {
    const r = gradeClassification(lines, { ...right, a: 'negative', b: 'positive' });
    expect(r.misconceptionId).toBe('sign-direction');
    expect(r.wrongLineIds).toEqual(['a', 'b']);
  });
  it('nol ↔ tidak terdefinisi tertukar → zero-undefined-swap', () => {
    const r = gradeClassification(lines, { ...right, c: 'undefined', d: 'zero' });
    expect(r.misconceptionId).toBe('zero-undefined-swap');
  });
  it('belum semua garis dikelompokkan → invalid', () => {
    expect(gradeClassification(lines, { a: 'positive' }).status).toBe('invalid');
  });
});

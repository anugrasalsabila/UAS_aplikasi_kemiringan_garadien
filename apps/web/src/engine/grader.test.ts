import { describe, expect, it } from 'vitest';
import type { Point } from '@gradika/shared';
import { fraction, parseSlope } from './fraction';
import { gradeSlopeAnswer, gradeTwoPoint } from './grader';

const A: Point = [-2, 1];
const B: Point = [2, -7];
const m = (s: string) => parseSlope(s);

describe('gradeTwoPoint — A(−2, 1), B(2, −7), kunci −2', () => {
  it('urutan B−A dan A−B sama-sama benar', () => {
    expect(gradeTwoPoint(A, B, { dy: -8, dx: 4, m: m('-2') }).status).toBe('correct');
    expect(gradeTwoPoint(A, B, { dy: 8, dx: -4, m: m('8/-4') }).status).toBe('correct');
  });
  it('pecahan setara diterima', () => {
    expect(gradeTwoPoint(A, B, { dy: null, dx: null, m: m('-4/2') }).status).toBe('correct');
  });
  it('Δx/Δy tertukar → swap-dx-dy di langkah 3', () => {
    const r = gradeTwoPoint(A, B, { dy: -8, dx: 4, m: m('-1/2') });
    expect(r).toMatchObject({ misconceptionId: 'swap-dx-dy', wrongStepIndex: 2 });
  });
  it('urutan campuran → inconsistent-order di langkah 2', () => {
    const r = gradeTwoPoint(A, B, { dy: -8, dx: -4, m: m('2') });
    expect(r).toMatchObject({ misconceptionId: 'inconsistent-order', wrongStepIndex: 1 });
  });
  it('2 − (−2) = 0 → neg-subtraction di langkah 2', () => {
    const r = gradeTwoPoint(A, B, { dy: -8, dx: 0, m: m('tidak terdefinisi') });
    expect(r).toMatchObject({ misconceptionId: 'neg-subtraction', wrongStepIndex: 1 });
  });
  it('hanya m = 2 → inconsistent-order', () => {
    expect(gradeTwoPoint(A, B, { dy: null, dx: null, m: m('2') }).misconceptionId).toBe(
      'inconsistent-order',
    );
  });
  it('masukan tidak valid tidak dinilai salah', () => {
    expect(gradeTwoPoint(A, B, { dy: null, dx: null, m: null }).status).toBe('invalid');
  });
});

describe('gradeSlopeAnswer — mode grafik (M3)', () => {
  // Garis turun dari (−2, 3) ke (2, 1): Δx = 4, Δy = −2, m = −1/2.
  const L: Point = [-2, 3];
  const R: Point = [2, 1];
  it('menghitung kotak dengan benar', () => {
    expect(gradeSlopeAnswer(L, R, { dy: -2, dx: 4, m: m('-1/2') }, 'graph').status).toBe('correct');
  });
  it('Δy ditulis positif pada garis turun → sign-direction di langkah Δy', () => {
    expect(gradeSlopeAnswer(L, R, { dy: 2, dx: 4, m: m('1/2') }, 'graph')).toMatchObject({
      misconceptionId: 'sign-direction',
      wrongStepIndex: 0,
    });
  });
  it('hanya m bertanda salah → sign-direction di langkah m', () => {
    expect(gradeSlopeAnswer(L, R, { dy: null, dx: null, m: m('1/2') }, 'graph')).toMatchObject({
      misconceptionId: 'sign-direction',
      wrongStepIndex: 2,
    });
  });
  it('mode dua titik tetap memakai inconsistent-order', () => {
    expect(gradeSlopeAnswer(L, R, { dy: 2, dx: 4, m: m('1/2') }).misconceptionId).toBe(
      'inconsistent-order',
    );
  });
});

describe('gradeTwoPoint — garis datar & tegak', () => {
  it('garis datar: 0 benar, tidak terdefinisi salah', () => {
    expect(gradeTwoPoint([1, 4], [5, 4], { dy: 0, dx: 4, m: fraction(0, 1) }).status).toBe(
      'correct',
    );
    expect(gradeTwoPoint([1, 4], [5, 4], { dy: null, dx: null, m: m('td') })).toMatchObject({
      misconceptionId: 'zero-undefined-swap',
    });
  });
  it('garis tegak: tidak terdefinisi benar, 0 salah', () => {
    expect(gradeTwoPoint([3, 1], [3, 5], { dy: 4, dx: 0, m: m('tidak terdefinisi') }).status).toBe(
      'correct',
    );
    expect(gradeTwoPoint([3, 1], [3, 5], { dy: null, dx: null, m: m('0') })).toMatchObject({
      misconceptionId: 'zero-undefined-swap',
    });
  });
});

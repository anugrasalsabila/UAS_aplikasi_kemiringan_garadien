import { describe, expect, it } from 'vitest';
import { signOf, slope } from './geometry';
import { equals } from './fraction';
import { checkMatch, GAME_RANGE, makeRng, matchRounds, signRounds } from './game';

const inRange = ([x, y]: readonly [number, number], r: number) =>
  Math.abs(x) <= r && Math.abs(y) <= r;

describe('makeRng', () => {
  it('deterministik untuk benih yang sama', () => {
    const a = makeRng(7);
    const b = makeRng(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('signRounds', () => {
  it('5 ronde, keempat tanda muncul, kunci benar, titik di kisi', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rounds = signRounds(makeRng(seed));
      expect(rounds).toHaveLength(5);
      expect(new Set(rounds.map((r) => r.answer))).toEqual(
        new Set(['positive', 'negative', 'zero', 'undefined']),
      );
      for (const r of rounds) {
        expect(signOf(r.p1, r.p2)).toBe(r.answer);
        expect(inRange(r.p1, 4) && inRange(r.p2, 4)).toBe(true);
        expect(r.p1).not.toEqual(r.p2);
        if (r.answer !== 'undefined') expect(r.p1[0]).toBeLessThan(r.p2[0]);
      }
    }
  });
});

describe('matchRounds', () => {
  it('target berbeda, ada positif & negatif, contoh B benar dan di dalam kisi', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rounds = matchRounds(makeRng(seed));
      expect(rounds).toHaveLength(5);
      const keys = rounds.map((r) => `${r.target.num}/${r.target.den}`);
      expect(new Set(keys).size).toBe(5);
      expect(rounds.some((r) => r.target.num > 0)).toBe(true);
      expect(rounds.some((r) => r.target.num < 0)).toBe(true);
      for (const r of rounds) {
        expect(inRange(r.a, GAME_RANGE) && inRange(r.example, GAME_RANGE)).toBe(true);
        const s = slope(r.a, r.example);
        expect(s !== 'undefined_slope' && equals(s, r.target)).toBe(true);
      }
    }
  });
});

describe('checkMatch', () => {
  const t = { num: 2, den: 3 };
  it('benar untuk kelipatan dan arah sebaliknya', () => {
    expect(checkMatch([0, 0], [3, 2], t).status).toBe('correct');
    expect(checkMatch([0, 0], [-3, -2], t).status).toBe('correct');
  });
  it('alasan salah yang tepat', () => {
    const reason = (b: readonly [number, number], target = t) => {
      const r = checkMatch([0, 0], b, target);
      return r.status === 'wrong' ? r.reason : 'correct';
    };
    expect(reason([0, 0])).toBe('same-point');
    expect(reason([0, 3])).toBe('vertical');
    expect(reason([3, -2])).toBe('sign');
    expect(reason([3, 0])).toBe('sign');
    expect(reason([1, 2])).toBe('too-steep');
    expect(reason([4, 1])).toBe('too-flat');
    expect(reason([2, 1], { num: 0, den: 1 })).toBe('zero-needed');
    expect(reason([4, 0], { num: 0, den: 1 })).toBe('correct');
  });
});

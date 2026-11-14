import { describe, expect, it } from 'vitest';
import { equals, format, fraction, parseInteger, parseSlope } from './fraction';

describe('parseSlope', () => {
  it('menerima pecahan setara', () => {
    expect(equals(parseSlope('-8/4')!, fraction(-2, 1))).toBe(true);
    expect(equals(parseSlope('6/3')!, parseSlope('4/2')!)).toBe(true);
  });
  it('menerima tanda minus unicode dan desimal berkoma', () => {
    expect(equals(parseSlope('−2')!, fraction(-2, 1))).toBe(true);
    expect(equals(parseSlope('2,5')!, fraction(5, 2))).toBe(true);
    expect(equals(parseSlope('-0.5')!, fraction(-1, 2))).toBe(true);
  });
  it('membaca penulisan rupiah dan pemisah ribuan Indonesia', () => {
    expect(equals(parseSlope('4.000')!, fraction(4000, 1))).toBe(true);
    expect(equals(parseSlope('Rp42.000')!, fraction(42000, 1))).toBe(true);
    expect(equals(parseSlope('Rp 1.250.000')!, fraction(1250000, 1))).toBe(true);
    expect(equals(parseSlope('0,1')!, fraction(1, 10))).toBe(true);
  });
  it('mengenali nol dan tidak terdefinisi', () => {
    expect(equals(parseSlope('0')!, fraction(0, 7))).toBe(true);
    expect(parseSlope('tidak terdefinisi')).toBe('undefined_slope');
    expect(parseSlope('1/0')).toBe('undefined_slope');
  });
  it('menolak masukan tidak valid', () => {
    expect(parseSlope('abc')).toBeNull();
    expect(parseSlope('')).toBeNull();
    expect(parseInteger('3,5')).toBeNull();
  });
});

describe('format', () => {
  it('menyederhanakan dan memakai minus unicode', () => {
    expect(format(fraction(6, -4))).toBe('−3/2');
    expect(format(fraction(0, 5))).toBe('0');
    expect(format(fraction(3, 0))).toBe('tidak terdefinisi');
  });
});

import { describe, expect, it } from 'vitest';
import type { ChoiceQuestion, LiteracyFact } from '@gradika/shared';
import { factsFeedback, gradeChoice, gradeFacts, gradeNumeric } from './literacy';

const facts: LiteracyFact[] = [
  { id: 'tinggi', text: 'Tinggi teras 50 cm', relevant: true },
  { id: 'panjang', text: 'Panjang mendatar 5 m', relevant: true },
  { id: 'warna', text: 'Ramp dicat hijau', relevant: false },
];

describe('gradeFacts (tahap Pahami)', () => {
  it('semua info penting, tanpa info tambahan → benar', () => {
    expect(gradeFacts(facts, new Set(['tinggi', 'panjang'])).correct).toBe(true);
  });
  it('memilih info yang tidak dibutuhkan → pesan menyebut info itu', () => {
    const r = gradeFacts(facts, new Set(['tinggi', 'panjang', 'warna']));
    expect(r.correct).toBe(false);
    expect(factsFeedback(r)).toContain('Ramp dicat hijau');
  });
  it('info penting terlewat → pesan jumlah yang belum dipilih', () => {
    expect(factsFeedback(gradeFacts(facts, new Set(['tinggi'])))).toContain('1 info penting');
  });
});

describe('gradeChoice & gradeNumeric', () => {
  const q: ChoiceQuestion = {
    prompt: '?',
    options: [
      { text: 'benar', correct: true },
      { text: 'salah', correct: false, feedback: 'Cek satuannya.' },
    ],
  };
  it('opsi benar/salah beserta umpan balik', () => {
    expect(gradeChoice(q, 0)).toEqual({ correct: true, feedback: null });
    expect(gradeChoice(q, 1)).toEqual({ correct: false, feedback: 'Cek satuannya.' });
  });
  it('angka setara diterima, rupiah dibaca benar', () => {
    expect(gradeNumeric('1/10', '0,1')).toBe('correct');
    expect(gradeNumeric('4000', 'Rp4.000')).toBe('correct');
    expect(gradeNumeric('2/3', '3/2')).toBe('wrong');
    expect(gradeNumeric('2/3', 'dua per tiga')).toBe('invalid');
  });
});

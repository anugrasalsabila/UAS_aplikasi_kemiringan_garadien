import { describe, expect, it } from 'vitest';
import { toSpeech } from './speech';

describe('toSpeech — teks matematika dibaca wajar', () => {
  it('Δ, indeks, sama dengan, dikurangi, per', () => {
    expect(toSpeech('Δy = y₂ − y₁ = 8 − 2 = 6')).toBe(
      'delta y sama dengan y dua dikurangi y satu sama dengan 8 dikurangi 2 sama dengan 6',
    );
    expect(toSpeech('m = Δy / Δx = 6 / 3 = 2')).toBe(
      'm sama dengan delta y per delta x sama dengan 6 per 3 sama dengan 2',
    );
  });
  it('bilangan negatif dibaca "minus"', () => {
    expect(toSpeech('Δx = 2 − (−2) = 4')).toBe(
      'delta x sama dengan 2 dikurangi minus 2 sama dengan 4',
    );
    expect(toSpeech('m = −3/4')).toBe('m sama dengan minus 3 per 4');
  });
  it('simbol titik dan ikon dibuang/diterjemahkan', () => {
    expect(toSpeech('✓ Titik ● ke ■')).toBe('Titik titik bulat ke titik kotak');
  });
});

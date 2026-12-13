import { describe, expect, it } from 'vitest';
import type { PracticeItem } from '@gradika/shared';
import { normalizeUrl } from './tutorClient';
import { slopeKey, tutorItem } from './tutorRequest';

const item: PracticeItem = {
  type: 'practice',
  id: 'M4-S3-P1',
  format: 'two_point',
  stem: 'Tentukan gradien garis yang melalui A(−2, 1) dan B(2, −7).',
  points: { p1: [-2, 1], p2: [2, -7] },
  labels: ['A', 'B'],
  answer: { num: -2, den: 1 },
  solutionSteps: ['Δy = −7 − 1 = −8', 'Δx = 2 − (−2) = 4', 'm = −8 / 4 = −2'],
  hints: ['a', 'b', 'c'],
  misconceptions: ['swap-dx-dy'],
  literacyProcess: 'employ',
};

describe('tutorItem', () => {
  it('menyertakan titik, langkah kunci, dan kunci akhir', () => {
    const t = tutorItem(item);
    expect(t.stem).toContain('A(−2, 1) dan B(2, −7)');
    expect(t.answerText).toBe('−2');
    expect(t.solutionSteps).toHaveLength(3);
  });
  it('tidak memuat medan identitas apa pun', () => {
    expect(Object.keys(tutorItem(item)).sort()).toEqual(
      ['answerText', 'format', 'id', 'solutionSteps', 'stem'].sort(),
    );
  });
  it('kunci gradien: pecahan, nol, tidak terdefinisi', () => {
    expect(slopeKey({ num: 1, den: 2 })).toBe('1/2');
    expect(slopeKey({ num: 0, den: 1 })).toBe('0');
    expect(slopeKey(null)).toBe('tidak terdefinisi');
  });
});

describe('normalizeUrl', () => {
  it('menambah http:// dan membuang garis miring akhir', () => {
    expect(normalizeUrl('192.168.1.5:3000/')).toBe('http://192.168.1.5:3000');
    expect(normalizeUrl(' https://gradika-api.workers.dev ')).toBe(
      'https://gradika-api.workers.dev',
    );
    expect(normalizeUrl('')).toBe('');
  });
});

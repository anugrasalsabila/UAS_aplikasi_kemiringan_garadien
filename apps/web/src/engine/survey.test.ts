import { describe, expect, it } from 'vitest';
import type { Survey } from '@gradika/shared';
import surveyJson from '../../../../packages/content/surveys/angket-siswa.json';
import { likertPercent, practicalityCategory, scoreSurvey, validityCategory } from './survey';

const survey = surveyJson as unknown as Survey;
const allItems = survey.likert.aspects.flatMap((a) => a.items);

describe('angket kepraktisan', () => {
  it('persentase = skor / maks × 100', () => {
    expect(likertPercent([4, 4, 4])).toBe(100);
    expect(likertPercent([3, 3, 2, 4])).toBe(75);
    expect(likertPercent([])).toBeNull();
  });
  it('kategori', () => {
    expect(practicalityCategory(85)).toBe('sangat praktis');
    expect(practicalityCategory(75)).toBe('praktis');
    expect(practicalityCategory(50)).toBe('cukup praktis');
  });
  it('skor per aspek, beban IL/EL/GL, dan kelengkapan', () => {
    const likert = Object.fromEntries(allItems.map((i) => [i.id, 3]));
    const load = Object.fromEntries(
      survey.load.items.map((i) => [i.id, i.type === 'IL' ? 6 : i.type === 'EL' ? 2 : 8]),
    );
    const r = scoreSurvey(survey, likert, load);
    expect(r.total).toBe(75);
    expect(r.byAspect.kemudahan).toBe(75);
    expect(r.load).toEqual({ IL: 6, EL: 2, GL: 8 });
    expect(r.complete).toBe(true);
    expect(scoreSurvey(survey, {}, {}).complete).toBe(false);
  });
  it('isi angket: 12 butir respons, beban 3 IL + 3 EL + 4 GL', () => {
    expect(allItems).toHaveLength(12);
    const n = (t: string) => survey.load.items.filter((i) => i.type === t).length;
    expect([n('IL'), n('EL'), n('GL')]).toEqual([3, 3, 4]);
  });
});

describe('kevalidan', () => {
  it('kriteria rata-rata skala 1–4', () => {
    expect(validityCategory(3.5)).toBe('sangat valid');
    expect(validityCategory(3)).toBe('valid');
    expect(validityCategory(2)).toBe('kurang valid');
    expect(validityCategory(1.2)).toBe('tidak valid');
  });
});

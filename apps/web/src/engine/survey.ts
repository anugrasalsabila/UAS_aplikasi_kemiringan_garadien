// Analisis angket (research-plan.md §5). Fungsi murni.
import type { LoadType, Survey } from '@gradika/shared';

/** Persentase kepraktisan = skor / skor maksimum × 100 (skala 1–4). */
export function likertPercent(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  return Math.round((sum / (values.length * 4)) * 10000) / 100;
}

/** Kategori kepraktisan (target penelitian ≥ 70 %, prd.md K5). */
export function practicalityCategory(p: number | null): string {
  if (p === null) return '—';
  if (p > 80) return 'sangat praktis';
  if (p > 60) return 'praktis';
  if (p > 40) return 'cukup praktis';
  if (p > 20) return 'kurang praktis';
  return 'tidak praktis';
}

export interface SurveyResult {
  total: number | null;
  byAspect: Record<string, number | null>;
  /** Rata-rata beban 0–10 per jenis. */
  load: Record<LoadType, number | null>;
  complete: boolean;
}

const mean = (v: number[]) =>
  v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null;

export function scoreSurvey(
  s: Survey,
  likert: Record<string, number>,
  load: Record<string, number>,
): SurveyResult {
  const byAspect: Record<string, number | null> = {};
  const all: number[] = [];
  for (const a of s.likert.aspects) {
    const vals = a.items.map((i) => likert[i.id]).filter((v): v is number => typeof v === 'number');
    byAspect[a.id] = likertPercent(vals);
    all.push(...vals);
  }
  const loadOf = (t: LoadType) =>
    mean(
      s.load.items
        .filter((i) => i.type === t)
        .map((i) => load[i.id])
        .filter((v): v is number => typeof v === 'number'),
    );
  const nLikert = s.likert.aspects.reduce((n, a) => n + a.items.length, 0);
  return {
    total: likertPercent(all),
    byAspect,
    load: { IL: loadOf('IL'), EL: loadOf('EL'), GL: loadOf('GL') },
    complete: all.length === nLikert && s.load.items.every((i) => typeof load[i.id] === 'number'),
  };
}

/** Kriteria kevalidan lembar validasi (skala 1–4, prd.md K6). */
export function validityCategory(avg: number): string {
  if (avg >= 3.25) return 'sangat valid';
  if (avg >= 2.5) return 'valid';
  if (avg >= 1.75) return 'kurang valid';
  return 'tidak valid';
}

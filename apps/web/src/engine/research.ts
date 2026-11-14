// Perhitungan data penelitian (research-plan.md §5). Fungsi murni.
// JANGAN mengubah rumus N-gain atau efisiensi tanpa persetujuan peneliti (agents.md §7).
import type { Assessment, LiteracyProcess, TestPart } from '@gradika/shared';
import { gradeNumeric } from './literacy';

/** Skor per tahap rubrik: itemId → skor tiap tahap (null = belum dinilai). */
export type StageScores = Record<string, (number | null)[]>;

export const MAX_TOTAL = 24;

/** Apakah satu isian benar. Isian kosong = salah (0 poin). */
export function isPartCorrect(part: TestPart, raw: string | undefined): boolean {
  const v = (raw ?? '').trim();
  if (v === '') return false;
  if (part.kind === 'choice') return Number(v) === part.correct;
  return gradeNumeric(part.answer ?? '', v) === 'correct';
}

/**
 * Penilaian otomatis tes terstruktur: setiap isian benar = 1 poin; skor tahap = jumlah isian
 * benar di tahap itu. Skor parsial tetap terjaga (tahap lain tidak ikut salah).
 */
export function autoScore(test: Assessment, answers: Record<string, string>): StageScores {
  return Object.fromEntries(
    test.items.map((it) => [
      it.id,
      it.rubric.map((stage) => stage.parts.filter((p) => isPartCorrect(p, answers[p.id])).length),
    ]),
  );
}

export function itemScore(scores: (number | null)[] | undefined): number | null {
  if (!scores || scores.some((s) => s === null)) return null;
  return (scores as number[]).reduce((a, b) => a + b, 0);
}

export interface TestScore {
  /** Skor mentah 0–24, `null` bila ada tahap yang belum dinilai. */
  total: number | null;
  /** Nilai 0–100 = total / 24 × 100. */
  percent: number | null;
  byProcess: Partial<Record<LiteracyProcess, number | null>>;
}

export function scoreTest(test: Assessment, scores: StageScores): TestScore {
  const byProcess: TestScore['byProcess'] = {};
  let total: number | null = 0;
  for (const it of test.items) {
    const s = itemScore(scores[it.id]);
    byProcess[it.literacyProcess] = s;
    total = s === null || total === null ? null : total + s;
  }
  return { total, percent: total === null ? null : round2((total / MAX_TOTAL) * 100), byProcess };
}

/** N-gain = (post − pre) / (100 − pre), skala 0–100. `null` bila pre = 100. */
export function nGain(prePercent: number, postPercent: number): number | null {
  if (prePercent >= 100) return null;
  return round2((postPercent - prePercent) / (100 - prePercent));
}

export function nGainCategory(g: number | null): string {
  if (g === null) return '—';
  if (g >= 0.7) return 'tinggi';
  if (g >= 0.3) return 'sedang';
  return 'rendah';
}

/** Skor-z dalam kelompok (simpangan baku sampel, n − 1). */
export function zScores(values: number[]): number[] {
  const n = values.length;
  if (n < 2) return values.map(() => 0);
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1));
  return values.map((v) => (sd === 0 ? 0 : (v - mean) / sd));
}

/** Efisiensi instruksional E = (z_skor − z_beban) / √2 (Paas & Van Merriënboer). */
export function efficiency(scores: number[], loads: number[]): number[] {
  const zs = zScores(scores);
  const zl = zScores(loads);
  return zs.map((z, i) => round2((z - zl[i]!) / Math.SQRT2));
}

export function mean(values: number[]): number | null {
  return values.length ? round2(values.reduce((a, b) => a + b, 0) / values.length) : null;
}

const round2 = (v: number) => Math.round(v * 100) / 100;

/** Baris CSV aman untuk Excel (pemisah koma, teks dikutip bila perlu). */
export function toCsv(rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    if (v === null) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(cell).join(',')).join('\n') + '\n';
}

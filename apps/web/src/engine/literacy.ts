// Penilai tahap Pemandu 4 Langkah (M5, F-24). Fungsi murni.
import type { ChoiceQuestion, LiteracyFact } from '@gradika/shared';
import { equals, parseSlope } from './fraction';

export type Phase = 'understand' | 'formulate' | 'employ' | 'interpret';
export const PHASES: Phase[] = ['understand', 'formulate', 'employ', 'interpret'];

export interface FactsResult {
  correct: boolean;
  missing: LiteracyFact[];
  extra: LiteracyFact[];
}

/** Tahap Pahami: semua informasi penting dipilih dan tidak ada informasi yang tidak dibutuhkan. */
export function gradeFacts(facts: LiteracyFact[], selected: ReadonlySet<string>): FactsResult {
  const missing = facts.filter((f) => f.relevant && !selected.has(f.id));
  const extra = facts.filter((f) => !f.relevant && selected.has(f.id));
  return { correct: missing.length === 0 && extra.length === 0, missing, extra };
}

/** Pesan umpan balik tahap Pahami (menyebut apa yang perlu dicek, aturan 8). */
export function factsFeedback(r: FactsResult): string | null {
  if (r.correct) return null;
  if (r.extra.length > 0) return `Info "${r.extra[0]!.text}" tidak dibutuhkan untuk menghitung.`;
  return `Masih ada ${r.missing.length} info penting yang belum kamu pilih.`;
}

export function gradeChoice(q: ChoiceQuestion, index: number | null) {
  const opt = index === null ? undefined : q.options[index];
  return { correct: !!opt?.correct, feedback: opt && !opt.correct ? (opt.feedback ?? null) : null };
}

/** Tahap Hitung: jawaban angka/pecahan, menerima bentuk setara (1/10 = 0,1). */
export function gradeNumeric(expected: string, raw: string): 'correct' | 'wrong' | 'invalid' {
  const got = parseSlope(raw);
  const want = parseSlope(expected);
  if (got === null) return 'invalid';
  return want !== null && equals(got, want) ? 'correct' : 'wrong';
}

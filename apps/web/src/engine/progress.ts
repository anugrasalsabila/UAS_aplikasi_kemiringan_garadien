// Ringkasan progres siswa dari catatan belajar (fungsi murni).
// PENTING (aturan 14): jawaban Tes Awal/Akhir (format "assessment") TIDAK dihitung di sini,
// agar skor/kunci tes tidak bocor sebelum Tes Akhir. Hanya membandingkan siswa dengan dirinya sendiri.
import type { AppEvent, LiteracyProcess } from '@gradika/shared';

export const LITERACY_LABELS: Record<LiteracyProcess, { label: string; en: string }> = {
  reason: { label: 'Bernalar matematis', en: 'Mathematical Reasoning' },
  formulate: { label: 'Merumuskan situasi', en: 'Formulating' },
  employ: { label: 'Menerapkan konsep & prosedur', en: 'Employing' },
  interpret: { label: 'Menafsirkan hasil', en: 'Interpreting' },
};

const PRACTICE_FORMATS = new Set([
  'graph',
  'two_point',
  'classify_sign',
  'drag_point',
  'integer',
  'compare_steepness',
  'choice',
]);

export interface PracticeStats {
  /** Soal berbeda yang sudah dicoba. */
  items: number;
  /** Soal yang benar pada percobaan pertama. */
  firstTry: number;
  /** Soal yang akhirnya benar (setelah diperbaiki). */
  solved: number;
  hintsUsed: number;
  /** Rata-rata rating beban (1–9), null bila belum ada. */
  avgLoad: number | null;
}

export interface ProgressSummary {
  practice: Record<string, PracticeStats>;
  literacy: Record<LiteracyProcess, { correct: number; total: number }>;
  games: { played: number; bestFirstTry: Record<string, number> };
  tutorAsked: number;
  playbackUsed: number;
}

const moduleOf = (itemId: string) => itemId.split('-')[0] ?? itemId;

export function summarize(
  events: Pick<AppEvent, 'type' | 'payload'>[],
  itemLiteracy: Record<string, LiteracyProcess>,
): ProgressSummary {
  const practice: Record<string, PracticeStats> = {};
  const literacy: ProgressSummary['literacy'] = {
    reason: { correct: 0, total: 0 },
    formulate: { correct: 0, total: 0 },
    employ: { correct: 0, total: 0 },
    interpret: { correct: 0, total: 0 },
  };
  const seen = new Map<string, { first: boolean | null; solved: boolean; hints: number }>();
  const loads: Record<string, number[]> = {};
  const games: ProgressSummary['games'] = { played: 0, bestFirstTry: {} };
  let tutorAsked = 0;
  let playbackUsed = 0;

  for (const e of events) {
    const p = e.payload as Record<string, unknown>;
    switch (e.type) {
      case 'attempt_submitted': {
        const fmt = String(p.format ?? '');
        if (!PRACTICE_FORMATS.has(fmt)) break; // tes, contoh, & literasi dihitung terpisah
        const id = String(p.itemId ?? '');
        if (!id) break;
        const row = seen.get(id) ?? { first: null, solved: false, hints: 0 };
        const correct = p.correct === true;
        if (p.attemptNo === 1 && row.first === null) row.first = correct;
        if (correct) row.solved = true;
        row.hints = Math.max(row.hints, Number(p.hintsUsed ?? 0) || 0);
        seen.set(id, row);
        break;
      }
      case 'load_rated': {
        const id = String(p.itemId ?? '');
        const r = Number(p.rating);
        if (id && Number.isFinite(r)) (loads[moduleOf(id)] ??= []).push(r);
        break;
      }
      case 'literacy_phase_completed': {
        const lp = p.literacyProcess as LiteracyProcess | undefined;
        if (lp && literacy[lp]) {
          literacy[lp].total += 1;
          if (p.correct === true) literacy[lp].correct += 1;
        }
        break;
      }
      case 'game_completed': {
        games.played += 1;
        const g = String(p.game ?? '');
        const n = Number(p.firstTry ?? 0) || 0;
        games.bestFirstTry[g] = Math.max(games.bestFirstTry[g] ?? 0, n);
        break;
      }
      case 'tutor_requested':
        tutorAsked += 1;
        break;
      case 'playback_control':
        playbackUsed += 1;
        break;
      default:
        break;
    }
  }

  for (const [id, row] of seen) {
    const m = moduleOf(id);
    const s = (practice[m] ??= { items: 0, firstTry: 0, solved: 0, hintsUsed: 0, avgLoad: null });
    s.items += 1;
    if (row.first) s.firstTry += 1;
    if (row.solved) s.solved += 1;
    s.hintsUsed += row.hints;
    const lp = itemLiteracy[id];
    if (lp && row.first !== null) {
      literacy[lp].total += 1;
      if (row.first) literacy[lp].correct += 1;
    }
  }
  for (const [m, rs] of Object.entries(loads)) {
    const s = (practice[m] ??= { items: 0, firstTry: 0, solved: 0, hintsUsed: 0, avgLoad: null });
    s.avgLoad = Math.round((rs.reduce((a, b) => a + b, 0) / rs.length) * 10) / 10;
  }
  return { practice, literacy, games, tutorAsked, playbackUsed };
}

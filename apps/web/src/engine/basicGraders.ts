// Penilai soal M0 (titik & bilangan bulat) dan M2 (kelompok tanda). Fungsi murni.
import type { MisconceptionId, Point, SignBin, SignLine } from '@gradika/shared';
import { signOf } from './geometry';
import type { GradeResult } from './grader';

const ok: GradeResult = { status: 'correct', misconceptionId: null, wrongStepIndex: null };
const no = (id: MisconceptionId | null): GradeResult => ({
  status: 'wrong',
  misconceptionId: id,
  wrongStepIndex: null,
});

/** M0: meletakkan titik pada koordinat `target`. */
export function gradePoint(target: Point, placed: Point | null): GradeResult {
  if (!placed) return { status: 'invalid', misconceptionId: null, wrongStepIndex: null };
  const [tx, ty] = target;
  const [px, py] = placed;
  if (px === tx && py === ty) return ok;
  if (tx !== ty && px === ty && py === tx) return no('swap-xy');
  if (Math.abs(px) === Math.abs(tx) && Math.abs(py) === Math.abs(ty)) return no('coordinate-sign');
  return no(null);
}

/** M0: menghitung a − b. */
export function gradeSubtraction(a: number, b: number, got: number | null): GradeResult {
  if (got === null) return { status: 'invalid', misconceptionId: null, wrongStepIndex: null };
  if (got === a - b) return ok;
  // Kesalahan khas: tanda operasi diabaikan sehingga hasilnya a + b.
  if (got === a + b) return no(b < 0 ? 'neg-subtraction' : 'subtract-as-add');
  return no(b < 0 ? 'neg-subtraction' : null);
}

/**
 * M1: pilih garis yang lebih curam (langkah 0) dan alasannya (langkah 1).
 * Memilih garis yang naiknya lebih tinggi padahal lebih landai → `compare-dy-only` (TW-2).
 */
export function gradeCompare(
  lines: readonly [SignLine, SignLine],
  chosenLineId: string | null,
  reasonCorrect: boolean | null,
): GradeResult {
  if (chosenLineId === null || reasonCorrect === null)
    return { status: 'invalid', misconceptionId: null, wrongStepIndex: null };
  const steep = (l: SignLine) => Math.abs((l.p2[1] - l.p1[1]) / (l.p2[0] - l.p1[0]));
  const rise = (l: SignLine) => Math.abs(l.p2[1] - l.p1[1]);
  const [a, b] = lines;
  const steeper = steep(a) > steep(b) ? a : b;
  const other = steeper === a ? b : a;
  if (chosenLineId !== steeper.id) {
    const lured = chosenLineId === other.id && rise(other) > rise(steeper);
    return {
      status: 'wrong',
      misconceptionId: lured ? 'compare-dy-only' : null,
      wrongStepIndex: 0,
    };
  }
  if (!reasonCorrect)
    return { status: 'wrong', misconceptionId: 'compare-dy-only', wrongStepIndex: 1 };
  return ok;
}

export interface ClassifyResult extends GradeResult {
  /** ID garis yang salah kelompok. */
  wrongLineIds: string[];
}

/** M2: mengelompokkan garis ke positif / negatif / nol / tidak terdefinisi. */
export function gradeClassification(
  lines: SignLine[],
  placements: Partial<Record<string, SignBin>>,
): ClassifyResult {
  if (lines.some((l) => !placements[l.id]))
    return { status: 'invalid', misconceptionId: null, wrongStepIndex: null, wrongLineIds: [] };
  const wrong = lines.filter((l) => placements[l.id] !== signOf(l.p1, l.p2));
  if (wrong.length === 0) return { ...ok, wrongLineIds: [] };

  // Miskonsepsi utama: dari garis salah yang pertama.
  const first = wrong[0]!;
  const want = signOf(first.p1, first.p2);
  const got = placements[first.id]!;
  const zeroUndef = new Set<SignBin>(['zero', 'undefined']);
  const id: MisconceptionId =
    zeroUndef.has(want) && zeroUndef.has(got) ? 'zero-undefined-swap' : 'sign-direction';
  return { ...no(id), wrongLineIds: wrong.map((l) => l.id) };
}

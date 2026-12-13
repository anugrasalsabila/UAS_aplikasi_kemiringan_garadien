// Susun konteks soal untuk Asisten AI dari soal latihan (fungsi murni, diuji).
// Hanya isi soal & jawaban — TIDAK ada nama, kelas, nomor absen, atau kode peneliti.
import type { PracticeItem, Point } from '@gradika/shared';
import type { TutorItem } from './tutorClient';

const num = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;

export function slopeKey(a: PracticeItem['answer']): string | undefined {
  if (a === undefined) return undefined;
  if (a === null) return 'tidak terdefinisi';
  return a.den === 1 ? num(a.num) : `${num(a.num)}/${a.den}`;
}

/** Data soal yang dikirim. Koordinat ikut dikirim agar AI bisa memeriksa hitungan siswa. */
export function tutorItem(item: PracticeItem): TutorItem {
  const extra: string[] = [];
  if (item.points) {
    const [a, b] = item.labels ?? ['Titik 1', 'Titik 2'];
    extra.push(`Titik pada grafik: ${a}${pt(item.points.p1)} dan ${b}${pt(item.points.p2)}.`);
  }
  if (item.lines?.length)
    extra.push(
      `Garis: ${item.lines.map((l) => `${l.id} dari ${pt(l.p1)} ke ${pt(l.p2)}`).join('; ')}.`,
    );
  if (item.compare)
    extra.push(
      `Ruas: ${item.compare.lines.map((l) => `${l.id} dari ${pt(l.p1)} ke ${pt(l.p2)}`).join('; ')}.`,
    );
  if (item.target) extra.push(`Kunci titik: ${pt(item.target)}.`);
  if (item.operands)
    extra.push(
      `Hitung ${num(item.operands[0])} − ${num(item.operands[1])}; kunci ${num(
        item.operands[0] - item.operands[1],
      )}.`,
    );

  const stem = [item.stem, ...extra].join(' ').slice(0, 400);
  const answerText =
    item.format === 'graph' || item.format === 'two_point' ? slopeKey(item.answer) : undefined;
  return {
    id: item.id.slice(0, 40),
    format: item.format,
    stem,
    ...(item.solutionSteps ? { solutionSteps: item.solutionSteps.slice(0, 6) } : {}),
    ...(answerText ? { answerText } : {}),
  };
}

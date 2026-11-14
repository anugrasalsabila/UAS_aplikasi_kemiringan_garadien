import { describe, expect, it } from 'vitest';
import type { Assessment } from '@gradika/shared';
import {
  autoScore,
  efficiency,
  isPartCorrect,
  nGain,
  nGainCategory,
  scoreTest,
  toCsv,
  zScores,
} from './research';
import pretestJson from '../../../../packages/content/assessments/pretest.json';
import posttestJson from '../../../../packages/content/assessments/posttest.json';

const part = (id: string) => ({
  id,
  prompt: '',
  kind: 'number' as const,
  answer: '1',
  explanation: '',
});
const test: Assessment = {
  kind: 'pretest',
  title: 't',
  instructions: [],
  items: (['reason', 'formulate', 'employ', 'interpret'] as const).map((p, i) => ({
    id: `PRE-${i + 1}`,
    literacyProcess: p,
    indicator: p,
    title: p,
    stem: [],
    question: '',
    rubric: [
      { key: '', maxScore: 3, parts: [part('a'), part('b'), part('c')] },
      { key: '', maxScore: 3, parts: [part('d'), part('e'), part('f')] },
    ],
  })),
};

describe('penilaian otomatis tes terstruktur', () => {
  const pre = pretestJson as unknown as Assessment;
  const post = posttestJson as unknown as Assessment;
  const keyAnswers = (t: Assessment) =>
    Object.fromEntries(
      t.items.flatMap((it) =>
        it.rubric.flatMap((r) =>
          r.parts.map((p) => [p.id, p.kind === 'choice' ? String(p.correct) : p.answer!]),
        ),
      ),
    );
  it('semua kunci → 24/24 pada pretest dan posttest', () => {
    expect(scoreTest(pre, autoScore(pre, keyAnswers(pre))).total).toBe(24);
    expect(scoreTest(post, autoScore(post, keyAnswers(post))).total).toBe(24);
  });
  it('kosong → 0, bukan null (tetap bisa dihitung N-gain)', () => {
    expect(scoreTest(pre, autoScore(pre, {})).total).toBe(0);
  });
  it('skor parsial: satu isian tahap 2 poin salah → tahap itu 1', () => {
    const a = { ...keyAnswers(pre), 'PRE-1.T2a': '1/5' };
    expect(autoScore(pre, a)['PRE-1']).toEqual([1, 1, 1, 1, 1]);
  });
  it('isian angka menerima bentuk setara dan penulisan rupiah', () => {
    const p = pre.items[1]!.rubric[3]!.parts[0]!; // m = 3000
    expect(isPartCorrect(p, 'Rp3.000')).toBe(true);
    expect(isPartCorrect(p, '3000')).toBe(true);
    const q = pre.items[0]!.rubric[1]!.parts[0]!; // 1/10
    expect(isPartCorrect(q, '0,1')).toBe(true);
    expect(isPartCorrect(q, '2/20')).toBe(true);
  });
});

describe('scoreTest', () => {
  it('menjumlah skor tahap dan mengubah ke 0–100', () => {
    const r = scoreTest(test, {
      'PRE-1': [3, 3],
      'PRE-2': [2, 1],
      'PRE-3': [0, 3],
      'PRE-4': [3, 3],
    });
    expect(r.total).toBe(18);
    expect(r.percent).toBe(75);
    expect(r.byProcess).toEqual({ reason: 6, formulate: 3, employ: 3, interpret: 6 });
  });
  it('belum lengkap dinilai → total null', () => {
    expect(scoreTest(test, { 'PRE-1': [3, null] }).total).toBeNull();
  });
});

describe('nGain (research-plan.md §5)', () => {
  it('(post − pre)/(100 − pre)', () => {
    expect(nGain(40, 75)).toBe(0.58);
    expect(nGainCategory(0.58)).toBe('sedang');
    expect(nGainCategory(0.7)).toBe('tinggi');
    expect(nGainCategory(0.1)).toBe('rendah');
  });
  it('pre = 100 → tidak terdefinisi', () => {
    expect(nGain(100, 100)).toBeNull();
  });
});

describe('efisiensi', () => {
  it('skor tinggi + beban rendah → efisiensi positif', () => {
    const e = efficiency([90, 50, 70], [3, 8, 5]);
    expect(e[0]).toBeGreaterThan(0);
    expect(e[1]).toBeLessThan(0);
  });
  it('skor-z rata-rata 0', () => {
    const z = zScores([1, 2, 3, 4]);
    expect(z.reduce((a, b) => a + b, 0)).toBeCloseTo(0);
  });
});

describe('toCsv', () => {
  it('mengutip teks berkoma', () => {
    expect(toCsv([['a', 'b,c', null, 1]])).toBe('a,"b,c",,1\n');
  });
});

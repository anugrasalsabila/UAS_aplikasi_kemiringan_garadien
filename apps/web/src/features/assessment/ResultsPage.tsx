// Skor & pembahasan untuk siswa. Hanya terbuka setelah Tes Akhir dikumpulkan; menampilkan
// Tes Awal dan Tes Akhir. Tanpa perbandingan dengan siswa lain (aturan 9).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { TestKind, TestPart } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Mascot } from '../../components/Mascot';
import { assessments } from '../../content';
import { autoScore, isPartCorrect, scoreTest } from '../../engine/research';
import { db, type TestRecord } from '../../offline/db';

export function ResultsPage() {
  const [recs, setRecs] = useState<Partial<Record<TestKind, TestRecord>> | null>(null);
  const [open, setOpen] = useState<TestKind>('posttest');

  useEffect(() => {
    db.tests.toArray().then((rows) => {
      const done = rows.filter((r) => r.submittedAt);
      setRecs(Object.fromEntries(done.map((r) => [r.kind, r])));
    });
  }, []);

  if (!recs)
    return (
      <AppShell title="Skor & Pembahasan" back="/">
        {null}
      </AppShell>
    );

  if (!recs.posttest)
    return (
      <AppShell title="Skor & Pembahasan" back="/">
        <p className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
          Skor dan pembahasan muncul setelah kamu mengumpulkan Tes Akhir.
        </p>
        <Link to="/" className="text-center text-primary underline">
          Kembali ke peta belajar
        </Link>
      </AppShell>
    );

  const result = (k: TestKind) => {
    const r = recs[k];
    if (!r) return null;
    return scoreTest(assessments[k], autoScore(assessments[k], r.answers));
  };
  const pre = result('pretest');
  const post = result('posttest')!;

  return (
    <AppShell title="Skor & Pembahasan" back="/">
      <section className="rounded-card bg-mint p-4 text-center ring-1 ring-mint-strong">
        <div className="flex justify-center">
          <Mascot mood="semangat" size={88} />
        </div>
        <p className="text-small text-muted">Nilai akhirmu</p>
        <p className="text-[3rem] font-bold leading-none text-primary">{post.percent}</p>
        <p className="mt-1">
          Skor {post.total} dari 24 di Tes Akhir
          {pre && pre.percent !== null && (
            <>
              <br />
              Tes Awal: {pre.percent} → Tes Akhir: {post.percent}
            </>
          )}
        </p>
      </section>

      <div className="grid grid-cols-2 gap-2" role="tablist">
        {(['pretest', 'posttest'] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={open === k}
            disabled={!recs[k]}
            onClick={() => setOpen(k)}
            className={`min-h-touch rounded-btn font-bold ring-1 disabled:opacity-50 ${
              open === k ? 'bg-primary text-on-primary ring-primary' : 'bg-surface ring-mint-strong'
            }`}
          >
            {k === 'pretest' ? 'Tes Awal' : 'Tes Akhir'}
          </button>
        ))}
      </div>

      <Link
        to="/angket"
        className="block rounded-btn bg-lemon px-4 py-3 text-center font-bold ring-1 ring-lemon-strong"
      >
        📋 Isi angket tentang GRADIKA →
      </Link>

      {recs[open] && <Review kind={open} answers={recs[open]!.answers} />}
    </AppShell>
  );
}

export function Review({ kind, answers }: { kind: TestKind; answers: Record<string, string> }) {
  const test = assessments[kind];
  const scores = autoScore(test, answers);
  return (
    <div className="space-y-4">
      {test.items.map((it, n) => {
        const got = (scores[it.id] ?? []).reduce<number>((a, b) => a + (b ?? 0), 0);
        return (
          <section
            key={it.id}
            className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong"
          >
            <header className="flex items-baseline justify-between gap-2">
              <h2 className="text-h2">
                {n + 1}. {it.title}
              </h2>
              <span className="font-bold">{got}/6</span>
            </header>
            {it.rubric
              .flatMap((r) => r.parts)
              .map((p) => (
                <PartReview key={p.id} part={p} raw={answers[p.id]} />
              ))}
          </section>
        );
      })}
    </div>
  );
}

function PartReview({ part, raw }: { part: TestPart; raw: string | undefined }) {
  const ok = isPartCorrect(part, raw);
  const show = (v: string | undefined) =>
    v === undefined || v.trim() === ''
      ? '(kosong)'
      : part.kind === 'choice'
        ? (part.options?.[Number(v)] ?? v)
        : v;
  const key =
    part.kind === 'choice' ? part.options![part.correct!]! : part.answer!.replace('-', '−');
  return (
    <div className={`rounded-btn p-3 ${ok ? 'bg-mint' : 'border-l-4 border-warn bg-lemon'}`}>
      <p className="text-small font-bold">{part.prompt}</p>
      <p className="mt-1">
        {ok ? '✓' : '✗'} Jawabanmu: <strong>{show(raw)}</strong>
      </p>
      {!ok && (
        <p>
          Jawaban benar: <strong>{key}</strong>
        </p>
      )}
      <p className="mt-1 text-small">💡 {part.explanation}</p>
    </div>
  );
}

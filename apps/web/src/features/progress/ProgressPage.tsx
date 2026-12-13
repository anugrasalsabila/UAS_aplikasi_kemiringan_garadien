// Halaman "Progres belajarku": modul, latihan, 4 indikator literasi matematis, permainan.
// Layar non-belajar (maskot diam boleh). Skor Tes Awal TIDAK ditampilkan sebelum Tes Akhir
// (aturan 14) — hanya status "sudah dikumpulkan". Tanpa perbandingan dengan teman (aturan 9).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LiteracyProcess, TestKind } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { MascotSays } from '../../components/Mascot';
import { moduleIndex, modules } from '../../content';
import { LITERACY_LABELS, summarize, type ProgressSummary } from '../../engine/progress';
import { db } from '../../offline/db';

/** Peta id soal latihan → indikator literasi, dari isi modul. */
function itemLiteracyMap(): Record<string, LiteracyProcess> {
  const map: Record<string, LiteracyProcess> = {};
  for (const m of Object.values(modules))
    for (const seg of m.segments)
      for (const s of seg.steps) if (s.type === 'practice') map[s.id] = s.literacyProcess;
  return map;
}

function countSteps(moduleId: string): number {
  return (modules[moduleId]?.segments ?? []).reduce(
    (n, seg) =>
      n + seg.steps.filter((s) => s.type !== 'practice' && s.type !== 'literacy_task').length,
    0,
  );
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

export function ProgressPage() {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [rows, setRows] = useState<Record<string, { done: number; completed: boolean }>>({});
  const [tests, setTests] = useState<Record<TestKind, boolean>>({
    pretest: false,
    posttest: false,
  });

  useEffect(() => {
    (async () => {
      const [events, progress, t] = await Promise.all([
        db.events.toArray(),
        db.progress.toArray(),
        db.tests.toArray(),
      ]);
      setSummary(summarize(events, itemLiteracyMap()));
      const r: Record<string, { done: number; completed: boolean }> = {};
      for (const p of progress)
        r[p.moduleId] = { done: p.completedSteps?.length ?? 0, completed: !!p.completed };
      setRows(r);
      setTests({
        pretest: t.some((x) => x.kind === 'pretest' && x.submittedAt),
        posttest: t.some((x) => x.kind === 'posttest' && x.submittedAt),
      });
    })().catch(() => setSummary(summarize([], {})));
  }, []);

  if (!summary)
    return (
      <AppShell title="Progres belajarku" back="/" narrow>
        <p>Memuat…</p>
      </AppShell>
    );

  const doneModules = moduleIndex.filter((m) => rows[m.id]?.completed).length;

  return (
    <AppShell title="Progres belajarku" back="/">
      <MascotSays mood="senang">
        <p className="font-bold">
          {doneModules} dari {moduleIndex.length} modul selesai.
        </p>
        <p className="text-small">Ini catatanmu sendiri, tidak dibandingkan dengan teman.</p>
      </MascotSays>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
          <h2 className="text-h2">Modul</h2>
          {moduleIndex.map((m) => {
            const row = rows[m.id];
            const total = countSteps(m.id);
            const stats = summary.practice[m.id];
            const width = row?.completed ? 100 : pct(Math.min(row?.done ?? 0, total), total);
            return (
              <div key={m.id}>
                <div className="flex justify-between gap-2 text-small">
                  <span className="font-bold">
                    {m.id} · {m.title}
                  </span>
                  <span>{row?.completed ? 'Selesai ✓' : row ? 'Sedang' : 'Belum'}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-grid">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
                </div>
                {stats && stats.items > 0 && (
                  <p className="mt-1 text-small text-muted">
                    Latihan: {stats.firstTry} dari {stats.items} benar pertama kali · {stats.solved}{' '}
                    benar setelah diperbaiki · petunjuk dipakai {stats.hintsUsed}
                    {stats.avgLoad !== null && ` · rasa sulit rata-rata ${stats.avgLoad}/9`}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <div className="space-y-4">
          <section className="space-y-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
            <h2 className="text-h2">Literasi matematis</h2>
            <p className="text-small text-muted">
              Dari latihan & tugas M5 (benar pada percobaan pertama).
            </p>
            {(Object.keys(LITERACY_LABELS) as LiteracyProcess[]).map((k) => {
              const v = summary.literacy[k];
              return (
                <div key={k}>
                  <div className="flex justify-between gap-2 text-small">
                    <span>
                      <span className="font-bold">{LITERACY_LABELS[k].label}</span>{' '}
                      <span className="text-muted">({LITERACY_LABELS[k].en})</span>
                    </span>
                    <span className="shrink-0">
                      {v.total ? `${v.correct} dari ${v.total}` : 'belum ada'}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-grid">
                    <div
                      className="h-full rounded-full bg-lemon-strong"
                      style={{ width: `${pct(v.correct, v.total)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          <section className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
            <h2 className="text-h2">Tes & kegiatan lain</h2>
            <p>Tes Awal: {tests.pretest ? 'sudah dikumpulkan ✓' : 'belum'}</p>
            <p>
              Tes Akhir:{' '}
              {tests.posttest ? (
                <Link to="/hasil" className="text-primary underline">
                  sudah dikumpulkan ✓ — lihat skor & pembahasan
                </Link>
              ) : (
                'belum'
              )}
            </p>
            {!tests.posttest && (
              <p className="text-small text-muted">
                Skor tes muncul setelah Tes Akhir dikumpulkan.
              </p>
            )}
            <p>
              Permainan dimainkan: {summary.games.played}
              {summary.games.bestFirstTry.tanda !== undefined &&
                ` · Tebak Tanda terbaik ${summary.games.bestFirstTry.tanda}/5`}
              {summary.games.bestFirstTry.gradien !== undefined &&
                ` · Cocokkan Gradien terbaik ${summary.games.bestFirstTry.gradien}/5`}
            </p>
            <p className="text-small text-muted">
              Tombol Jeda/Ulangi dipakai {summary.playbackUsed} kali · Asisten AI ditanya{' '}
              {summary.tutorAsked} kali.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

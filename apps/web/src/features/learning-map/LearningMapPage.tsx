// Peta belajar (F-10, design.md §5.1): Tes Awal → M0 … M5 → Tes Akhir.
// Modul terbuka berurutan setelah modul sebelumnya selesai; guru/peneliti dapat membuka semua.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { TestKind } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { moduleIndex } from '../../content';
import { db } from '../../offline/db';
import { firstName, getProfile } from '../../offline/profile';
import { unlockAllPref } from '../../prefs';

const routes: Record<string, string> = {
  M0: '/m0/siap-siap',
  M1: '/m1/seberapa-miring',
  M2: '/m2/arah-garis',
  M3: '/m3/grafik',
  M4: '/m4/dua-titik',
  M5: '/m5/sekitar-kita',
};

type TestStatus = 'belum' | 'mengerjakan' | 'selesai';

export function LearningMapPage() {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [tests, setTests] = useState<Record<TestKind, TestStatus>>({
    pretest: 'belum',
    posttest: 'belum',
  });
  const unlockAll = unlockAllPref();
  const [name, setName] = useState('');
  const [restored] = useState(() => {
    try {
      const v = window.sessionStorage.getItem('gk:restored') === '1';
      window.sessionStorage.removeItem('gk:restored');
      return v;
    } catch {
      return false;
    }
  });
  useEffect(() => {
    getProfile().then((p) => setName(firstName(p)));
  }, []);

  useEffect(() => {
    (async () => {
      const rows = await db.progress.toArray();
      setCompleted(new Set(rows.filter((r) => r.completed).map((r) => r.moduleId)));
      const t = await db.tests.toArray();
      const status = (k: TestKind): TestStatus => {
        const r = t.find((x) => x.kind === k);
        return !r ? 'belum' : r.submittedAt ? 'selesai' : 'mengerjakan';
      };
      setTests({ pretest: status('pretest'), posttest: status('posttest') });
    })();
  }, []);

  const isOpen = (i: number) =>
    unlockAll ||
    i === 0 ||
    completed.has(moduleIndex[i - 1]!.id) ||
    completed.has(moduleIndex[i]!.id);

  return (
    <AppShell
      title="GRADIKA"
      actions={
        <Link
          to="/pengaturan"
          aria-label="Pengaturan"
          className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-btn text-h2 hover:bg-mint-strong"
        >
          ⚙
        </Link>
      }
    >
      <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
        <p className="text-h2">Halo{name ? `, ${name}` : ''}! 👋</p>
        <p className="mt-1">
          Belajar gradien satu langkah demi satu langkah. Kamu yang atur temponya.
        </p>
      </section>

      {restored && (
        <p className="rounded-card bg-mint p-3 text-small ring-1 ring-mint-strong" role="status">
          ✓ Jawabanmu dipulihkan dari cadangan.
        </p>
      )}

      <TestCard kind="pretest" status={tests.pretest} />

      <h2 className="text-h2">Peta belajar</h2>
      <ol className="space-y-3">
        {moduleIndex.map((m, i) => {
          const open = isOpen(i);
          const done = completed.has(m.id);
          const to = routes[m.id];
          const badge = done ? '✓' : open ? m.id : '🔒';
          const content = (
            <div className="flex items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${
                  done
                    ? 'bg-success text-on-primary'
                    : open
                      ? 'bg-primary text-on-primary'
                      : 'bg-grid text-muted'
                }`}
                aria-hidden
              >
                {badge}
              </span>
              <span className="flex-1">
                <span className="block font-bold">
                  {m.id} · {m.title}
                </span>
                <span className="block text-small text-muted">
                  {done
                    ? 'Selesai — boleh diulang'
                    : open
                      ? m.summary
                      : `Selesaikan ${moduleIndex[i - 1]?.id} dulu`}
                </span>
              </span>
              {open && (
                <span aria-hidden className="text-h2 text-primary">
                  ›
                </span>
              )}
            </div>
          );
          return (
            <li key={m.id}>
              {open && to ? (
                <Link
                  to={to}
                  className="block rounded-card bg-surface p-3 shadow-sm ring-1 ring-mint-strong transition hover:bg-mint"
                  aria-label={`${m.id} ${m.title}${done ? ', selesai' : ''}`}
                >
                  {content}
                </Link>
              ) : (
                <div
                  className="rounded-card bg-surface/60 p-3 ring-1 ring-grid"
                  aria-label={`${m.id} ${m.title}, terkunci`}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <TestCard kind="posttest" status={tests.posttest} />

      {tests.posttest === 'selesai' && (
        <Link
          to="/angket"
          className="flex items-center gap-3 rounded-card bg-lemon p-3 ring-1 ring-lemon-strong hover:bg-lemon-strong"
        >
          <span className="text-h1" aria-hidden>
            📋
          </span>
          <span className="flex-1">
            <span className="block font-bold">Angket</span>
            <span className="block text-small">
              Ceritakan pendapatmu tentang GRADIKA (± 5 menit).
            </span>
          </span>
          <span aria-hidden className="text-h2 text-primary">
            ›
          </span>
        </Link>
      )}
    </AppShell>
  );
}

function TestCard({ kind, status }: { kind: TestKind; status: TestStatus }) {
  const name = kind === 'pretest' ? 'Tes Awal' : 'Tes Akhir';
  const when =
    kind === 'pretest' ? 'Kerjakan sebelum mulai belajar.' : 'Kerjakan setelah M5 selesai.';
  const label = {
    belum: when,
    mengerjakan: 'Lanjutkan — jawabanmu tersimpan.',
    selesai:
      kind === 'posttest'
        ? 'Sudah dikumpulkan ✓ — ketuk untuk melihat skor & pembahasan'
        : 'Sudah dikumpulkan ✓ — skor muncul setelah Tes Akhir',
  }[status];
  return (
    <Link
      to={kind === 'posttest' && status === 'selesai' ? '/hasil' : `/tes/${kind}`}
      className={`flex items-center gap-3 rounded-card p-3 ring-1 transition ${
        status === 'selesai'
          ? 'bg-mint ring-mint-strong'
          : 'bg-lemon ring-lemon-strong hover:bg-lemon-strong'
      }`}
    >
      <span className="text-h1" aria-hidden>
        📝
      </span>
      <span className="flex-1">
        <span className="block font-bold">{name}</span>
        <span className="block text-small">{label}</span>
      </span>
      <span aria-hidden className="text-h2 text-primary">
        ›
      </span>
    </Link>
  );
}

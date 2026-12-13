// Pilihan permainan. Terbuka setelah materi prasyaratnya selesai (mencegah beban intrinsik
// terlalu tinggi): Tebak Tanda setelah M2, Cocokkan Gradien setelah M3.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { db } from '../../offline/db';
import { unlockAllPref } from '../../prefs';

const GAMES = [
  {
    to: '/permainan/tanda',
    icon: '↗️',
    title: 'Tebak Tanda',
    text: 'Lihat garis baru, tebak tanda gradiennya.',
    needs: 'M2',
  },
  {
    to: '/permainan/gradien',
    icon: '🎯',
    title: 'Cocokkan Gradien',
    text: 'Letakkan titik B agar gradien garis AB tepat.',
    needs: 'M3',
  },
];

export function GameHubPage() {
  const [completed, setCompleted] = useState<Set<string> | null>(null);
  useEffect(() => {
    db.progress
      .toArray()
      .then((rows) => setCompleted(new Set(rows.filter((r) => r.completed).map((r) => r.moduleId))))
      .catch(() => setCompleted(new Set()));
  }, []);
  const unlockAll = unlockAllPref();

  return (
    <AppShell title="Permainan" back="/" narrow>
      <p>Lima soal tiap permainan. Tanpa batas waktu — santai saja.</p>
      <ul className="grid gap-3">
        {GAMES.map((g) => {
          const open = unlockAll || completed?.has(g.needs);
          const inner = (
            <span className="flex items-center gap-3">
              <span className="text-h1" aria-hidden>
                {open ? g.icon : '🔒'}
              </span>
              <span className="flex-1">
                <span className="block font-bold">{g.title}</span>
                <span className="block text-small text-muted">
                  {open ? g.text : `Selesaikan ${g.needs} dulu, ya.`}
                </span>
              </span>
              {open && (
                <span aria-hidden className="text-h2 text-primary">
                  ›
                </span>
              )}
            </span>
          );
          return (
            <li key={g.to}>
              {open ? (
                <Link
                  to={g.to}
                  className="block rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong hover:bg-mint"
                >
                  {inner}
                </Link>
              ) : (
                <div className="rounded-card bg-surface/60 p-4 ring-1 ring-grid">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}

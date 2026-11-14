// M1-S1 — eksplorasi bebas: geser titik, lihat naik & maju berubah (F-12, TW-2, TW-4).
// Istilah "gradien" belum dipakai di sini; baru diperkenalkan di M1-S2 (satu istilah baru per layar).
import { useState } from 'react';
import type { FreeExploreStep, Point } from '@gradika/shared';
import { Button } from '../../components/Button';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { TwoPane } from '../../components/TwoPane';
import { delta, direction } from '../../engine/geometry';

const words = { naik: 'naik', turun: 'turun', datar: 'datar', tegak: 'tegak' } as const;

export function FreeExplore({ step, onDone }: { step: FreeExploreStep; onDone: () => void }) {
  const [p1, setP1] = useState<Point>(step.start.p1);
  const [p2, setP2] = useState<Point>(step.start.p2);
  const [moves, setMoves] = useState(0);
  const { dx, dy } = delta(p1, p2);
  const same = dx === 0 && dy === 0;

  return (
    <TwoPane
      left={
        <CoordinatePlane
          p1={p1}
          p2={p2}
          draggable
          onChange={(a, b) => {
            if (a[0] !== p1[0] || a[1] !== p1[1] || b[0] !== p2[0] || b[1] !== p2[1])
              setMoves((n) => n + 1);
            setP1(a);
            setP2(b);
          }}
        />
      }
      right={
        <>
          <p className="rounded-card bg-surface p-4 text-center text-math shadow-sm ring-1 ring-mint-strong">
            {same ? (
              'Geser salah satu titik agar terbentuk garis.'
            ) : (
              <>
                <span className="font-bold text-dy">
                  {dy >= 0 ? 'naik' : 'turun'} {Math.abs(dy)}
                </span>{' '}
                ·{' '}
                <span className="font-bold text-dx">
                  {dx >= 0 ? 'maju' : 'mundur'} {Math.abs(dx)}
                </span>
              </>
            )}
          </p>
          <p className="rounded-card bg-mint p-4">
            {moves < 3 || same
              ? step.text
              : `Garis ini ${words[direction(p1, p2)]}. Bandingkan naik dan majunya.`}
          </p>
          <div className="flex-1" />
          <Button onClick={onDone} disabled={moves < 3}>
            {moves < 3 ? 'Coba geser beberapa kali dulu' : 'Lanjut →'}
          </Button>
        </>
      }
    />
  );
}

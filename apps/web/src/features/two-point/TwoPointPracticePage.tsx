// M4 — Gradien dari dua titik: contoh langkah demi langkah → latihan (TW-5, TW-7).
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PracticeItem, WorkedExampleStep } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { PlaybackControls } from '../../components/PlaybackControls';
import { modules } from '../../content';
import { completeModule, logEvent } from '../../offline/db';
import { PracticeSession } from '../practice/PracticeSession';

export function TwoPointPracticePage() {
  const navigate = useNavigate();
  const segment = modules.M4!.segments[0]!;
  const example = segment.steps.find((s): s is WorkedExampleStep => s.type === 'worked_example')!;
  const items = useMemo(
    () => segment.steps.filter((s): s is PracticeItem => s.type === 'practice'),
    [segment],
  );
  const [line, setLine] = useState(0);
  const [practicing, setPracticing] = useState(false);

  if (practicing) {
    return (
      <PracticeSession
        moduleId="M4"
        segmentId={segment.id}
        conceptId={segment.concept}
        items={items}
        onFinish={() => {
          completeModule('M4');
          navigate('/');
        }}
      />
    );
  }

  return (
    <AppShell title="M4 · Contoh" back="/">
      <CoordinatePlane p1={example.points.p1} p2={example.points.p2} labels={['A', 'B']} />
      <ol className="space-y-2">
        {example.lines.slice(0, line + 1).map((l, i) => (
          <li
            key={i}
            className={`rounded-btn bg-surface px-3 py-2 text-math ring-1 ring-mint-strong ${
              i === line ? 'border-l-4 border-primary font-bold' : ''
            }`}
          >
            {l}
          </li>
        ))}
      </ol>
      <p className="rounded-card bg-mint p-3 text-small">
        Titik yang di depan di atas, di depan juga di bawah.
      </p>
      <div className="flex-1" />
      <PlaybackControls
        stepIndex={line}
        stepCount={example.lines.length}
        playing={false}
        onPlayPause={() => undefined}
        onReplay={() => {
          logEvent('playback_control', { stepId: example.id, action: 'replay', line });
          setLine(0);
        }}
        onNext={() => {
          logEvent('playback_control', { stepId: example.id, action: 'next', line });
          if (line >= example.lines.length - 1) setPracticing(true);
          else setLine((l) => l + 1);
        }}
        nextLabel="Langkah berikutnya"
      />
    </AppShell>
  );
}

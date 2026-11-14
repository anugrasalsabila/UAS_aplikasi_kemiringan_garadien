// M4 — Gradien dari dua titik: contoh langkah demi langkah (beranimasi) → latihan (TW-5, TW-7).
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PracticeItem, WorkedExampleStep } from '@gradika/shared';
import { AnimatedWorkedExample } from '../../components/AnimatedWorkedExample';
import { AppShell } from '../../components/AppShell';
import { modules } from '../../content';
import { completeModule } from '../../offline/db';
import { PracticeSession } from '../practice/PracticeSession';

export function TwoPointPracticePage() {
  const navigate = useNavigate();
  const segment = modules.M4!.segments[0]!;
  const example = segment.steps.find((s): s is WorkedExampleStep => s.type === 'worked_example')!;
  const items = useMemo(
    () => segment.steps.filter((s): s is PracticeItem => s.type === 'practice'),
    [segment],
  );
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
      <p className="rounded-card bg-mint p-3 text-small">
        Titik yang di depan di atas, di depan juga di bawah.
      </p>
      <AnimatedWorkedExample step={example} onDone={() => setPracticing(true)} />
    </AppShell>
  );
}

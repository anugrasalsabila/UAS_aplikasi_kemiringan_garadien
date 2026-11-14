// Contoh langkah demi langkah dengan grafik yang "tumbuh" per baris (F-17, TW-6, TW-7).
// Satu baris = satu langkah; berpindah langkah hanya lewat tombol (TW-4).
import { useMemo } from 'react';
import type { WorkedExampleStep } from '@gradika/shared';
import { useTimeline } from '../hooks/useTimeline';
import { CoordinatePlane } from './CoordinatePlane';
import { PlaybackControls } from './PlaybackControls';

interface Props {
  step: WorkedExampleStep;
  onDone: () => void;
}

export function AnimatedWorkedExample({ step, onDone }: Props) {
  const ids = useMemo(() => step.lines.map((_, i) => `${step.id}#${i + 1}`), [step]);
  const { state, control } = useTimeline(ids, 1200);
  const reveal = step.reveal ?? step.lines.map(() => 'all' as const);

  // Bagian yang sudah tampil penuh di baris sebelumnya, lalu yang sedang tumbuh di baris ini.
  const before = reveal.slice(0, state.stepIndex);
  const now = reveal[state.stepIndex];
  const full = (k: 'dx' | 'dy') => before.includes(k) || before.includes('all');
  const grow = (k: 'dx' | 'dy') =>
    full(k) || now === 'all' ? 1 : now === k ? Math.max(0.001, state.progress) : 0;

  return (
    <>
      <CoordinatePlane
        p1={step.points.p1}
        p2={step.points.p2}
        labels={step.labels ?? ['●', '■']}
        hideCoordinates={step.hideCoordinates}
        showDelta={{ dx: grow('dx'), dy: grow('dy') }}
        hideLine={step.pointMode}
        hideDeltaLabels={step.pointMode}
      />
      <ol className="space-y-2">
        {step.lines.slice(0, state.stepIndex + 1).map((l, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => i !== state.stepIndex && control({ type: 'goto', index: i })}
              className={`w-full rounded-btn bg-surface px-3 py-2 text-left text-math ring-1 ring-mint-strong ${
                i === state.stepIndex ? 'border-l-4 border-primary font-bold' : 'hover:bg-mint'
              }`}
            >
              {l}
            </button>
          </li>
        ))}
      </ol>
      <div className="flex-1" />
      <PlaybackControls
        stepIndex={state.stepIndex}
        stepCount={step.lines.length}
        playing={state.playing}
        onPlayPause={() => control({ type: state.playing ? 'pause' : 'play' })}
        onReplay={() => control({ type: 'replay' })}
        onNext={() =>
          state.stepIndex >= step.lines.length - 1 ? onDone() : control({ type: 'next' })
        }
        nextLabel="Langkah berikutnya"
      />
    </>
  );
}

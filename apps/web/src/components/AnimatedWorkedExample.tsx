// Contoh langkah demi langkah dengan grafik yang "tumbuh" per baris (F-17, TW-6, TW-7).
// Satu baris = satu langkah; berpindah langkah hanya lewat tombol (TW-4).
// SETIAP langkah punya gerakan yang terlihat, sehingga Putar/Ulangi selalu berefek:
//  - points : titik berdenyut          - dx / dy : garis Δx / Δy tumbuh
//  - all    : Δx lalu Δy digambar ulang berurutan (ringkasan)
import { useMemo } from 'react';
import type { WorkedExampleStep } from '@gradika/shared';
import { useTimeline } from '../hooks/useTimeline';
import { CoordinatePlane } from './CoordinatePlane';
import { PlaybackControls } from './PlaybackControls';
import { SpeakButton } from './SpeakButton';
import { TwoPane } from './TwoPane';

interface Props {
  step: WorkedExampleStep;
  onDone: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function AnimatedWorkedExample({ step, onDone }: Props) {
  const ids = useMemo(() => step.lines.map((_, i) => `${step.id}#${i + 1}`), [step]);
  const { state, control } = useTimeline(ids, 1400);
  const reveal = step.reveal ?? step.lines.map(() => 'all' as const);

  const before = reveal.slice(0, state.stepIndex);
  const now = reveal[state.stepIndex];
  const p = state.progress;
  const full = (k: 'dx' | 'dy') => before.includes(k) || before.includes('all');
  const grow = (k: 'dx' | 'dy') => {
    if (now === 'all') return k === 'dx' ? Math.max(0.001, clamp01(p * 2)) : clamp01(p * 2 - 1);
    if (now === k) return Math.max(0.001, p);
    return full(k) ? 1 : 0;
  };

  return (
    <TwoPane
      left={
        <CoordinatePlane
          p1={step.points.p1}
          p2={step.points.p2}
          labels={step.labels ?? ['●', '■']}
          hideCoordinates={step.hideCoordinates}
          showDelta={{ dx: grow('dx'), dy: grow('dy') }}
          hideLine={step.pointMode}
          hideDeltaLabels={step.pointMode}
          pulse={now === 'points' ? p : undefined}
        />
      }
      right={
        <>
          <ol className="space-y-2">
            {step.lines.slice(0, state.stepIndex + 1).map((l, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => i !== state.stepIndex && control({ type: 'goto', index: i })}
                  className={`w-full rounded-btn px-3 py-2 text-left text-math ring-1 ring-mint-strong ${
                    i === state.stepIndex
                      ? 'border-l-4 border-primary bg-lemon font-bold'
                      : 'bg-surface hover:bg-mint'
                  }`}
                >
                  {l}
                </button>
              </li>
            ))}
          </ol>
          <SpeakButton text={step.lines[state.stepIndex] ?? ''} />
          <div className="flex-1" />
          <PlaybackControls
            stepIndex={state.stepIndex}
            stepCount={step.lines.length}
            playing={state.playing}
            onPlayPause={() => control({ type: state.playing ? 'pause' : 'play' })}
            onReplay={() => control({ type: 'restart' })}
            onNext={() =>
              state.stepIndex >= step.lines.length - 1 ? onDone() : control({ type: 'next' })
            }
            nextLabel="Langkah berikutnya"
          />
        </>
      }
    />
  );
}

// Contoh pengurangan di garis bilangan (M0-S3, A-2): mulai → lompat → hasil.
// Satu baris = satu langkah, dengan Jeda/Ulangi/Lanjut (TW-4).
import { useMemo } from 'react';
import type { NumberLineStep } from '@gradika/shared';
import { useTimeline } from '../hooks/useTimeline';
import { PlaybackControls } from './PlaybackControls';
import { TwoPane } from './TwoPane';

interface Props {
  step: NumberLineStep;
  onDone: () => void;
}

const MIN = -8;
const MAX = 8;
const W = 320;
const H = 96;

export function NumberLineExample({ step, onDone }: Props) {
  const ids = useMemo(() => step.lines.map((_, i) => `${step.id}#${i + 1}`), [step]);
  const { state, control } = useTimeline(ids, 1400);
  const result = step.a - step.b;
  const toX = (v: number) => 16 + ((v - MIN) / (MAX - MIN)) * (W - 32);
  const y = 56;

  // Langkah 1: titik awal. Langkah 2: panah lompatan tumbuh. Langkah 3: hasil.
  const jump = state.stepIndex === 0 ? 0 : state.stepIndex === 1 ? state.progress : 1;
  const endX = toX(step.a) + (toX(result) - toX(step.a)) * jump;
  const p = state.progress;
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);

  return (
    <TwoPane
      left={
        <figure className="rounded-card bg-surface p-2 shadow-sm ring-1 ring-mint-strong">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`Garis bilangan. ${step.lines.slice(0, state.stepIndex + 1).join(' ')}`}
          >
            <defs>
              <marker
                id="nl-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M0,0 L10,5 L0,10 z" className="fill-primary" />
              </marker>
            </defs>
            <line x1={8} x2={W - 8} y1={y} y2={y} className="stroke-axis" strokeWidth={2} />
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={toX(t)}
                  x2={toX(t)}
                  y1={y - 5}
                  y2={y + 5}
                  className="stroke-axis"
                  strokeWidth={t === 0 ? 2 : 1}
                />
                {t % 2 === 0 && (
                  <text
                    x={toX(t)}
                    y={y + 20}
                    textAnchor="middle"
                    className="fill-muted text-[11px]"
                  >
                    {t < 0 ? `−${-t}` : t}
                  </text>
                )}
              </g>
            ))}
            {jump > 0 && (
              <path
                d={`M ${toX(step.a)} ${y - 8} Q ${(toX(step.a) + endX) / 2} ${y - 40} ${endX} ${y - 8}`}
                fill="none"
                className="stroke-primary"
                strokeWidth={2.5}
                markerEnd="url(#nl-arrow)"
              />
            )}
            {state.stepIndex === 0 && p < 1 && (
              <circle
                cx={toX(step.a)}
                cy={y}
                r={7 + p * 16}
                className="fill-none stroke-primary"
                strokeWidth={2.5}
                opacity={1 - p}
              />
            )}
            <circle
              cx={toX(step.a)}
              cy={y}
              r={6}
              className="fill-lemon-strong stroke-text"
              strokeWidth={2}
            />
            {state.stepIndex === 2 && (
              <rect
                x={toX(result) - 6 * Math.max(0.2, p)}
                y={y - 6 * Math.max(0.2, p)}
                width={12 * Math.max(0.2, p)}
                height={12 * Math.max(0.2, p)}
                className="fill-lemon-strong stroke-text"
                strokeWidth={2}
              />
            )}
          </svg>
        </figure>
      }
      right={
        <>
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

// M2 — Animasi arah garis (F-15, TW-3) dengan kendali tempo (F-13, TW-4).
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AnimationStep, Point, PracticeItem } from '@gradika/shared';
import { PracticeSession } from '../practice/PracticeSession';
import { AppShell } from '../../components/AppShell';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { PlaybackControls } from '../../components/PlaybackControls';
import { TwoPane } from '../../components/TwoPane';
import { useTimeline } from '../../hooks/useTimeline';
import { modules } from '../../content';
import { completeModule, logEvent, markStepDone } from '../../offline/db';

const arrows: Record<AnimationStep['sign'], string> = {
  '+': '↗',
  '−': '↘',
  '0': '→',
  'tidak terdefinisi': '↑',
};

/** M2: animasi arah garis → latihan kelompokkan tanda (indikator TW-3). */
export function DirectionLessonPage() {
  const navigate = useNavigate();
  const [practicing, setPracticing] = useState(false);
  const practiceSeg = modules.M2!.segments.find((s) => s.steps.some((x) => x.type === 'practice'))!;
  const items = practiceSeg.steps.filter((s): s is PracticeItem => s.type === 'practice');

  if (practicing)
    return (
      <PracticeSession
        moduleId="M2"
        segmentId={practiceSeg.id}
        conceptId={practiceSeg.concept}
        items={items}
        onFinish={() => {
          completeModule('M2');
          navigate('/');
        }}
      />
    );
  return <DirectionAnimation onDone={() => setPracticing(true)} />;
}

function DirectionAnimation({ onDone }: { onDone: () => void }) {
  const segment = modules.M2!.segments[0]!;
  const steps = useMemo(
    () => segment.steps.filter((s): s is AnimationStep => s.type === 'animation'),
    [segment],
  );
  const stepIds = useMemo(() => steps.map((s) => s.id), [steps]);
  const { state, control } = useTimeline(stepIds);
  const step = steps[state.stepIndex]!;

  useEffect(() => {
    logEvent('step_viewed', { stepId: step.id, stepType: step.type });
    markStepDone('M2', step.id);
  }, [step]);

  // Titik dibaca dari kiri ke kanan.
  const [left, right] = [step.line.p1, step.line.p2].sort((a, b) => a[0] - b[0] || a[1] - b[1]) as [
    Point,
    Point,
  ];
  const vertical = left[0] === right[0];
  const t = state.progress;
  const marker: Point = vertical
    ? [left[0], left[1] + (right[1] - left[1]) * 0.5]
    : [left[0] + (right[0] - left[0]) * t, left[1] + (right[1] - left[1]) * t];
  const showSign = t >= 0.6;

  const finish = () => {
    logEvent('segment_completed', { moduleId: 'M2', segmentId: segment.id });
    onDone();
  };

  return (
    <AppShell title="M2 · Arah garis" back="/">
      <TwoPane
        left={
          <CoordinatePlane
            p1={left}
            p2={right}
            showDelta={false}
            showPoints={false}
            ariaLabel={`${step.text} Penanda berjalan dari kiri ke kanan.`}
            overlay={(toPx) => {
              const [mx, my] = toPx(marker);
              return (
                <g>
                  <circle
                    cx={mx}
                    cy={my}
                    r={9}
                    className="fill-lemon-strong stroke-text"
                    strokeWidth={2}
                  />
                  {showSign && (
                    <text
                      x={mx + 14}
                      y={my - 12}
                      className="fill-text text-[18px] font-bold"
                      paintOrder="stroke"
                      stroke="rgb(var(--surface))"
                      strokeWidth={4}
                    >
                      {arrows[step.sign]} {step.sign}
                    </text>
                  )}
                  {vertical && showSign && (
                    <text x={mx + 14} y={my + 16} className="fill-muted text-[12px]">
                      tidak bisa maju ke kanan
                    </text>
                  )}
                </g>
              );
            }}
          />
        }
        right={
          <>
            <p className="rounded-card bg-surface p-4 text-body shadow-sm ring-1 ring-mint-strong">
              {step.text}
            </p>

            {state.maxReached > 0 && (
              <nav aria-label="Langkah yang sudah dilihat" className="flex flex-wrap gap-2">
                {steps.slice(0, state.maxReached + 1).map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => control({ type: 'goto', index: i })}
                    className={`min-h-touch rounded-full px-3 text-small ring-1 ring-mint-strong ${
                      i === state.stepIndex ? 'bg-primary text-on-primary' : 'bg-mint'
                    }`}
                  >
                    {arrows[s.sign]} {s.sign}
                  </button>
                ))}
              </nav>
            )}

            <div className="flex-1" />
            <PlaybackControls
              stepIndex={state.stepIndex}
              stepCount={steps.length}
              playing={state.playing}
              onPlayPause={() => control({ type: state.playing ? 'pause' : 'play' })}
              onReplay={() => control({ type: 'restart' })}
              onNext={() =>
                state.stepIndex >= steps.length - 1 ? finish() : control({ type: 'next' })
              }
            />
          </>
        }
      />
    </AppShell>
  );
}

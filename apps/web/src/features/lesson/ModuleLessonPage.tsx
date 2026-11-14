// Pemutar modul umum: setiap segmen = langkah-langkah materi (satu layar per langkah),
// lalu latihan segmen itu bila ada. Dipakai M0, M1, dan M3. Urutan mengikuti agents.md §6.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PracticeItem, Segment, Step } from '@gradika/shared';
import { AnimatedWorkedExample } from '../../components/AnimatedWorkedExample';
import { AppShell } from '../../components/AppShell';
import { FadedExample } from '../../components/FadedExample';
import { NumberLineExample } from '../../components/NumberLineExample';
import { modules } from '../../content';
import { completeModule, logEvent, markStepDone } from '../../offline/db';
import { LineExplorer } from '../graph/LineExplorer';
import { PracticeSession } from '../practice/PracticeSession';
import { FreeExplore } from '../steepness/FreeExplore';

type Screen =
  | { kind: 'step'; segment: Segment; step: Step }
  | { kind: 'practice'; segment: Segment; items: PracticeItem[] };

export function buildScreens(segments: Segment[]): Screen[] {
  return segments.flatMap((segment) => {
    const content: Screen[] = segment.steps
      .filter((s) => s.type !== 'practice' && s.type !== 'literacy_task')
      .map((step) => ({ kind: 'step', segment, step }));
    const items = segment.steps.filter((s): s is PracticeItem => s.type === 'practice');
    return items.length ? [...content, { kind: 'practice', segment, items }] : content;
  });
}

export function ModuleLessonPage({ moduleId }: { moduleId: string }) {
  const navigate = useNavigate();
  const mod = modules[moduleId]!;
  const screens = useMemo(() => buildScreens(mod.segments), [mod]);
  const [index, setIndex] = useState(0);
  const screen = screens[index];

  useEffect(() => {
    if (index === 0) logEvent('segment_started', { moduleId, segmentId: screens[0]?.segment.id });
  }, [index, moduleId, screens]);

  useEffect(() => {
    if (screen?.kind === 'step')
      logEvent('step_viewed', { stepId: screen.step.id, stepType: screen.step.type });
  }, [screen]);

  const next = () => {
    if (!screen) return;
    if (screen.kind === 'step') markStepDone(moduleId, screen.step.id);
    const following = screens[index + 1];
    // Latihan mencatat segment_completed sendiri; materi tanpa latihan dicatat di sini.
    if (screen.kind === 'step' && following?.segment.id !== screen.segment.id)
      logEvent('segment_completed', { moduleId, segmentId: screen.segment.id });
    if (!following) {
      completeModule(moduleId);
      navigate('/');
      return;
    }
    if (following.segment.id !== screen.segment.id)
      logEvent('segment_started', { moduleId, segmentId: following.segment.id });
    setIndex((i) => i + 1);
  };

  if (!screen) return null;
  const isLast = index === screens.length - 1;

  if (screen.kind === 'practice') {
    return (
      <PracticeSession
        key={screen.segment.id}
        moduleId={moduleId}
        segmentId={screen.segment.id}
        conceptId={screen.segment.concept}
        items={screen.items}
        onFinish={next}
        finishLabel={isLast ? 'Kembali ke peta belajar' : 'Lanjut →'}
      />
    );
  }

  const step = screen.step;
  return (
    <AppShell title={`${moduleId} · ${screen.segment.title}`} back="/">
      <ProgressDots total={screens.length} current={index} />
      {step.type === 'worked_example' && (
        <AnimatedWorkedExample key={step.id} step={step} onDone={next} />
      )}
      {step.type === 'faded_example' && (
        <FadedExample
          key={step.id}
          step={step}
          stage={step.blanks.length > 1 ? 'F2' : 'F1'}
          onDone={next}
        />
      )}
      {step.type === 'explore' && <LineExplorer key={step.id} step={step} onDone={next} />}
      {step.type === 'number_line' && <NumberLineExample key={step.id} step={step} onDone={next} />}
      {step.type === 'free_explore' && <FreeExplore key={step.id} step={step} onDone={next} />}
    </AppShell>
  );
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div
      className="flex justify-center gap-2"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-label={`Layar ${current + 1} dari ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-full ${
            i < current
              ? 'bg-primary'
              : i === current
                ? 'bg-lemon-strong ring-2 ring-primary'
                : 'bg-grid'
          }`}
        />
      ))}
    </div>
  );
}

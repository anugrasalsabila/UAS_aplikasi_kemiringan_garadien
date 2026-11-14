// M5 — Gradien di Sekitar Kita: tugas literasi dengan Pemandu 4 Langkah (TP5, TP6).
// Maksimal 5 tugas per sesi (agents.md aturan 10).
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LiteracyTask } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { modules } from '../../content';
import { completeModule, logEvent, markStepDone } from '../../offline/db';
import { LiteracyTaskView } from './LiteracyTaskView';

const MAX_TASKS = 5;

export function LiteracyPage() {
  const navigate = useNavigate();
  const segment = modules.M5!.segments[0]!;
  const tasks = useMemo(
    () =>
      segment.steps
        .filter((s): s is LiteracyTask => s.type === 'literacy_task')
        .slice(0, MAX_TASKS),
    [segment],
  );
  const [index, setIndex] = useState(0);
  const task = tasks[index]!;

  useEffect(() => {
    if (index === 0) logEvent('segment_started', { moduleId: 'M5', segmentId: segment.id });
    logEvent('step_viewed', { stepId: tasks[index]?.id, stepType: 'literacy_task' });
  }, [index, segment.id, tasks]);

  const next = () => {
    markStepDone('M5', task.id);
    if (index + 1 >= tasks.length) {
      logEvent('segment_completed', { moduleId: 'M5', segmentId: segment.id });
      completeModule('M5');
      navigate('/');
    } else {
      setIndex((i) => i + 1);
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <AppShell title={`M5 · Tugas ${index + 1} dari ${tasks.length}`} back="/">
      <LiteracyTaskView
        key={task.id}
        task={task}
        onDone={next}
        isLast={index === tasks.length - 1}
      />
    </AppShell>
  );
}

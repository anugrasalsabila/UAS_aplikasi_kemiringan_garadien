// Timeline animasi & kendali tempo (architecture.md §6.3, TW-4).
// Aturan inti: TIDAK ADA aksi selain `next`/`goto` yang memindah langkah.

export interface TimelineState {
  stepIndex: number;
  /** Kemajuan animasi di dalam langkah aktif, 0..1. */
  progress: number;
  playing: boolean;
  /** Langkah terjauh yang pernah dibuka. */
  maxReached: number;
  stepCount: number;
}

export type TimelineAction =
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'replay' }
  /** Mulai lagi dari langkah 1 (tombol "Ulangi"). */
  | { type: 'restart' }
  | { type: 'next' }
  | { type: 'goto'; index: number }
  | { type: 'tick'; dt: number; durationMs: number };

export function initTimeline(stepCount: number, reducedMotion = false): TimelineState {
  return {
    stepIndex: 0,
    progress: reducedMotion ? 1 : 0,
    playing: !reducedMotion,
    maxReached: 0,
    stepCount,
  };
}

export function timelineReducer(s: TimelineState, a: TimelineAction): TimelineState {
  switch (a.type) {
    case 'play':
      return { ...s, playing: true, progress: s.progress >= 1 ? 0 : s.progress };
    case 'pause':
      return { ...s, playing: false };
    case 'replay':
      return { ...s, progress: 0, playing: true };
    case 'restart':
      return { ...s, stepIndex: 0, progress: 0, playing: true };
    case 'next': {
      if (s.stepIndex >= s.stepCount - 1) return s;
      const stepIndex = s.stepIndex + 1;
      return {
        ...s,
        stepIndex,
        progress: 0,
        playing: true,
        maxReached: Math.max(s.maxReached, stepIndex),
      };
    }
    case 'goto':
      if (a.index < 0 || a.index > s.maxReached) return s;
      return { ...s, stepIndex: a.index, progress: 0, playing: true };
    case 'tick': {
      if (!s.playing) return s;
      const progress = Math.min(1, s.progress + a.dt / a.durationMs);
      // Berhenti di akhir langkah dan menunggu "Lanjut".
      return { ...s, progress, playing: progress < 1 };
    }
  }
}

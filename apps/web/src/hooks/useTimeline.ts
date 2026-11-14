// Menjalankan timeline dengan requestAnimationFrame. Animasi hanya bergerak di DALAM langkah;
// perpindahan langkah selalu lewat aksi siswa (agents.md aturan 3).
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { initTimeline, timelineReducer, type TimelineAction } from '../engine/timeline';
import { logEvent } from '../offline/db';
import { reduceMotionPref } from '../prefs';

/** Pengaturan sistem ATAU sakelar "Kurangi gerak" di halaman Pengaturan. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  (reduceMotionPref() || window.matchMedia('(prefers-reduced-motion: reduce)').matches);

export function useTimeline(stepIds: string[], durationMs = 1600) {
  const [state, dispatch] = useReducer(timelineReducer, undefined, () =>
    initTimeline(stepIds.length, prefersReducedMotion()),
  );
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!state.playing) {
      last.current = null;
      return;
    }
    let raf = 0;
    const loop = (now: number) => {
      if (last.current !== null) dispatch({ type: 'tick', dt: now - last.current, durationMs });
      last.current = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state.playing, durationMs]);

  /** Aksi tempo dari siswa — dicatat sebagai event `playback_control` (api.md §6). */
  const control = useCallback(
    (action: Exclude<TimelineAction, { type: 'tick' }>) => {
      const reduced = prefersReducedMotion();
      dispatch(action);
      // Mode kurangi gerak: saat BERPINDAH langkah, langsung tampilkan frame akhir.
      // Tetapi bila siswa sendiri menekan Putar/Ulangi, animasi tetap dijalankan
      // (permintaan eksplisit siswa; dulu tombol terasa "tidak berfungsi").
      if (reduced && (action.type === 'next' || action.type === 'goto'))
        dispatch({ type: 'tick', dt: durationMs, durationMs });
      logEvent('playback_control', {
        stepId: stepIds[state.stepIndex],
        action: action.type,
        progress: Number(state.progress.toFixed(2)),
        ...(action.type === 'goto' ? { toStepId: stepIds[action.index] } : {}),
      });
    },
    [stepIds, state.stepIndex, state.progress, durationMs],
  );

  return { state, control };
}

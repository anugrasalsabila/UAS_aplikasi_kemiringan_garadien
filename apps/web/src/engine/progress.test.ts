import { describe, expect, it } from 'vitest';
import type { AppEvent } from '@gradika/shared';
import { summarize } from './progress';

const ev = (type: AppEvent['type'], payload: Record<string, unknown>) => ({ type, payload });

describe('summarize', () => {
  const events = [
    ev('attempt_submitted', {
      itemId: 'M4-S3-P1',
      format: 'two_point',
      correct: false,
      attemptNo: 1,
      hintsUsed: 1,
    }),
    ev('attempt_submitted', {
      itemId: 'M4-S3-P1',
      format: 'two_point',
      correct: true,
      attemptNo: 2,
      hintsUsed: 2,
    }),
    ev('attempt_submitted', {
      itemId: 'M4-S3-P2',
      format: 'two_point',
      correct: true,
      attemptNo: 1,
      hintsUsed: 0,
    }),
    ev('load_rated', { itemId: 'M4-S3-P1', rating: 6 }),
    ev('load_rated', { itemId: 'M4-S3-P2', rating: 3 }),
    // jawaban tes TIDAK boleh ikut dihitung (aturan 14)
    ev('attempt_submitted', {
      itemId: 'PRE-1a',
      format: 'assessment',
      testKind: 'pretest',
      answer: 'x',
    }),
    ev('literacy_phase_completed', {
      taskId: 'M5-T1',
      literacyProcess: 'interpret',
      correct: true,
    }),
    ev('literacy_phase_completed', {
      taskId: 'M5-T1',
      literacyProcess: 'formulate',
      correct: false,
    }),
    ev('game_completed', { game: 'tanda', firstTry: 3 }),
    ev('game_completed', { game: 'tanda', firstTry: 5 }),
    ev('tutor_requested', { itemId: 'M4-S3-P1' }),
    ev('playback_control', { action: 'pause' }),
  ];
  const s = summarize(events, { 'M4-S3-P1': 'employ', 'M4-S3-P2': 'employ' });

  it('menghitung soal, benar pertama kali, diperbaiki, petunjuk, rata-rata beban', () => {
    expect(s.practice.M4).toEqual({ items: 2, firstTry: 1, solved: 2, hintsUsed: 2, avgLoad: 4.5 });
  });
  it('tidak menghitung jawaban tes', () => {
    expect(s.practice.PRE).toBeUndefined();
  });
  it('literasi per indikator dari latihan & tugas M5', () => {
    expect(s.literacy.employ).toEqual({ correct: 1, total: 2 });
    expect(s.literacy.interpret).toEqual({ correct: 1, total: 1 });
    expect(s.literacy.formulate).toEqual({ correct: 0, total: 1 });
    expect(s.literacy.reason).toEqual({ correct: 0, total: 0 });
  });
  it('permainan (hasil terbaik diri sendiri), Asisten AI, kendali tempo', () => {
    expect(s.games).toEqual({ played: 2, bestFirstTry: { tanda: 5 } });
    expect(s.tutorAsked).toBe(1);
    expect(s.playbackUsed).toBe(1);
  });
});

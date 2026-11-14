// Mesin adaptif (architecture.md §6.2). Fungsi murni.
import type { Stage } from '@gradika/shared';

export const STAGES: Stage[] = ['WE', 'F1', 'F2', 'P', 'LT'];

export interface AdaptiveConfig {
  lowLoad: number;
  highLoad: number;
  lowLoadStreak: number;
  wrongStreakForRecall: number;
}

export const DEFAULT_CFG: AdaptiveConfig = {
  lowLoad: 4,
  highLoad: 7,
  lowLoadStreak: 2,
  wrongStreakForRecall: 3,
};

export interface ConceptState {
  stage: Stage;
  lowLoadStreak: number;
  wrongStreak: number;
}

export interface AttemptResult {
  correct: boolean;
  /** Rating Paas 1–9. */
  loadRating: number;
}

export interface Transition {
  state: ConceptState;
  reason: 'promote_2' | 'promote_1' | 'repeat_high_load' | 'demote';
  offerRecall: boolean;
}

const move = (s: Stage, by: number): Stage => {
  const i = Math.min(STAGES.length - 1, Math.max(0, STAGES.indexOf(s) + by));
  return STAGES[i] as Stage;
};

export function nextStage(
  state: ConceptState,
  r: AttemptResult,
  cfg: AdaptiveConfig = DEFAULT_CFG,
): Transition {
  if (!r.correct) {
    const wrongStreak = state.wrongStreak + 1;
    return {
      state: { stage: move(state.stage, -1), lowLoadStreak: 0, wrongStreak },
      reason: 'demote',
      offerRecall: wrongStreak >= cfg.wrongStreakForRecall,
    };
  }
  if (r.loadRating >= cfg.highLoad) {
    return {
      state: { ...state, lowLoadStreak: 0, wrongStreak: 0 },
      reason: 'repeat_high_load',
      offerRecall: false,
    };
  }
  const lowLoadStreak = r.loadRating <= cfg.lowLoad ? state.lowLoadStreak + 1 : 0;
  if (lowLoadStreak >= cfg.lowLoadStreak) {
    return {
      state: { stage: move(state.stage, 2), lowLoadStreak: 0, wrongStreak: 0 },
      reason: 'promote_2',
      offerRecall: false,
    };
  }
  return {
    state: { stage: move(state.stage, 1), lowLoadStreak, wrongStreak: 0 },
    reason: 'promote_1',
    offerRecall: false,
  };
}

import { describe, expect, it } from 'vitest';
import { nextStage, type ConceptState } from './adaptive';

const at = (stage: ConceptState['stage'], lowLoadStreak = 0, wrongStreak = 0): ConceptState => ({
  stage,
  lowLoadStreak,
  wrongStreak,
});

// Satu kasus per baris tabel architecture.md §6.2.
describe('nextStage', () => {
  it('benar, beban ≤ 4, berturut-turut 2× → maju dua tahap', () => {
    const t = nextStage(at('F1', 1), { correct: true, loadRating: 3 });
    expect(t.state.stage).toBe('P');
    expect(t.reason).toBe('promote_2');
  });
  it('benar, beban 5–6 → maju satu tahap', () => {
    expect(nextStage(at('F1'), { correct: true, loadRating: 5 }).state.stage).toBe('F2');
  });
  it('benar, beban ≥ 7 → tetap di tahap yang sama', () => {
    const t = nextStage(at('F2'), { correct: true, loadRating: 8 });
    expect(t.state.stage).toBe('F2');
    expect(t.reason).toBe('repeat_high_load');
  });
  it('salah → mundur satu tahap', () => {
    expect(nextStage(at('P'), { correct: false, loadRating: 5 }).state.stage).toBe('F2');
  });
  it('salah 3× berturut-turut → tawarkan "Ingat lagi"', () => {
    const t = nextStage(at('F1', 0, 2), { correct: false, loadRating: 6 });
    expect(t.offerRecall).toBe(true);
  });
  it('tidak keluar dari batas tahap', () => {
    expect(nextStage(at('WE'), { correct: false, loadRating: 5 }).state.stage).toBe('WE');
    expect(nextStage(at('LT', 1), { correct: true, loadRating: 2 }).state.stage).toBe('LT');
  });
});

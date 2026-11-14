// Pemandu 4 Langkah (F-24, design.md §4.9): Pahami → Rumuskan → Hitung → Tafsirkan.
// Hanya tahap aktif yang terbuka; tahap selesai diringkas satu baris (mengurangi beban, TW-6).
import { useRef, useState } from 'react';
import type { ChoiceQuestion, LiteracyTask } from '@gradika/shared';
import { Button } from '../../components/Button';
import { ContextFigure } from '../../components/ContextFigure';
import { LoadRating } from '../../components/LoadRating';
import { Mascot } from '../../components/Mascot';
import { TwoPane } from '../../components/TwoPane';
import {
  factsFeedback,
  gradeChoice,
  gradeFacts,
  gradeNumeric,
  PHASES,
  type Phase,
} from '../../engine/literacy';
import { logEvent } from '../../offline/db';

/** Setelah 2 percobaan salah, jawaban ditunjukkan agar siswa tidak buntu. */
const REVEAL_AFTER = 2;

const PHASE_INFO: Record<Phase, { label: string; icon: string; pisa: string }> = {
  understand: { label: 'Pahami', icon: '👀', pisa: '' },
  formulate: { label: 'Rumuskan', icon: '✏️', pisa: 'Merumuskan' },
  employ: { label: 'Hitung', icon: '🔢', pisa: 'Menerapkan' },
  interpret: { label: 'Tafsirkan', icon: '💬', pisa: 'Menafsirkan' },
};

interface Props {
  task: LiteracyTask;
  onDone: () => void;
  isLast: boolean;
}

export function LiteracyTaskView({ task, onDone, isLast }: Props) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [summaries, setSummaries] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [rating, setRating] = useState<'none' | 'asking' | 'done'>('none');
  const [firstTryResults, setFirstTryResults] = useState<boolean[]>([]);

  // Jawaban per tahap
  const [selectedFacts, setSelectedFacts] = useState<Set<string>>(new Set());
  const [choice, setChoice] = useState<number | null>(null);
  const [numeric, setNumeric] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  // Umpan balik tahap Tafsirkan yang menunggu rating beban (tanpa memicu render ulang).
  const pendingInterpret = useRef<(() => void) | null>(null);

  const phase = PHASES[phaseIndex]!;
  const finished = phaseIndex >= PHASES.length;

  const completePhase = (summary: string, correctFirst: boolean) => {
    logEvent('literacy_phase_completed', {
      taskId: task.id,
      phase,
      correct: correctFirst,
      attempts: attempts + 1,
      revealed,
      literacyProcess: task.literacyProcess,
      durationMs: Date.now() - startedAt,
    });
    setFirstTryResults((r) => [...r, correctFirst]);
    setSummaries((s) => [...s, summary]);
  };

  const goNext = () => {
    setPhaseIndex((i) => i + 1);
    setAttempts(0);
    setFeedback(null);
    setRevealed(false);
    setSolved(false);
    setChoice(null);
    setStartedAt(Date.now());
  };

  /** Hasil satu kali "Periksa". */
  const afterCheck = (correct: boolean, wrongFeedback: string | null, summary: string) => {
    const n = attempts + 1;
    setAttempts(n);
    logEvent('attempt_submitted', {
      itemId: `${task.id}:${phase}`,
      format: 'literacy_phase',
      correct,
      attemptNo: n,
      literacyProcess: task.literacyProcess,
    });
    if (correct) {
      setFeedback(null);
      setSolved(true);
      completePhase(summary, n === 1);
    } else {
      setFeedback(wrongFeedback ?? 'Cek lagi jawabanmu.');
      if (n >= REVEAL_AFTER) setRevealed(true);
    }
  };

  const checkUnderstand = () => {
    const r = gradeFacts(task.facts, selectedFacts);
    const chosen = task.facts.filter((f) => f.relevant).map((f) => f.text);
    afterCheck(r.correct, factsFeedback(r), `Info penting: ${chosen.join('; ')}`);
  };

  const checkChoice = (q: ChoiceQuestion) => {
    const r = gradeChoice(q, choice);
    const right = q.options.find((o) => o.correct)!;
    if (phase === 'interpret' && rating === 'none') {
      // Rating beban sekali per tugas: setelah menjawab tahap terakhir, sebelum umpan balik.
      setRating('asking');
      pendingInterpret.current = () => afterCheck(r.correct, r.feedback, right.text);
      return;
    }
    afterCheck(r.correct, r.feedback, right.text);
  };

  const checkEmploy = () => {
    const r = gradeNumeric(task.employ.answer, numeric);
    if (r === 'invalid') {
      setFeedback('Tulis jawabanmu sebagai angka atau pecahan, misalnya 2/3.');
      return;
    }
    afterCheck(
      r === 'correct',
      task.employ.feedback,
      `m = ${task.employ.answer}${task.employ.unit ? ` ${task.employ.unit}` : ''}`,
    );
  };

  const accept = () => {
    // Setelah jawaban ditunjukkan, siswa boleh lanjut (dicatat sebagai tidak benar pada percobaan pertama).
    const right =
      phase === 'understand'
        ? `Info penting: ${task.facts
            .filter((f) => f.relevant)
            .map((f) => f.text)
            .join('; ')}`
        : phase === 'employ'
          ? `m = ${task.employ.answer}`
          : (phase === 'formulate' ? task.formulate : task.interpret).options.find(
              (o) => o.correct,
            )!.text;
    completePhase(right, false);
    goNext();
  };

  const rate = (n: number) => {
    logEvent('load_rated', { itemId: task.id, rating: n });
    setRating('done');
    pendingInterpret.current?.();
    pendingInterpret.current = null;
  };

  return (
    <TwoPane
      left={
        <>
          <h2 className="text-h2">{task.title}</h2>
          <ContextFigure figure={task.figure} />

          {/* Ringkasan tahap yang sudah selesai */}
          {summaries.map((s, i) => (
            <p key={i} className="rounded-btn bg-mint px-3 py-2 text-small">
              <strong>✓ {PHASE_INFO[PHASES[i]!].label}:</strong> {s}
            </p>
          ))}
        </>
      }
      right={
        <>
          <Stepper current={phaseIndex} />

          {!finished && rating !== 'asking' && (
            <section className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
              <h3 className="text-h2">
                {PHASE_INFO[phase].icon} {phaseIndex + 1}. {PHASE_INFO[phase].label}
                {PHASE_INFO[phase].pisa && (
                  <span className="ml-2 text-small font-normal text-muted">
                    ({PHASE_INFO[phase].pisa})
                  </span>
                )}
              </h3>

              {phase === 'understand' && (
                <>
                  <div className="space-y-1">
                    {task.story.map((s, i) => (
                      <p key={i}>{s}</p>
                    ))}
                  </div>
                  <p className="text-small text-muted">
                    Ketuk info yang kamu butuhkan untuk menghitung.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {task.facts.map((f) => {
                      const on = selectedFacts.has(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          disabled={solved}
                          aria-pressed={on}
                          onClick={() =>
                            setSelectedFacts((prev) => {
                              const next = new Set(prev);
                              if (next.has(f.id)) next.delete(f.id);
                              else next.add(f.id);
                              return next;
                            })
                          }
                          className={`min-h-touch rounded-full px-3 text-small ring-1 transition ${
                            on
                              ? 'bg-lemon-strong font-bold ring-text'
                              : 'bg-lemon ring-lemon-strong'
                          } ${revealed && f.relevant ? 'outline outline-2 outline-primary' : ''}`}
                        >
                          {on ? '✓ ' : ''}
                          {f.text}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {(phase === 'formulate' || phase === 'interpret') && (
                <ChoiceList
                  q={phase === 'formulate' ? task.formulate : task.interpret}
                  choice={choice}
                  onChoose={setChoice}
                  disabled={solved}
                  reveal={revealed || solved}
                />
              )}

              {phase === 'employ' && (
                <>
                  <p>{task.employ.prompt}</p>
                  <label className="flex items-center gap-2">
                    <span className="text-math font-bold">m =</span>
                    <input
                      value={numeric}
                      disabled={solved}
                      onChange={(e) => setNumeric(e.target.value)}
                      className="min-h-touch w-32 rounded-btn border border-mint-strong bg-lemon px-3 text-math"
                      aria-label="Hasil hitungan"
                      autoComplete="off"
                    />
                    {task.employ.unit && (
                      <span className="text-small text-muted">{task.employ.unit}</span>
                    )}
                  </label>
                  {!hintOpen && !solved && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setHintOpen(true);
                        logEvent('hint_opened', { itemId: `${task.id}:employ`, level: 1 });
                      }}
                    >
                      💡 Butuh petunjuk?
                    </Button>
                  )}
                  {hintOpen && (
                    <p className="rounded-btn bg-mint px-3 py-2 text-small">
                      💡 {task.employ.hint}
                    </p>
                  )}
                  {revealed && !solved && (
                    <p className="text-small">
                      Jawabannya: <strong>m = {task.employ.answer}</strong>
                    </p>
                  )}
                </>
              )}

              {feedback && !solved && (
                <p className="rounded-btn bg-lemon px-3 py-2 ring-1 ring-lemon-strong" role="alert">
                  ⚠ {feedback}
                </p>
              )}
              {solved && (
                <p className="rounded-btn bg-mint px-3 py-2" aria-live="polite">
                  <strong className="text-success">✓ Benar!</strong> {correctNote(task, phase)}
                </p>
              )}

              {solved ? (
                <Button
                  onClick={
                    phaseIndex === PHASES.length - 1 ? () => setPhaseIndex(PHASES.length) : goNext
                  }
                >
                  {phaseIndex === PHASES.length - 1 ? 'Selesai ✓' : 'Tahap berikutnya →'}
                </Button>
              ) : revealed ? (
                <Button onClick={accept}>Saya mengerti, lanjut →</Button>
              ) : (
                <Button
                  onClick={
                    phase === 'understand'
                      ? checkUnderstand
                      : phase === 'employ'
                        ? checkEmploy
                        : () => checkChoice(phase === 'formulate' ? task.formulate : task.interpret)
                  }
                  disabled={
                    (phase === 'understand' && selectedFacts.size === 0) ||
                    ((phase === 'formulate' || phase === 'interpret') && choice === null) ||
                    (phase === 'employ' && numeric.trim() === '')
                  }
                >
                  Periksa
                </Button>
              )}
            </section>
          )}

          {rating === 'asking' && <LoadRating onRate={rate} />}

          {finished && (
            <section className="rounded-card bg-lemon p-4 text-center ring-1 ring-lemon-strong">
              <div className="flex justify-center">
                <Mascot mood="senang" size={80} />
              </div>
              <p className="text-h2">Tugas selesai ✓</p>
              <p className="mt-1">
                {firstTryResults.filter(Boolean).length} dari 4 tahap benar pada percobaan pertama.
              </p>
              <Button className="mt-3 w-full" onClick={onDone}>
                {isLast ? 'Selesai' : 'Tugas berikutnya →'}
              </Button>
            </section>
          )}
        </>
      }
    />
  );
}

function correctNote(task: LiteracyTask, phase: Phase): string {
  if (phase === 'understand') return 'Info lain tidak dibutuhkan.';
  if (phase === 'employ') return `Gradiennya ${task.employ.answer}.`;
  const q = phase === 'formulate' ? task.formulate : task.interpret;
  return q.options.find((o) => o.correct)?.feedback ?? '';
}

function ChoiceList({
  q,
  choice,
  onChoose,
  disabled,
  reveal,
}: {
  q: ChoiceQuestion;
  choice: number | null;
  onChoose: (i: number) => void;
  disabled: boolean;
  reveal: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2">{q.prompt}</legend>
      {q.options.map((o, i) => (
        <label
          key={i}
          className={`flex min-h-touch cursor-pointer items-center gap-3 rounded-btn px-3 py-2 ring-1 ${
            reveal && o.correct
              ? 'bg-mint ring-primary'
              : choice === i
                ? 'bg-lemon ring-lemon-strong'
                : 'bg-surface ring-mint-strong'
          }`}
        >
          <input
            type="radio"
            name={q.prompt}
            checked={choice === i}
            disabled={disabled}
            onChange={() => onChoose(i)}
            className="h-5 w-5 accent-[rgb(var(--primary))]"
          />
          <span className="text-math">{o.text}</span>
          {reveal && o.correct && <span className="ml-auto text-success">✓</span>}
        </label>
      ))}
    </fieldset>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-4 gap-1" aria-label="Tahap Pemandu 4 Langkah">
      {PHASES.map((p, i) => (
        <li
          key={p}
          aria-current={i === current ? 'step' : undefined}
          className={`rounded-btn px-1 py-2 text-center text-small ${
            i < current
              ? 'bg-primary text-on-primary'
              : i === current
                ? 'bg-lemon-strong font-bold'
                : 'bg-grid text-muted'
          }`}
        >
          {PHASE_INFO[p].icon}
          <br />
          {PHASE_INFO[p].label}
        </li>
      ))}
    </ol>
  );
}

// Sesi latihan bersama (M0, M2, M3, M4): jawab → rating beban (F-30) → umpan balik letak salah (F-22).
// Maksimal 5 soal (agents.md aturan 10), tanpa batas waktu, 3 percobaan per soal.
import { useState, type ReactNode } from 'react';
import type { Point, PracticeItem, SignBin } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { ErrorLocator } from '../../components/ErrorLocator';
import { HintLadder } from '../../components/HintLadder';
import { LoadRating } from '../../components/LoadRating';
import { SignSorter } from '../../components/SignSorter';
import { TwoPane } from '../../components/TwoPane';
import { Mascot } from '../../components/Mascot';
import { getMisconception } from '../../content';
import { DEFAULT_CFG, nextStage, type ConceptState } from '../../engine/adaptive';
import {
  gradeClassification,
  gradeCompare,
  gradePoint,
  gradeSubtraction,
} from '../../engine/basicGraders';
import { SteepnessCompare } from '../../components/SteepnessCompare';
import { format, fraction, parseInteger, parseSlope } from '../../engine/fraction';
import { direction, signOf } from '../../engine/geometry';
import { gradeSlopeAnswer, type GradeResult } from '../../engine/grader';
import { logEvent } from '../../offline/db';
import { TwoPointGuide, type GuideValues } from '../two-point/TwoPointGuide';
import { playSfx } from '../../audio/sfx';
import { SpeakButton } from '../../components/SpeakButton';
import { tutorUrlPref } from '../../prefs';
import { TutorPanel } from '../tutor/TutorPanel';
import { tutorItem } from '../tutor/tutorRequest';

export const MAX_ITEMS = 5;
const MAX_ATTEMPTS = 3;

type Phase = 'answer' | 'rate' | 'feedback' | 'done';

interface Answer {
  slope: GuideValues;
  point: Point | null;
  integer: string;
  placements: Partial<Record<string, SignBin>>;
  /** compare_steepness: garis yang dipilih & indeks alasan. */
  compareLine: string | null;
  compareReason: number | null;
}

const emptyAnswer = (): Answer => ({
  slope: { dy: '', dx: '', m: '' },
  point: null,
  integer: '',
  placements: {},
  compareLine: null,
  compareReason: null,
});

type Result = GradeResult & { wrongLineIds?: string[] };

const minus = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);
const paren = (n: number) => (n < 0 ? `(${minus(n)})` : `${n}`);

// ------------------------------------------------------------ logika per jenis soal

function grade(item: PracticeItem, a: Answer): Result {
  switch (item.format) {
    case 'graph':
    case 'two_point':
      return gradeSlopeAnswer(
        item.points!.p1,
        item.points!.p2,
        { dy: parseInteger(a.slope.dy), dx: parseInteger(a.slope.dx), m: parseSlope(a.slope.m) },
        item.format === 'graph' ? 'graph' : 'two_point',
      );
    case 'drag_point':
      return gradePoint(item.target!, a.point);
    case 'integer':
      return gradeSubtraction(item.operands![0], item.operands![1], parseInteger(a.integer));
    case 'classify_sign':
      return gradeClassification(item.lines!, a.placements);
    case 'compare_steepness': {
      const reason = a.compareReason === null ? null : item.compare!.reasons[a.compareReason];
      return gradeCompare(item.compare!.lines, a.compareLine, reason ? reason.correct : null);
    }
    default:
      return { status: 'invalid', misconceptionId: null, wrongStepIndex: null };
  }
}

function canSubmit(item: PracticeItem, a: Answer): boolean {
  switch (item.format) {
    case 'graph':
    case 'two_point':
      return a.slope.m.trim() !== '';
    case 'drag_point':
      return a.point !== null;
    case 'integer':
      return a.integer.trim() !== '';
    case 'classify_sign':
      return (item.lines ?? []).every((l) => a.placements[l.id]);
    case 'compare_steepness':
      return a.compareLine !== null && a.compareReason !== null;
    default:
      return false;
  }
}

const invalidMessage: Partial<Record<PracticeItem['format'], string>> = {
  graph: 'Isi m dengan angka, pecahan (mis. −3/4), atau "tidak terdefinisi".',
  two_point: 'Isi m dengan angka, pecahan (mis. −3/4), atau "tidak terdefinisi".',
  integer: 'Isi dengan bilangan bulat, misalnya −5 atau 7.',
};

function correctReason(item: PracticeItem): string {
  switch (item.format) {
    case 'graph':
    case 'two_point': {
      const d = direction(item.points!.p1, item.points!.p2);
      return {
        naik: 'Garis naik ke kanan, jadi gradiennya positif.',
        turun: 'Garis turun ke kanan, jadi gradiennya negatif.',
        datar: 'Garis datar, Δy = 0, jadi gradiennya 0.',
        tegak: 'Garis tegak, Δx = 0, jadi gradiennya tidak terdefinisi.',
      }[d];
    }
    case 'drag_point': {
      const [x, y] = item.target!;
      const h =
        x === 0
          ? 'x = 0: tidak ke kanan atau kiri.'
          : `x = ${minus(x)}: ${Math.abs(x)} kotak ke ${x > 0 ? 'kanan' : 'kiri'}.`;
      const v =
        y === 0
          ? 'y = 0: tidak naik atau turun.'
          : `y = ${minus(y)}: ${Math.abs(y)} kotak ke ${y > 0 ? 'atas' : 'bawah'}.`;
      return `${h} ${v}`;
    }
    case 'integer': {
      const [a, b] = item.operands!;
      return b < 0
        ? `${minus(a)} − ${paren(b)} = ${minus(a)} + ${-b} = ${minus(a - b)}. Mengurangi bilangan negatif sama dengan menambah.`
        : `${minus(a)} − ${b} = ${minus(a - b)}. Mengurangi berarti melangkah ke kiri ${b} langkah.`;
    }
    case 'classify_sign':
      return 'Semua garis sudah di kelompok yang benar. Kamu membaca garis dari kiri ke kanan.';
    case 'compare_steepness':
      return (item.solutionSteps ?? []).join(' ');
    default:
      return '';
  }
}

// ------------------------------------------------------------ komponen

interface Props {
  moduleId: string;
  segmentId: string;
  conceptId: string;
  items: PracticeItem[];
  onFinish: () => void;
  /** Label tombol di layar selesai (mis. "Lanjut →" bila modul masih berlanjut). */
  finishLabel?: string;
}

export function PracticeSession({
  moduleId,
  segmentId,
  conceptId,
  items: all,
  onFinish,
  finishLabel = 'Kembali ke peta belajar',
}: Props) {
  const items = all.slice(0, MAX_ITEMS);
  const [phase, setPhase] = useState<Phase>('answer');
  const [itemIndex, setItemIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(emptyAnswer);
  const [attempt, setAttempt] = useState(1);
  const [hintsOpened, setHintsOpened] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [prevMisconception, setPrevMisconception] = useState<string | null>(null);
  const [rated, setRated] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  // Skor sesi milik siswa sendiri (tanpa perbandingan dengan teman, aturan 9).
  const [firstTry, setFirstTry] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [concept, setConcept] = useState<ConceptState>({
    stage: 'P',
    lowLoadStreak: 0,
    wrongStreak: 0,
  });

  const item = items[itemIndex]!;
  const title = `${moduleId} · Latihan ${itemIndex + 1} dari ${items.length}`;

  const resetItem = (next: number) => {
    setItemIndex(next);
    setAnswer(emptyAnswer());
    setAttempt(1);
    setHintsOpened(0);
    setResult(null);
    setPrevMisconception(null);
    setRated(false);
    setInvalid(false);
    setStartedAt(Date.now());
    setPhase('answer');
  };

  const check = () => {
    const r = grade(item, answer);
    if (r.status === 'invalid') {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setResult(r);
    if (r.status === 'correct') {
      setSolvedCount((n) => n + 1);
      if (attempt === 1) setFirstTry((n) => n + 1);
    }
    logEvent('attempt_submitted', {
      itemId: item.id,
      conceptId,
      format: item.format,
      stage: concept.stage,
      answer: answerPayload(item, answer),
      correct: r.status === 'correct',
      attemptNo: attempt,
      hintsUsed: hintsOpened,
      misconceptionId: r.misconceptionId,
      wrongStepIndex: r.wrongStepIndex,
      previousMisconceptionId: prevMisconception,
      durationMs: Date.now() - startedAt,
    });
    // Rating diminta sekali per soal, setelah menjawab dan sebelum umpan balik.
    if (rated) playSfx(r.status === 'correct' ? 'benar' : 'salah');
    setPhase(rated ? 'feedback' : 'rate');
  };

  const rate = (rating: number) => {
    logEvent('load_rated', { itemId: item.id, rating });
    setRated(true);
    const t = nextStage(
      concept,
      { correct: result?.status === 'correct', loadRating: rating },
      DEFAULT_CFG,
    );
    if (t.state.stage !== concept.stage)
      logEvent('stage_changed', {
        conceptId,
        from: concept.stage,
        to: t.state.stage,
        reason: t.reason,
      });
    setConcept(t.state);
    playSfx(result?.status === 'correct' ? 'benar' : 'salah');
    setPhase('feedback');
  };

  const nextItem = () => {
    if (itemIndex + 1 >= items.length) {
      logEvent('segment_completed', { moduleId, segmentId });
      playSfx('selesai');
      setPhase('done');
    } else resetItem(itemIndex + 1);
  };

  const tryAgain = () => {
    setPrevMisconception(result?.misconceptionId ?? null);
    setAttempt((a) => a + 1);
    setStartedAt(Date.now());
    setPhase('answer');
  };

  if (phase === 'done') {
    return (
      <AppShell title={`${moduleId} · Selesai`} back="/" narrow>
        <section className="rounded-card bg-lemon p-5 text-center ring-1 ring-lemon-strong">
          <div className="flex justify-center">
            <Mascot mood="semangat" size={88} />
          </div>
          <p className="text-h1">Latihan selesai ✓</p>
          <p className="mt-3 text-small text-muted">Skor akhirmu</p>
          <p className="text-[2.5rem] font-bold leading-none text-primary">
            {Math.round((firstTry / items.length) * 100)}
          </p>
          <p className="mt-2">
            {firstTry} dari {items.length} soal benar pada percobaan pertama.
            <br />
            {solvedCount} dari {items.length} soal benar setelah diperbaiki.
          </p>
          <p className="mt-2 text-small">
            Soal yang salah sudah kamu lihat pembahasannya. Istirahat sebentar, ya.
          </p>
        </section>
        <Button onClick={onFinish}>{finishLabel}</Button>
      </AppShell>
    );
  }

  const correct = result?.status === 'correct';
  const outOfAttempts = !correct && attempt >= MAX_ATTEMPTS;
  const answering = phase === 'answer';
  const showSolution = phase === 'feedback' && outOfAttempts;

  return (
    <AppShell title={title} back="/">
      <TwoPane
        left={
          <>
            <div className="flex items-start justify-between gap-2">
              <p className="text-body font-bold">{item.stem}</p>
              <SpeakButton text={item.stem} className="shrink-0" />
            </div>

            <AnswerPanel
              item={item}
              answer={answer}
              setAnswer={setAnswer}
              disabled={!answering}
              result={phase === 'rate' ? null : result}
              showSolution={showSolution}
              reveal={phase === 'feedback' && (correct || outOfAttempts)}
            />
          </>
        }
        right={
          <>
            {answering && (
              <>
                {invalid && (
                  <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="alert">
                    {invalidMessage[item.format] ?? 'Lengkapi jawabanmu dulu.'}
                  </p>
                )}
                <HintLadder
                  hints={item.hints}
                  opened={hintsOpened}
                  onOpen={() => {
                    logEvent('hint_opened', { itemId: item.id, level: hintsOpened + 1 });
                    setHintsOpened((h) => h + 1);
                  }}
                />
                <Button onClick={check} disabled={!canSubmit(item, answer)}>
                  Periksa
                </Button>
              </>
            )}

            {phase === 'rate' && <LoadRating onRate={rate} />}

            {phase === 'feedback' && correct && (
              <>
                <section
                  className="rounded-card bg-mint p-4 ring-1 ring-mint-strong"
                  aria-live="polite"
                >
                  <p className="text-h2 text-success">✓ Benar!</p>
                  <p className="mt-1">{correctReason(item)}</p>
                  <SpeakButton text={`Benar! ${correctReason(item)}`} />
                </section>
                <Button onClick={nextItem}>Soal berikutnya →</Button>
              </>
            )}

            {phase === 'feedback' && !correct && !outOfAttempts && (
              <>
                <WrongFeedback item={item} answer={answer} result={result} />
                <Button onClick={tryAgain}>Perbaiki jawaban</Button>
              </>
            )}

            {showSolution && (
              <>
                <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
                  <h2 className="text-h2">Mari lihat pembahasannya</h2>
                  {item.solutionSteps && (
                    <ol className="mt-2 space-y-1">
                      {item.solutionSteps.map((s, i) => (
                        <li key={i} className="rounded-btn bg-surface px-3 py-2 text-math">
                          {s}
                        </li>
                      ))}
                    </ol>
                  )}
                  {(item.format === 'graph' || item.format === 'two_point') && (
                    <p className="mt-2">
                      Jawabannya m = <strong>{slopeText(item.answer)}</strong>.
                    </p>
                  )}
                  <p className="mt-2">{correctReason(item)}</p>
                </section>
                <Button onClick={nextItem}>Lanjut ke soal berikutnya →</Button>
              </>
            )}

            {tutorUrlPref() && (
              <TutorPanel
                key={item.id}
                item={tutorItem(item)}
                student={{
                  answer: answerSummary(item, answer),
                  attemptNo: attempt,
                  hintsOpened,
                  ...(result?.status === 'wrong' && result.misconceptionId
                    ? { misconception: getMisconception(result.misconceptionId)?.feedback }
                    : {}),
                  ...(result?.status === 'wrong' && result.wrongStepIndex !== null
                    ? { wrongStep: item.solutionSteps?.[result.wrongStepIndex] }
                    : {}),
                }}
                hidden={!(answering || (phase === 'feedback' && !correct && !outOfAttempts))}
              />
            )}
          </>
        }
      />
    </AppShell>
  );
}

/** Ringkasan isian siswa untuk Asisten AI (tanpa identitas). */
function answerSummary(item: PracticeItem, a: Answer): string {
  const v = (x: string) => (x.trim() ? x.trim() : '?');
  switch (item.format) {
    case 'drag_point':
      return a.point ? `titik P di (${minus(a.point[0])}, ${minus(a.point[1])})` : '';
    case 'integer':
      return a.integer.trim();
    case 'classify_sign':
      return Object.entries(a.placements)
        .map(([id, bin]) => `garis ${id}: ${bin}`)
        .join(', ');
    case 'compare_steepness': {
      const reason = a.compareReason === null ? null : item.compare?.reasons[a.compareReason];
      return a.compareLine
        ? `pilih ${a.compareLine}${reason ? `, alasan: ${reason.text}` : ''}`
        : '';
    }
    default:
      return a.slope.dy || a.slope.dx || a.slope.m
        ? `Δy = ${v(a.slope.dy)}, Δx = ${v(a.slope.dx)}, m = ${v(a.slope.m)}`
        : '';
  }
}

function answerPayload(item: PracticeItem, a: Answer) {
  switch (item.format) {
    case 'drag_point':
      return { point: a.point };
    case 'integer':
      return { value: a.integer };
    case 'classify_sign':
      return { placements: Object.entries(a.placements).map(([lineId, bin]) => ({ lineId, bin })) };
    case 'compare_steepness':
      return { line: a.compareLine, reasonIndex: a.compareReason };
    default:
      return a.slope;
  }
}

// ------------------------------------------------------------ panel jawaban per jenis soal

interface PanelProps {
  item: PracticeItem;
  answer: Answer;
  setAnswer: (a: Answer) => void;
  disabled: boolean;
  result: Result | null;
  showSolution: boolean;
  reveal: boolean;
}

function AnswerPanel({
  item,
  answer,
  setAnswer,
  disabled,
  result,
  showSolution,
  reveal,
}: PanelProps) {
  switch (item.format) {
    case 'graph':
    case 'two_point': {
      const { p1, p2 } = item.points!;
      const labels = item.labels ?? ['A', 'B'];
      const mode = item.format === 'graph' ? 'graph' : 'two_point';
      return (
        <>
          <CoordinatePlane
            p1={p1}
            p2={p2}
            labels={labels}
            showDelta={reveal}
            hideCoordinates={mode === 'graph' && !reveal}
          />
          <TwoPointGuide
            mode={mode}
            labels={labels}
            p1={p1}
            p2={p2}
            values={answer.slope}
            onChange={(slope) => setAnswer({ ...answer, slope })}
            disabled={disabled}
            highlightStep={result && result.status === 'wrong' ? result.wrongStepIndex : null}
          />
        </>
      );
    }
    case 'drag_point': {
      const shown: Point = showSolution ? item.target! : (answer.point ?? [0, 0]);
      const place = (p: Point) => !disabled && setAnswer({ ...answer, point: p });
      return (
        <>
          <CoordinatePlane
            p1={shown}
            p2={shown}
            pointOnly
            labels={['P', 'P']}
            draggable={!disabled}
            onChange={(p) => place(p)}
            onPlaneTap={place}
            ariaLabel={`Titik P di (${shown[0]}, ${shown[1]}). Ketuk kisi atau pakai tombol panah.`}
          />
          <p className="text-center text-small text-muted">
            {answer.point
              ? `Titik P sekarang di (${minus(shown[0])}, ${minus(shown[1])}).`
              : 'Ketuk kisi, atau seret titik P.'}
          </p>
        </>
      );
    }
    case 'integer': {
      const [a, b] = item.operands!;
      return (
        <label className="flex items-center justify-center gap-3 rounded-card bg-surface p-4 text-h1 shadow-sm ring-1 ring-mint-strong">
          <span>
            {minus(a)} − {paren(b)} =
          </span>
          <input
            value={answer.integer}
            disabled={disabled}
            onChange={(e) => setAnswer({ ...answer, integer: e.target.value })}
            className={`min-h-touch w-24 rounded-btn border bg-lemon px-2 text-center text-h1 ${
              result?.status === 'wrong' ? 'border-warn' : 'border-mint-strong'
            }`}
            aria-label="Hasil pengurangan"
            autoComplete="off"
          />
        </label>
      );
    }
    case 'compare_steepness': {
      const { lines, reasons } = item.compare!;
      return (
        <>
          <SteepnessCompare
            lines={lines}
            chosen={answer.compareLine}
            onChoose={(id) => setAnswer({ ...answer, compareLine: id })}
            disabled={disabled}
            reveal={showSolution || result?.status === 'correct'}
          />
          <fieldset
            className={`space-y-2 rounded-card p-2 ${
              result?.status === 'wrong' && result.wrongStepIndex === 1 ? 'bg-lemon' : ''
            }`}
          >
            <legend className="mb-1 font-bold">Mengapa garis itu lebih curam?</legend>
            {reasons.map((r, i) => (
              <label
                key={i}
                className={`flex min-h-touch items-center gap-3 rounded-btn px-3 py-2 ring-1 ${
                  showSolution && r.correct
                    ? 'bg-mint ring-primary'
                    : answer.compareReason === i
                      ? 'bg-lemon ring-lemon-strong'
                      : 'bg-surface ring-mint-strong'
                }`}
              >
                <input
                  type="radio"
                  name={`${item.id}-reason`}
                  checked={answer.compareReason === i}
                  disabled={disabled}
                  onChange={() => setAnswer({ ...answer, compareReason: i })}
                  className="h-5 w-5"
                />
                {r.text}
              </label>
            ))}
          </fieldset>
        </>
      );
    }
    case 'classify_sign': {
      const lines = item.lines!;
      return (
        <SignSorter
          lines={lines}
          placements={answer.placements}
          onChange={(placements) => setAnswer({ ...answer, placements })}
          disabled={disabled}
          wrongIds={result?.wrongLineIds ?? []}
          solution={
            showSolution
              ? Object.fromEntries(lines.map((l) => [l.id, signOf(l.p1, l.p2)]))
              : undefined
          }
        />
      );
    }
    default:
      return null;
  }
}

function WrongFeedback({
  item,
  answer,
  result,
}: {
  item: PracticeItem;
  answer: Answer;
  result: Result | null;
}) {
  const misconception = getMisconception(result?.misconceptionId ?? null);
  if (item.format === 'graph' || item.format === 'two_point') {
    return (
      <ErrorLocator
        steps={[
          { label: 'Δy', value: answer.slope.dy },
          { label: 'Δx', value: answer.slope.dx },
          { label: 'm', value: answer.slope.m },
        ]}
        wrongStepIndex={result?.wrongStepIndex ?? null}
        misconception={misconception}
      />
    );
  }
  const fallback: Record<string, ReactNode> = {
    drag_point: 'Mulai dari O. Geser ke kanan atau kiri dulu, lalu ke atas atau bawah.',
    integer: 'Pakai garis bilangan. Mulai dari angka pertama, lalu melangkah.',
    classify_sign: 'Baca setiap garis dari kiri ke kanan.',
    compare_steepness: 'Hitung naik dibagi maju untuk setiap garis, lalu bandingkan.',
  };
  // Alasan yang dipilih punya umpan balik sendiri (lebih spesifik dari katalog).
  const reasonFeedback =
    item.format === 'compare_steepness' &&
    result?.wrongStepIndex === 1 &&
    answer.compareReason !== null
      ? item.compare!.reasons[answer.compareReason]?.feedback
      : undefined;
  if (reasonFeedback)
    return (
      <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong" aria-live="polite">
        <h2 className="mb-2 text-h2 text-warn">⚠ Garisnya benar. Cek alasannya.</h2>
        <p>{reasonFeedback}</p>
      </section>
    );
  const count = result?.wrongLineIds?.length ?? 0;
  return (
    <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong" aria-live="polite">
      <h2 className="mb-2 text-h2 text-warn">
        ⚠ Hampir!{' '}
        {item.format === 'classify_sign' ? `Cek garis bertanda ⚠ (${count}).` : 'Cek lagi.'}
      </h2>
      <p>{misconception?.feedback ?? fallback[item.format]}</p>
      {misconception && <p className="mt-1 font-bold">{misconception.fix}</p>}
      {item.format === 'classify_sign' && (
        <p className="mt-1 text-small text-muted">Ketuk garis bertanda ⚠ untuk memindahkannya.</p>
      )}
    </section>
  );
}

const slopeText = (a: { num: number; den: number } | null | undefined) =>
  format(a == null ? 'undefined_slope' : fraction(a.num, a.den));

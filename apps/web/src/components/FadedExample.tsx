// Contoh bertahap (fading): sebagian langkah dikosongkan, siswa mengisinya (F-17, TW-7).
// Kotak isian berada di dalam baris yang sama (kontiguitas, design.md §4.7).
import { Fragment, useState } from 'react';
import type { FadedExampleStep } from '@gradika/shared';
import { equals, parseSlope } from '../engine/fraction';
import { logEvent } from '../offline/db';
import { Button } from './Button';
import { CoordinatePlane } from './CoordinatePlane';
import { TwoPane } from './TwoPane';

interface Props {
  step: FadedExampleStep;
  stage: 'F1' | 'F2';
  onDone: () => void;
}

export function FadedExample({ step, stage, onDone }: Props) {
  const [values, setValues] = useState<string[]>(() => step.blanks.map(() => ''));
  const [wrong, setWrong] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [attempt, setAttempt] = useState(1);

  // Peta baris → indeks isian pertama di baris itu.
  let counter = 0;
  const rows = step.lines.map((line) => {
    const parts = line.split('{{blank}}');
    const start = counter;
    counter += parts.length - 1;
    return { parts, start };
  });

  const check = () => {
    const firstWrong = step.blanks.findIndex((b, i) => {
      const got = parseSlope(values[i] ?? '');
      const want = parseSlope(b.answer);
      return got === null || want === null || !equals(got, want);
    });
    logEvent('attempt_submitted', {
      itemId: step.id,
      format: 'faded_example',
      stage,
      answer: values,
      correct: firstWrong === -1,
      attemptNo: attempt,
      wrongStepIndex: firstWrong === -1 ? null : firstWrong,
    });
    setAttempt((a) => a + 1);
    if (firstWrong === -1) {
      setWrong(null);
      setSolved(true);
    } else setWrong(firstWrong);
  };

  const rowOfWrong =
    wrong === null
      ? -1
      : rows.findIndex((r) => wrong >= r.start && wrong < r.start + r.parts.length - 1);

  return (
    <TwoPane
      left={
        <CoordinatePlane
          p1={step.points.p1}
          p2={step.points.p2}
          labels={['●', '■']}
          hideCoordinates={step.hideCoordinates}
          hideDeltaValues={!solved}
        />
      }
      right={
        <>
          <p className="text-small text-muted">Lengkapi kotak yang kosong.</p>
          <ol className="space-y-2">
            {rows.map((r, li) => (
              <li
                key={li}
                className={`flex flex-wrap items-center gap-1 rounded-btn bg-surface px-3 py-2 text-math ring-1 ring-mint-strong ${
                  li === rowOfWrong ? 'border-l-4 border-warn bg-lemon' : ''
                }`}
              >
                {r.parts.map((p, pi) => (
                  <Fragment key={pi}>
                    <span>{p}</span>
                    {pi < r.parts.length - 1 && (
                      <input
                        value={values[r.start + pi] ?? ''}
                        disabled={solved}
                        onChange={(e) =>
                          setValues((v) =>
                            v.map((x, k) => (k === r.start + pi ? e.target.value : x)),
                          )
                        }
                        className="min-h-touch w-20 rounded-btn border border-mint-strong bg-lemon px-2 text-center text-math"
                        aria-label={`Isian baris ${li + 1}`}
                        autoComplete="off"
                      />
                    )}
                  </Fragment>
                ))}
              </li>
            ))}
          </ol>

          {wrong !== null && (
            <p className="rounded-card bg-lemon p-3 ring-1 ring-lemon-strong" role="alert">
              ⚠ {step.blanks[wrong]?.feedback}
            </p>
          )}
          {solved && (
            <p className="rounded-card bg-mint p-3 ring-1 ring-mint-strong" aria-live="polite">
              <strong className="text-success">✓ Benar!</strong> Lihat garis Δx dan Δy di grafik.
            </p>
          )}

          <div className="flex-1" />
          {solved ? (
            <Button onClick={onDone}>Lanjut →</Button>
          ) : (
            <Button onClick={check} disabled={values.some((v) => v.trim() === '')}>
              Periksa
            </Button>
          )}
        </>
      }
    />
  );
}

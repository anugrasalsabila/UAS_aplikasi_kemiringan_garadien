// Umpan balik letak kesalahan (F-22, TW-7): langkah benar ✓, langkah keliru disorot.
import type { Misconception } from '@gradika/shared';

interface Props {
  steps: { label: string; value: string }[];
  wrongStepIndex: number | null;
  misconception?: Misconception;
}

export function ErrorLocator({ steps, wrongStepIndex, misconception }: Props) {
  const title =
    wrongStepIndex !== null
      ? `Hampir! Cek langkah ${wrongStepIndex + 1}.`
      : 'Hampir! Cek lagi jawabanmu.';
  return (
    <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong" aria-live="polite">
      <h2 className="mb-3 text-h2 text-warn">⚠ {title}</h2>
      <ol className="mb-3 space-y-1">
        {steps.map((s, i) => {
          const isWrong = i === wrongStepIndex;
          const isOk = wrongStepIndex !== null && i < wrongStepIndex;
          return (
            <li
              key={i}
              className={`flex items-center justify-between rounded-btn px-3 py-2 ${
                isWrong ? 'border-l-4 border-warn bg-surface font-bold' : 'bg-surface/60'
              }`}
            >
              <span>
                {i + 1}. {s.label} = {s.value || '…'}
              </span>
              <span aria-hidden>{isWrong ? '←' : isOk ? '✓' : ''}</span>
            </li>
          );
        })}
      </ol>
      <p>{misconception?.feedback ?? 'Hitung ulang Δy dan Δx, lalu bagi Δy dengan Δx.'}</p>
      {misconception && <p className="mt-1 font-bold">{misconception.fix}</p>}
    </section>
  );
}

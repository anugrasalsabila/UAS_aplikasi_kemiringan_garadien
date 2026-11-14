// Skala beban kognitif Paas 1–9 (F-30). Satu ketukan, tanpa tombol kirim.
interface Props {
  onRate: (rating: number) => void;
}

export function LoadRating({ onRate }: Props) {
  return (
    <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong" aria-labelledby="lr-q">
      <h2 id="lr-q" className="mb-3 text-h2">
        Seberapa berat kamu berpikir untuk soal tadi?
      </h2>
      <div className="grid grid-cols-9 gap-1">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onRate(n)}
            className="aspect-square min-h-touch rounded-full bg-surface text-body font-bold ring-1 ring-mint-strong transition hover:bg-mint-strong"
            aria-label={`${n} dari 9`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-small text-muted">
        <span>Sangat ringan</span>
        <span>Sangat berat</span>
      </div>
    </section>
  );
}

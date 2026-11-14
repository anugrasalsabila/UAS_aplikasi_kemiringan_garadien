// Kelompokkan tanda gradien (M2, F-20, indikator TW-3).
// Dua ketukan: pilih kartu garis, lalu pilih kelompok. Tanpa seret (lebih mudah di layar kecil).
import { useState } from 'react';
import type { SignBin, SignLine } from '@gradika/shared';

export const BINS: { id: SignBin; label: string; arrow: string }[] = [
  { id: 'positive', label: 'Positif', arrow: '↗' },
  { id: 'negative', label: 'Negatif', arrow: '↘' },
  { id: 'zero', label: 'Nol', arrow: '→' },
  { id: 'undefined', label: 'Tidak terdefinisi', arrow: '↑' },
];

interface Props {
  lines: SignLine[];
  placements: Partial<Record<string, SignBin>>;
  onChange: (p: Partial<Record<string, SignBin>>) => void;
  disabled?: boolean;
  /** Garis yang salah kelompok (disorot setelah diperiksa). */
  wrongIds?: string[];
  /** Tampilkan kelompok yang benar (setelah percobaan habis). */
  solution?: Record<string, SignBin>;
}

export function SignSorter({
  lines,
  placements,
  onChange,
  disabled,
  wrongIds = [],
  solution,
}: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const unplaced = lines.filter((l) => !placements[l.id]);

  const place = (bin: SignBin) => {
    if (!selected || disabled) return;
    onChange({ ...placements, [selected]: bin });
    setSelected(null);
  };

  const card = (l: SignLine) => {
    const wrong = wrongIds.includes(l.id);
    return (
      <button
        key={l.id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (placements[l.id]) {
            // Ketuk kartu yang sudah ditempatkan → kembalikan untuk dipindah.
            const next = { ...placements };
            delete next[l.id];
            onChange(next);
          }
          setSelected(l.id);
        }}
        aria-pressed={selected === l.id}
        aria-label={`Garis ${l.id}${wrong ? ', perlu dicek' : ''}`}
        className={`flex flex-col items-center rounded-btn bg-surface p-1 ring-2 transition ${
          selected === l.id ? 'ring-primary' : wrong ? 'ring-warn' : 'ring-mint-strong'
        }`}
      >
        <MiniLine line={l} />
        <span className="text-small font-bold">
          {l.id}
          {wrong ? ' ⚠' : ''}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-3">
      {unplaced.length > 0 && (
        <section aria-label="Garis yang belum dikelompokkan">
          <p className="mb-2 text-small text-muted">
            {selected ? `Garis ${selected} dipilih. Ketuk kelompoknya.` : 'Ketuk satu garis.'}
          </p>
          <div className="grid grid-cols-3 gap-2">{unplaced.map(card)}</div>
        </section>
      )}
      <div className="grid grid-cols-2 gap-2">
        {BINS.map((b) => {
          const inBin = lines.filter((l) => placements[l.id] === b.id);
          const correctHere = solution ? lines.filter((l) => solution[l.id] === b.id) : [];
          return (
            <section
              key={b.id}
              className={`min-h-28 rounded-card p-2 ring-1 ${
                selected ? 'bg-lemon ring-lemon-strong' : 'bg-mint ring-mint-strong'
              }`}
            >
              <button
                type="button"
                onClick={() => place(b.id)}
                disabled={!selected || disabled}
                className="mb-1 flex min-h-touch w-full items-center justify-center gap-1 rounded-btn bg-surface px-1 text-small font-bold ring-1 ring-mint-strong disabled:opacity-80"
              >
                <span aria-hidden>{b.arrow}</span> {b.label}
              </button>
              <div className="grid grid-cols-2 gap-1">{inBin.map(card)}</div>
              {solution && (
                <p className="mt-1 text-small text-muted">
                  Kunci: {correctHere.map((l) => l.id).join(', ') || '—'}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Gambar kecil sebuah garis tanpa angka (thumbnail kartu). */
function MiniLine({ line }: { line: SignLine }) {
  const S = 72;
  const R = 5;
  const toPx = ([x, y]: readonly [number, number]) => [
    S / 2 + (x * S) / (2 * R + 1),
    S / 2 - (y * S) / (2 * R + 1),
  ];
  const [x1, y1] = toPx(line.p1);
  const [x2, y2] = toPx(line.p2);
  // Perpanjang garis sampai tepi gambar.
  const dx = x2! - x1!;
  const dy = y2! - y1!;
  const k = S / Math.max(Math.abs(dx), Math.abs(dy), 1);
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="h-16 w-16" aria-hidden>
      <line x1={0} x2={S} y1={S / 2} y2={S / 2} className="stroke-axis" strokeWidth={1} />
      <line y1={0} y2={S} x1={S / 2} x2={S / 2} className="stroke-axis" strokeWidth={1} />
      <line
        x1={x1! - dx * k}
        y1={y1! - dy * k}
        x2={x2! + dx * k}
        y2={y2! + dy * k}
        className="stroke-line"
        strokeWidth={3}
      />
    </svg>
  );
}

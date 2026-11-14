// Pemandu isian Δy, Δx, m.
// - mode `two_point` (M4, F-16, TW-5): koordinat dipasangkan, ● titik 1, ■ titik 2.
// - mode `graph` (M3, TW-2): koordinat disembunyikan; siswa menghitung kotak dari ● ke ■.
import type { Point } from '@gradika/shared';

export interface GuideValues {
  dy: string;
  dx: string;
  m: string;
}

interface Props {
  mode?: 'two_point' | 'graph';
  labels: [string, string];
  p1: Point;
  p2: Point;
  values: GuideValues;
  onChange: (v: GuideValues) => void;
  disabled?: boolean;
  /** 0 = Δy, 1 = Δx, 2 = m */
  highlightStep: number | null;
}

const fmt = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);

export function TwoPointGuide({
  mode = 'two_point',
  labels,
  p1,
  p2,
  values,
  onChange,
  disabled,
  highlightStep,
}: Props) {
  const graph = mode === 'graph';
  const row = (
    i: number,
    label: string,
    colorClass: string,
    field: keyof GuideValues,
    hint: string,
  ) => (
    <label
      className={`flex items-center gap-2 rounded-btn px-2 py-1 ${
        highlightStep === i ? 'border-l-4 border-warn bg-lemon' : ''
      }`}
    >
      <span className={`w-10 shrink-0 text-math font-bold ${colorClass}`}>{label}</span>
      <span className="w-24 shrink-0 text-small text-muted">{hint}</span>
      <input
        inputMode="text"
        autoComplete="off"
        value={values[field]}
        disabled={disabled}
        onChange={(e) => onChange({ ...values, [field]: e.target.value })}
        className="min-h-touch w-full min-w-0 rounded-btn border border-mint-strong bg-surface px-3 text-math disabled:opacity-70"
        aria-label={`${label}, ${hint}`}
      />
    </label>
  );

  return (
    <section className="space-y-2 rounded-card bg-surface p-3 shadow-sm ring-1 ring-mint-strong">
      <p className="text-small">
        {graph ? (
          <>
            Hitung kotak dari ● {labels[0]} ke ■ {labels[1]}. Turun berarti negatif.
          </>
        ) : (
          <>
            ● Titik 1 = {labels[0]}({fmt(p1[0])}, {fmt(p1[1])}) &nbsp; ■ Titik 2 = {labels[1]}(
            {fmt(p2[0])}, {fmt(p2[1])})
          </>
        )}
      </p>
      {row(0, 'Δy', 'text-dy', 'dy', graph ? 'naik/turun' : 'y■ − y●')}
      {row(1, 'Δx', 'text-dx', 'dx', graph ? 'maju' : 'x■ − x●')}
      {row(2, 'm', 'text-text', 'm', 'Δy / Δx')}
    </section>
  );
}

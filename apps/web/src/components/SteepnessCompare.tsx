// Pembanding kecuraman (F-14, TW-2): dua ruas garis a & b pada satu bidang, label menempel di ujung.
// Tanpa angka koordinat dan tanpa segitiga Δ — siswa menghitung kotak sendiri.
import type { SignLine } from '@gradika/shared';

const SIZE = 320;
const RANGE = 6;

interface Props {
  lines: readonly [SignLine, SignLine];
  chosen: string | null;
  onChoose: (id: string) => void;
  disabled?: boolean;
  /** Setelah dinilai: tampilkan naik/maju tiap garis. */
  reveal?: boolean;
}

export function SteepnessCompare({ lines, chosen, onChoose, disabled, reveal }: Props) {
  const unit = SIZE / (RANGE * 2 + 1);
  // Kedua garis dimulai dari kiri bawah agar perbandingannya adil.
  const origin = { x: unit * 1.5, y: SIZE - unit * 1.5 };
  const toPx = ([x, y]: readonly [number, number]) => [origin.x + x * unit, origin.y - y * unit];
  const ticks = Array.from({ length: RANGE * 2 + 2 }, (_, i) => i);
  const cls = ['stroke-line', 'stroke-line-2'] as const;
  const fill = ['fill-line', 'fill-line-2'] as const;

  return (
    <>
      <figure className="rounded-card bg-surface p-2 shadow-sm ring-1 ring-mint-strong">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Dua garis, a dan b, dimulai dari titik yang sama. ${
            reveal
              ? lines
                  .map((l) => `Garis ${l.id} naik ${l.p2[1] - l.p1[1]}, maju ${l.p2[0] - l.p1[0]}.`)
                  .join(' ')
              : 'Hitung kotak naik dan maju setiap garis.'
          }`}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={origin.x + (t - 1) * unit}
                x2={origin.x + (t - 1) * unit}
                y1={0}
                y2={SIZE}
                className="stroke-grid"
              />
              <line
                y1={origin.y - (t - 1) * unit}
                y2={origin.y - (t - 1) * unit}
                x1={0}
                x2={SIZE}
                className="stroke-grid"
              />
            </g>
          ))}
          {lines.map((l, i) => {
            const [x1, y1] = toPx(l.p1);
            const [x2, y2] = toPx(l.p2);
            return (
              <g key={l.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={cls[i]}
                  strokeWidth={chosen === l.id ? 6 : 4}
                  strokeLinecap="round"
                />
                <circle cx={x2} cy={y2} r={5} className={fill[i]} />
                <text x={x2! + 8} y={y2! + 5} className={`${fill[i]} text-[18px] font-bold`}>
                  {l.id}
                </text>
                {reveal && (
                  <text x={x2! + 8} y={y2! + 22} className="fill-muted text-[11px]">
                    naik {l.p2[1] - l.p1[1]}, maju {l.p2[0] - l.p1[0]}
                  </text>
                )}
              </g>
            );
          })}
          <circle
            cx={origin.x}
            cy={origin.y}
            r={5}
            className="fill-lemon-strong stroke-text"
            strokeWidth={2}
          />
        </svg>
      </figure>
      <div
        className="grid grid-cols-2 gap-2"
        role="radiogroup"
        aria-label="Pilih garis yang lebih curam"
      >
        {lines.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={chosen === l.id}
            disabled={disabled}
            onClick={() => onChoose(l.id)}
            className={`min-h-touch rounded-btn text-h2 ring-2 ${
              chosen === l.id ? 'bg-lemon-strong ring-primary' : 'bg-surface ring-mint-strong'
            }`}
          >
            Garis {l.id}
          </button>
        ))}
      </div>
    </>
  );
}

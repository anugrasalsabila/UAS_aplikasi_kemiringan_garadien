// Gambar konteks tugas literasi & soal tes ("gambar dulu" TW-6). Benda: 3D (Object3D); grafik: tetap 2D.
// Sisi mendatar = warna Δx (biru), sisi tegak = warna Δy (oranye), label menempel (aturan 5 & 6).
import type { ContextFigure as Figure } from '@gradika/shared';
import { Object3D } from './Object3D';

const W = 320;
const H = 170;

export function ContextFigure({ figure }: { figure: Figure }) {
  return (
    <figure className="rounded-card bg-surface p-2 shadow-sm ring-1 ring-mint-strong">
      {figure.kind === 'triangle' ? <Object3D f={figure} /> : <TwoPoints f={figure} />}
    </figure>
  );
}

function TwoPoints({ f }: { f: Extract<Figure, { kind: 'two_points' }> }) {
  const left = 40;
  const bottom = H - 30;
  const maxX = Math.max(f.p1[0], f.p2[0]) * 1.5;
  const maxY = Math.max(f.p1[1], f.p2[1]) * 1.3;
  const toPx = ([x, y]: readonly [number, number]) => [
    left + (x / maxX) * (W - left - 20),
    bottom - (y / maxY) * (bottom - 16),
  ];
  const [ax, ay] = toPx(f.p1);
  const [bx, by] = toPx(f.p2);
  const k = 0.6;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={`Grafik ${f.yLabel} terhadap ${f.xLabel}: ${f.p1Label}, ${f.p2Label}.`}
    >
      <line
        x1={left}
        y1={bottom}
        x2={W - 10}
        y2={bottom}
        className="stroke-axis"
        strokeWidth={1.5}
      />
      <line x1={left} y1={bottom} x2={left} y2={8} className="stroke-axis" strokeWidth={1.5} />
      <text x={W - 10} y={bottom + 18} textAnchor="end" className="fill-muted text-[12px]">
        {f.xLabel}
      </text>
      <text x={left + 6} y={14} className="fill-muted text-[12px]">
        {f.yLabel}
      </text>
      <line
        x1={ax! - (bx! - ax!) * k}
        y1={ay! - (by! - ay!) * k}
        x2={bx! + (bx! - ax!) * k}
        y2={by! + (by! - ay!) * k}
        className="stroke-line"
        strokeWidth={3}
      />
      {[
        [ax!, ay!, f.p1Label],
        [bx!, by!, f.p2Label],
      ].map(([x, y, label], i) => (
        <g key={i}>
          {i === 0 ? (
            <circle
              cx={x as number}
              cy={y as number}
              r={6}
              className="fill-lemon-strong stroke-text"
              strokeWidth={2}
            />
          ) : (
            <rect
              x={(x as number) - 6}
              y={(y as number) - 6}
              width={12}
              height={12}
              className="fill-lemon-strong stroke-text"
              strokeWidth={2}
            />
          )}
          <text
            x={(x as number) + 10}
            y={(y as number) + (i === 0 ? 18 : -10)}
            className="fill-text text-[12px] font-bold"
            paintOrder="stroke"
            stroke="rgb(var(--surface))"
            strokeWidth={3}
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

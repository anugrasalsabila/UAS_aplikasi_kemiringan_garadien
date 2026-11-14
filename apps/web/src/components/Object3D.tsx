// Ilustrasi konteks 3D (keputusan pemilik proyek, 13 Nov 2026): proyeksi miring (cabinet/oblique).
// Sisi DEPAN digambar tanpa distorsi → perbandingan naik : mendatar tetap benar (aman untuk gradien).
// Kedalaman hanya memberi kesan 3D. Sisi mendatar = warna Δx, sisi tegak = warna Δy, label menempel.
// Gambar statis (tanpa animasi) → ringan untuk HP ber-RAM kecil.
import type { ContextFigure } from '@gradika/shared';

type TriangleFigure = Extract<ContextFigure, { kind: 'triangle' }>;
type P = [number, number];

const W = 320;
const H = 190;

export function Object3D({ f }: { f: TriangleFigure }) {
  const object = f.object ?? 'wedge';

  // 1) Bangun bentuk sisi depan dalam satuan dunia (x ke kanan, y ke atas).
  // Tangga `oneStep`: rise/run adalah ukuran SATU anak tangga; digambar 4 anak tangga.
  const STEPS = 4;
  const k = object === 'stairs' && f.oneStep ? STEPS : 1;
  const r = f.rise * k;
  const u = f.run * k;
  let front: P[];
  let slopeFrom: P; // ujung bawah/kiri garis miring yang diukur
  let slopeTo: P; // ujung lain garis miring
  switch (object) {
    case 'slide': // tinggi di kiri, turun ke kanan
      front = [
        [0, 0],
        [u, 0],
        [0, r],
      ];
      slopeFrom = [0, r];
      slopeTo = [u, 0];
      break;
    case 'roof': // pelana: sisi kiri yang diukur, puncak di tengah
      front = [
        [0, 0],
        [2 * u, 0],
        [u, r],
      ];
      slopeFrom = [0, 0];
      slopeTo = [u, r];
      break;
    case 'stairs': {
      const n = STEPS;
      front = [[0, 0]];
      for (let i = 0; i < n; i++) {
        front.push([(u * i) / n, (r * (i + 1)) / n]);
        front.push([(u * (i + 1)) / n, (r * (i + 1)) / n]);
      }
      front.push([u, 0]);
      slopeFrom = [0, 0];
      slopeTo = [u, r];
      break;
    }
    case 'cable':
      front = [];
      slopeFrom = [0, r];
      slopeTo = [u, 0];
      break;
    default: // wedge: naik ke kanan
      front = [
        [0, 0],
        [u, 0],
        [u, r],
      ];
      slopeFrom = [0, 0];
      slopeTo = [u, r];
  }

  // 2) Skala seragam (perbandingan naik : mendatar dijaga).
  const width = object === 'roof' ? 2 * u : u;
  const pad = { l: 34, r: 70, t: 30, b: 40 };
  const depthPx = 34;
  const s = Math.min(
    (W - pad.l - pad.r - depthPx) / width,
    (H - pad.t - pad.b - depthPx * 0.6) / Math.max(r, 1e-9),
  );
  const base = { x: pad.l, y: H - pad.b };
  const px = ([x, y]: P): P => [base.x + x * s, base.y - y * s];
  const d: P = [depthPx, -depthPx * 0.6]; // arah kedalaman (ke kanan-atas)
  const back = (p: P): P => [p[0] + d[0], p[1] + d[1]];
  const pts = (arr: P[]) => arr.map((p) => p.join(',')).join(' ');

  const f2 = front.map(px);
  const faces = f2.map((p, i) => {
    const q = f2[(i + 1) % f2.length]!;
    return [p, q, back(q), back(p)] as P[];
  });

  const [ax, ay] = px(slopeFrom);
  const [bx, by] = px(slopeTo);
  // Segitiga Δ di sisi depan: mendatar di bawah, tegak di ujung kanan.
  // Tangga `oneStep`: segitiga Δ hanya pada anak tangga pertama.
  const deltaFrom: P = k > 1 ? [0, 0] : slopeFrom;
  const deltaTo: P = k > 1 ? [f.run, f.rise] : slopeTo;
  const low = deltaFrom[1] <= deltaTo[1] ? deltaFrom : deltaTo;
  const high = low === deltaFrom ? deltaTo : deltaFrom;
  const corner = px([high[0], low[1]]);
  const [lx, ly] = px(low);
  const [hx, hy] = px(high);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={`Gambar 3D ${f.name}${f.riseLabel ? `, tinggi ${f.riseLabel}` : ''}${
        f.runLabel && f.runLabel !== '?' ? `, mendatar ${f.runLabel}` : ''
      }${f.pointLabels ? `, titik ${f.pointLabels[0]} dan ${f.pointLabels[1]}` : ''}.`}
    >
      {/* Lantai */}
      <polygon
        points={pts([
          [base.x - 16, base.y],
          [W - pad.r + 30, base.y],
          [W - pad.r + 30 + d[0], base.y + d[1]],
          [base.x - 16 + d[0], base.y + d[1]],
        ])}
        className="fill-grid"
      />

      {object === 'cable' ? (
        <>
          {/* Dua tiang balok + tali */}
          <Post x={ax} top={ay} bottom={base.y} d={d} />
          <Post x={bx} top={by} bottom={base.y} d={d} />
          <line
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            className="stroke-line"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <line
            x1={ax + d[0] * 0.5}
            y1={ay + d[1] * 0.5}
            x2={bx + d[0] * 0.5}
            y2={by + d[1] * 0.5}
            className="stroke-line-2"
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />
        </>
      ) : (
        <>
          {/* Sisi belakang, sisi samping, lalu sisi depan (paling dekat) */}
          <polygon points={pts(f2.map(back))} className="fill-mint-strong" />
          {faces.map((q, i) => (
            <polygon
              key={i}
              points={pts(q)}
              className={i % 2 ? 'fill-lemon-strong' : 'fill-mint-strong'}
              stroke="rgb(var(--text) / 0.35)"
              strokeWidth={1}
            />
          ))}
          <polygon
            points={pts(f2)}
            className="fill-lemon"
            stroke="rgb(var(--text) / 0.6)"
            strokeWidth={1.5}
          />
          <line
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            className="stroke-line"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Δx (mendatar) & Δy (tegak) pada sisi depan — hanya bila labelnya diberikan */}
      {f.runLabel && (
        <g>
          <line
            x1={lx}
            y1={ly}
            x2={corner[0]}
            y2={corner[1]}
            className="stroke-dx"
            strokeWidth={3}
            strokeDasharray="6 4"
          />
          <text
            x={(lx + corner[0]) / 2}
            y={ly + 22}
            textAnchor="middle"
            className="fill-dx text-[14px] font-bold"
          >
            mendatar {f.runLabel}
          </text>
        </g>
      )}
      {f.riseLabel && (
        <g>
          <line
            x1={corner[0]}
            y1={corner[1]}
            x2={hx}
            y2={hy}
            className="stroke-dy"
            strokeWidth={3}
            strokeDasharray="6 4"
          />
          <text
            x={corner[0] + d[0] + 8}
            y={(corner[1] + hy) / 2 + 5}
            className="fill-dy text-[14px] font-bold"
          >
            {f.riseLabel}
          </text>
        </g>
      )}

      {/* Nama benda menempel pada garis miring */}
      <text
        x={(ax + bx) / 2 - 6}
        y={(ay + by) / 2 - 12}
        textAnchor="middle"
        className="fill-line text-[13px] font-bold"
        paintOrder="stroke"
        stroke="rgb(var(--surface))"
        strokeWidth={3}
      >
        {f.name}
      </text>

      {/* Titik untuk soal koordinat */}
      {f.pointLabels &&
        [
          [ax, ay, f.pointLabels[0]],
          [bx, by, f.pointLabels[1]],
        ].map(([x, y, label], i) => (
          <g key={i}>
            <circle
              cx={x as number}
              cy={y as number}
              r={5}
              className="fill-surface stroke-text"
              strokeWidth={2}
            />
            <text
              x={(x as number) + (i === 0 ? -10 : 8)}
              y={(y as number) - 8}
              textAnchor={i === 0 ? 'end' : 'start'}
              className="fill-text text-[14px] font-bold"
              paintOrder="stroke"
              stroke="rgb(var(--surface))"
              strokeWidth={3}
            >
              {label as string}
            </text>
          </g>
        ))}
    </svg>
  );
}

/** Tiang balok 3D sederhana (flying fox). */
function Post({ x, top, bottom, d }: { x: number; top: number; bottom: number; d: P }) {
  const w = 10;
  const front: P[] = [
    [x - w / 2, bottom],
    [x + w / 2, bottom],
    [x + w / 2, top],
    [x - w / 2, top],
  ];
  const side: P[] = [
    [x + w / 2, bottom],
    [x + w / 2 + d[0] * 0.4, bottom + d[1] * 0.4],
    [x + w / 2 + d[0] * 0.4, top + d[1] * 0.4],
    [x + w / 2, top],
  ];
  const cap: P[] = [
    [x - w / 2, top],
    [x + w / 2, top],
    [x + w / 2 + d[0] * 0.4, top + d[1] * 0.4],
    [x - w / 2 + d[0] * 0.4, top + d[1] * 0.4],
  ];
  const pts = (arr: P[]) => arr.map((p) => p.join(',')).join(' ');
  return (
    <g>
      <polygon points={pts(side)} className="fill-mint-strong" />
      <polygon points={pts(cap)} className="fill-lemon-strong" />
      <polygon
        points={pts(front)}
        className="fill-lemon"
        stroke="rgb(var(--text) / 0.6)"
        strokeWidth={1}
      />
    </g>
  );
}

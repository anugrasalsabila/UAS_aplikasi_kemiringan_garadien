// Bidang koordinat interaktif (F-12, design.md §4.1).
// Label menempel pada objek, Δx biru & Δy oranye, titik bisa digeser & menempel ke kisi.
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Point } from '@gradika/shared';
import { clampToGrid, delta } from '../engine/geometry';

interface Props {
  p1: Point;
  p2: Point;
  onChange?: (p1: Point, p2: Point) => void;
  /** Rentang kisi, bawaan −6…6. */
  range?: number;
  /**
   * `true` = tampilkan Δx & Δy penuh. Objek = panjang yang sudah "tumbuh" (0..1) untuk animasi
   * menghitung kotak; label angka muncul saat panjangnya penuh.
   */
  showDelta?: boolean | { dx: number; dy: number };
  /** Sembunyikan angka koordinat pada label titik (siswa menghitung kotak sendiri). */
  hideCoordinates?: boolean;
  /** Tampilkan garis Δx/Δy dengan label "Δx"/"Δy" saja, tanpa angka. */
  hideDeltaValues?: boolean;
  /** Sembunyikan label Δx/Δy sama sekali (M0: istilah Δ belum diperkenalkan). */
  hideDeltaLabels?: boolean;
  /** Jangan gambar garis melalui kedua titik. */
  hideLine?: boolean;
  /** Hanya satu titik (p1) tanpa garis dan tanpa Δ — untuk soal meletakkan titik (M0). */
  pointOnly?: boolean;
  labels?: [string, string];
  draggable?: boolean;
  /** Elemen SVG tambahan dalam koordinat kisi (dipanggil dengan fungsi konversi). */
  overlay?: (toPx: (p: Point) => [number, number]) => ReactNode;
  showPoints?: boolean;
  ariaLabel?: string;
  /** Ketuk kisi untuk menaruh titik (lebih mudah daripada menyeret di layar kecil). */
  onPlaneTap?: (p: Point) => void;
  /** Denyut lingkaran di sekitar titik (0..1) — animasi "perkenalan titik". */
  pulse?: number;
}

const SIZE = 320;

export function CoordinatePlane({
  p1,
  p2,
  onChange,
  range: baseRange = 6,
  showDelta = true,
  hideCoordinates = false,
  hideDeltaValues = false,
  hideDeltaLabels = false,
  hideLine = false,
  pointOnly = false,
  labels = ['A', 'B'],
  draggable = false,
  overlay,
  showPoints = true,
  ariaLabel,
  onPlaneTap,
  pulse,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<0 | 1 | null>(null);
  // Grafik yang tidak bisa digeser melebar otomatis bila ada titik di luar kisi (mis. B(2, −7)),
  // agar kedua titik selalu terlihat. Grafik interaktif tetap memakai kisi tetap.
  const fixed = !draggable && !onChange && !onPlaneTap;
  const range = fixed
    ? Math.max(baseRange, Math.ceil(Math.max(...p1.map(Math.abs), ...p2.map(Math.abs))) + 1)
    : baseRange;
  const unit = SIZE / (range * 2 + 1);
  const toPx = ([x, y]: Point): [number, number] => [SIZE / 2 + x * unit, SIZE / 2 - y * unit];

  const fromEvent = (e: PointerEvent): Point => {
    const rect = svgRef.current!.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * SIZE;
    const sy = ((e.clientY - rect.top) / rect.height) * SIZE;
    return [
      clampToGrid((sx - SIZE / 2) / unit, -range, range),
      clampToGrid((SIZE / 2 - sy) / unit, -range, range),
    ];
  };

  const move = (which: 0 | 1, p: Point) => {
    if (!onChange) return;
    if (which === 0) onChange(p, p2);
    else onChange(p1, p);
  };

  const onKey = (which: 0 | 1) => (e: KeyboardEvent) => {
    const cur = which === 0 ? p1 : p2;
    const d: Record<string, Point> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const step = d[e.key];
    if (!step) return;
    e.preventDefault();
    move(which, [
      clampToGrid(cur[0] + step[0], -range, range),
      clampToGrid(cur[1] + step[1], -range, range),
    ]);
  };

  const { dx, dy } = delta(p1, p2);
  const [x1, y1] = toPx(p1);
  const [x2, y2] = toPx(p2);
  const ticks = Array.from({ length: range * 2 + 1 }, (_, i) => i - range);
  const description =
    ariaLabel ??
    (hideCoordinates
      ? `Garis melalui titik ${labels[0]} dan titik ${labels[1]} pada kisi.`
      : `Garis melalui ${labels[0]}(${p1[0]}, ${p1[1]}) dan ${labels[1]}(${p2[0]}, ${p2[1]}). ` +
        `Naik ${dy}, maju ${dx}.`);

  // Garis diperpanjang sampai tepi kisi agar terlihat seperti garis, bukan ruas.
  const extend = (): [number, number, number, number] => {
    if (dx === 0 && dy === 0) return [x1, y1, x2, y2];
    const k = (range * 4) / Math.max(Math.abs(dx), Math.abs(dy));
    const a = toPx([p1[0] - dx * k, p1[1] - dy * k]);
    const b = toPx([p2[0] + dx * k, p2[1] + dy * k]);
    return [a[0], a[1], b[0], b[1]];
  };
  const [lx1, ly1, lx2, ly2] = extend();
  const growDx = pointOnly ? 0 : showDelta === true ? 1 : showDelta === false ? 0 : showDelta.dx;
  const growDy = pointOnly ? 0 : showDelta === true ? 1 : showDelta === false ? 0 : showDelta.dy;

  return (
    <figure className="rounded-card bg-surface p-2 shadow-sm ring-1 ring-mint-strong">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-auto w-full touch-none select-none"
        role="img"
        aria-label={description}
        onPointerMove={(e) => dragging !== null && move(dragging, fromEvent(e))}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
        onPointerDown={(e) => onPlaneTap && dragging === null && onPlaneTap(fromEvent(e))}
      >
        <defs>
          <clipPath id="plane">
            <rect width={SIZE} height={SIZE} />
          </clipPath>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={toPx([t, 0])[0]}
              x2={toPx([t, 0])[0]}
              y1={0}
              y2={SIZE}
              className="stroke-grid"
              strokeWidth={1}
            />
            <line
              y1={toPx([0, t])[1]}
              y2={toPx([0, t])[1]}
              x1={0}
              x2={SIZE}
              className="stroke-grid"
              strokeWidth={1}
            />
          </g>
        ))}
        <line
          x1={0}
          x2={SIZE}
          y1={SIZE / 2}
          y2={SIZE / 2}
          className="stroke-axis"
          strokeWidth={1.5}
        />
        <line
          y1={0}
          y2={SIZE}
          x1={SIZE / 2}
          x2={SIZE / 2}
          className="stroke-axis"
          strokeWidth={1.5}
        />
        <text x={SIZE - 10} y={SIZE / 2 - 6} className="fill-muted text-[12px]">
          x
        </text>
        <text x={SIZE / 2 + 6} y={12} className="fill-muted text-[12px]">
          y
        </text>
        {ticks
          .filter((t) => t !== 0 && t % 2 === 0)
          .map((t) => (
            <g key={`n${t}`} className="fill-muted text-[10px]">
              <text x={toPx([t, 0])[0] - 3} y={SIZE / 2 + 13}>
                {t}
              </text>
              <text x={SIZE / 2 + 4} y={toPx([0, t])[1] + 4}>
                {t}
              </text>
            </g>
          ))}

        {!hideLine && !pointOnly && (
          <g clipPath="url(#plane)">
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} className="stroke-line" strokeWidth={3} />
          </g>
        )}

        {growDx > 0 && dx !== 0 && (
          <g>
            {/* Δx: mendatar, biru, putus-putus */}
            <line
              x1={x1}
              y1={y1}
              x2={x1 + (x2 - x1) * growDx}
              y2={y1}
              className="stroke-dx"
              strokeWidth={3}
              strokeDasharray="6 4"
            />
            {growDx >= 1 && !hideDeltaLabels && (
              <text
                x={(x1 + x2) / 2}
                y={y1 + (dy >= 0 ? 18 : -8)}
                textAnchor="middle"
                className="fill-dx text-[13px] font-bold"
              >
                {hideDeltaValues ? 'Δx' : `Δx = ${dx}`}
              </text>
            )}
          </g>
        )}
        {growDy > 0 && dy !== 0 && (
          <g>
            {/* Δy: tegak, oranye, putus-putus */}
            <line
              x1={x2}
              y1={y1}
              x2={x2}
              y2={y1 + (y2 - y1) * growDy}
              className="stroke-dy"
              strokeWidth={3}
              strokeDasharray="6 4"
            />
            {growDy >= 1 && !hideDeltaLabels && (
              <text
                x={x2 + (dx >= 0 ? 6 : -6)}
                y={(y1 + y2) / 2 + 4}
                textAnchor={dx >= 0 ? 'start' : 'end'}
                className="fill-dy text-[13px] font-bold"
              >
                {hideDeltaValues ? 'Δy' : `Δy = ${dy}`}
              </text>
            )}
          </g>
        )}

        {overlay?.(toPx)}

        {showPoints &&
          (pointOnly ? ([p1] as const) : ([p1, p2] as const)).map((p, i) => {
            const [cx, cy] = toPx(p);
            const which = i as 0 | 1;
            return (
              <g
                key={i}
                tabIndex={draggable ? 0 : -1}
                role={draggable ? 'slider' : undefined}
                aria-label={`Titik ${labels[i]} (${p[0]}, ${p[1]}). Geser dengan tombol panah.`}
                onKeyDown={draggable ? onKey(which) : undefined}
                onPointerDown={(e) => {
                  if (!draggable) return;
                  e.stopPropagation();
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDragging(which);
                }}
                className={draggable ? 'cursor-grab outline-none' : ''}
              >
                {pulse !== undefined && pulse < 1 && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={9 + pulse * 18}
                    className="fill-none stroke-primary"
                    strokeWidth={3}
                    opacity={1 - pulse}
                  />
                )}
                {/* Area sentuh 48 px */}
                {draggable && <circle cx={cx} cy={cy} r={18} className="fill-transparent" />}
                {i === 0 ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={7}
                    className="fill-lemon-strong stroke-text"
                    strokeWidth={2}
                  />
                ) : (
                  <rect
                    x={cx - 7}
                    y={cy - 7}
                    width={14}
                    height={14}
                    className="fill-lemon-strong stroke-text"
                    strokeWidth={2}
                  />
                )}
                <text
                  x={cx + 10}
                  y={cy - 10}
                  className="fill-text text-[12px] font-bold"
                  paintOrder="stroke"
                  stroke="rgb(var(--surface))"
                  strokeWidth={3}
                >
                  {hideCoordinates ? labels[i] : `${labels[i]}(${p[0]}, ${p[1]})`}
                </text>
              </g>
            );
          })}
      </svg>
    </figure>
  );
}

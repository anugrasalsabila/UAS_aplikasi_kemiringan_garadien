// Maskot "Gradi" — segitiga gradien yang ramah (keputusan pemilik proyek, 14 Nov 2026).
// Batasan (prd.md §5.1, agents.md §2.7): gambar DIAM, tanpa suara, dan HANYA di layar non-belajar
// (masuk, peta belajar, layar selesai, skor). Tidak pernah muncul di layar materi atau soal.
// Tidak memakai warna Δx/Δy (aturan 5) — warna itu khusus untuk perubahan mendatar/tegak.

import type { ReactNode } from 'react';

type Mood = 'hai' | 'senang' | 'semangat';

export function Mascot({ mood = 'senang', size = 96 }: { mood?: Mood; size?: number }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="Gradi, teman belajarmu"
      className="shrink-0"
    >
      {/* bayangan */}
      <ellipse cx="60" cy="108" rx="38" ry="5" className="fill-grid" />
      {/* badan: segitiga siku-siku (naik ke kanan) */}
      <path
        d="M16 98 L100 98 L100 30 Z"
        className="fill-mint-strong stroke-primary"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* mata */}
      {mood === 'semangat' ? (
        <>
          <path
            d="M66 70 q4 -6 8 0"
            className="stroke-text"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M82 70 q4 -6 8 0"
            className="stroke-text"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="70" cy="70" r="4" className="fill-text" />
          <circle cx="86" cy="70" r="4" className="fill-text" />
          <circle cx="71.5" cy="68.5" r="1.3" className="fill-surface" />
          <circle cx="87.5" cy="68.5" r="1.3" className="fill-surface" />
        </>
      )}
      {/* pipi */}
      <circle cx="64" cy="80" r="4" className="fill-lemon-strong" />
      <circle cx="93" cy="80" r="4" className="fill-lemon-strong" />
      {/* mulut */}
      <path
        d={mood === 'hai' ? 'M73 80 q5 5 10 0' : 'M71 79 q7 9 14 0'}
        className="stroke-text"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {/* tangan melambai / bintang kecil */}
      {mood === 'hai' && (
        <path
          d="M100 46 q14 -6 14 -18"
          className="stroke-primary"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood !== 'hai' && (
        <path
          d="M108 18 l2.5 5 5.5 .8 -4 3.9 .9 5.5 -4.9 -2.6 -4.9 2.6 .9 -5.5 -4 -3.9 5.5 -.8z"
          className="fill-lemon-strong stroke-primary"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}

/** Gelembung kata kecil di samping maskot. */
export function MascotSays({
  children,
  mood = 'senang',
  size = 72,
}: {
  children: ReactNode;
  mood?: Mood;
  size?: number;
}) {
  return (
    <div className="flex items-end gap-2">
      <Mascot mood={mood} size={size} />
      <div className="relative flex-1 rounded-card bg-surface p-3 shadow-sm ring-1 ring-mint-strong">
        {children}
      </div>
    </div>
  );
}

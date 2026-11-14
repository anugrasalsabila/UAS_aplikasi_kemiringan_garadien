// Tata letak responsif: di HP satu kolom (potret); di tablet/komputer lab dua kolom —
// gambar di kiri (tetap terlihat saat menggulir), teks & tombol di kanan (kontiguitas tetap dekat).
import type { ReactNode } from 'react';

export function TwoPane({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-4 md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start md:gap-8">
      <div className="flex flex-col gap-4 md:sticky md:top-24">{left}</div>
      <div className="flex flex-1 flex-col gap-4">{right}</div>
    </div>
  );
}

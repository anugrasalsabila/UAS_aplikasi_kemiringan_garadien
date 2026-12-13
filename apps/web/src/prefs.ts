// Preferensi kecil per perangkat (localStorage). Dibungkus try/catch: bila penyimpanan diblokir,
// aplikasi tetap berjalan dengan nilai bawaan.

const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* abaikan */
  }
};

/** "Kurangi gerak" (design.md §2.4): pilihan di Pengaturan, atau pengaturan sistem. */
export function reduceMotionPref(): boolean {
  return read('gk:reduceMotion') === '1';
}
export function setReduceMotionPref(on: boolean) {
  write('gk:reduceMotion', on ? '1' : '0');
}

/** F-10: modul terbuka berurutan; guru/peneliti dapat membuka semua (mode uji coba). */
export function unlockAllPref(): boolean {
  return read('gk:unlockAll') === '1';
}
export function setUnlockAllPref(on: boolean) {
  write('gk:unlockAll', on ? '1' : '0');
}

// ---------------------------------------------------------------- Suara (keputusan pemilik proyek, 27 Nov 2026)
// Efek suara singkat & narasi lewat tombol 🔊. Tidak ada musik latar; tidak berbunyi sebelum
// siswa menyentuh layar (audio/sfx.ts).

/** Efek suara benar/salah/selesai (bawaan: nyala). */
export function sfxPref(): boolean {
  return read('gk:sfx') !== '0';
}
export function setSfxPref(on: boolean) {
  write('gk:sfx', on ? '1' : '0');
}

/** Tombol "Dengarkan" (narasi teks) tampil (bawaan: nyala). */
export function narrationPref(): boolean {
  return read('gk:narration') !== '0';
}
export function setNarrationPref(on: boolean) {
  write('gk:narration', on ? '1' : '0');
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Volume 0–1 (bawaan 0,6). */
export function volumePref(): number {
  const v = Number(read('gk:volume'));
  return read('gk:volume') === null || Number.isNaN(v) ? 0.6 : clamp(v, 0, 1);
}
export function setVolumePref(v: number) {
  write('gk:volume', String(clamp(v, 0, 1)));
}

/** Kecepatan bicara narasi (0,7 lambat – 1,1 cepat; bawaan 0,9). */
export function speechRatePref(): number {
  const v = Number(read('gk:speechRate'));
  return read('gk:speechRate') === null || Number.isNaN(v) ? 0.9 : clamp(v, 0.7, 1.1);
}
export function setSpeechRatePref(v: number) {
  write('gk:speechRate', String(clamp(v, 0.7, 1.1)));
}

// ---------------------------------------------------------------- Asisten AI (diatur guru)

const buildEnv = import.meta.env as Record<string, string | undefined>;

/** Alamat server Asisten AI: diisi guru di Halaman guru, atau bawaan build (VITE_TUTOR_URL). */
export function tutorUrlPref(): string {
  return (read('gk:tutorUrl') ?? buildEnv.VITE_TUTOR_URL ?? '').trim();
}
export function setTutorUrlPref(url: string) {
  write('gk:tutorUrl', url.trim());
}
/** Kode kelas (opsional, harus sama dengan TUTOR_ACCESS_CODE di server). */
export function tutorCodePref(): string {
  return (read('gk:tutorCode') ?? buildEnv.VITE_TUTOR_CODE ?? '').trim();
}
export function setTutorCodePref(code: string) {
  write('gk:tutorCode', code.trim());
}

// ---------------------------------------------------------------- Supabase (pengumpulan data online)
// Diisi guru di Halaman guru, atau bawaan build: VITE_SUPABASE_URL, VITE_SUPABASE_KEY, VITE_CLASS_CODE.
// Kunci di sini adalah "publishable/anon key" (memang boleh ada di aplikasi), BUKAN secret/service key.

export function cloudUrlPref(): string {
  return (read('gk:cloudUrl') ?? buildEnv.VITE_SUPABASE_URL ?? '').trim();
}
export function cloudKeyPref(): string {
  return (read('gk:cloudKey') ?? buildEnv.VITE_SUPABASE_KEY ?? '').trim();
}
export function cloudClassPref(): string {
  return (read('gk:cloudClass') ?? buildEnv.VITE_CLASS_CODE ?? '').trim().toUpperCase();
}
export function setCloudPrefs(p: { url: string; key: string; classCode: string }) {
  write('gk:cloudUrl', p.url.trim());
  write('gk:cloudKey', p.key.trim());
  write('gk:cloudClass', p.classCode.trim().toUpperCase());
}

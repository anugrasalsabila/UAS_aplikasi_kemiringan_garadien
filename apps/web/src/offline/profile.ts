// Data diri siswa: nama, kelas, nomor absen, dan kode peserta.
// Disimpan di IndexedDB (tabel settings) dan ikut cadangan otomatis.
import type { StudentProfile } from '@gradika/shared';
import { getSetting, setSetting } from './db';

/** "VIII A" + 7 → "VIIIA-07". Dipakai bila guru tidak memberi kode khusus. */
export function codeFrom(className: string, absen: number): string {
  const k = className
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  return `${k}-${String(absen).padStart(2, '0')}`;
}

export interface ProfileErrors {
  name?: string;
  className?: string;
  absen?: string;
  researchCode?: string;
}

export function validateProfile(p: {
  name: string;
  className: string;
  absen: string;
  researchCode: string;
}): ProfileErrors {
  const e: ProfileErrors = {};
  const name = p.name.trim();
  if (name.length < 3) e.name = 'Tulis nama lengkapmu (minimal 3 huruf).';
  else if (name.length > 60) e.name = 'Nama terlalu panjang (maks. 60 huruf).';
  // Tanpa \p{L} (tidak didukung WebView lama): tolak angka & simbol, izinkan huruf apa pun.
  else if (/[0-9!@#$%^&*()_+=[\]{};:"\\|,<>/?~`]/.test(name))
    e.name = 'Nama hanya boleh berisi huruf.';
  if (!/^[A-Za-z0-9 .-]{1,12}$/.test(p.className.trim()))
    e.className = 'Tulis kelasmu, misalnya VIII A.';
  const n = Number(p.absen);
  if (!Number.isInteger(n) || n < 1 || n > 60) e.absen = 'Nomor absen 1–60.';
  if (p.researchCode.trim() && !/^[A-Za-z0-9-]{2,12}$/.test(p.researchCode.trim()))
    e.researchCode = 'Kode 2–12 huruf/angka tanpa spasi.';
  return e;
}

export async function getProfile(): Promise<StudentProfile | null> {
  const [name, className, absen, researchCode] = await Promise.all([
    getSetting('studentName'),
    getSetting('studentClass'),
    getSetting('studentAbsen'),
    getSetting('researchCode'),
  ]);
  if (!name || !className || !absen || !researchCode) return null;
  return { name, className, absen: Number(absen), researchCode };
}

export async function saveProfile(p: StudentProfile): Promise<void> {
  await setSetting('studentName', p.name.trim().replace(/\s+/g, ' '));
  await setSetting('studentClass', p.className.trim().toUpperCase());
  await setSetting('studentAbsen', String(p.absen));
  await setSetting('researchCode', p.researchCode.trim().toUpperCase());
}

/** Nama depan dengan huruf awal kapital: "INTAN ANUGRA" → "Intan". */
export const firstName = (p: StudentProfile | null) => {
  const w = p?.name.split(' ')[0] ?? '';
  return w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : '';
};

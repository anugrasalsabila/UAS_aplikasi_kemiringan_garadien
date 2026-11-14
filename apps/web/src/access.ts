// Akses yang dipandu guru (keputusan pemilik proyek, 13 Nov 2026): satu kata sandi masuk aplikasi.
// CATATAN: ini pengatur alur kelas, BUKAN pengaman data — aplikasi berjalan offline sehingga kata
// sandi tersimpan di dalam aplikasi. Data siswa tetap tidak berisi identitas (hanya kode peserta).
// Ganti saat build: VITE_STUDENT_PASSWORD=... VITE_TEACHER_PIN=... (lihat panduan-guru.md).

const env = import.meta.env as Record<string, string | undefined>;

export const STUDENT_PASSWORD = (env.VITE_STUDENT_PASSWORD ?? 'LERENG8').trim().toUpperCase();
export const TEACHER_PIN = (env.VITE_TEACHER_PIN ?? '1408').trim();

const norm = (s: string) => s.replace(/\s+/g, '').toUpperCase();

export const checkStudentPassword = (input: string) => norm(input) === norm(STUDENT_PASSWORD);
export const checkTeacherPin = (input: string) => input.trim() === TEACHER_PIN;

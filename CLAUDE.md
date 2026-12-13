@AGENTS.md

Catatan tambahan untuk Claude Code:
- Nama aplikasi: **GRADIKA**. Pemilik proyek adalah mahasiswa Pendidikan Matematika, bukan programmer. Jelaskan langkah teknis dalam Bahasa Indonesia sederhana.
- Lingkungan: Windows 10, PowerShell. Node.js, pnpm, Git, Docker Desktop (WSL2), JDK 17 (`JAVA_HOME`), dan Android SDK 34 (`ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk`) sudah terpasang.
- Distribusi: **APK offline** (Capacitor, `apps/web/android`) dan **versi lab** satu berkas HTML (`pnpm build:lab`). Hasil siap bagi disalin ke `rilis/`. Langkah build: [deployment.md](deployment.md) §4. Panduan kelas: [panduan-guru.md](panduan-guru.md).
- Docker tidak wajib untuk `apps/web`. Docker Desktop harus dibuka dulu sebelum `docker compose`; bila muncul galat `docker_engine`, lihat [deployment.md](deployment.md) §5.
- Tes: soal di `packages/content/assessments/` (format terstruktur, dinilai otomatis oleh `engine/research.ts`). Dokumen Word instrumen dibuat ulang dengan `pnpm instrument:docx`. Bila soal tes diubah, minta validasi ulang (agents.md §8).
- Status terbaru & format berkas tes: [architecture.md](architecture.md) §13.
- Angket siswa: `packages/content/surveys/angket-siswa.json` (aplikasi `/angket`, mesin `engine/survey.ts`); instrumen kertas & lembar validasi: `surveys/instrumen-kertas.json` → `pnpm forms:docx`.
- APK rilis ditandatangani `C:\Users\HOME\GRADIKA-kunci\gradika-rilis.jks` lewat `apps/web/android/keystore.properties` (tidak ikut Git). Jangan pernah membuat kunci baru untuk pembaruan — pakai kunci yang sama.
- Kerangka: `apps/web` (semua modul M0–M5; M0, M1, M3 lewat `features/lesson/ModuleLessonPage.tsx`; latihan memakai `features/practice/PracticeSession.tsx`; tes `features/assessment/`; akses `features/access/` + `access.ts`), `apps/api` (baru `/v1/health`), `packages/content`, `packages/shared`. Prisma/database belum dipasang.
- Supabase (opsional, pengumpulan data online): skema `supabase/migrations/`, klien `apps/web/src/cloud/` (REST mini, tanpa supabase-js), Halaman guru bagian 1b. Panduan pasang: [deployment.md](deployment.md) §7. Skema berubah → buat berkas migrasi baru, jangan ubah yang lama.
- pnpm 12 memakai `allowBuilds` di `pnpm-workspace.yaml` untuk mengizinkan skrip instalasi paket.

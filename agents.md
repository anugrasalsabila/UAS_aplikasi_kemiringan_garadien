# AGENTS.md — Panduan untuk Agen AI & Kontributor

Berkas ini ditujukan untuk asisten koding AI (Claude Code, Copilot, Cursor, dll.) dan kontributor manusia yang bekerja di repositori GRADIKA. Baca berkas ini sebelum mengubah kode atau konten.

## 1. Konteks Proyek

- **Apa:** **GRADIKA** — aplikasi Android **offline** (React dibundel ke APK dengan Capacitor, minimal Android 5.1) + versi lab satu berkas HTML, untuk belajar **pengertian kemiringan (gradien)** garis lurus, siswa SMP kelas VIII. Data dikumpulkan lewat ekspor berkas. Lihat [panduan-guru.md](panduan-guru.md).
- **Untuk apa:** meningkatkan **literasi matematis** sambil **mengelola beban kognitif** siswa.
- **Siapa pengguna:** siswa 13–14 tahun (ponsel Android murah, sinyal terbatas), guru, peneliti.
- **Dasar desain:** wawancara siswa S01 — temuan **TW-1 … TW-7** di [prd.md](prd.md) §2.2. Setiap fitur harus dapat ditelusuri ke temuan dan punya indikator uji ([prd.md](prd.md) §9).
- **Dokumen acuan:** [prd.md](prd.md) (apa & mengapa), [architecture.md](architecture.md) (bagaimana), [design.md](design.md) (tampilan & bahasa), [api.md](api.md) (kontrak API), [task.md](task.md) (rencana kerja), [content-guide.md](content-guide.md) (isi materi & soal), [research-plan.md](research-plan.md) (instrumen & analisis), [testing.md](testing.md) (rencana uji), [privacy.md](privacy.md) (data anak), [deployment.md](deployment.md) (instalasi, deploy, APK).

## 2. Aturan Wajib (Jangan Dilanggar)

Aturan ini berasal dari temuan wawancara dan prinsip pengelolaan beban kognitif. Perubahan yang melanggarnya harus ditolak, meskipun diminta, kecuali [prd.md](prd.md) diubah terlebih dahulu.

1. **Satu layar, satu ide.** Jangan menggabungkan dua konsep baru dalam satu layar atau langkah.
2. **Teks penjelasan ≤ 40 kata per layar; kalimat ≤ 15 kata.** Validator konten menegakkan ini — jangan menonaktifkannya.
3. **Tidak ada maju otomatis (TW-4).** Penjelasan, contoh, dan animasi tidak boleh pindah ke langkah berikutnya karena waktu. Setiap penjelasan bertahap dan animasi wajib memakai `PlaybackControls` (Jeda, Ulangi, Lanjut).
4. **Gambar dulu (TW-6).** Konsep baru dibuka dengan grafik, baru kemudian kata dan rumus.
5. **Warna Δx = `--dx` (biru), Δy = `--dy` (oranye)** di grafik maupun rumus. Jangan memakai warna lain untuk keduanya, jangan memakai kedua warna untuk hal lain. Titik 1/Titik 2 dibedakan dengan bentuk (● ■) dan indeks, bukan warna baru.
6. **Label menempel pada objek.** Jangan menambahkan legenda terpisah untuk grafik.
7. **Animasi hanya untuk menunjukkan arah atau perubahan.** Tidak ada musik latar, animasi hiasan, konfeti, maskot, atau gambar yang tidak membantu memahami. Setiap animasi punya versi "kurangi gerak".
   **Maskot "Gradi" & hiasan pastel** (keputusan pemilik proyek, 14 Nov 2026): gambar **diam**, tanpa suara, **hanya** di layar non-belajar (masuk, data diri, peta belajar, layar selesai, skor, angket selesai) dan di latar tepi layar lebar. **Tidak boleh** di layar materi, latihan, atau soal tes.
   **Suara** (keputusan pemilik proyek, 27 Nov 2026: "asal tidak berlebihan dan tidak mengganggu konsentrasi siswa"): hanya (a) efek suara pendek benar/salah/selesai (≤ 0,5 detik, nada lembut, bisa dimatikan) di **latihan**, dan (b) narasi teks lewat tombol 🔊 "Dengarkan" yang **tidak pernah diputar otomatis**. Tidak ada musik latar. Tidak ada bunyi sebelum interaksi pertama siswa. Tidak ada suara benar/salah atau narasi di Tes Awal/Akhir (instrumen tidak berubah). Pengaturan di Pengaturan → Suara.
   **Gambar 3D** hanya untuk ilustrasi konteks (ramp, atap, tangga, tali) memakai `Object3D` — proyeksi miring dengan sisi depan tanpa distorsi agar naik : mendatar tetap benar. **Bidang koordinat dan grafik tetap 2D.**
8. **Umpan balik salah menunjukkan letak kesalahan (TW-7):** sebut langkah yang keliru dan satu langkah perbaikan, bukan sekadar "Salah".
9. **Tanpa tekanan waktu & perbandingan sosial**: tidak ada penghitung waktu mundur, papan peringkat, atau "temanmu sudah selesai".
10. **Maksimal 5 soal per sesi latihan.**
11. **Data anak:** identitas siswa **hanya** nama lengkap, kelas, dan nomor absen (keputusan pemilik proyek, 14 Nov 2026) — jangan menambah email, nomor HP, foto, lokasi, atau identitas lain. Ekspor **penelitian** hanya memakai `researchCode` (anonim); nama hanya di berkas/rekap untuk guru.
12a. **Jawaban tidak boleh hilang:** setiap perubahan tes/progres/data diri harus tertangkap cadangan otomatis (`offline/backup.ts`). Jangan menulis data siswa di luar tabel Dexie yang dicadangkan.
12. **Offline-first:** setiap aksi siswa yang penting tersimpan di IndexedDB terlebih dahulu, baru disinkronkan. Jangan membuat fitur siswa yang gagal saat offline.
   **Pengecualian: Asisten AI** (keputusan pemilik proyek, 27 Nov 2026) boleh memerlukan jaringan karena fitur tambahan: saat offline/tidak tersambung tampil pesan ramah dan siswa tetap memakai 3 Petunjuk. Asisten AI **hanya** di latihan (tidak di Tes Awal/Akhir), memberi bantuan bertahap tanpa menyebut jawaban akhir, dan **hanya** menerima isi soal & isian siswa — tanpa nama, kelas, absen, atau kode peserta (skema `.strict()` di server). API KEY **hanya** di server (`apps/api/.env` atau secret Cloudflare), tidak pernah di aplikasi/Git.
13. **Bahasa:** semua teks yang dilihat pengguna dalam Bahasa Indonesia sederhana, menyapa siswa dengan "kamu". Kode, nama variabel, dan komentar teknis boleh berbahasa Inggris.
14. **Tes:** skor & pembahasan Tes Awal dan Tes Akhir hanya ditampilkan setelah Tes Akhir dikumpulkan. Jangan menampilkan kunci Tes Awal lebih awal (data N-gain jadi tidak sahih).
15. **Ringan untuk semua HP:** target build `es2017`/Chrome 61, tanpa efek blur/bayangan berat, tanpa pustaka besar baru, tanpa API web modern tanpa cadangan (contoh: `crypto.randomUUID` → `uuid()`).

## 3. Perintah Penting

```bash
pnpm install                       # pasang dependensi
docker compose up -d db            # jalankan PostgreSQL lokal
pnpm --filter api prisma migrate dev
pnpm dev                           # web (5173) + api (3000)
pnpm lint                          # ESLint + Prettier
pnpm test                          # Vitest (unit + integrasi)
pnpm content:validate              # validasi konten JSON & aturan beban kognitif
pnpm e2e                           # Playwright (emulasi ponsel 360×640)
pnpm build
pnpm build:lab                     # GRADIKA versi lab: apps/web/dist-lab/index.html (satu berkas)
pnpm build:apk                     # APK offline (Capacitor) — butuh JDK 17 & Android SDK
pnpm instrument:docx               # buat ulang dokumen Word instrumen tes dari assessments/*.json
```

Sebelum menyatakan pekerjaan selesai, jalankan: `pnpm lint && pnpm test && pnpm content:validate`.

## 4. Peta Kode

| Lokasi | Isi | Catatan |
|---|---|---|
| `apps/web/src/engine/` | Mesin adaptif, penilai jawaban, *timeline* animasi | **Fungsi murni**, tanpa React/IO. Wajib ada uji unit untuk setiap perubahan. |
| `apps/web/src/components/CoordinatePlane/` | Grafik interaktif SVG | Komponen paling kritis; < 100 ms per geseran. |
| `apps/web/src/components/PlaybackControls/` | Jeda / Ulangi / Lanjut | Dipakai semua penjelasan bertahap & animasi (Aturan 3). |
| `apps/web/src/features/` | Fitur per domain (`steepness/`, `direction/`, `two-point/`, `lesson/`, …) | Satu folder per fitur. |
| `apps/web/src/offline/` | Dexie & antrean sinkronisasi | Jangan memanggil API langsung dari fitur siswa; tulis event ke antrean. |
| `apps/web/src/cloud/`, `features/cloud/`, `supabase/migrations/` | Unggahan ke Supabase (klien REST mini, tanpa supabase-js) & halaman guru 1b | HP siswa hanya memanggil `gradika_upload`/`gradika_check_class`; jangan memberi `anon` hak tabel. Kunci di aplikasi **hanya** publishable/anon, tidak pernah secret/service_role. Perubahan skema = berkas migrasi baru + api.md §9b. |
| `apps/web/android/` | Proyek Android Capacitor (potret, ikon, layar pembuka) | Jangan menambah izin Android (lokasi, kamera, kontak). Setelah build `app`, jalankan `npx cap sync android`. |
| `apps/web/src/access.ts` | Kata sandi siswa & PIN guru | Pengatur alur kelas, bukan pengaman data. |
| `apps/api/src/tutor/` | Asisten AI: skema, instruksi model, penyedia (Groq/Claude), inti bersama | Dipakai server laptop (`app.ts`) **dan** Cloudflare Worker (`worker.ts`). Wajib uji (`tutor.test.ts`); jangan pernah memanggil AI tanpa API KEY asli (tidak ada koneksi palsu). |
| `apps/web/src/audio/` | Efek suara (Web Audio) & narasi (Web Speech / plugin TTS) | Tanpa berkas suara, tanpa musik. Tidak berbunyi sebelum interaksi pertama. |
| `apps/web/src/features/game/`, `engine/game.ts` | Permainan Tebak Tanda & Cocokkan Gradien | Ronde dibangkitkan fungsi murni berbenih (diuji 200 benih). Tanpa waktu, tanpa peringkat, 5 ronde. |
| `apps/web/src/features/progress/`, `engine/progress.ts` | Halaman Progres | **Jangan** menghitung `format: 'assessment'` (aturan 14). |
| `apps/web/src/features/tutor/` | Panel Asisten AI, klien, pengaturan guru | Hanya di `PracticeSession`; jangan dipasang di `features/assessment/`. |
| `apps/api/src/routes/` | Endpoint REST | Harus sesuai [api.md](api.md). Bila API berubah, perbarui api.md di commit yang sama. |
| `packages/content/` | Modul, soal, `misconceptions.json`, skema | Konten, bukan kode. |
| `packages/shared/` | Tipe bersama | Sumber tunggal tipe `Item`, `Attempt`, `Event`. |

## 5. Konvensi Koding

- TypeScript `strict`; hindari `any`.
- Komponen React berupa fungsi + hooks; nama file `PascalCase.tsx` untuk komponen, `camelCase.ts` untuk utilitas.
- Gaya hanya melalui token Tailwind dari [design.md](design.md) §2 — tidak ada kode warna mentah di komponen.
- Animasi memakai mesin *timeline* di `engine/` (keyframe diskret); jangan memakai `setTimeout`/`setInterval` untuk memindah langkah.
- Validasi masukan API dengan Zod; tipe diturunkan dari skema.
- Commit dengan format *Conventional Commits*: `feat:`, `fix:`, `content:`, `docs:`, `test:`, `refactor:`.
- Satu PR = satu tugas dari [task.md](task.md); sebutkan ID tugas (mis. `T-063`) dan kode temuan yang dijawab (mis. `TW-4`).

## 6. Menulis Konten (Modul & Soal)

1. Urutan tahap: `worked_example` → `faded_example` (1 kosong) → `faded_example` (2 kosong) → `practice` → `literacy_task`. Konsep baru dibuka dengan `explain`/`animation` bergambar.
2. Setiap soal `practice` wajib memiliki **3 petunjuk** (konsep → langkah pertama → contoh serupa) dan **minimal 1 miskonsepsi** dari `misconceptions.json`, lengkap dengan langkah yang disorot dan langkah perbaikan.
3. Soal dua titik wajib menyertakan `solutionSteps` agar `ErrorLocator` dapat menunjuk langkah yang keliru.
4. Setiap soal dan tugas literasi menandai `literacyProcess`: `reason`, `formulate`, `employ`, atau `interpret` (empat indikator kisi-kisi, lihat [research-plan.md](research-plan.md) §3). Panduan isi lengkap: [content-guide.md](content-guide.md).
5. Pakai kalimat pegangan yang sama di seluruh modul: "Baca garis dari kiri ke kanan" (tanda) dan "Titik yang di depan di atas, di depan juga di bawah" (urutan).
6. Konteks Indonesia yang realistis (rupiah, ojek daring, tangga rumah, ramp 1:12, atap rumah).
7. Matematika harus benar: periksa ulang setiap kunci, termasuk tanda negatif dan pecahan yang disederhanakan. Garis vertikal → gradien **tidak terdefinisi**; garis horizontal → gradien **0**. Urutan (y₂ − y₁)/(x₂ − x₁) dan (y₁ − y₂)/(x₁ − x₂) sama-sama benar; urutan campuran salah.
8. Soal pengelompokan tanda untuk indikator TW-3 harus memakai garis yang **belum pernah** muncul di materi.
9. Jalankan `pnpm content:validate`.

## 7. Data Penelitian

- Setiap interaksi di [api.md](api.md) §6 (jenis event) harus tetap tercatat, termasuk `playback_control` dan field `misconceptionId`, `wrongStepIndex`, `previousMisconceptionId`. Data ini menjadi indikator uji fitur; jangan menghapus atau mengganti nama tanpa memperbarui api.md dan skrip ekspor.
- Rating beban kognitif (`load_rated`) harus tetap satu ketukan dan tidak boleh dilewati secara diam-diam.
- Jangan mengubah rumus N-gain atau efisiensi tanpa persetujuan peneliti.
- Temuan wawancara di [prd.md](prd.md) §2.2 adalah data penelitian: jangan diubah redaksinya. Temuan siswa baru ditambahkan sebagai baris/variasi, bukan menimpa.

## 8. Yang Perlu Ditanyakan, Bukan Diasumsikan

Hentikan pekerjaan dan tanyakan kepada pemilik proyek bila:
- Perubahan bertentangan dengan Aturan Wajib §2.
- Fitur baru tidak dapat ditelusuri ke temuan (TW-x/A-x) atau tujuan (TP-x).
- Perlu menambah data pribadi baru, izin Android baru, atau layanan pihak ketiga yang menerima data siswa.
- Perlu mengubah instrumen asesmen (pretest/posttest) atau skala beban kognitif — ini instrumen penelitian.
- Kunci jawaban atau materi matematika meragukan.

## 9. Pengujian yang Diharapkan

| Area | Uji minimal |
|---|---|
| Mesin adaptif | Setiap baris tabel aturan di [architecture.md](architecture.md) §6.2 punya kasus uji. |
| Timeline & `PlaybackControls` | Jeda/Ulangi/Lanjut/goto; tidak ada perpindahan langkah tanpa aksi siswa; mode kurangi gerak; event `playback_control` tercatat. |
| Penilai jawaban | Pecahan setara, negatif, nol, tidak terdefinisi, masukan tidak valid, setiap miskonsepsi di katalog, `wrongStepIndex` benar, membedakan `inconsistent-order` vs `sign-direction`. |
| `TwoPointGuide` | Urutan A→B dan B→A sama-sama benar; urutan campuran terdeteksi. |
| `CoordinatePlane` | Snap ke kisi, Δx/Δy benar di semua kuadran, garis vertikal/horizontal, kendali keyboard. |
| Sinkronisasi | Event ganda, offline → online, batch > 100, event ditolak. |
| API | Otorisasi per peran (siswa tidak bisa melihat data kelas lain; guru hanya kelasnya). |

# Catatan Perubahan

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/). Versi dokumen/aplikasi memakai `MAJOR.MINOR.PATCH`.

## [Belum dirilis]

### Ditambahkan
- **Supabase (pengumpulan data online, opsional):** jawaban Tes Awal/Akhir, angket, dan catatan belajar terkirim otomatis saat HP online (dicoba saat dibuka, saat online lagi, tiap 5 menit, dan setelah *Kumpulkan*). Halaman guru → **1b**: sambungan perangkat, masuk akun guru, buat kelas, ambil jawaban & angket ke tabel Hasil, unduh catatan belajar kelas (CSV anonim), dan hapus data kelas. Status "terkirim" di layar selesai tes/angket dan di Pengaturan.
- `supabase/migrations/20261210000000_gradika_awal.sql`: tabel, Row Level Security, dan fungsi `gradika_upload`, `gradika_check_class`, `gradika_create_class`, `gradika_delete_class_data`.
- `apps/web/.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `VITE_CLASS_CODE`).
- Versi link (web) disamakan dengan APK: ikon layar utama = ikon adaptif APK (`public/icon-192.png`, `icon-512.png`); tombol 📤 Kirim berkas di browser HP membuka lembar **Bagikan** (Web Share API) seperti APK, dengan cadangan unduhan biasa.
- APK & versi lab dibuat ulang dari kode yang sama (11 Des 2026, kunci rilis yang sama). Versi lama disimpan sebagai `rilis/GRADIKA-2026-11-27.apk` dan `rilis/GRADIKA-lab-2026-11-27.html`.

### Diubah
- Isi berkas tes/angket dipindah ke `offline/files.ts` (dipakai unduhan & unggahan).
- deployment.md §7, api.md §9b, architecture.md ADR-8 & §13, privacy.md §2 & §4.2, panduan-guru.md §5, agents.md §4, task.md T-081.

## [1.1.0] — 2026-11-27

### Ditambahkan
- **Asisten AI** di latihan: bantuan bertahap (mulai → cek langkah → contoh serupa), tanpa jawaban akhir, maks. 5 per soal; server laptop (`pnpm tutor:server`) dan Cloudflare Worker (`pnpm tutor:deploy`); penyedia Groq (gratis) atau Claude lewat `.env`; halaman guru untuk alamat server & cek sambungan.
- **Suara**: efek pendek benar/salah/selesai (Web Audio) dan narasi 🔊 Dengarkan (Web Speech / TTS Android); Pengaturan → Suara (efek, narasi, volume, kecepatan).
- Event `tutor_opened`, `tutor_requested`, `tutor_responded`.
- **Permainan matematika**: Tebak Tanda (garis baru acak) & Cocokkan Gradien (letakkan titik B), 5 ronde, tanpa waktu/peringkat.
- **Progres belajarku**: modul, latihan, 4 indikator literasi matematis, permainan; skor tes tetap setelah Tes Akhir.
- Pemetaan fitur → IL/EL/GL (prd.md §5.1a).

### Diperbaiki
- Titik B(2, −7) (M4 soal 1) dan (4, 8) (contoh M4) sebelumnya berada di luar grafik; grafik kini melebar otomatis.

### Diubah
- agents.md aturan 7 & 12, prd.md §9, api.md §9a, privacy.md §4.1, deployment.md §6, panduan-guru.md §7a, research-plan.md (catatan validasi kisi-kisi dosen).

## [1.0.0] — 2026-11-14

### Ditambahkan
- **Angket siswa di aplikasi** (setelah Tes Akhir): 12 butir respons/kepraktisan (1–4) + 10 butir beban kognitif Leppink (0–10); tersimpan & dicadangkan; berkas `gradika-angket-<kode>.json`.
- Halaman guru: impor angket, rekap kepraktisan per aspek & kategori, rata-rata IL/EL/GL, ekspor CSV (guru & anonim).
- Dokumen Word: *Lembar Validasi Ahli Materi*, *Lembar Validasi Ahli Media*, *Angket Respons Siswa dan Guru* (`pnpm forms:docx`).
- **APK rilis 1.0.0** bertanda tangan kunci GRADIKA (v1 + v2, Android 5.1+).
- Proyek disimpan di Git.

## [0.3.0] — 2026-11-14

### Ditambahkan
- **Data diri siswa**: nama lengkap, kelas, nomor absen (+ kode peserta otomatis dari kelas & absen). Diisi sekali setelah kata sandi; tampil di halaman guru.
- **Jawaban tidak hilang**: cadangan otomatis berlapis (IndexedDB, localStorage, berkas internal APK, Documents/GRADIKA), pemulihan otomatis saat dibuka, simpan & pulihkan cadangan manual di Pengaturan.
- Salinan berkas jawaban tes otomatis disimpan ke Documents/GRADIKA saat dikumpulkan.
- Halaman guru: kolom nama/kelas/absen; ekspor **Rekap guru (dengan nama)** dan **Data penelitian (anonim)**.

### Diubah
- Aturan data anak (agents.md §2.11) & privacy.md: identitas terbatas nama, kelas, absen; surat persetujuan orang tua diperbarui.
- APK: izin penyimpanan hanya untuk Android 5–9 (maxSdkVersion 28) demi cadangan ke Documents.

## [0.2.0] — 2026-11-13 — GRADIKA

### Ditambahkan
- Nama aplikasi **GRADIKA** (GRADIen + matematiKA) — "Belajar Kemiringan Garis Langkah demi Langkah"; ikon & layar pembuka.
- **APK Android offline** (Capacitor, Android 5.1+, potret) untuk dibagikan langsung; ekspor berkas lewat lembar Bagikan.
- **Versi lab**: satu berkas HTML yang berjalan di Chrome/Edge tanpa internet.
- **Kata sandi masuk siswa** (dipandu guru) dan **PIN halaman guru**.
- **Tes terstruktur dinilai otomatis**; **Skor & Pembahasan** Tes Awal + Tes Akhir terbuka setelah Tes Akhir dikumpulkan.
- **Skor akhir** di setiap sesi latihan (percobaan pertama & setelah diperbaiki).
- **Ilustrasi 3D** (proyeksi miring yang menjaga perbandingan naik : mendatar) untuk ramp, papan, atap, tangga, seluncuran, flying fox.
- Halaman guru: ekspor **skor per butir** (CSV) untuk analisis validitas/reliabilitas.
- [panduan-guru.md](panduan-guru.md): kata sandi, rencana 3 pertemuan, pengumpulan data, masalah umum.

### Diubah
- Kompatibilitas HP lama/RAM kecil: target es2017/Chrome 61, huruf dibundel (tanpa internet), HashRouter, tanpa efek blur, cadangan `crypto.randomUUID`.
- Lencana "Offline" dihapus (aplikasi memang offline; mengurangi beban baca).
- Format berkas tes `gradika-tes-v2`.

## [0.1.0] — 2026-11-13

### Ditambahkan
- 2026-11-13 — Dokumen perencanaan: prd, architecture, design, api, task, agents, readme.
- 2026-11-13 — Temuan wawancara S01 (TW-1 … TW-7) dimasukkan ke prd.md; matriks temuan → fitur → indikator uji.
- 2026-11-13 — Kisi-kisi tes literasi matematis materi gradien (4 indikator, skor maks. 24).
- 2026-11-13 — Dokumen pendukung: content-guide, research-plan, testing, privacy, deployment, CLAUDE.md.

- 2026-11-13 — Kerangka aplikasi: monorepo pnpm, PWA React + Tailwind (tema hijau & kuning pastel), layar M1/M2/M4, mesin penilai/adaptif/timeline beserta uji, validator konten, API kesehatan.
- 2026-11-13 — Modul M3 Gradien dari Grafik: contoh beranimasi per langkah, contoh bertahap (1 dan 2 kotak kosong), eksplorasi "titik mana pun, gradiennya sama", 5 soal membaca grafik. Validator memeriksa isian contoh bertahap terhadap grafiknya.
- 2026-11-13 — M2 dilengkapi: 3 soal kelompokkan tanda gradien (`SignSorter`) memakai garis baru.
- 2026-11-13 — M0 Siap-siap: membaca titik, koordinat negatif (soal letakkan titik dengan ketuk/seret), pengurangan bilangan negatif di garis bilangan.
- 2026-11-13 — M5 Gradien di Sekitar Kita: 4 tugas literasi dengan Pemandu 4 Langkah dan gambar konteks.
- 2026-11-13 — Halaman modul umum (`ModuleLessonPage`) untuk M0 & M3; `PracticeSession` melayani 5 jenis soal; 3 miskonsepsi baru (`swap-xy`, `coordinate-sign`, `subtract-as-add`).
- 2026-11-13 — **Tes Awal & Tes Akhir** di aplikasi: kode peserta, satu soal per layar, draf tersimpan otomatis (offline), rating beban per soal, kumpulkan, unduh berkas jawaban.
- 2026-11-13 — **Soal posttest paralel** (jalur sepeda, tarif parkir, flying fox, tangga taman) + validator kesetaraan struktur; dokumen "Instrumen Pretest-Posttest Literasi Gradien.docx".
- 2026-11-13 — **Halaman Guru/Peneliti**: impor berkas, penilaian per tahap rubrik, nilai 0–100, N-gain + kategori, skor per indikator, efisiensi, ekspor CSV, sakelar buka semua modul.
- 2026-11-13 — **M1 lengkap**: eksplorasi, 2 contoh "naik untuk setiap maju 1", 3 soal bandingkan kecuraman berpengecoh (indikator TW-2).
- 2026-11-13 — Peta belajar menampilkan status modul (selesai/terbuka/terkunci) dan status tes; halaman Pengaturan (kode peserta, kurangi gerak, privasi, unduh catatan belajar).

### Diubah
- 2026-11-13 — Tugas M5-LT1 "Ramp Perpustakaan" diganti "Papan untuk Gerobak" agar tidak sama dengan konteks soal tes.
- 2026-11-13 — Eksplorasi M1 tidak lagi menampilkan "m =" sebelum istilah gradien diperkenalkan (satu istilah baru per layar).
- 2026-11-13 — Isian angka menerima penulisan rupiah Indonesia ("Rp4.000", titik = ribuan).
- 2026-11-13 — Docker dinyatakan opsional; aplikasi siswa berjalan tanpa database.
- 2026-11-13 — Proses literasi diselaraskan dengan kisi-kisi: ditambah indikator *Mathematical Reasoning* (`reason`).

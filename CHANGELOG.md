# Catatan Perubahan

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/). Versi dokumen/aplikasi memakai `MAJOR.MINOR.PATCH`.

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

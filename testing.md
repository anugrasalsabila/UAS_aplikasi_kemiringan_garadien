# Rencana Pengujian — GRADIKA

Pengujian dilakukan pada dua lapis: **uji teknis** (apakah aplikasi bekerja benar) dan **uji pengguna** (apakah aplikasi membantu siswa). Daftar uji minimal per area kode ada di [agents.md](agents.md) §9.

## 1. Uji Teknis Otomatis

| Jenis | Alat | Kapan dijalankan | Perintah |
|---|---|---|---|
| Lint & format | ESLint, Prettier | Setiap commit | `pnpm lint` |
| Uji unit (mesin, penilai, timeline) | Vitest | Setiap commit | `pnpm test` |
| Validasi konten | Skrip `content:validate` | Setiap perubahan konten | `pnpm content:validate` |
| Uji integrasi API | Vitest + PostgreSQL uji (Docker) | Setiap PR | `pnpm test` |
| E2E alur siswa | Playwright, emulasi 360 × 640 | Setiap PR | `pnpm e2e` |

### 1.1 Kasus uji penilai jawaban (contoh wajib)

| Soal | Jawaban siswa | Hasil yang diharapkan |
|---|---|---|
| A(−2, 1), B(2, −7) | −2, −8/4, −4/2 | Benar |
| A(−2, 1), B(2, −7) | −1/2 | Salah, `swap-dx-dy`, langkah 3 |
| A(−2, 1), B(2, −7) | 2 (Δy = −8, Δx = −4) | Salah, `inconsistent-order`, langkah 2 |
| A(−2, 1), B(2, −7) | Δx = 0 | Salah, `neg-subtraction`, langkah 2 |
| (3, 1), (3, 5) | "tidak terdefinisi" | Benar |
| (1, 4), (5, 4) | 0 | Benar |
| (1, 4), (5, 4) | "tidak terdefinisi" | Salah, `zero-undefined-swap` |
| apa saja | "abc", kosong, "1/0" | Masukan tidak valid, tanpa menghabiskan percobaan |

### 1.2 Kasus uji kendali tempo (TW-4)

- Animasi berhenti di akhir langkah dan **tidak** maju sendiri walau ditunggu 5 menit.
- Jeda → animasi berhenti di frame saat itu; Putar → lanjut dari frame yang sama.
- Ulangi → kembali ke frame 0 langkah aktif.
- Ketuk langkah yang sudah lewat → langkah itu diputar ulang tanpa menghapus progres.
- Mode kurangi gerak → frame statis berurutan dengan kendali yang sama.
- Setiap aksi menghasilkan satu event `playback_control` di antrean IndexedDB.

### 1.x Uji tampilan otomatis (27 Nov 2026)
Versi lab dibuka di Chrome (Playwright) pada 360 × 640 dan 1280 × 800: masuk → data diri → peta belajar, permainan (kedua jenis), latihan M4 + Asisten AI (server asli tanpa API KEY → pesan "belum diatur"; server tiruan → balasan tampil; server mati → "tidak tersambung"), progres, dan pengaturan suara. Tanpa galat halaman.

## 2. Uji Perangkat

| Perangkat | Syarat lulus |
|---|---|
| Ponsel Android 8+, RAM 2 GB (minimal 1 unit nyata) | Instal APK berhasil; geser titik terasa lancar; tidak keluar sendiri selama 30 menit |
| Chrome Android, mode pesawat | Modul yang sudah dibuka tetap bisa dipelajari; jawaban tersinkron saat online lagi |
| Layar 360 × 640, huruf sistem diperbesar 130% | Tidak ada teks terpotong; tombol tetap ≥ 44 px |
| Tema gelap | Kontras ≥ 4,5 : 1; warna Δx/Δy tetap terbedakan |

## 3. Uji Pengguna

### 3.1 Uji prototipe (T-022) dan one-to-one (T-112)

- Peserta: S01 + 2 siswa lain (kemampuan tinggi, sedang, rendah).
- Metode: *think aloud* — siswa diminta mengucapkan apa yang ia pikirkan sambil memakai aplikasi.
- Durasi: ±30 menit per siswa; satu modul (disarankan M2 atau M4).

| Yang diamati | Pertanyaan pengamat | Temuan terkait |
|---|---|---|
| Kendali tempo | Apakah siswa memakai Jeda/Ulangi? Kapan? | TW-4 |
| Tanda gradien | Apakah siswa masih ragu "naik ke kanan itu positif"? | TW-3 |
| Urutan pengurangan | Apakah siswa konsisten memakai urutan titik? | TW-5 |
| Umpan balik | Apakah siswa bisa memperbaiki jawaban setelah membaca `ErrorLocator`? | TW-7 |
| Beban | Rating Paas + kesan "terlalu banyak tulisan?" | K2 |

Catat hasil dalam tabel: masalah, layar, tingkat keparahan (tinggi/sedang/rendah), usulan revisi.

### 3.2 Uji kelompok kecil (T-113)

- 6–10 siswa, satu pertemuan penuh.
- Data: log aplikasi + angket respons siswa (I-7 di [research-plan.md](research-plan.md)).
- Kriteria lanjut ke uji lapangan: tidak ada masalah berkeparahan tinggi; kepraktisan ≥ 70%.

## 3.3 Uji alur tes & penilaian (sebelum uji lapangan)

- [ ] Isi kode peserta → kerjakan Tes Awal → tutup aplikasi di tengah soal 2 → buka lagi: jawaban & posisi soal masih ada.
- [ ] Mode pesawat selama tes: jawaban tetap tersimpan, bisa dikumpulkan, berkas bisa diunduh.
- [ ] Rating beban muncul sekali per soal; tidak ada penghitung waktu; tidak ada umpan balik benar/salah.
- [ ] Setelah dikumpulkan, jawaban tidak bisa diubah; berkas bisa diunduh ulang.
- [ ] Halaman `/peneliti`: impor 3 berkas uji (termasuk 1 berkas rusak → ditolak dengan pesan), nilai semua tahap, cek total = jumlah tahap, cek N-gain manual untuk 1 siswa, unduh CSV dan buka di Excel.
- [ ] Peta belajar: M1 terkunci sebelum M0 selesai; sakelar "buka semua modul" di `/peneliti` membuka semuanya.

## 3.4 Uji distribusi (APK & lab) — sebelum pertemuan 1

- [ ] APK terpasang di minimal 1 HP Android lama (Android 5–8, RAM 1–2 GB) dan 1 HP baru; tidak keluar sendiri selama 30 menit.
- [ ] HP dalam **mode pesawat** sejak dipasang: aplikasi tetap terbuka penuh (huruf, gambar, semua modul).
- [ ] Layar tetap potret saat HP dimiringkan.
- [ ] Kata sandi salah → pesan ramah; benar → masuk; tidak diminta lagi setelah aplikasi ditutup.
- [ ] Halaman guru meminta PIN; PIN salah ditolak.
- [ ] Tombol **Kirim berkas jawaban** membuka lembar Bagikan; berkas sampai di WhatsApp guru dan bisa diimpor.
- [ ] `GRADIKA-lab.html` dibuka di Chrome & Edge komputer lab tanpa internet; tes bisa dikerjakan; berkas tersimpan di Unduhan.
- [ ] Setelah Tes Awal: **tidak** ada skor/kunci. Setelah Tes Akhir: skor & pembahasan kedua tes tampil, jumlah poin cocok dengan halaman guru.
- [ ] Latihan: layar selesai menampilkan skor akhir (percobaan pertama & setelah diperbaiki).
- [ ] Gambar 3D: label naik/mendatar sesuai angka soal; soal koordinat tidak menampilkan angka di gambar.

## 4. Kriteria Rilis

Aplikasi siap dipakai uji lapangan bila:
1. Semua uji otomatis lulus.
2. Uji perangkat §2 lulus di minimal satu ponsel kelas bawah.
3. Validasi ahli materi dan media ≥ 3,25.
4. Masalah berkeparahan tinggi dari uji pengguna sudah diperbaiki.
5. Ekspor CSV sudah dicoba dan bisa dibuka di Excel/SPSS.

# Daftar Tugas — GRADIKA

Rencana kerja mengikuti model pengembangan **ADDIE**. Tandai `[x]` bila selesai. Prioritas (P0/P1/P2) dan kode temuan (TW-x, A-x) mengacu ke [prd.md](prd.md).

Perkiraan total: ±14 minggu (sesuaikan dengan jadwal skripsi).

---

## Fase A — Analysis (Minggu 1–2)

- [x] **T-001** Wawancara siswa S01 (SMPN 15 Kota Serang, 6 Nov 2026) dan pengodean IL/EL/GL/K.
- [x] **T-002a** Masukkan temuan S01 ke [prd.md](prd.md) §2.2 (TW-1 … TW-7) dan matriks §9.
- [ ] **T-002** Wawancara tambahan S02–S03 (kemampuan berbeda) memakai pedoman P1–P7 yang sama; tambahkan pertanyaan tentang perangkat & kuota (verifikasi A-1). Catat variasi di §2.2, jangan menimpa temuan S01.
- [ ] **T-003** Analisis kurikulum: CP & TP Kurikulum Merdeka Fase D (persamaan garis lurus/gradien). Putuskan apakah M6 (gradien dari persamaan) masuk versi 1.
- [ ] **T-004** Analisis miskonsepsi dari literatur + wawancara; finalisasi katalog di [architecture.md](architecture.md) §6.4.
- [ ] **T-005** Tetapkan indikator literasi per proses (merumuskan, menerapkan, menafsirkan).
- [ ] **T-006** Tetapkan target angka indikator fitur (K7) bersama pembimbing.

## Fase D1 — Design: Konten & Instrumen (Minggu 2–4)

- [x] **T-010** Susun alur materi M0–M5 (segmen, konsep, tahap WE → F1 → F2 → P → LT), urutan gambar → penjelasan → rumus.
- [x] **T-011** Storyboard animasi arah garis (M2): keyframe per langkah, kalimat pegangan "baca dari kiri ke kanan".
- [x] **T-012** Rancang soal pembanding kecuraman (M1), termasuk pasangan pengecoh "Δy lebih besar tetapi kurang curam". *(M1-S3: 3 soal, semua berpengecoh)*
- [ ] **T-013** Tulis worked example & fading per konsep (min. 2 WE per konsep), langkah ditulis satu per satu. — *sebagian: M1, M3, M4 punya contoh; M4 baru 1 contoh lengkap.*
- [ ] **T-014** Bank soal latihan (min. 8 per konsep) + 3 petunjuk + miskonsepsi dengan `wrongStepIndex` dan langkah perbaikan. — *sebagian: 3–5 soal per konsep (belum 8).*
- [x] **T-015** Soal pengelompokan tanda dengan garis **baru** (tidak muncul di materi) untuk indikator TW-3. *(M2-S2, divalidasi otomatis)*
- [x] **T-016** 4–6 tugas literasi. *(M5: papan gerobak, ongkos kirim, atap, tangga — konteks berbeda dari tes)*
- [x] **T-017** Kisi-kisi & soal pretest/posttest literasi (paket setara) + rubrik, termasuk butir "jelaskan apa itu gradien" (indikator TW-2/TW-6). *(13 Nov 2026: pretest = kisi-kisi; posttest paralel baru; dokumen "Instrumen Pretest-Posttest Literasi Gradien.docx". **Menunggu validasi ahli.**)*
- [ ] **T-018** Instrumen beban kognitif (Paas 1–9 ramah anak; opsional angket Leppink dkk. yang diadaptasi). — *selesai: Paas 1–9 (latihan & tes) + angket Leppink 10 butir di aplikasi & kertas.*
- [x] **T-019** Lembar validasi ahli materi & media; angket respons siswa (aplikasi + kertas) & guru (kertas). *(Formulir persetujuan orang tua: privacy.md §5.)*

## Fase D2 — Design: Antarmuka (Minggu 3–4)

- [ ] **T-020** Wireframe semua layar ([design.md](design.md) §5), termasuk `PlaybackControls`, `DirectionWalker`, `SteepnessCompare`, `TwoPointGuide`, `ErrorLocator`.
- [ ] **T-021** Prototipe klik (Figma) alur siswa: masuk → peta → M2 animasi → latihan → rating → umpan balik.
- [ ] **T-022** Uji prototipe dengan S01 dan 1–2 siswa lain (*think aloud*): apakah Jeda/Ulangi dipakai? apakah tanda masih tertukar?
- [ ] **T-023** Finalisasi token desain & daftar periksa desain.

## Fase Dev — Development (Minggu 5–10)

### Fondasi (P0)
- [x] **T-030** Monorepo pnpm (`apps/web`, `apps/api`, `packages/content`, `packages/shared`), ESLint, Prettier, TypeScript strict. *(apps/android menyusul di T-084)*
- [x] **T-029** Kerangka awal (13 Nov 2026): tema hijau & kuning pastel; layar peta belajar, M1 jelajah, M2 animasi arah, M4 latihan dua titik; mesin penilai, adaptif, timeline + 26 uji; validator konten; API `/v1/health`.
- [ ] **T-031** Docker Compose PostgreSQL & skema Prisma ([architecture.md](architecture.md) §8).
- [ ] **T-032** CI: lint, uji, validasi konten, build, E2E, build APK.
- [x] **T-033** Token desain di Tailwind (hijau & kuning pastel), tema terang/gelap, huruf Atkinson Hyperlegible.

### Konten (P0)
- [ ] **T-040** JSON Schema konten (termasuk `animation`, `compare_steepness`, `classify_sign`, `two_point`).
- [x] **T-041** Validator: gagal bila teks > 40 kata, soal `practice` tanpa 3 petunjuk/miskonsepsi, ID ganda, warna Δx/Δy dipakai di luar tempatnya; peringatan bila kalimat > 15 kata.
- [x] **T-042a** Modul M3 Gradien dari Grafik (13 Nov 2026): contoh beranimasi, 2 contoh bertahap, eksplorasi titik pada garis, 5 soal grafik; komponen `AnimatedWorkedExample`, `FadedExample`, `LineExplorer`, `PracticeSession` bersama; mode penilai `graph`.
- [x] **T-042** Konten M0–M2 ke JSON: M0 (membaca titik, koordinat negatif, pengurangan bilangan negatif), M2 (animasi arah + 3 soal kelompokkan tanda). *(M1 kini modul lengkap: eksplorasi → 2 contoh → 3 soal bandingkan kecuraman.)*
- [x] **T-043** Konten M3–M5 ke JSON + `misconceptions.json` (9 miskonsepsi). M5: 4 tugas literasi (reason, formulate, interpret, employ).
- [x] **T-044** Validator menghitung ulang kunci: gradien dua titik/grafik, isian contoh bertahap, kelompok tanda, garis bilangan, jawaban Hitung tugas literasi; menolak garis animasi dipakai ulang di soal tanda.

### Backend (P0)
- [ ] **T-050** Autentikasi guru — [api.md](api.md) §2.
- [ ] **T-051** Autentikasi siswa (kode kelas + PIN) + rate limit.
- [ ] **T-052** CRUD kelas & siswa — [api.md](api.md) §3.
- [ ] **T-053** `POST /sync/events` idempoten + pembaruan progress/attempt.
- [ ] **T-054** `GET /students/me/progress`.
- [ ] **T-055** Asesmen: jendela, ambil soal, kirim jawaban, penilaian otomatis.
- [ ] **T-056** Dasbor kelas, termasuk `featureIndicators`.
- [ ] **T-057** Ekspor CSV anonim (`summary`, `features`, `playback`, dst.).
- [ ] **T-058** Uji integrasi API (otorisasi per peran).

### Frontend siswa (P0)
- [ ] **T-060** Layar masuk/gabung kelas.
- [x] **T-061** Peta belajar. *(tes awal/akhir, status selesai, kunci modul berurutan)*
- [x] **T-062** `CoordinatePlane` (geser, snap, segitiga Δx/Δy, label menempel, keyboard, teks alternatif).
- [x] **T-063** Mesin *timeline* + `PlaybackControls` (Jeda/Ulangi/Lanjut, tanpa maju otomatis, mode kurangi gerak) + uji unit.
- [x] **T-064** `DirectionWalker` (animasi arah garis) & `SignSorter`.
- [x] **T-065** `SteepnessCompare`.
- [x] **T-066** `TwoPointGuide` (urutan dikunci, ikon ● ■).
- [ ] **T-067** `MathText` (KaTeX) dengan pewarnaan Δx/Δy.
- [ ] **T-068** Pemutar segmen: penjelasan, worked example, self-explanation, fading. — *sebagian: self-explanation belum ada.*
- [x] **T-069** Penilai jawaban (pecahan setara, negatif, 0, tidak terdefinisi, miskonsepsi, `wrongStepIndex`) + uji unit.
- [ ] **T-070** `ErrorLocator` dan `HintLadder`, `RecallCard`. — *ErrorLocator & HintLadder selesai; RecallCard ("Ingat lagi") belum.*
- [x] **T-071** `LoadRating` (1–9, satu ketukan).
- [x] **T-072** Mesin adaptif + uji unit untuk setiap aturan ([architecture.md](architecture.md) §6.2). *(mesin teruji; dipakai mencatat stage_changed)*
- [x] **T-073** `FourStepGuide` untuk tugas literasi (`features/literacy/LiteracyTaskView.tsx`) + `ContextFigure`.
- [ ] **T-074** Layar pretest/posttest/angket. — *selesai: pretest/posttest + angket.*

### Offline & Android (P0)
- [x] **T-080** Dexie: progres & antrean event. *(+ tabel settings, tests, submissions, scores)*
- [x] **T-081** Sinkronisasi otomatis + coba ulang bertahap. *(10 Des 2026: ke Supabase — `cloud/sync.ts`, `supabase/migrations/`; api.md §9b. Perlu uji dengan proyek Supabase sungguhan & HP nyata.)*
- [x] **T-082** Service Worker: cache aplikasi & konten; lencana offline.
- [ ] **T-083** Uji: matikan jaringan di tengah latihan → tidak ada jawaban/aksi tempo yang hilang.
- [x] **T-084** APK offline dengan Capacitor (Android 5.1+, potret, ikon GRADIKA, ekspor lewat Bagikan) + versi lab satu berkas HTML. *(Uji instal di ponsel RAM 1–2 GB masih perlu dilakukan.)*

### Frontend guru & peneliti (P0/P1)
- [ ] **T-090** Buat kelas, kode kelas, kelola siswa (consent, reset PIN).
- [ ] **T-091** Jendela pretest/posttest/angket.
- [ ] **T-092** Dasbor (P0 kemajuan; P1 perlu bantuan, kesalahan terbanyak, indikator fitur).
- [x] **T-093** Penilaian tes (P1): otomatis dari isian terstruktur di halaman /peneliti (PIN guru) + ekspor skor per butir.
- [x] **T-094** Tombol ekspor CSV. *(sementara di halaman /peneliti)*

### Kualitas
- [ ] **T-100** E2E Playwright: alur siswa lengkap di 360 × 640, termasuk Jeda/Ulangi.
- [ ] **T-101** Audit aksesibilitas (kontras, keyboard, pembaca layar, kurangi gerak).
- [ ] **T-102** Audit kinerja di ponsel kelas bawah (bundel ≤ 2 MB, animasi < 100 ms per frame).
- [ ] **T-103** Daftar periksa desain ([design.md](design.md) §8) untuk setiap layar.

## Fase I — Implementation (Minggu 10–13)

- [ ] **T-110** Validasi ahli materi (2) → revisi konten.
- [ ] **T-111** Validasi ahli media (2) → revisi antarmuka.
- [ ] **T-112** Uji *one-to-one* (3 siswa: tinggi/sedang/rendah) → amati pemakaian tempo, tanda, urutan substitusi.
- [ ] **T-113** Uji kelompok kecil (6–10 siswa) → revisi.
- [ ] **T-114** Kalibrasi ambang mesin adaptif dari data uji coba.
- [ ] **T-115** Deploy production; bagikan APK & kode kelas.
- [ ] **T-116** Uji lapangan 3 pertemuan: P1 Tes Awal + M0–M1; P2 M2–M3; P3 M4–M5 + Tes Akhir (+ angket).

## Fase E — Evaluation (Minggu 13–14)

- [ ] **T-120** Ekspor data; analisis N-gain, beban kognitif, efisiensi, kepraktisan.
- [ ] **T-121** Analisis indikator fitur per temuan ([prd.md](prd.md) §9).
- [ ] **T-122** Laporan hasil dan revisi akhir produk.

## Cadangan / P2

- [ ] **T-200** M6 Gradien dari Persamaan, M7 Sejajar & Tegak Lurus.
- [ ] **T-201** Narasi audio opsional.
- [ ] **T-202** Mode guru "presentasi" untuk proyektor.
- [ ] **T-203** Generator soal titik acak.

---

## Definisi Selesai

Sebuah tugas pengembangan selesai bila:
1. Lolos `pnpm lint && pnpm test && pnpm content:validate`.
2. Berfungsi di lebar 360 px, tema terang & gelap, mode kurangi gerak, dan offline (jika relevan).
3. Memenuhi daftar periksa desain ([design.md](design.md) §8).
4. Event yang relevan tercatat sesuai [api.md](api.md) §6.
5. Dokumentasi terkait diperbarui.

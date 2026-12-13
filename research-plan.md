# Rencana Penelitian & Instrumen — GRADIKA

Dokumen ini merangkum desain penelitian, instrumen, dan cara analisis data yang dihasilkan aplikasi. Kebutuhan produk: [prd.md](prd.md); data yang dicatat aplikasi: [api.md](api.md) §6 dan §9.

## 1. Desain

| Item | Keterangan |
|---|---|
| Jenis | Penelitian & pengembangan (R&D), model **ADDIE** |
| Subjek analisis | Siswa kelas VIII/IX SMPN 15 Kota Serang (S01 sudah diwawancarai) |
| Uji lapangan | *One-group pretest–posttest* (atau dengan kelas kontrol bila diizinkan) |
| Variabel hasil | Literasi matematis, beban kognitif, efisiensi instruksional, kepraktisan |

## 2. Instrumen

| No | Instrumen | Tahap ADDIE | Bentuk | Sumber |
|---|---|---|---|---|
| I-1 | Pedoman wawancara siswa (P1–P7) | Analysis | Wawancara + tugas pemicu | Laporan wawancara S01 |
| I-2 | **Tes literasi matematis** (pretest & posttest) | Implementation | 4 soal **terstruktur** (setiap tahap rubrik = isian/pilihan 1 poin), skor 0–24, dinilai otomatis di aplikasi | *Instrumen Pretest-Posttest Literasi Gradien.docx* (dibuat dari `packages/content/assessments/`) |
| I-3 | Skala beban kognitif Paas (1–9) | Implementation | Satu butir setelah tiap soal latihan **dan** setelah tiap soal tes, di dalam aplikasi | Paas (1992) |
| I-4 | Angket beban kognitif (Leppink dkk., 2013, diadaptasi) | Evaluation | 10 butir (3 IL, 3 EL, 4 GL), skala 0–10, di aplikasi (menu **Angket**) & versi kertas | *Angket Respons Siswa dan Guru.docx* |
| I-5 | Lembar validasi ahli materi | Development | 19 butir, skala 1–4 | *Lembar Validasi Ahli Materi.docx* |
| I-6 | Lembar validasi ahli media | Development | 19 butir, skala 1–4 | *Lembar Validasi Ahli Media.docx* |
| I-7 | Angket respons siswa & guru (kepraktisan) | Evaluation | Siswa 12 butir di aplikasi & kertas; guru 12 butir kertas; skala 1–4 | *Angket Respons Siswa dan Guru.docx* |
| I-8 | Log aplikasi (indikator fitur) | Implementation | Ekspor CSV otomatis | [api.md](api.md) §9 |

## 3. Tes Literasi Matematis (I-2)

Empat indikator, masing-masing satu soal bernilai maksimum 6 (total 24):

| No | Indikator | `literacyProcess` | Pretest | Posttest (paralel) | Pola skor | Temuan |
|---|---|---|---|---|---|---|
| 1 | Mathematical Reasoning | `reason` | Rancangan ramp (batas 1/12) → B | Jalur sepeda (batas 1/10) → B | 1-2-1-1-1 | TW-2 |
| 2 | Formulating Situations Mathematically | `formulate` | Ongkos ojek: m = Rp3.000/km, 6 km Rp23.000 > Rp20.000 | Tarif parkir: m = Rp2.000/jam, 7 jam Rp15.000 > Rp14.000 | 1-1-1-1-1-1 | TW-5 |
| 3 | Employing Concepts, Facts, and Procedures | `employ` | Seluncuran A(1,4)–B(5,1): m = −3/4 | Flying fox A(1,6)–B(7,2): m = −2/3 | 1-2-2-1 | TW-3, TW-5 |
| 4 | Interpreting, Applying, and Evaluating | `interpret` | Atap Bimo P(−4,1)–Q(0,3): m = 1/2 | Tangga Rani K(−6,0)–L(0,2): m = 1/3 | 1-1-1-1-1-1 | TW-3, TW-5, TW-7 |

- **Posttest** memakai soal paralel: indikator, jumlah dan bobot tahap, serta jenis langkah sama; konteks dan angka berbeda. Koordinat soal 3 posttest tetap positif seperti pretest agar tingkat kesulitan setara. **Status: draf, wajib divalidasi ahli materi sebelum dipakai.**
- Validator konten (`pnpm content:validate`) menolak tes bila: bukan 4 soal, urutan indikator berbeda, skor per soal ≠ 6, atau pola skor tahap posttest ≠ pretest.
- Konteks soal tes **tidak dipakai** sebagai tugas latihan di aplikasi untuk menghindari efek latihan soal (tugas ramp di M5 sudah diganti "Papan untuk Gerobak").

### 3.1 Alur pengambilan data tes (sebelum server tersedia)

1. Siswa mengisi **kode peserta** (mis. S01, dari guru) — bukan nama.
2. Siswa mengerjakan Tes Awal di aplikasi: satu soal per layar, setiap langkah diisi (angka atau pilihan), tersimpan otomatis di HP (tetap aman saat offline), rating beban 1–9 setelah tiap soal, lalu *Kumpulkan*.
3. Siswa menekan **Unduh berkas jawaban** (`gradika-pretest-S01.json`) dan mengirimkannya ke guru (mis. lewat Google Drive/WhatsApp sesuai kesepakatan sekolah).
4. Peneliti membuka **Pengaturan → Halaman guru / peneliti**, mengimpor semua berkas, lalu menilai per tahap sesuai rubrik.
5. Halaman peneliti menghitung nilai (0–100), N-gain, skor per indikator, dan efisiensi; hasilnya diunduh sebagai CSV untuk Excel/SPSS.
6. Langkah yang sama untuk Tes Akhir setelah M5.
- **Penskoran otomatis & parsial:** setiap isian benar = 1 poin; tahap bernilai 2 berisi 2 isian. Kesalahan di satu tahap tidak membuat tahap lain bernilai nol. Isian angka menerima bentuk setara (1/10 = 0,1; Rp3.000 = 3000). Langkah 3b soal Employing menguji bahwa urutan B → A memberi gradien yang sama.
- **Perubahan format (13 Nov 2026):** dari uraian menjadi terstruktur agar siswa dapat melihat skor & pembahasan di aplikasi offline. Perubahan instrumen ini **wajib divalidasi ulang** oleh ahli materi.
- **Skor & pembahasan untuk siswa** baru muncul setelah Tes Akhir dikumpulkan (keduanya sekaligus), agar kunci Tes Awal tidak memengaruhi Tes Akhir.
- Skor dikonversi ke skala 0–100: nilai = skor/24 × 100.

> **Validasi kisi-kisi (dosen, berkas `3F_Intan_Anugra_Salsabila_.docx`, diterima 27 Nov 2026):** Soal 1 *Mathematical Reasoning*, Soal 2 *Formulating*, Soal 3 *Employing*, Soal 4 *Interpreting, Applying, and Evaluating* — keempatnya "sudah sesuai indikator"; kisi-kisi jawaban per tahapan dan skor "sudah sesuai". Tidak ada revisi soal.
>
> Asisten AI dan efek suara **tidak** aktif di Tes Awal/Akhir, sehingga instrumen tetap sama dengan yang divalidasi.

## 4. Skala Beban Kognitif (I-3)

- Pertanyaan: "Seberapa berat kamu berpikir untuk soal tadi?" — 1 (sangat ringan) sampai 9 (sangat berat).
- Muncul setelah menjawab, sebelum umpan balik. Satu ketukan; tidak dapat dilewati diam-diam.
- Dijelaskan dan dicoba sekali di M0 agar siswa paham cara mengisinya.

## 5. Analisis Data

| Analisis | Rumus / teknik | Kriteria |
|---|---|---|
| Kevalidan | Rata-rata skor validator (1–4) | ≥ 3,25 = sangat valid; 2,50–3,24 = valid |
| Kepraktisan | % skor angket = skor/skor maks × 100 | ≥ 70% = praktis |
| Peningkatan literasi | N-gain = (post − pre)/(100 − pre) | g ≥ 0,7 tinggi; 0,3 ≤ g < 0,7 sedang; g < 0,3 rendah |
| Literasi per indikator | N-gain per indikator (skor maks 6) | Indikator dengan gain terendah → bahan revisi |
| Beban kognitif | Median & rata-rata Paas per modul | Median ≤ 5; tren menurun antarmodul |
| Efisiensi instruksional | E = (z_skor − z_beban)/√2 | E > 0 = efisien |
| Indikator fitur | Lihat [prd.md](prd.md) §9 | Target ditetapkan bersama pembimbing (T-006) |
| Uji beda (bila data normal) | Paired t-test pretest–posttest; bila tidak normal, Wilcoxon | α = 0,05 |

Rumus N-gain dan efisiensi dihitung otomatis pada ekspor `summary` ([api.md](api.md) §9). **Jangan diubah tanpa persetujuan pembimbing.**

## 6. Etika

- Persetujuan sekolah dan orang tua sebelum uji lapangan (templat di [privacy.md](privacy.md) §5).
- Siswa memakai nama panggilan + PIN; data analisis hanya memakai `researchCode`.
- Siswa boleh berhenti kapan saja tanpa konsekuensi nilai.

## 7. Jadwal Ringkas

| Minggu | Kegiatan |
|---|---|
| 1–2 | Analysis: wawancara S02–S03, analisis kurikulum |
| 2–4 | Design: alur materi, kisi-kisi pre/post paralel, instrumen validasi |
| 5–10 | Development: pembuatan aplikasi, validasi ahli |
| 10–13 | Implementation: uji one-to-one, kelompok kecil, uji lapangan **3 pertemuan** (lihat [panduan-guru.md](panduan-guru.md) §4) |
| 13–14 | Evaluation: analisis data, revisi, laporan |

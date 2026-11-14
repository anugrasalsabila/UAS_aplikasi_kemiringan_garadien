# Panduan Konten — GRADIKA

Panduan menulis materi, contoh, dan soal untuk GRADIKA. Ditujukan bagi peneliti, guru, atau validator ahli materi. Aturan teknis singkatnya ada di [agents.md](agents.md) §6; dokumen ini menjelaskan **isi** materi secara lengkap.

## 1. Alur Materi per Modul

Setiap segmen mengikuti pola: **gambar → penjelasan bertahap → contoh → coba**. Kode temuan merujuk ke [prd.md](prd.md) §2.2.

### M0 — Siap-siap (A-2)

| Segmen | Ide tunggal | Bentuk |
|---|---|---|
| M0-S1 | Membaca titik: x dulu (mendatar), lalu y (tegak). | Contoh beranimasi O → P(3, 2): ke kanan, lalu ke atas. |
| M0-S2 | Kiri dan bawah itu negatif. | Contoh O → Q(−4, −3), lalu 3 soal letakkan titik (ketuk atau seret). |
| M0-S3 | Mengurangi bilangan negatif: a − (−b) = a + b. | 2 contoh garis bilangan, lalu 4 soal isian. |

### M1 — Seberapa Miring? (TW-2, TW-6)

| Segmen | Ide tunggal | Bentuk |
|---|---|---|
| M1-S1 | Garis bisa "naik" dan "maju". | Eksplorasi bebas: geser titik, tampil "naik … · maju …" (istilah gradien belum dipakai). |
| M1-S2 | Kecuraman = naik untuk setiap maju 1; namanya **gradien**. | 2 contoh beranimasi: garis a (naik 3 maju 1) dan garis b (naik 6 maju 4) — b naik lebih tinggi tetapi a lebih curam. |
| M1-S3 | Garis mana yang lebih curam? | `SteepnessCompare`: 3 soal pilih garis + alasan. Setiap soal punya pengecoh: garis yang ujungnya lebih tinggi justru lebih landai (indikator TW-2). |

### M2 — Arah Garis dan Tanda Gradien (TW-3)

| Segmen | Ide tunggal | Bentuk |
|---|---|---|
| M2-S1 | Baca garis dari kiri ke kanan. | `DirectionWalker` dengan Jeda/Ulangi/Lanjut. |
| M2-S2 | Naik ke kanan → positif; turun ke kanan → negatif. | Animasi dua garis bergantian. |
| M2-S3 | Garis datar → gradien 0. | Animasi: penanda maju, tidak naik. |
| M2-S4 | Garis tegak → gradien tidak terdefinisi. | Animasi: penanda tidak bisa maju ke kanan. |
| M2-S5 | Kelompokkan garis baru. | `SignSorter`: 3 soal (6, 6, 4 garis) yang belum pernah muncul. Validator menolak garis yang sama dengan animasi. |

### M3 — Gradien dari Grafik (TW-2, TW-6)

| Segmen | Ide tunggal | Bentuk |
|---|---|---|
| M3-S1 | Hitung kotak: berapa naik, berapa maju. | Worked example di kisi. |
| M3-S2 | Turun berarti Δy negatif. | Fading dengan garis turun. |
| M3-S3 | Dua titik mana pun di garis memberi gradien yang sama. | Eksplorasi geser titik pada garis tetap. |

### M4 — Gradien dari Dua Titik (TW-5, TW-7)

| Segmen | Ide tunggal | Bentuk |
|---|---|---|
| M4-S1 | Dari menghitung kotak ke mengurangi koordinat. | Animasi kotak berubah menjadi "8 − 2". |
| M4-S2 | Pasangkan koordinat: Titik 1 (x₁, y₁) ●, Titik 2 (x₂, y₂) ■. | `TwoPointGuide`. |
| M4-S3 | m = (y₂ − y₁)/(x₂ − x₁): titik yang di depan di atas, di depan juga di bawah. | Worked example → fading → latihan. |
| M4-S4 | Kasus khusus: hasil negatif, Δy = 0, Δx = 0. | Latihan campuran. |

### M5 — Gradien di Sekitar Kita (TP5, TP6)

| Tugas | Konteks | `literacyProcess` | Kunci |
|---|---|---|---|
| M5-LT1 | Papan untuk gerobak: bak truk 1 m, papan mendatar 3 m, batas 1/4 | `reason` | m = 1/3 → terlalu curam |
| M5-LT2 | Ongkos kirim paket: 2 kg Rp18.000, 5 kg Rp30.000 | `formulate` | m = Rp4.000/kg → 8 kg Rp42.000 |
| M5-LT3 | Rangka atap: naik 1,5 m, mendatar 3 m | `interpret` | m = 1/2 → naik 1 m tiap 2 m |
| M5-LT4 | Tangga rumah: tinggi 18 cm, injakan 27 cm | `employ` | m = 2/3 → pilih 15/30 yang lebih landai |
| (cadangan) | Grafik jarak–waktu (gradien = kecepatan) | `interpret` | — |

Setiap tugas memakai **Pemandu 4 Langkah**: Pahami (pilih info penting, ada info pengecoh) → Rumuskan (pilih model) → Hitung → Tafsirkan. Rating beban diminta sekali per tugas, setelah menjawab tahap Tafsirkan.

> **Penting untuk penelitian:** tugas di aplikasi tidak boleh sama dengan soal pretest/posttest (lihat *Instrumen Pretest-Posttest Literasi Gradien.docx*). Konteks yang dipakai di tes — **ramp, ojek daring, seluncuran, atap Bimo, jalur sepeda, tarif parkir, flying fox, tangga taman Rani** — tidak boleh dipakai sebagai tugas latihan. (Tugas ramp di M5 sudah diganti "Papan untuk Gerobak".)

## 2. Kalimat Pegangan

Pakai kalimat yang **sama persis** di semua modul agar siswa membangun satu skema:

| Untuk | Kalimat pegangan |
|---|---|
| Tanda gradien | "Baca garis dari kiri ke kanan. Naik berarti positif." |
| Urutan pengurangan | "Titik yang di depan di atas, di depan juga di bawah." |
| Arti gradien | "Gradien = naik untuk setiap maju satu langkah." |
| Garis tegak | "Tidak bisa maju, jadi tidak bisa dibagi. Gradiennya tidak terdefinisi." |

## 3. Glosarium (istilah yang dipakai di aplikasi)

| Istilah di aplikasi | Arti | Hindari sinonim |
|---|---|---|
| gradien (*m*) | Perbandingan perubahan tegak terhadap perubahan mendatar | "slope", "koefisien arah" |
| kemiringan | Dipakai bergantian dengan gradien hanya di M1 | — |
| Δy (perubahan tegak) | Selisih nilai y; selalu oranye | "tinggi", "rise" |
| Δx (perubahan mendatar) | Selisih nilai x; selalu biru | "alas", "run" |
| naik / turun / datar / tegak | Arah garis dibaca dari kiri ke kanan | "condong", "miring ke kanan" |
| Titik 1 ●, Titik 2 ■ | Pasangan koordinat pada rumus dua titik | "titik A selalu titik pertama" |
| tidak terdefinisi | Gradien garis tegak | "tak hingga", "nol" |

## 4. Templat Soal Latihan

```json
{
  "type": "practice",
  "id": "M4-S3-P2",
  "format": "two_point",
  "stem": "Tentukan gradien garis yang melalui C(1, −2) dan D(4, 4).",
  "answer": { "num": 2, "den": 1 },
  "solutionSteps": ["Δy = 4 − (−2) = 6", "Δx = 4 − 1 = 3", "m = 6 / 3 = 2"],
  "hints": [
    "Gradien = naik untuk setiap maju satu langkah.",
    "Pilih D sebagai titik di depan. Mulai dari Δy = 4 − (−2).",
    "Contoh serupa: (0, 1) dan (2, 5) → Δy = 4, Δx = 2, m = 2."
  ],
  "misconceptions": ["swap-dx-dy", "inconsistent-order", "neg-subtraction"],
  "literacyProcess": "employ"
}
```

Periksa kunci: swap → 3/6 = 1/2; urutan campuran → 6/(−3) = −2; salah tanda 4 − (−2) = 2 → 2/3. Ketiganya berbeda dari kunci (2), jadi umpan balik bisa spesifik.

## 5. Menulis Umpan Balik

| Situasi | Baik | Buruk |
|---|---|---|
| Salah urutan | "Cek langkah 2: kamu mulai dari D di atas, tetapi dari C di bawah." | "Salah, coba lagi." |
| Salah tanda | "Cek langkah 1: 4 − (−2) sama dengan 4 + 2." | "Perhatikan tanda!" |
| Δx/Δy tertukar | "Cek langkah 3: Δy (naik-turun) di atas, Δx di bawah." | "Rumusmu terbalik." |
| Benar | "Benar! Garis naik ke kanan, jadi gradiennya positif." | "Hebat!!! 🎉" |

## 6. Daftar Periksa Konten (sebelum diserahkan ke validator)

- [ ] Setiap layar dibuka dengan gambar bila memperkenalkan konsep baru.
- [ ] Teks ≤ 40 kata per layar, kalimat ≤ 15 kata, sapaan "kamu".
- [ ] Hanya satu istilah baru per layar; istilah sesuai glosarium §3.
- [ ] Kunci jawaban dihitung ulang dua kali, termasuk tanda negatif dan penyederhanaan pecahan.
- [ ] Setiap pengecoh miskonsepsi menghasilkan jawaban yang **berbeda** dari kunci dan dari pengecoh lain.
- [ ] Soal `practice` punya 3 petunjuk, ≥ 1 miskonsepsi, dan `solutionSteps` (soal dua titik).
- [ ] Konteks realistis (harga, ukuran, satuan) dan relevan bagi siswa Indonesia.
- [ ] `literacyProcess` diisi.
- [ ] `pnpm content:validate` lolos.

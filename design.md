# Desain — GRADIKA

> **Nama aplikasi:** GRADIKA (GRADIen + matematiKA) — *Belajar Kemiringan Garis Langkah demi Langkah.* Sederhana, mudah diingat, terdengar resmi. Ditulis kapital penuh di layar masuk dan ikon.

Panduan desain antarmuka dan pengalaman belajar. Setiap keputusan berakar pada **temuan wawancara** ([prd.md](prd.md) §2.2) dan **pengelolaan beban kognitif** ([prd.md](prd.md) §5.1). Bila ragu, pilih opsi yang **mengurangi hal yang harus diproses siswa sekaligus**.

## 1. Prinsip Desain

| No | Prinsip | Artinya di layar | Temuan |
|---|---|---|---|
| D1 | **Gambar dulu** | Setiap konsep dibuka dengan grafik. Kata dan rumus menyusul di bawahnya. | TW-1, TW-6 |
| D2 | **Kamu yang atur tempo** | Tidak ada yang maju sendiri. Jeda, Ulangi, Lanjut selalu tersedia. Langkah yang lewat tetap terlihat. | TW-4 |
| D3 | **Satu layar, satu ide** | Satu konsep atau satu langkah per layar. Satu tombol utama. | TW-6 |
| D4 | **Tempel, jangan pisah** | Label Δx, Δy, titik ditempel di grafik. Rumus tepat di bawah grafik. Tanpa legenda. | TW-2, TW-5 |
| D5 | **Warna bermakna, selalu sama** | Δx biru, Δy oranye — di grafik maupun rumus. | TW-2, TW-5 |
| D6 | **Arah dibaca dari kiri ke kanan** | Setiap pembahasan tanda gradien memakai gerakan kiri → kanan yang sama. | TW-3 |
| D7 | **Tunjukkan letak salah** | Umpan balik menyorot langkah yang keliru, bukan hanya "salah". | TW-7 |
| D8 | **Buang yang tidak membantu** | Tanpa ilustrasi hiasan, musik, maskot, konfeti. | TW-4 |
| D9 | **Aman untuk salah** | Tanpa penghitung waktu, tanpa merah penuh layar, tanpa perbandingan dengan teman. | TW-4 |
| D10 | **Ringan di ponsel murah** | Mobile-first 360 px, tanpa bayangan/blur berat. | A-1 |

## 2. Token Desain

### 2.1 Warna

| Token | Terang | Gelap | Penggunaan |
|---|---|---|---|
Tema aplikasi: **hijau pastel & kuning pastel**. Pastel dipakai untuk latar dan aksen; teks dan tombol memakai hijau tua agar kontras tetap ≥ 4,5 : 1. Sumber kebenaran: `apps/web/src/styles/index.css`.

| Token | Terang | Gelap | Penggunaan |
|---|---|---|---|
| `--bg` | `#F4FAF2` | `#111E18` | Latar halaman (hijau sangat muda) |
| `--surface` | `#FFFFFF` | `#1A2A22` | Kartu, panel |
| `--text` | `#1F2A24` | `#E8F0EA` | Teks utama, titik, tanda +/− |
| `--text-muted` | `#54635A` | `#A3B5AA` | Teks sekunder |
| `--primary` | `#2F6B4F` | `#86D6A8` | Tombol utama, langkah aktif, kemajuan |
| `--mint` | `#DCF2E1` | `#213A2D` | **Hijau pastel** — header, kartu sekunder, petunjuk |
| `--mint-strong` | `#B7E4C7` | `#345844` | Garis tepi kartu, tombol sekunder |
| `--lemon` | `#FFF8D6` | `#3A351E` | **Kuning pastel** — sorotan, rating beban, umpan balik |
| `--lemon-strong` | `#FFE58F` | `#E9D68A` | Isi titik di grafik, tepi sorotan |
| `--dx` | `#2563EB` | `#60A5FA` | **Hanya** Δx / perubahan horizontal |
| `--dy` | `#C2410C` | `#FB923C` | **Hanya** Δy / perubahan vertikal |
| `--line` | `#6D28D9` | `#A78BFA` | Garis yang sedang dibahas |
| `--line-2` | `#64748B` | `#94A3B8` | Garis pembanding (F-14) |
| `--grid` | `#DEE8E0` | `#2C4035` | Kisi koordinat |
| `--success` | `#15803D` | `#4ADE80` | Benar (selalu dengan ikon ✓ + teks) |
| `--warn` | `#856404` | `#FAD666` | Langkah yang keliru — kuning tua, bukan merah dan bukan oranye Δy |
| `--focus` | `#1D4ED8` | `#93C5FD` | Cincin fokus keyboard |

Aturan:
- Biru–oranye tetap terbedakan oleh siswa buta warna merah–hijau.
- Warna **tidak pernah** menjadi satu-satunya penanda. Δx = garis putus-putus mendatar + label "Δx"; Δy = garis putus-putus tegak + label "Δy".
- **Titik 1 dan Titik 2 dibedakan dengan bentuk dan indeks**, bukan warna baru: Titik 1 = ● dengan label (x₁, y₁); Titik 2 = ■ dengan label (x₂, y₂). Ini menjaga jumlah warna tetap sedikit (TW-5).
- Tanda gradien ditulis sebagai teks "+", "−", "0", "tidak terdefinisi" di samping panah arah (↗ ↘ → ↑). Tidak diberi warna khusus.

### 2.2 Tipografi

| Token | Nilai |
|---|---|
| Huruf | Atkinson Hyperlegible (angka 1/l/I dan 0/O jelas), cadangan system-ui |
| Huruf rumus | KaTeX |
| `--fs-body` | 17 px / tinggi baris 1,5 |
| `--fs-small` | 15 px (batas bawah) |
| `--fs-h1` / `--fs-h2` | 24 px / 20 px tebal |
| `--fs-math` | 20 px (angka di grafik ≥ 14 px) |

### 2.3 Jarak & ukuran

- Skala jarak 4, 8, 12, 16, 24, 32 px; margin samping 16 px.
- Sudut kartu 12 px, tombol 10 px.
- Target sentuh ≥ 44 × 44 px; titik yang bisa digeser punya area sentuh 48 px.

### 2.6 Maskot & hiasan (keputusan pemilik proyek, 14 Nov 2026)

| Boleh | Tidak boleh |
|---|---|
| Maskot **Gradi** (segitiga siku-siku tersenyum, komponen `Mascot`) diam di layar masuk, data diri, peta belajar, layar selesai, skor, angket selesai | Maskot/hiasan di layar materi, latihan, atau soal tes |
| Ikon emoji kecil per modul di peta belajar; bilah kemajuan ⭐ | Animasi hiasan, konfeti, suara |
| Bentuk pastel diam di tepi latar (layar ≥ 768 px, di luar kolom isi) | Warna Δx/Δy pada maskot atau hiasan |

Alasan: siswa ingin aplikasi tidak terasa sepi, tetapi prinsip koherensi (Mayer) tetap dijaga di layar tempat siswa berpikir.

### 2.7 Tata letak layar lebar (komputer lab)

- ≥ 768 px: kolom isi hingga 1100 px; layar belajar memakai **dua kolom** (`TwoPane`): gambar di kiri (menempel saat menggulir), teks/isian/tombol di kanan.
- Formulir pendek (masuk, tes per soal rating, pengaturan, angket) tetap sempit seperti HP.

### 2.5 Gambar 3D (ilustrasi konteks)

Keputusan pemilik proyek (13 Nov 2026): gambar soal memakai tampilan 3D, dengan batasan berikut agar tidak menyesatkan perhitungan gradien.

| Boleh 3D | Tetap 2D |
|---|---|
| Ramp, papan, jalur bukit, atap, tangga, seluncuran, tali flying fox (komponen `Object3D`) | Bidang koordinat, grafik ongkos/tarif, garis bilangan, kartu kelompok tanda |

- **Proyeksi miring (oblique/cabinet):** sisi depan benda digambar tegak lurus pandangan, jadi perbandingan naik : mendatar **persis sama** dengan angka di soal. Kedalaman (ke kanan-atas) hanya memberi kesan 3D.
- Sisi mendatar diberi garis putus-putus **biru (Δx)**, sisi tegak **oranye (Δy)**, label menempel. Garis miring benda memakai `--line`.
- Soal koordinat (seluncuran, atap Bimo, flying fox, tangga Rani) hanya memberi nama titik (A, B / P, Q / K, L) tanpa angka, agar gambar tidak membocorkan jawaban.
- Warna permukaan: hijau & kuning pastel; gambar statis (tanpa animasi) agar ringan.

### 2.4 Gerak

- Animasi hanya untuk **menunjukkan arah atau perubahan**: penanda berjalan sepanjang garis (±1,5 detik per langkah), garis Δx/Δy "tumbuh" ±300 ms.
- Setiap animasi berhenti di akhir langkah dan menunggu **Lanjut**.
- `prefers-reduced-motion` atau sakelar "Kurangi gerak" → frame ditampilkan statis berurutan dengan kendali yang sama.

## 3. Aturan Bahasa (Microcopy)

| Aturan | Contoh baik | Hindari |
|---|---|---|
| Kalimat ≤ 15 kata | "Gradien menunjukkan seberapa miring sebuah garis." | Kalimat bertingkat panjang. |
| Teks penjelasan ≤ 40 kata per layar | — | Paragraf panjang. |
| Satu istilah baru per layar, tebal saat pertama muncul | "**Gradien** dilambangkan *m*." | Gradien, Δ, dan rumus sekaligus. |
| Umpan balik salah: sebut langkah + yang perlu dicek | "Cek langkah 2: 2 − (−2) sama dengan 2 + 2." | "Salah!" |
| Umpan balik benar: alasan singkat | "Benar! Garis turun ke kanan, jadi gradiennya negatif." | "Hebat!!! 🎉🎉🎉" |
| Kalimat pegangan urutan (TW-5) | "Titik yang di depan di atas, di depan juga di bawah." | Hanya menulis rumus tanpa kalimat pegangan. |
| Kalimat pegangan arah (TW-3) | "Baca garis dari kiri ke kanan. Naik = positif." | "Garis condong ke kanan." (ambigu) |
| Sapaan "kamu" | "Geser titik B, lalu lihat apa yang berubah." | "Peserta didik diharapkan…" |
| Konteks realistis | Ramp 1 : 12, tarif ojek Rp4.000/km | Angka yang tidak masuk akal |

## 4. Komponen Utama

### 4.1 `CoordinatePlane` — bidang koordinat interaktif (F-12)

- Kisi bilangan bulat, rentang bawaan −6 … 6.
- Titik dapat digeser dan menempel ke kisi.
- Saat digeser: segitiga Δx (biru, mendatar) dan Δy (oranye, tegak) diperbarui langsung; nilainya ditulis **di sisi segitiga**.
- Panel rumus tepat di bawah grafik: m = **Δy** / **Δx** = **6** / **3** = 2 (angka Δy oranye, Δx biru).
- Mode: `explore`, `show` (contoh, tidak bisa digeser), `answer`.
- Keyboard: Tab memilih titik, panah memindah satu satuan. Teks alternatif otomatis ("Garis melalui A(1, 2) dan B(4, 8), naik 6, maju 3").

### 4.2 `PlaybackControls` — kendali tempo (F-13)

```
[ ⏸ Jeda ]   [ ↺ Ulangi ]   [ Lanjut → ]
```
- Selalu di posisi yang sama (bawah layar, di atas tombol navigasi sistem).
- **Lanjut** adalah tombol utama; Jeda dan Ulangi tombol sekunder.
- Saat animasi selesai, Jeda berubah menjadi ▶ Putar lagi.
- Indikator langkah "Langkah 2 dari 4" di atas kendali. Langkah yang sudah lewat tampil sebagai baris ringkas; diketuk → diputar ulang.

### 4.3 `SteepnessCompare` — pembanding kecuraman (F-14)

- Dua garis pada satu bidang, berlabel **a** dan **b** di ujung garis (bukan legenda). Garis aktif `--line`, pembanding `--line-2`.
- Masing-masing punya segitiga "maju 1" (Δx = 1) agar perbandingan adil.
- Pertanyaan: "Garis mana yang lebih curam?" → pilih a/b → "Mengapa?" (pilihan alasan).

### 4.4 `DirectionWalker` — animasi arah garis (F-15)

- Sebuah penanda ● berjalan sepanjang garis **dari kiri ke kanan**.
- Di samping penanda muncul panah dan tanda: ↗ "+" (naik), ↘ "−" (turun), → "0" (datar). Garis tegak: penanda tidak bisa maju ke kanan → muncul "tidak terdefinisi".
- Memakai `PlaybackControls`.

### 4.5 `SignSorter` — mengelompokkan tanda (M2)

- 4–6 kartu garis kecil (thumbnail tanpa angka). Siswa mengetuk kartu, lalu mengetuk wadah: **Positif · Negatif · Nol · Tidak terdefinisi**.
- Tanpa animasi seret yang sulit di layar kecil; cukup dua ketukan.

### 4.6 `TwoPointGuide` — pemandu dua titik (F-16)

```
Titik 1 ●  (x₁, y₁) = (−2, 1)
Titik 2 ■  (x₂, y₂) = ( 2, −7)

Δy = y₂ − y₁ = [ −7 ] − [ 1 ] = [   ]
Δx = x₂ − x₁ = [  2 ] − [ −2 ] = [   ]
```
- Langkah 1: siswa memilih titik mana yang menjadi Titik 1 (bebas).
- Langkah 2: isian Δy. Langkah 3: isian Δx — **urutan dikunci mengikuti langkah 2**, ditandai ikon ● ■ di atas setiap kotak.
- Pada tahap mandiri, kotak tetap ada tetapi tanpa ikon bantu.

### 4.7 `StepCard` — worked example & fading (F-17)

- Langkah muncul satu per satu lewat `PlaybackControls`.
- Kotak isian pada fading berada **di dalam baris yang sama** (kontiguitas).
- Langkah aktif disorot dengan garis kiri `--primary`.

### 4.8 `ErrorLocator` — umpan balik letak kesalahan (F-22)

```
┌───────────────────────────────┐
│ ⚠ Hampir! Cek langkah 2.      │
│                               │
│  1  Δy = −7 − 1 = −8      ✓   │
│▌ 2  Δx = 2 − (−2) = 0     ←   │
│  3  m = −8 / 0            …   │
│                               │
│ Mengurangi bilangan negatif   │
│ sama dengan menambah.         │
│ 2 − (−2) = 2 + 2 = ?          │
│                               │
│ [  Perbaiki langkah 2  ]      │
└───────────────────────────────┘
```
- Langkah benar diberi ✓; langkah keliru diberi batang `--warn` dan panah.
- Satu kalimat penjelasan + satu langkah perbaikan.
- Tombol utama membawa siswa langsung ke kotak yang keliru.

### 4.9 `HintLadder`, `LoadRating`, `FourStepGuide`

- **HintLadder:** petunjuk 1/3 konsep → 2/3 langkah pertama → 3/3 contoh serupa; dibuka satu per satu atas permintaan.
- **LoadRating:** "Seberapa berat kamu berpikir untuk soal tadi?" — 9 tombol bulat satu baris, ujung "Sangat ringan" dan "Sangat berat". Satu ketukan, muncul setelah menjawab dan sebelum umpan balik.
- **FourStepGuide:** Pahami → Rumuskan → Hitung → Tafsirkan. Hanya tahap aktif yang terbuka; tahap selesai diringkas satu baris.

| Tahap | Tugas siswa | Proses PISA |
|---|---|---|
| 1. Pahami | Membaca cerita per kalimat; mengetuk informasi penting. | — |
| 2. Rumuskan | Memilih titik / Δy / Δx dari cerita. | Merumuskan |
| 3. Hitung | Menghitung gradien (boleh memakai `TwoPointGuide`). | Menerapkan |
| 4. Tafsirkan | Memilih kalimat makna & menilai kewajaran ("Apakah ramp ini aman?"). | Menafsirkan |

### 4.10 Komponen lain

`Button`, `ProgressDots` (≤ 7 titik), `RecallCard` ("Ingat lagi"), `ModuleCard`, `OfflineBadge`.

## 5. Wireframe

### 5.1 Peta belajar

```
┌───────────────────────────────┐
│ GRADIKA          ⚙  ● online│
│ Halo, Rani                    │
│                               │
│ ✓  M0 Siap-siap               │
│ ✓  M1 Seberapa Miring?        │
│ ▶  M2 Arah Garis & Tanda   2/4│
│ 🔒 M3 Gradien dari Grafik     │
│ 🔒 M4 Gradien dari Dua Titik  │
│ 🔒 M5 Gradien di Sekitar Kita │
│                               │
│ [  Lanjut belajar  ]          │
└───────────────────────────────┘
```

### 5.2 Animasi arah garis (M2)

```
┌───────────────────────────────┐
│ ← M2 · Arah garis    ● ● ○ ○ ○│
│   y                           │
│   │              ╱            │
│   │          ●↗ +             │
│   │        ╱                  │
│   │      ╱                    │
│   └──────────────────── x     │
│                               │
│ Baca garis dari kiri ke kanan.│
│ Garis ini naik.               │
│ Gradiennya positif.           │
│                               │
│       Langkah 2 dari 4        │
│ [⏸ Jeda] [↺ Ulangi] [Lanjut →]│
└───────────────────────────────┘
```

### 5.3 Pembanding kecuraman (M1)

```
┌───────────────────────────────┐
│ ← M1 · Bandingkan    ● ● ● ○ ○│
│   y      a                    │
│   │     ╱       b             │
│   │    ╱ Δy=3 ╱ Δy=1,5        │
│   │   ╱┄┄   ╱┄┄               │
│   │  Δx=1  Δx=1               │
│   └──────────────────── x     │
│                               │
│ Garis mana yang lebih curam?  │
│ [ a ]            [ b ]        │
└───────────────────────────────┘
```

### 5.4 Pemandu dua titik (M4)

```
┌───────────────────────────────┐
│ ← M4 · Latihan 2 dari 5       │
│ Gradien garis melalui         │
│ A(−2, 1) dan B(2, −7)?        │
│                               │
│ ● Titik 1 = A   ■ Titik 2 = B │
│        ■      ●               │
│ Δy = [ −7 ] − [ 1 ] = [ −8 ]  │
│        ■      ●               │
│ Δx = [  2 ] − [−2 ] = [    ]  │
│ m  = Δy / Δx        = [    ]  │
│                               │
│ [💡 Butuh petunjuk?]          │
│ [         Periksa         ]   │
└───────────────────────────────┘
```

### 5.5 Rating beban

```
┌───────────────────────────────┐
│ Seberapa berat kamu berpikir  │
│ untuk soal tadi?              │
│                               │
│ ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨            │
│ Sangat ringan    Sangat berat │
└───────────────────────────────┘
```

### 5.6 Dasbor guru (tablet/desktop, tetap responsif)

```
┌──────────────────────────────────────────────┐
│ Kelas VIII-B · kode K7Q2MX    [Buka Posttest]│
├──────────────┬───────────────────────────────┤
│ Kemajuan     │ M1 ██████████ 100%            │
│              │ M4 █████░░░░░  52%            │
├──────────────┼───────────────────────────────┤
│ Perlu bantuan│ Dimas · M4 · beban rata 7,8   │
│              │ Ayu   · M2 · salah 3× beruntun│
├──────────────┼───────────────────────────────┤
│ Kesalahan    │ Urutan pengurangan (38%)      │
│ terbanyak    │ Tanda positif/negatif (29%)   │
├──────────────┼───────────────────────────────┤
│ Indikator    │ Bandingkan kecuraman  71% ✓   │
│ fitur        │ Kelompokkan tanda     64% ✓   │
│              │ Diperbaiki stl umpan balik 58%│
│              │ Pakai Ulangi/Jeda: 3,2×/siswa │
└──────────────┴───────────────────────────────┘
```

## 6. Pola Interaksi

1. **Alur segmen:** gambar → penjelasan langkah demi langkah (kendali tempo) → contoh → *self-explanation* → fading → latihan (≤ 5 soal) → rating beban → umpan balik → ringkasan satu kalimat.
2. **Jawaban salah:** percobaan 1 → `ErrorLocator` + tawaran petunjuk; percobaan 2 → petunjuk berikutnya ditawarkan; percobaan 3 → pembahasan lengkap langkah demi langkah, lalu soal setara.
3. **Kembali kapan saja:** tombol ← selalu ada; progres tersimpan otomatis.
4. **Offline:** lencana kecil "Offline — jawabanmu tetap tersimpan".

## 7. Aksesibilitas

- Kontras ≥ 4,5 : 1 pada kedua tema.
- Semua elemen dapat dipakai dengan keyboard; urutan fokus logis.
- Grafik dan animasi punya teks alternatif per langkah.
- Ukuran huruf mengikuti pengaturan sistem (`rem`).

## 8. Daftar Periksa Desain

- [ ] Layar dibuka dengan gambar (bila ada konsep baru).
- [ ] Tidak ada yang maju otomatis; Jeda/Ulangi/Lanjut tersedia pada penjelasan & animasi.
- [ ] Hanya satu ide baru; teks ≤ 40 kata; kalimat ≤ 15 kata.
- [ ] Label menempel pada objek; tanpa legenda.
- [ ] Δx biru, Δy oranye, disertai label/pola; kedua warna tidak dipakai untuk hal lain.
- [ ] Umpan balik salah menyebut langkah yang perlu dicek.
- [ ] Tidak ada elemen dekoratif; satu tombol utama.
- [ ] Berfungsi di lebar 360 px, tema gelap, dan mode "kurangi gerak".
- [ ] Tidak ada penghitung waktu atau perbandingan dengan siswa lain.

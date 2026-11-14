# GRADIKA

*Belajar Kemiringan Garis Langkah demi Langkah* — **GRADI**en + matemati**KA**.

**Aplikasi Android offline untuk belajar kemiringan (gradien) garis lurus, bagi siswa SMP kelas VIII.** Dirancang untuk **mengelola beban kognitif** siswa dan **meningkatkan literasi matematis**.

- 📱 **APK offline** (Android 5.1+, potret, ringan untuk HP ber-RAM kecil) — dibagikan langsung, tanpa Play Store, tanpa internet.
- 🖥️ **Versi lab** — satu berkas HTML, dibuka di Chrome/Edge komputer lab.
- 🔑 Masuk dengan **kata sandi dari guru**; rencana **3 pertemuan** di [panduan-guru.md](panduan-guru.md).
- ✅ Latihan dengan benar/salah, letak kesalahan, pembahasan, dan **skor akhir**; **skor & pembahasan tes** setelah Tes Akhir.
- 📤 Data dikumpulkan lewat **ekspor berkas**; nilai, N-gain, dan efisiensi dihitung otomatis di halaman guru.

> Status: versi 0.2.0 (siap uji coba terbatas; instrumen tes menunggu validasi ahli). Dikembangkan untuk penelitian skripsi Pendidikan Matematika: *Analisis Pemahaman Konsep dan Kesulitan Belajar Siswa pada Materi Kemiringan (Gradien) dalam Persamaan Garis Lurus Kelas VIII SMP sebagai Dasar Perancangan Aplikasi Android.*

## Mengapa GRADIKA?

Wawancara dengan siswa (S01, SMPN 15 Kota Serang) menemukan:

| Yang dialami siswa | Jawaban GRADIKA |
|---|---|
| "Kemiringan itu seberapa miring… tapi kalau disuruh jelasin masih bingung." | **Pembanding kecuraman**: dua garis berdampingan dengan Δy dan Δx terlihat langsung. |
| "Kadang masih ketuker yang positif sama negatif." | **Animasi arah garis**: penanda berjalan dari kiri ke kanan, naik = +, turun = −. |
| "Guru menjelaskannya terlalu cepat… aku suka ketinggalan." | **Kamu yang atur tempo**: tombol Jeda, Ulangi, Lanjut. Tidak ada yang maju sendiri. |
| "Kalau ada gambar yang bisa digerak-gerakin mungkin lebih gampang." | **Bidang koordinat interaktif**: geser titik, lihat gradien berubah. |
| "Suka lupa angka yang atas dikurangin sama yang mana." | **Pemandu dua titik**: Titik 1 ● dan Titik 2 ■, urutan atas dan bawah dikunci sama. |
| "Lebih ngerti kalau dikasih gambar dulu, terus dijelasin pelan-pelan." | **Gambar dulu**, lalu penjelasan satu langkah per layar. |
| "Habis jawab dikasih tahu salahnya di mana." | **Contoh langkah demi langkah** dan **umpan balik yang menyorot langkah yang keliru**. |

Ditambah: soal cerita dengan **Pemandu 4 Langkah** (Pahami → Rumuskan → Hitung → Tafsirkan) untuk literasi matematis, bimbingan adaptif berdasarkan jawaban dan rating "seberapa berat" (1–9), tanpa batas waktu dan tanpa papan peringkat, serta **bisa offline**.

## Materi (versi 1)

| Urutan | Isi | Alamat |
|---|---|---|
| 📝 Tes Awal | 4 soal uraian literasi (Reasoning, Formulating, Employing, Interpreting) | `/tes/pretest` |
| M0 | Siap-siap: membaca titik, koordinat negatif, mengurangi bilangan negatif | `/m0/siap-siap` |
| M1 | Seberapa Miring? eksplorasi, contoh, 3 soal bandingkan kecuraman | `/m1/seberapa-miring` |
| M2 | Arah Garis dan Tanda Gradien: animasi + 3 soal kelompokkan tanda | `/m2/arah-garis` |
| M3 | Gradien dari Grafik: contoh, contoh bertahap, eksplorasi, 5 soal | `/m3/grafik` |
| M4 | Gradien dari Dua Titik: contoh + 5 soal dengan pemandu dua titik | `/m4/dua-titik` |
| M5 | Gradien di Sekitar Kita: 4 tugas literasi dengan Pemandu 4 Langkah | `/m5/sekitar-kita` |
| 📝 Tes Akhir | 4 soal paralel dengan Tes Awal | `/tes/posttest` |

Modul terbuka berurutan. Halaman **Pengaturan** (`/pengaturan`): kode peserta, "Kurangi gerak", privasi, unduh catatan belajar. Halaman **Guru/Peneliti** (`/peneliti`): impor berkas jawaban tes, nilai per tahap rubrik, N-gain, efisiensi, ekspor CSV, dan sakelar "buka semua modul".

Versi 2: gradien dari persamaan garis, garis sejajar & tegak lurus.

## Pengguna

- **Siswa** — masuk dengan kode kelas + nama panggilan + PIN (tanpa email).
- **Guru** — membuat kelas, memantau kemajuan & kesalahan umum, membuka pretest/posttest.
- **Peneliti** — mengekspor data anonim (skor, beban kognitif, pemakaian tempo, jenis kesalahan).

## Teknologi

React + TypeScript + Vite → APK Android offline (Capacitor) & satu berkas HTML untuk lab · Tailwind CSS · SVG buatan sendiri · KaTeX · IndexedDB (Dexie) · Node.js + Fastify · PostgreSQL + Prisma.

## Memulai (Pengembangan)

Prasyarat: Node.js 20+, pnpm 9+, Docker. Untuk APK: JDK 17 dan Android SDK 34 (lihat deployment.md §4).

```bash
git clone <url-repo> gradika
cd gradika
pnpm install
cp apps/api/.env.example apps/api/.env      # isi DATABASE_URL & JWT_SECRET
docker compose up -d db
pnpm --filter api prisma migrate dev
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:3000/v1/health

Perintah lain: `pnpm lint`, `pnpm test`, `pnpm content:validate`, `pnpm e2e`, `pnpm build`, `pnpm --filter android build` (APK).

## Struktur Repositori

```
apps/web          PWA (siswa, guru, peneliti)
apps/web/android  Proyek Android Capacitor → APK
apps/api          REST API
packages/content  Modul, soal & katalog miskonsepsi (JSON) + skema
packages/shared   Tipe TypeScript bersama
docs/             Dokumentasi
```

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [prd.md](prd.md) | Temuan wawancara, tujuan, kerangka pedagogis, fitur, matriks temuan → fitur → indikator uji |
| [architecture.md](architecture.md) | Arsitektur, model konten, mesin adaptif, timeline animasi, offline, Android |
| [design.md](design.md) | Prinsip desain, token warna & huruf, komponen, wireframe |
| [api.md](api.md) | Kontrak REST API & jenis event |
| [task.md](task.md) | Rencana kerja per tahap ADDIE |
| [content-guide.md](content-guide.md) | Alur materi M0–M5, kalimat pegangan, glosarium, templat soal |
| [research-plan.md](research-plan.md) | Desain penelitian, instrumen, tes literasi, analisis data |
| [testing.md](testing.md) | Rencana uji teknis, uji perangkat, uji pengguna |
| [privacy.md](privacy.md) | Data yang dikumpulkan, templat surat persetujuan orang tua |
| [deployment.md](deployment.md) | Instalasi di Windows, deploy, membuat APK, masalah umum |
| [CHANGELOG.md](CHANGELOG.md) | Catatan perubahan |
| [agents.md](agents.md) / [CLAUDE.md](CLAUDE.md) | Aturan untuk agen AI & kontributor |

## Menambah Soal

Soal ditulis dalam JSON di `packages/content/modules/`. Ikuti [agents.md](agents.md) §6, lalu jalankan `pnpm content:validate`.

## Privasi

Data dikumpulkan seminimal mungkin sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Data siswa hanya dipakai untuk pembelajaran dan penelitian dengan persetujuan orang tua/sekolah, dan diekspor secara anonim.

## Landasan Teori (ringkas)

- Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review*.
- Mayer, R. E. (2021). *Multimedia Learning* (3rd ed.). Cambridge University Press.
- Paas, F. (1992). Training strategies for attaining transfer of problem-solving skill in statistics: A cognitive-load approach. *Journal of Educational Psychology*.
- Leppink, J., dkk. (2013). Development of an instrument for measuring different types of cognitive load. *Behavior Research Methods*.
- OECD (2023). *PISA 2022 Assessment and Analytical Framework*.

## Lisensi

Ditentukan kemudian (saran: MIT untuk kode, CC BY-SA 4.0 untuk konten).

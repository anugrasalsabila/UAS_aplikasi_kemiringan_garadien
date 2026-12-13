# PRD — GRADIKA: Aplikasi Android Belajar Kemiringan (Gradien) Garis untuk Siswa SMP

| Item | Keterangan |
|---|---|
| Versi dokumen | 0.2 (draf, disinkronkan dengan hasil wawancara S01) |
| Tanggal | 13 November 2026 |
| Pemilik produk | Intan Anugra Salsabila — mahasiswa Pendidikan Matematika (pengembang & peneliti) |
| Judul penelitian | Analisis Pemahaman Konsep dan Kesulitan Belajar Siswa pada Materi Kemiringan (Gradien) dalam Persamaan Garis Lurus Kelas VIII SMP sebagai Dasar Perancangan Aplikasi Android |
| Model pengembangan | ADDIE (dokumen ini = keluaran tahap *Analysis*, masukan tahap *Design*) |
| Dokumen terkait | [architecture.md](architecture.md), [design.md](design.md), [api.md](api.md), [task.md](task.md), [agents.md](agents.md) |

---

## 1. Ringkasan

**GRADIKA** adalah aplikasi Android (dibangun sebagai PWA dan dikemas menjadi APK) untuk membantu siswa SMP kelas VIII memahami **pengertian kemiringan (gradien) garis lurus**. Rancangannya berangkat dari hasil wawancara siswa dan memegang dua prinsip:

1. **Pengelolaan Cognitive Load** (Sweller): kesulitan materi (beban intrinsik) dipecah bertahap, hambatan penyajian (beban ekstrinsik, mis. penjelasan terlalu cepat) dibuang, dan usaha belajar yang bermakna (*germane*) didorong lewat contoh bertahap dan umpan balik.
2. **Peningkatan Literasi Matematis** (kerangka PISA 2022): siswa dilatih **merumuskan** situasi nyata menjadi model gradien, **menerapkan** konsep gradien, dan **menafsirkan** hasilnya kembali ke konteks.

## 2. Latar Belakang

### 2.1 Sumber data

| Item | Keterangan |
|---|---|
| Responden | S01, kelas IX E, SMPN 15 Kota Serang (sudah mempelajari gradien di kelas VIII) |
| Tanggal | 6 November 2026 |
| Metode | Wawancara 15 menit + tugas pemicu 20 menit, dengan persetujuan siswa |
| Artefak pemicu | Gambar garis pada bidang Kartesius, contoh garis naik & turun, soal gradien dari dua titik |
| Pengodean | IL = *intrinsic load*, EL = *extraneous load*, GL = *germane* (strategi belajar yang membantu), K = konteks/prasyarat |

### 2.2 Temuan wawancara

Kode temuan **TW-1 … TW-7** mengikuti nomor pertanyaan P1–P7 di laporan wawancara dan dipakai di seluruh dokumen untuk penelusuran (§9).

| Kode | Kutipan kunci (S01) | Kode CLT | Makna untuk desain |
|---|---|---|---|
| TW-1 | "guru gambar garis di papan tulis, terus nerangin sambil kasih contoh soal." | K | Siswa terbiasa belajar dari gambar + contoh soal. Aplikasi mempertahankan pola ini, tetapi gambarnya interaktif. |
| TW-2 | "Kemiringan itu kayak seberapa miring garisnya… Tapi kalau disuruh jelasin, aku masih agak bingung." | IL | Intuisi "miring" sudah ada, tetapi belum terhubung ke **perubahan vertikal dibanding perubahan horizontal**. |
| TW-3 | "Aku kadang masih ketuker yang positif sama negatif. Kalau garisnya naik ke kanan itu yang positif, kan?" | IL | Hubungan **arah garis ↔ tanda gradien** belum stabil. |
| TW-4 | "Kalau ada gambar yang bisa digerak-gerakin mungkin lebih gampang ngerti. Kadang guru menjelaskannya terlalu cepat… Jadi aku suka ketinggalan." | K, EL3 | Media statis dan **tempo penjelasan yang tidak bisa diatur** siswa menambah beban ekstrinsik. |
| TW-5 | "Kadang suka lupa angka yang atas dikurangin sama yang mana." | IL | Kesulitan **memasangkan koordinat dan menjaga urutan pengurangan** pada rumus dua titik. |
| TW-6 | "Aku lebih ngerti kalau dikasih gambar dulu… terus dijelasin pelan-pelan." | GL | **Gambar dulu, lalu penjelasan bertahap** membantu. |
| TW-7 | "Kalau ada contoh cara ngerjainnya satu-satu, terus habis jawab dikasih tahu salahnya di mana…" | GL | Butuh **contoh langkah demi langkah** dan **umpan balik yang menunjukkan letak kesalahan**. |

### 2.3 Pernyataan masalah

Siswa sudah punya intuisi bahwa gradien berkaitan dengan "seberapa miring", tetapi belum mampu (a) menjelaskannya sebagai perbandingan perubahan vertikal terhadap horizontal, (b) menghubungkan arah garis dengan tanda gradien, dan (c) menjaga urutan pengurangan koordinat. Pembelajaran yang statis dan bertempo cepat menambah beban ekstrinsik, sehingga kapasitas berpikir siswa habis untuk "mengejar" penjelasan, bukan memahami. Akibatnya siswa sulit memakai gradien untuk masalah nyata (literasi matematis rendah).

### 2.4 Keterbatasan data dan asumsi

- Temuan berasal dari **satu siswa** sehingga **belum mewakili** seluruh siswa SMP. Wawancara tambahan (S02, S03, …) direncanakan di [task.md](task.md) T-002; variasi antarsiswa dicatat di tabel §2.2, bukan ditimpa.
- Hal berikut **tidak** berasal dari wawancara, melainkan asumsi perancang yang harus diverifikasi:

| Kode | Asumsi | Cara verifikasi |
|---|---|---|
| A-1 | Siswa memakai ponsel Android kelas bawah dengan kuota/sinyal terbatas. | Tanyakan pada wawancara berikutnya / survei kelas. |
| A-2 | Sebagian siswa lemah pada prasyarat (membaca koordinat, pengurangan bilangan negatif). | Pretest prasyarat singkat di M0. |
| A-3 | Soal kontekstual (literasi) belum biasa dikerjakan siswa. | Pretest literasi. |

## 3. Tujuan

### 3.1 Tujuan pembelajaran

Setelah memakai aplikasi, siswa mampu:

| Kode | Tujuan | Temuan | Proses literasi (PISA) |
|---|---|---|---|
| TP1 | Menjelaskan gradien sebagai perbandingan perubahan vertikal (Δy) terhadap perubahan horizontal (Δx), dan membandingkan kecuraman dua garis. | TW-2 | Menerapkan, Menafsirkan |
| TP2 | Menentukan tanda gradien dari arah garis (naik ke kanan → positif, turun ke kanan → negatif, mendatar → 0, tegak → tidak terdefinisi). | TW-3 | Menafsirkan |
| TP3 | Menentukan gradien dari grafik dengan menghitung Δy dan Δx pada kisi. | TW-2, TW-6 | Menerapkan |
| TP4 | Menentukan gradien dari dua titik dengan urutan pengurangan yang konsisten. | TW-5, TW-7 | Menerapkan |
| TP5 | Mengubah situasi nyata (ramp, tangga, atap, tarif ojek daring) menjadi model gradien. | — (literasi) | Merumuskan |
| TP6 | Menafsirkan nilai gradien dalam konteks (mis. "naik 1 m setiap maju 12 m") dan menilai kewajarannya. | — (literasi) | Menafsirkan & mengevaluasi |

### 3.2 Indikator keberhasilan produk

| Kode | Indikator | Target |
|---|---|---|
| K1 | N-gain skor tes literasi matematis (pretest → posttest) | Rata-rata ≥ 0,3 (sedang) |
| K2 | Beban kognitif yang dilaporkan (skala Paas 1–9) pada latihan | Median ≤ 5, cenderung turun antarmodul |
| K3 | Efisiensi instruksional (Paas & Van Merriënboer) | Positif pada posttest |
| K4 | Penyelesaian modul M0–M5 | ≥ 80% siswa |
| K5 | Kepraktisan (angket respons siswa & guru) | Kategori "praktis" (≥ 70%) |
| K6 | Kevalidan (ahli materi & ahli media) | ≥ 3,25 dari 4 |
| K7 | Indikator uji per fitur (lihat §9, kolom "Indikator uji") | Ditetapkan bersama pembimbing sebelum uji lapangan |

### 3.3 Di luar cakupan versi 1

- **Gradien dari persamaan garis** (y = mx + c, ax + by + c = 0) dan **garis sejajar/tegak lurus** — direncanakan versi 2 (M6–M7). Fokus versi 1 adalah *pengertian* gradien sesuai judul penelitian.
- Fitur sosial (chat, forum) dan papan peringkat.
- Penghitung waktu mundur atau tekanan waktu apa pun (bertentangan dengan TW-4).
- Aplikasi iOS.

## 4. Pengguna

| Persona | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Siswa (utama)** — profil seperti S01, 13–14 th, kelas VIII | Pernah melihat gradien di papan tulis; paham "miring" secara intuitif; sering tertukar tanda; tertinggal bila penjelasan cepat. | Gambar yang bisa digerakkan; tempo diatur sendiri; contoh satu per satu; tahu letak salahnya. |
| **Guru** | Mengajar beberapa kelas, waktu terbatas. | Membuat kelas, memantau kesulitan siswa (tanda tertukar, urutan pengurangan), membuka pre/posttest. |
| **Peneliti** | Mengumpulkan data untuk skripsi. | Ekspor anonim: skor, beban kognitif, pemakaian tempo, jenis kesalahan & perbaikannya. |

## 5. Kerangka Pedagogis

### 5.1 Prinsip pengelolaan beban kognitif

| Prinsip | Penerapan di GRADIKA | Temuan |
|---|---|---|
| **Kendali tempo oleh siswa** (*learner pacing*, segmentasi) | Tidak ada langkah yang maju otomatis. Setiap penjelasan/animasi punya tombol **Jeda**, **Ulangi**, **Lanjut**. Langkah sebelumnya tetap terlihat. | TW-4 |
| **Gambar dulu** (urutan visual → simbol) | Setiap konsep dibuka dengan grafik, baru kemudian kata dan rumus. | TW-1, TW-6 |
| **Urutan sederhana → kompleks** | Kecuraman (bandingkan) → arah & tanda → hitung kotak → rumus dua titik → konteks. | TW-2, TW-6 |
| **Manipulasi langsung** | Bidang koordinat interaktif: geser titik, lihat Δx, Δy, dan m berubah. | TW-4 |
| **Kontiguitas spasial** (anti *split-attention*) | Label Δy dan Δx menempel di grafik; rumus tepat di bawah grafik dengan warna yang sama. | TW-2, TW-5 |
| **Penanda** (*signaling*) | Δx selalu biru, Δy selalu oranye. Titik 1 dan titik 2 dibedakan dengan bentuk (● dan ■) dan indeks. | TW-3, TW-5 |
| **Worked example → fading → mandiri** | Contoh lengkap → 1 langkah kosong → 2 langkah kosong → soal mandiri. | TW-7 |
| **Umpan balik letak kesalahan** | Jawaban salah dicocokkan dengan miskonsepsi; aplikasi menyorot **langkah yang keliru** dan memberi langkah perbaikan. | TW-7 |
| **Koherensi (dengan pengecualian terbatas)** | Tanpa musik atau animasi hiasan. Animasi hanya untuk menunjukkan arah/perubahan. Maskot **Gradi** & hiasan pastel diam **hanya** di layar non-belajar (masuk, peta belajar, layar selesai, skor) — keputusan pemilik proyek 14 Nov 2026 agar aplikasi tidak terasa sepi. | TW-4 |
| **Pra-pelatihan** | M0 menyegarkan koordinat & pengurangan bilangan negatif. | A-2 |
| **Expertise reversal** | Bimbingan dikurangi bila siswa lancar, ditambah bila kesulitan (§6.5). | TW-7 |
| **Self-explanation** | Pertanyaan pilihan singkat "Mengapa…?" setelah contoh, untuk melatih *menjelaskan* gradien. | TW-2 |
| **Mengurangi beban afektif** | Tanpa batas waktu, tanpa skor publik, maksimal 5 soal per sesi, bahasa ramah. | TW-4 |

### 5.1a Pemetaan fitur → jenis beban kognitif (IL / EL / GL)

IL = beban intrinsik (kerumitan materi; **dikelola**, tidak dihilangkan) · EL = beban ekstrinsik (akibat cara penyajian; **dikurangi**) · GL = beban *germane* (usaha membangun skema; **didorong**). Diukur dengan rating satu ketukan per soal (`load_rated`, 1–9) dan angket Leppink (3 butir IL, 3 EL, 4 GL) setelah Tes Akhir.

| Fitur | IL | EL | GL |
|---|---|---|---|
| Urutan M0 → M5, pra-pelatihan M0, modul terbuka berurutan | **Dikelola**: elemen baru masuk bertahap; prasyarat (koordinat, bilangan negatif) diaktifkan lebih dulu | — | — |
| Satu layar satu ide, teks ≤ 40 kata, kalimat ≤ 15 kata | Dikelola | **Dikurangi**: tidak ada informasi bersaing di satu layar | — |
| Jeda / Ulangi / Lanjut, tanpa maju otomatis (TW-4) | — | **Dikurangi**: siswa mengatur tempo sendiri | — |
| Label menempel, Δx biru / Δy oranye, ● ■ | — | **Dikurangi**: tanpa *split-attention*, penanda konsisten | Didorong: warna menghubungkan grafik ↔ rumus |
| Contoh lengkap → 1 kosong → 2 kosong → mandiri | **Dikelola** (*fading*) | Dikurangi di awal | **Didorong**: siswa melengkapi langkah sendiri |
| Umpan balik letak kesalahan + 3 petunjuk bertahap | — | Dikurangi: siswa tidak menebak-nebak letak salah | **Didorong**: memperbaiki skema miskonsepsi |
| Mesin adaptif (naik/turun tahap dari benar + rating beban) | **Dikelola**: tingkat kesulitan mengikuti kesiapan | — | — |
| **Asisten AI** (F-40): tertutup bawaan, satu balasan, ≤ 60 kata, bantuan naik bertahap, tanpa jawaban akhir, maks. 5/soal | Dikelola: bantuan menyesuaikan kesulitan | **Dikurangi**: tidak menambah isi layar sampai diminta | **Didorong**: pertanyaan pancingan, siswa tetap menghitung sendiri |
| **Narasi 🔊** (F-41): hanya saat ditekan, kecepatan bisa diatur | — | Dikurangi bagi siswa yang lambat membaca (modalitas); opsional agar tidak menimbulkan efek redundansi | — |
| **Efek suara** (F-42): ≤ 0,5 detik, lembut, bisa dimatikan, tanpa musik | — | Dijaga rendah: hanya penanda benar/salah/selesai | Penguat umpan balik |
| **Permainan** (F-43): terbuka setelah M2/M3, 5 ronde, tanpa waktu & peringkat | **Dikelola**: hanya konsep yang sudah dipelajari | Dikurangi: tanpa tekanan waktu | **Didorong**: latihan ambil (*retrieval*) dengan garis/target baru |
| **Progres** (F-44): hanya diri sendiri, 4 indikator literasi | — | — | Didorong: refleksi diri (metakognisi) |
| Maskot & hiasan diam hanya di layar non-belajar | — | Dijaga: tidak ada di layar materi/soal | — |

### 5.2 Literasi Matematis (PISA 2022)

- **Indikator (sesuai kisi-kisi tes, lihat [research-plan.md](research-plan.md) §3):** Penalaran matematis (*reason*), Merumuskan (*formulate*), Menerapkan (*employ*), Menafsirkan & Mengevaluasi (*interpret*). Masing-masing bernilai maksimum 6; total 24.
- **Konten:** Perubahan dan Hubungan.
- **Konteks:** Personal (tangga rumah), Pekerjaan (ramp kursi roda 1:12, kemiringan atap), Sosial (tarif ojek daring), Ilmiah (grafik jarak–waktu).
- Setiap soal dan tugas literasi menandai prosesnya agar skor dapat dianalisis per proses.

## 6. Kebutuhan Fungsional

Prioritas: **P0** = wajib MVP, **P1** = penting, **P2** = nanti.

### 6.1 Akun & kelas

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-01 | Guru mendaftar dengan email & kata sandi. | P0 |
| F-02 | Guru membuat kelas dan mendapat kode kelas 6 karakter. | P0 |
| F-03 | Siswa masuk dengan **kata sandi dari guru**, lalu mengisi **nama lengkap, kelas, nomor absen** (kode peserta otomatis dari kelas + absen atau dari guru). Tanpa email/nomor HP. | P0 |
| F-05 | **Jawaban tidak hilang:** tersimpan setiap diisi + cadangan otomatis berlapis (IndexedDB, localStorage, berkas internal APK, Documents/GRADIKA) + pemulihan otomatis + pulihkan dari berkas. | P0 |
| F-04 | Guru dapat mereset PIN siswa. | P1 |

### 6.2 Penyajian materi

| ID | Kebutuhan | Temuan | Prioritas |
|---|---|---|---|
| F-10 | Peta belajar berisi modul berurutan; modul berikut terbuka setelah modul sebelumnya selesai (guru dapat membuka semua). | TW-6 | P0 |
| F-11 | Setiap modul terdiri dari segmen pendek; satu ide per layar; urutan **gambar → penjelasan → rumus**. | TW-6 | P0 |
| F-12 | **Bidang koordinat interaktif**: siswa menggeser titik; Δx, Δy, dan m diperbarui langsung di grafik. | TW-4 | P0 |
| F-13 | **Kendali tempo** di setiap penjelasan & animasi: Jeda, Ulangi, Lanjut. Tidak ada maju otomatis. Langkah yang sudah lewat tetap tampil dan bisa diketuk untuk diputar ulang. | TW-4 | P0 |
| F-14 | **Pembanding kecuraman**: dua atau tiga garis pada satu bidang, masing-masing dengan segitiga Δy/Δx; siswa memilih garis yang lebih curam dan alasannya. | TW-2 | P0 |
| F-15 | **Animasi arah garis**: penanda berjalan sepanjang garis dari kiri ke kanan; saat naik muncul tanda "+", saat turun "−", mendatar "0", tegak "tidak terdefinisi". Dapat dijeda & diulang (F-13). | TW-3 | P0 |
| F-16 | **Pemandu dua titik**: siswa memilih Titik 1 dan Titik 2, koordinat dipasangkan (x₁, y₁) dan (x₂, y₂), lalu Δy dan Δx disusun dengan urutan yang **dikunci sama** ("titik yang di depan di atas, juga di depan di bawah"). | TW-5 | P0 |
| F-17 | Alur **worked example → fading → mandiri** untuk setiap konsep, langkah ditampilkan satu per satu. | TW-7 | P0 |
| F-18 | Tombol "Ingat lagi" membuka kartu prasyarat singkat tanpa keluar dari soal. | A-2 | P1 |
| F-19 | Narasi audio opsional (dapat dimatikan; teks tidak diulang bersamaan). | TW-6 | P2 |

### 6.3 Modul versi 1

| Modul | Judul | Isi inti | Temuan |
|---|---|---|---|
| M0 | Siap-siap | Membaca titik di bidang Kartesius; pengurangan bilangan negatif. | A-2 |
| M1 | Seberapa Miring? | Eksplorasi naik & maju; kecuraman = naik untuk setiap maju 1 (istilah gradien); 3 soal "garis mana lebih curam?" dengan pengecoh. | TW-2, TW-6 |
| M2 | Arah Garis dan Tanda Gradien | Animasi kiri → kanan; positif, negatif, nol, tidak terdefinisi; mengelompokkan garis. | TW-3 |
| M3 | Gradien dari Grafik | Menghitung kotak Δy dan Δx; tanda mengikuti arah langkah. | TW-2, TW-6 |
| M4 | Gradien dari Dua Titik | Dari hitung kotak ke rumus m = (y₂ − y₁)/(x₂ − x₁); urutan bebas asal konsisten. | TW-5, TW-7 |
| M5 | Gradien di Sekitar Kita | Tugas literasi: papan untuk gerobak (batas 1/4), ongkos kirim paket, rangka atap, tangga rumah. Konteks sengaja berbeda dari soal pretest/posttest. | TP5, TP6 |

Versi 2 (P2): M6 Gradien dari Persamaan, M7 Sejajar & Tegak Lurus.

### 6.4 Latihan, petunjuk, dan umpan balik

| ID | Kebutuhan | Temuan | Prioritas |
|---|---|---|---|
| F-20 | Jenis soal: pilihan ganda, isian pecahan/angka, geser titik, **pilih garis lebih curam**, **kelompokkan tanda gradien**, susun langkah, pilih makna. | TW-2, TW-3 | P0 |
| F-21 | Petunjuk bertingkat (3 level): pengingat konsep → langkah pertama → contoh serupa. | TW-7 | P0 |
| F-22 | **Umpan balik letak kesalahan**: menyebut langkah yang keliru (mis. "Langkah 2: urutan Δx terbalik"), menyorot langkah itu, dan memberi satu langkah perbaikan. | TW-7 | P0 |
| F-23 | Maksimal 5 soal per sesi latihan, tanpa batas waktu. | TW-4 | P0 |
| F-24 | Soal cerita disajikan dengan **Pemandu 4 Langkah**: Pahami → Rumuskan → Hitung → Tafsirkan. | TP5, TP6 | P0 |
| F-25 | Pertanyaan *self-explanation* (pilihan) setelah worked example, mis. "Mengapa garis ini lebih curam?" | TW-2 | P1 |

### 6.5 Adaptivitas

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-30 | Setelah setiap soal latihan, siswa menilai **"Seberapa berat kamu berpikir untuk soal tadi?"** (skala Paas 1–9, satu ketukan). | P0 |
| F-31 | Aturan adaptif: benar 2× berturut-turut **dan** beban ≤ 4 → lewati satu tahap fading; salah **atau** beban ≥ 7 → tambah contoh. | P0 |
| F-32 | Ambang batas dapat dikonfigurasi peneliti. | P1 |

### 6.6 Asesmen

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-40 | Pretest & posttest literasi matematis (paket setara), dibuka/ditutup guru. *Versi sekarang: Tes Awal/Tes Akhir di aplikasi dengan kode peserta, draf tersimpan otomatis, rating beban per soal, berkas jawaban diunduh siswa. Pembukaan/penutupan oleh guru menunggu server.* | P0 |
| F-44 | Halaman guru/peneliti (sementara): impor berkas jawaban, penilaian per tahap rubrik, ringkasan nilai, N-gain, skor per indikator, efisiensi, ekspor CSV. | P0 |
| F-41 | Skor per indikator literasi (penalaran / merumuskan / menerapkan / menafsirkan), dengan skor parsial per tahap sesuai kisi-kisi. | P0 |
| F-42 | ~~Soal uraian dinilai guru dengan rubrik~~ → tes terstruktur dinilai otomatis; siswa melihat skor & pembahasan setelah Tes Akhir (keputusan 13 Nov 2026). Catatan lama: Termasuk butir "jelaskan apa itu gradien" untuk membandingkan penjelasan sebelum & sesudah (indikator TW-2/TW-6). | P1 |
| F-43 | Angket respons siswa (kepraktisan) di akhir. | P1 |

### 6.7 Dasbor guru & peneliti

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-50 | Kemajuan kelas per modul. | P0 |
| F-51 | Daftar "siswa perlu bantuan" (beban tinggi / salah beruntun / banyak petunjuk). | P1 |
| F-52 | Kesalahan terbanyak di kelas (tanda tertukar, urutan pengurangan, Δx/Δy tertukar). | P1 |
| F-53 | **Indikator fitur** (§9): ketepatan membandingkan kecuraman, ketepatan mengelompokkan tanda, ketepatan urutan substitusi, persentase kesalahan yang diperbaiki setelah umpan balik, pemakaian tombol tempo. | P1 |
| F-54 | Ekspor CSV anonim (memakai `researchCode`). | P0 |

### 6.8 Offline & distribusi

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-60 | Modul yang sudah dibuka dapat dipelajari offline; jawaban disimpan lalu disinkronkan saat online. | P0 |
| F-61 | Unduhan awal ≤ 2 MB; setiap modul ≤ 500 KB (tanpa audio). | P0 |
| F-62 | Tersedia sebagai **APK Android offline** (Capacitor, Android 5.1+, dibagikan langsung) dan **satu berkas HTML untuk komputer lab**; ekspor data lewat berkas. | P0 |

## 7. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| Perangkat | Android 8+, RAM 2 GB, layar 360 × 640 px. |
| Kinerja | Geseran titik dan animasi merespons < 100 ms; muat pertama < 3 detik di 3G. |
| Bahasa | Bahasa Indonesia sederhana, menyapa "kamu", kalimat ≤ 15 kata, teks penjelasan ≤ 40 kata per layar. |
| Aksesibilitas | Kontras WCAG AA; warna tidak menjadi satu-satunya penanda; huruf ≥ 16 px; target sentuh ≥ 44 px; animasi menghormati "kurangi gerak". |
| Privasi | UU No. 27 Tahun 2022 (PDP): data minimal, tanpa email/HP/foto siswa, persetujuan orang tua/sekolah, ekspor anonim. |
| Keandalan | Tidak ada jawaban yang hilang saat koneksi terputus. |
| Kurikulum | Kurikulum Merdeka Fase D, elemen Aljabar (relasi & fungsi, persamaan garis lurus). |

## 8. Alur Pengguna Utama

1. **Siswa** masuk dengan kode kelas → pretest → peta belajar → M0.
2. Di setiap segmen: **gambar** → penjelasan langkah demi langkah (Jeda/Ulangi/Lanjut) → contoh → coba (petunjuk bila perlu) → nilai beban 1–9 → umpan balik letak kesalahan → segmen berikutnya.
3. Setelah M5 → posttest → angket.
4. **Guru** membuat kelas → membagikan kode → membuka pretest → memantau dasbor → membuka posttest.
5. **Peneliti** mengekspor data untuk analisis.

## 9. Matriks Penelusuran: Temuan → Fitur → Indikator Uji

Sesuai catatan laporan wawancara, setiap fitur memiliki bukti temuan, rasional teori, perilaku yang diharapkan, dan indikator uji.

| Temuan | Rasional teori | Fitur | Perilaku siswa yang diharapkan | Indikator uji |
|---|---|---|---|---|
| TW-2 | Konsep perlu dihubungkan ke elemen Δy & Δx secara visual (kontiguitas, signaling). | F-14 Pembanding kecuraman, M1, F-25 | Memilih garis lebih curam berdasarkan Δy/Δx, bukan hanya "lebih tinggi". | % benar soal "garis mana lebih curam + alasan" tanpa petunjuk. |
| TW-3 | Arah → tanda adalah hubungan yang harus diotomatisasi (skema). | F-15 Animasi arah garis, M2 | Mengelompokkan garis baru ke positif/negatif/nol/tidak terdefinisi tanpa petunjuk. | % benar tugas pengelompokan tanda pada garis yang belum pernah dilihat. |
| TW-1, TW-4 | Kendali tempo oleh siswa mengurangi beban ekstrinsik (segmentasi, *learner pacing*). | F-12 Bidang interaktif, F-13 Jeda/Ulangi/Lanjut | Menjeda/mengulang saat perlu, tidak tertinggal. | Frekuensi pemakaian Jeda/Ulangi; beban rata-rata segmen; observasi pemahaman perubahan kemiringan. |
| TW-5 | Memasangkan koordinat adalah sumber beban intrinsik; pemandu langkah memecah elemen yang saling terkait. | F-16 Pemandu dua titik, M4 | Menyusun Δy dan Δx dengan urutan konsisten. | % ketepatan urutan substitusi pada soal dua titik yang berbeda. |
| TW-6 | Urutan visual → simbol; segmentasi. | F-11, urutan M1 → M4 | Menjelaskan gradien dengan kata sendiri. | Skor rubrik butir "jelaskan apa itu gradien" sebelum vs sesudah. |
| TW-7 | Worked example & umpan balik elaboratif mendukung *germane load*. | F-17, F-21, F-22 | Memperbaiki kesalahan setelah membaca umpan balik. | % kesalahan (per jenis miskonsepsi) yang diperbaiki pada percobaan berikutnya. |
| A-2 | Pra-pelatihan. | M0, F-18 | Membaca koordinat & mengurangi bilangan negatif dengan benar. | Skor prasyarat M0; frekuensi buka "Ingat lagi". |
| A-1 | Kendala perangkat. | F-60, F-61, F-62 | Belajar tanpa terganggu sinyal. | Jumlah event tersinkron vs tertunda; keluhan uji coba. |
| TW-7, TW-4 | *Scaffolding* bertahap & *fading*: bantuan naik sesuai kesulitan (percobaan salah, petunjuk dibuka), siswa tetap mengerjakan sendiri. | F-40 Asisten AI (latihan saja, online, bantuan "mulai → cek langkah → contoh serupa", maks. 5 per soal, tanpa jawaban akhir) | Memakai bantuan lalu memperbaiki langkah sendiri. | Event `tutor_requested`/`tutor_responded`; % soal benar setelah memakai Asisten; rating beban soal dengan vs tanpa Asisten. |
| TW-3, TW-2 | Latihan ambil (*retrieval practice*) dan variasi contoh memperkuat skema; tanpa tekanan waktu (beban afektif rendah). | F-43 Permainan: "Tebak Tanda" (garis baru acak) & "Cocokkan Gradien" (letakkan B agar m tepat), 5 ronde | Menentukan tanda dari garis baru; menyusun Δy/Δx untuk gradien yang diminta. | `game_round_completed` (benar pertama kali, alasan salah: tanda/terlalu curam/terlalu landai). |
| TW-7 | Refleksi diri (metakognisi) tanpa perbandingan sosial. | F-44 Progres belajarku (modul, latihan, 4 indikator literasi; skor tes hanya setelah Tes Akhir) | Mengenali bagian yang masih lemah. | Kunjungan halaman progres; angket butir kepraktisan. |
| TW-4, TW-6 | Prinsip modalitas (kata lisan + gambar); kendali siswa atas tempo. Narasi **opsional & tidak otomatis** untuk menghindari efek redundansi. | F-41 Narasi 🔊 + kecepatan bicara; F-42 efek suara pendek benar/salah/selesai | Mendengarkan ulang bagian yang sulit dibaca, tanpa terganggu bunyi. | Angket respons (butir kenyamanan); keluhan "berisik" pada uji coba; beban EL. |

> **Keputusan pemilik proyek, 27 Nov 2026:** suara (F-41, F-42) dan Asisten AI online (F-40) disetujui "asal tidak berlebihan dan tidak mengganggu konsentrasi siswa". Batasannya tertulis di [agents.md](agents.md) §2 aturan 7 & 12. Model pembelajaran RMT menunggu dokumen resmi dari dosen (SPADA) — tahapannya belum dipetakan dan tidak boleh dikarang.

## 10. Rencana Evaluasi (ADDIE)

| Tahap | Kegiatan |
|---|---|
| Analysis | Wawancara siswa (S01 selesai; tambah S02–S03), analisis kurikulum, miskonsepsi. |
| Design | Alur materi, storyboard, wireframe, instrumen (tes literasi, skala beban, angket). |
| Development | Pembuatan aplikasi; validasi ahli materi (2) dan ahli media (2), skala 1–4. |
| Implementation | Uji *one-to-one* (3 siswa) → kelompok kecil (6–10 siswa) → uji lapangan 1–2 kelas (*one-group pretest–posttest*). |
| Evaluation | N-gain literasi; beban kognitif (Paas 1–9; opsional angket Leppink dkk., 2013); efisiensi E = (z_skor − z_beban)/√2; kepraktisan; indikator fitur §9. |

## 11. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Temuan satu siswa tidak mewakili | Wawancara tambahan; variasi dicatat; fitur divalidasi lewat uji *one-to-one*. |
| Animasi memberatkan ponsel murah | Animasi SVG sederhana; mode "kurangi gerak" menampilkan urutan gambar statis. |
| Siswa memberi rating beban asal-asalan | Satu ketukan, dijelaskan di M0, dianalisis bersama skor & waktu. |
| Koneksi sekolah buruk | Offline-first, antrean sinkronisasi. |
| Waktu pengembangan terbatas | Fokus P0; konten dalam JSON agar mudah ditambah. |
| Data anak bocor | Data minimal, PIN, HTTPS, ekspor anonim. |

## 12. Pertanyaan Terbuka

1. Apakah wawancara tambahan (S02, S03) memperkuat atau berbeda dari TW-1 … TW-7?
2. Apakah gradien dari persamaan (M6) perlu masuk versi 1 agar sesuai cakupan penelitian?
3. Apakah sekolah mengizinkan ponsel di kelas, atau aplikasi dipakai di rumah? (verifikasi A-1)
4. Apakah narasi audio dibutuhkan (perlu rekaman suara)?
5. Desain uji lapangan: satu kelompok atau dengan kelas kontrol? Berapa pertemuan?

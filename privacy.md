# Privasi & Persetujuan — GRADIKA

GRADIKA dipakai oleh anak berusia 13–14 tahun. Dokumen ini menjelaskan data apa yang dikumpulkan, untuk apa, dan bagaimana dilindungi, sesuai **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi**. Detail teknis ada di [architecture.md](architecture.md) §9.

## 1. Prinsip

1. **Data seminimal mungkin** — hanya yang perlu untuk belajar dan penelitian.
2. **Identitas seperlunya** — hanya **nama, kelas, dan nomor absen** (keputusan pemilik proyek, 14 Nov 2026) agar guru mengenali jawaban. Tidak ada email, nomor HP, foto, alamat, atau lokasi.
3. **Persetujuan dulu** — data siswa hanya dipakai untuk penelitian setelah ada persetujuan sekolah dan orang tua.
4. **Anonim saat dianalisis** — ekspor penelitian memakai kode acak (`researchCode`), bukan nama.

## 2. Data yang Dikumpulkan

| Data | Siapa | Untuk apa | Disimpan di |
|---|---|---|---|
| Nama lengkap, kelas, nomor absen, kode peserta | Siswa | Guru mengenali jawaban & rekap kelas | HP siswa (IndexedDB + cadangan), berkas tes yang dikirim ke guru |
| Kode kelas | Siswa | Menghubungkan siswa ke guru | Server |
| Jawaban, petunjuk dibuka, waktu, rating beban, aksi Jeda/Ulangi | Siswa | Bimbingan adaptif & penelitian | Ponsel (IndexedDB), lalu server |
| Skor pretest/posttest | Siswa | Penelitian | Server |
| Nama, email, kata sandi (di-*hash*) | Guru | Akun guru | Server |

**Tidak dikumpulkan:** email/HP siswa, tanggal lahir, alamat, foto, lokasi, kontak, isi ponsel lain. APK tidak meminta izin kamera, lokasi, mikrofon, atau kontak.

### 2.1 Berkas yang diunduh dari aplikasi (sebelum server tersedia)

| Berkas | Isi | Tidak berisi |
|---|---|---|
| `gradika-pretest-<kode>.json` / `…posttest…` | Nama, kelas, absen, kode peserta, jawaban, rating beban, waktu | Kontak, lokasi |
| `gradika-cadangan-<kode>.json` & `Documents/GRADIKA/` di HP | Cadangan lengkap (data diri, progres, jawaban, catatan belajar) | Kontak, lokasi |
| `gradika-rekap-guru.csv` | Nama, kelas, absen, nilai — **untuk guru saja** | — |
| `gradika-penelitian-anonim.csv`, `gradika-skor-per-butir.csv` | **Hanya kode peserta** + nilai — untuk skripsi/lampiran | Nama, kelas, absen |
| `gradika-catatan-S01.json` | Kode peserta, catatan belajar (jawaban latihan, petunjuk, Jeda/Ulangi, rating beban) | Nama, kontak, lokasi |
| `gradika-ringkasan.csv` (peneliti) | Kode peserta, nilai, N-gain, skor per indikator, efisiensi | Nama, kontak |

Berkas dikirim siswa ke guru lewat jalur yang disepakati sekolah. Guru/peneliti menyimpannya di folder yang hanya bisa dibuka tim penelitian, dan menghapusnya sesuai §3. Data yang dilaporkan di skripsi **hanya** berkas anonim. Berkas yang memuat nama (berkas tes, cadangan, rekap guru) disimpan guru/peneliti dan tidak dibagikan ke pihak lain.

## 3. Penyimpanan & Penghapusan

- Koneksi selalu HTTPS.
- Data disimpan selama penelitian berlangsung, lalu dihapus paling lambat **1 tahun** setelah penelitian selesai (atau lebih cepat bila diminta).
- Guru dapat menghapus kelas beserta seluruh data siswanya kapan saja.
- Siswa/orang tua dapat meminta data dihapus melalui guru.

## 4. Akses Data

| Peran | Dapat melihat |
|---|---|
| Siswa | Progresnya sendiri |
| Guru | Siswa di kelasnya sendiri |
| Peneliti | Data anonim (`researchCode`) dari kelas yang memberi persetujuan |

## 5. Templat Surat Persetujuan Orang Tua/Wali

> **SURAT PERSETUJUAN ORANG TUA/WALI**
>
> Yang bertanda tangan di bawah ini, orang tua/wali dari siswa:
>
> Nama siswa: ……………………………… Kelas: ………
>
> menyatakan **bersedia / tidak bersedia** (coret salah satu) anak saya ikut serta dalam penelitian berjudul *"Analisis Pemahaman Konsep dan Kesulitan Belajar Siswa pada Materi Kemiringan (Gradien) dalam Persamaan Garis Lurus Kelas VIII SMP sebagai Dasar Perancangan Aplikasi Android"* yang dilakukan oleh Intan Anugra Salsabila (NIM 2225250154).
>
> Saya memahami bahwa:
> 1. Anak saya akan memakai aplikasi GRADIKA dan mengerjakan tes matematika.
> 2. Aplikasi mencatat nama, kelas, dan nomor absen anak saya agar guru mengenali jawabannya; aplikasi tidak meminta email, nomor HP, foto, atau lokasi.
> 3. Hasil penelitian hanya memakai kode, bukan nama anak saya.
> 4. Keikutsertaan bersifat sukarela dan tidak memengaruhi nilai rapor.
> 5. Anak saya boleh berhenti kapan saja, dan datanya dapat dihapus atas permintaan.
>
> ……………, ………………… 2026
>
> Orang tua/wali,
>
> (………………………………)

Simpan salinan surat yang sudah ditandatangani. Guru menandai kolom `consent` di aplikasi hanya untuk siswa yang suratnya sudah diterima.

## 6. Kebijakan Privasi Singkat (ditampilkan di aplikasi)

> **Privasi kamu**
> Nama, kelas, dan nomor absenmu hanya untuk gurumu.
> GRADIKA tidak meminta email, nomor HP, foto, atau lokasimu.
> Jawabanmu dipakai untuk membantumu belajar.
> Untuk penelitian, namamu diganti dengan kode acak.
> Kamu boleh meminta datamu dihapus melalui gurumu.

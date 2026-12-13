# Panduan Guru — GRADIKA

**GRADIKA** — *Belajar Kemiringan Garis Langkah demi Langkah.*
Aplikasi belajar gradien untuk siswa SMP kelas VIII. Berjalan **sepenuhnya offline**; data dikumpulkan lewat **ekspor berkas**.

---

## 1. Yang Perlu Disiapkan

| Perangkat | Berkas | Cara pasang |
|---|---|---|
| HP Android siswa (Android 5.1 ke atas) | `GRADIKA.apk` (± 4 MB) | Kirim lewat WhatsApp/Bluetooth/flashdisk → buka berkasnya → izinkan **"Instal dari sumber tidak dikenal"** → Instal. |
| Komputer lab (Windows/Linux/Mac) | `GRADIKA-lab.html` (satu berkas) | Salin ke komputer → klik dua kali → terbuka di **Google Chrome** atau **Microsoft Edge**. Tidak perlu instal, tidak perlu internet. |

- Satu perangkat = satu siswa. Jawaban tersimpan di perangkat itu.
- Di lab, gunakan **komputer dan akun yang sama** untuk siswa yang sama di setiap pertemuan.
- Jangan "Hapus data aplikasi" / "Hapus riwayat browser" sebelum penelitian selesai.

## 2. Kata Sandi & PIN

| Untuk | Nilai bawaan | Keterangan |
|---|---|---|
| **Kata sandi masuk siswa** | `LERENG8` | Disebutkan guru di awal pertemuan 1. Cukup sekali per perangkat. |
| **PIN halaman guru** | `1408` | Untuk membuka *Pengaturan → Halaman guru/peneliti*. Jangan dibagikan ke siswa. |

Kata sandi dipakai untuk **mengatur alur kelas**, bukan untuk mengamankan data. Mengganti nilainya dilakukan saat membuat APK (lihat [deployment.md](deployment.md) §4):

```powershell
$env:VITE_STUDENT_PASSWORD="KATASANDIBARU"; $env:VITE_TEACHER_PIN="1234"; pnpm build:apk
```

## 3. Data Diri Siswa

Setelah kata sandi, siswa mengisi sekali:

| Isian | Contoh | Catatan |
|---|---|---|
| Nama lengkap | Siti Aisyah | Sesuai daftar hadir |
| Kelas | VIII A | |
| Nomor absen | 7 | 1–60 |
| Kode peserta | *(kosong)* → otomatis **VIIIA-07** | Boleh diisi kode dari guru, mis. S01 |

- Pastikan siswa menulis nama & absen dengan benar sebelum Tes Awal (bisa diubah di ⚙ Pengaturan).
- Rekap guru memuat nama; data untuk skripsi diekspor **anonim** (hanya kode).

## 3a. Jawaban Tidak Hilang

- Setiap isian langsung tersimpan; cadangan otomatis dibuat di beberapa tempat di HP, termasuk folder **Documents/GRADIKA** (tetap ada walau aplikasi terhapus).
- Saat Tes dikumpulkan, salinan berkas jawaban otomatis disimpan di **Documents/GRADIKA**.
- Bila data di aplikasi hilang (mis. data aplikasi dibersihkan), GRADIKA **memulihkan otomatis** saat dibuka.
- Pindah HP / pasang ulang: ⚙ Pengaturan → **Pulihkan dari berkas cadangan** → pilih `Documents/GRADIKA/gradika-cadangan.json` dari HP lama (kirim lewat WhatsApp/Bluetooth).
- Android 6–9 akan menanyakan izin **"akses file"** saat pertama dibuka — minta siswa memilih **Izinkan**.
- Di lab: jangan hapus riwayat/data browser; ajak siswa menekan **Simpan cadangan sekarang** di akhir pertemuan dan simpan berkasnya di flashdisk guru.

## 4. Rencana 3 Pertemuan

Setiap pertemuan ± 2 × 40 menit. Tidak ada batas waktu di aplikasi; siswa yang lebih cepat boleh mengulang modul.

| Pertemuan | Kegiatan | Isi aplikasi | Perkiraan waktu |
|---|---|---|---|
| **1** | Pembukaan, sebut kata sandi, bagikan kode peserta | — | 10 menit |
| | **Tes Awal** | 📝 Tes Awal (4 soal) | 30 menit |
| | Belajar | M0 Siap-siap → M1 Seberapa Miring? | 40 menit |
| **2** | Lanjut belajar | M2 Arah Garis & Tanda → M3 Gradien dari Grafik | 80 menit |
| **3** | Lanjut belajar | M4 Dua Titik → M5 Gradien di Sekitar Kita | 50 menit |
| | **Tes Akhir** | 📝 Tes Akhir (4 soal) | 30 menit |
| | Siswa melihat **skor & pembahasan**; kumpulkan berkas | Skor & Pembahasan | — |
| | **Angket** siswa (respons + beban berpikir), kirim berkas angket | 📋 Angket | 5–10 menit |
| | Guru mengisi angket guru (kertas) | *Angket Respons Siswa dan Guru.docx* | 5 menit |

**Siswa yang tertinggal:** modul terbuka berurutan. Bila waktu habis, guru dapat membuka *Halaman guru* (PIN) di HP siswa → nyalakan **"Buka semua modul"**.

**Mengapa skor Tes Awal belum muncul?** Disengaja: kunci Tes Awal baru diperlihatkan setelah Tes Akhir agar siswa tidak sekadar mengingat jawaban (data penelitian tetap sahih).

## 5. Mengumpulkan Data

| Dari | Siswa melakukan | Hasil |
|---|---|---|
| Tes Awal (P1) | Setelah *Kumpulkan* → **Kirim berkas jawaban** | `gradika-pretest-S01.json` |
| Tes Akhir (P3) | Setelah *Kumpulkan* → **Kirim berkas jawaban** | `gradika-posttest-S01.json` |
| Angket (P3) | Setelah *Kumpulkan* → **Kirim berkas angket** | `gradika-angket-S01.json` |
| Catatan belajar (opsional, P3) | Pengaturan → **Unduh catatan belajar** | `gradika-catatan-S01.json` |

- **Di HP:** tombol membuka lembar *Bagikan* → pilih WhatsApp (ke nomor guru), Bluetooth, atau Google Drive.
- **Di lab:** berkas tersimpan di folder **Unduhan** komputer → kumpulkan dengan flashdisk.
- Berkas tes & angket berisi nama, kelas, absen, kode peserta, jawaban, dan rating beban. Catatan belajar hanya berisi kode peserta.

**Lebih mudah: kirim otomatis lewat Supabase (perlu internet).** Bila Supabase sudah diatur ([deployment.md](deployment.md) §7), siswa **tidak perlu mengirim berkas**. Setelah menekan *Kumpulkan*, layar menampilkan "✓ Sudah terkirim otomatis ke gurumu". Bila HP offline, muncul "akan terkirim otomatis saat ada internet", dan jawaban tetap aman di HP. Guru mengambil semuanya di Halaman guru → **1b** → **Ambil jawaban & angket**. Tombol kirim berkas tetap ada sebagai cadangan.

## 6. Melihat Hasil

1. Buka GRADIKA di HP/komputer guru → ⚙ Pengaturan → **Halaman guru / peneliti** → masukkan PIN.
2. **Impor** semua berkas `gradika-pretest-…` dan `gradika-posttest-…` (boleh sekaligus).
3. Nilai dihitung **otomatis**: nilai 0–100, N-gain + kategori, skor per indikator, efisiensi.
4. Ketuk nilai seorang siswa untuk melihat jawabannya per langkah (✓/✗ + pembahasan).
5. Unduh **Ringkasan (CSV)** dan **Skor per butir (CSV)** untuk Excel/SPSS.

## 7. Masalah Umum

| Masalah | Solusi |
|---|---|
| APK tidak mau terpasang | Izinkan "Instal dari sumber tidak dikenal" untuk WhatsApp/File Manager; pastikan Android 5.1+. |
| Layar putih di HP sangat lama | Perbarui **Android System WebView** / Chrome dari Play Store (sekali saja, butuh internet). |
| Siswa lupa kata sandi | Sebutkan ulang `LERENG8`. Data tidak hilang. |
| Siswa salah ketik kode peserta | Pengaturan → Kode peserta → Ubah (sebelum mengumpulkan tes). |
| Jawaban tes sudah dikumpulkan tetapi ingin diubah | Tidak bisa (disengaja). Catat di buku guru. |
| Berkas lab tidak tersimpan | Gunakan Chrome/Edge; cek folder Unduhan. Jangan membuka berkas dari dalam ZIP. |
| HP siswa rusak di tengah penelitian | Siswa memakai HP lain dengan kode yang sama; tes yang belum dikumpulkan harus diulang. |

## 7a. Suara & Asisten AI (opsional)
- **Suara**: efek pendek saat latihan benar/salah/selesai, dan tombol 🔊 Dengarkan. Tidak ada musik dan tidak berbunyi sendiri. Siswa bisa mematikannya di Pengaturan → Suara. Di lab, siapkan headset atau minta volume kecil.
- **Asisten AI**: hanya di latihan (tidak di Tes Awal/Akhir). Siswa memilih "Aku bingung mulai dari mana", "Cek langkahku", atau "Beri contoh serupa". Asisten tidak menyebut jawaban akhir; maksimal 5 pertanyaan per soal.
- **Permainan** (peta belajar → 🎮): Tebak Tanda terbuka setelah M2, Cocokkan Gradien setelah M3. Cocok untuk siswa yang selesai lebih cepat.
- **Progres belajarku** (peta belajar → 📈): siswa melihat modul, latihan, dan 4 indikator literasinya sendiri.
- Cara menyalakan: jalankan server (deployment.md §6), lalu Halaman guru → 5. Asisten AI → isi alamat → Simpan & cek. Bila tidak ada internet, siswa tetap bisa belajar dengan Petunjuk.

## 8. Privasi

Lihat [privacy.md](privacy.md). Ringkasnya: tanpa nama, email, nomor HP, foto, atau lokasi; data hanya kode peserta; minta persetujuan orang tua sebelum pertemuan 1.

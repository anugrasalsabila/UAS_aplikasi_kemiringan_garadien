# Instalasi, Deploy & APK — GRADIKA

Panduan langkah demi langkah untuk Windows. Arsitektur: [architecture.md](architecture.md) §11.

## 1. Aplikasi yang Dibutuhkan

| Aplikasi | Versi | Status di laptop pengembang | Cara pasang |
|---|---|---|---|
| Node.js | 20+ | ✅ v26 | `winget install OpenJS.NodeJS.LTS` |
| pnpm | 9+ | ✅ 12.18 | `npm install -g pnpm` |
| Git | 2.40+ | ✅ 2.55 | `winget install Git.Git` |
| Docker Desktop (+ WSL2) | 4.x | ✅ 4.99 | `winget install Docker.DockerDesktop`, lalu `wsl --install --no-distribution` (Admin) dan restart |
| JDK | 17 | ✅ 17.0.21 | `winget install Microsoft.OpenJDK.17` |
| VS Code | terbaru | ✅ | `winget install Microsoft.VisualStudioCode` |
| Android SDK | 34 | ✅ terpasang | Lihat §4.1 |

> **Docker tidak wajib.** Aplikasi siswa (`apps/web`) berjalan tanpa Docker dan tanpa database. Docker hanya dibutuhkan nanti untuk menjalankan database server di komputer sendiri. Alternatif tanpa Docker: database online gratis (Neon/Supabase), cukup isi `DATABASE_URL`. Untuk **pengumpulan data online** dari HP siswa, pakai Supabase (§7). Tanpa Docker dan tanpa server sendiri.

## 2. Menjalankan di Komputer (lokal)

```powershell
# sekali saja
pnpm install

# setiap kali mulai bekerja — aplikasi siswa
pnpm dev            # buka http://localhost:5173

# opsional — server API (belum butuh database)
pnpm dev:api        # http://localhost:3000/v1/health

# nanti, saat database dipakai (T-031)
Copy-Item apps/api/.env.example apps/api/.env
docker compose up -d db      # buka Docker Desktop dulu, tunggu "Engine running"
```

- Web: http://localhost:5173
- API: http://localhost:3000/v1/health
- Mencoba di ponsel lewat Wi-Fi yang sama: `pnpm dev --host`, lalu buka `http://<IP-laptop>:5173` di Chrome ponsel.

### Variabel lingkungan (`apps/api/.env`)

| Nama | Contoh | Keterangan |
|---|---|---|
| `DATABASE_URL` | `postgresql://gradika:gradika@localhost:5432/gradika` | Sesuai `docker-compose.yml` |
| `JWT_SECRET` | (32+ karakter acak) | Jangan di-commit |
| `CORS_ORIGIN` | `http://localhost:5173` | Domain web |
| `CONTENT_BASE_URL` | `http://localhost:5173/content` | Lokasi JSON konten |

Berkas `.env` **tidak boleh** masuk Git.

## 3. Deploy (staging & production)

| Bagian | Layanan (saran, tingkat gratis) | Langkah |
|---|---|---|
| Web (PWA) | Cloudflare Pages / Netlify | Hubungkan repo GitHub → perintah build `pnpm --filter web build` → folder `apps/web/dist` |
| API | Render / Railway | Perintah start `pnpm --filter api start`; isi variabel lingkungan |
| Database | Supabase / Neon / Railway Postgres | Salin URL koneksi ke `DATABASE_URL`; jalankan `prisma migrate deploy` |

Sebelum uji lapangan: pastikan HTTPS aktif, cadangan database harian aktif, dan ekspor CSV sudah dicoba.

## 4. Membuat APK Android (offline) & Versi Lab

GRADIKA dibagikan **langsung** (tanpa Play Store) dan berjalan **tanpa internet**. Seluruh isi aplikasi dibundel ke dalam APK dengan **Capacitor**.

### 4.1 Sekali saja: perangkat yang dibutuhkan

| Alat | Status di laptop pengembang | Catatan |
|---|---|---|
| JDK 17 | ✅ `C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot` | Variabel `JAVA_HOME` sudah diatur |
| Android SDK (platform 34, build-tools 34) | ✅ `%LOCALAPPDATA%\Android\Sdk` | Variabel `ANDROID_HOME` sudah diatur |

### 4.2 Membuat APK

```powershell
# (opsional) ganti kata sandi siswa & PIN guru untuk kelas ini
$env:VITE_STUDENT_PASSWORD="LERENG8"; $env:VITE_TEACHER_PIN="1408"

pnpm content:validate
pnpm --filter web build:app          # isi aplikasi → apps/web/dist-app
cd apps/web; npx cap sync android    # salin ke proyek Android
cd android; .\gradlew.bat assembleDebug
```

Hasil: `apps/web/android/app/build/outputs/apk/debug/app-debug.apk` → salin ke `rilis/GRADIKA.apk`.

- Minimal **Android 5.1** (API 22); layar dikunci **potret**; tanpa izin lokasi/kamera/kontak.
- Ukuran APK ± 4–5 MB; isi web ± 125 KB (gzip) — ringan untuk HP ber-RAM 1–2 GB.
- **Cadangkan kunci tanda tangan** `C:\Users\HOME\.android\debug.keystore` (salin ke flashdisk/Drive pribadi). APK pembaruan harus ditandatangani kunci yang sama; bila tidak, siswa harus menghapus aplikasi lama dan **jawaban di HP ikut hilang**. Jangan memperbarui APK di tengah penelitian kecuali terpaksa — kumpulkan berkas jawaban dulu.
- **APK rilis (dipakai untuk siswa):** ditandatangani kunci GRADIKA di `C:UsersHOMEGRADIKA-kuncigradika-rilis.jks` (kata sandi di berkas *BACA-SAYA* di folder yang sama; konfigurasi `apps/web/android/keystore.properties`, tidak ikut Git). Buat dengan `.gradlew.bat assembleRelease` → `app/build/outputs/apk/release/app-release.apk` → salin ke `rilis/GRADIKA.apk`. **Cadangkan folder GRADIKA-kunci.**
- APK *debug* hanya untuk uji coba pengembang (jangan dicampur dengan APK rilis di HP yang sama). Untuk versi rilis bertanda tangan sendiri, buat *keystore* (`keytool -genkey …`) lalu `gradlew assembleRelease`; **simpan keystore & kata sandinya** — tanpa itu pembaruan APK tidak bisa menimpa versi lama.
- Ekspor berkas di APK memakai lembar **Bagikan** Android (WhatsApp, Bluetooth, Drive) — tidak butuh izin penyimpanan.

### 4.3 Versi lab (satu berkas HTML)

```powershell
pnpm build:lab        # → apps/web/dist-lab/index.html  → salin sebagai rilis/GRADIKA-lab.html
```

- Buka dengan **Chrome** atau **Edge** (klik dua kali). Tidak perlu internet, tidak perlu instal.
- Data tersimpan di browser komputer itu; berkas ekspor masuk ke folder **Unduhan**.
- Firefox tidak disarankan (penyimpanan lokal untuk berkas `file://` dibatasi).

## 6. Asisten AI (server laptop & server online)

API KEY **tidak pernah** ditaruh di aplikasi. Aplikasi hanya diberi **alamat server** (Halaman guru → 5. Asisten AI).

### 6.1 Mendapatkan API KEY
- **Groq (gratis, disarankan untuk mulai):** buka https://console.groq.com → masuk dengan akun Google → menu **API Keys** → **Create API Key** → salin (diawali `gsk_`). Tanpa kartu kredit; bila kuota harian habis, server hanya membalas "sedang ramai" (tidak ditagih).
- **Claude (Anthropic, berbayar):** https://platform.claude.com → Settings → **API keys** → Create key, lalu isi saldo di Billing. Set `AI_PROVIDER=anthropic`.

### 6.2 Server laptop guru (Wi‑Fi kelas/lab)
```powershell
copy apps\api\.env.example apps\api\.env   # sekali saja
notepad apps\api\.env                         # isi GROQ_API_KEY=gsk_...
pnpm tutor:server
```
Jendela menampilkan "Asisten AI: SIAP" dan alamat seperti `http://192.168.1.9:3000`. Isi alamat itu di Halaman guru → Asisten AI → **Simpan & cek sambungan** (di setiap HP/komputer siswa). Bila Windows menanyakan izin firewall, pilih **Private network → Allow**. Laptop & HP harus satu Wi‑Fi, dan laptop harus tetap tersambung internet.

### 6.3 Server online gratis (Cloudflare Workers)
```powershell
cd apps\api
npx wrangler login                      # sekali: buat/masuk akun Cloudflare (gratis)
npx wrangler secret put GROQ_API_KEY    # tempel API KEY (tersimpan rahasia di Cloudflare)
npx wrangler deploy                     # atau dari akar: pnpm tutor:deploy
```
Alamat yang muncul (mis. `https://gradika-api.<nama>.workers.dev`) diisi di Halaman guru, atau dibakukan saat build: buat `apps/web/.env` berisi `VITE_TUTOR_URL=https://…` lalu `pnpm build:apk` / `pnpm build:lab`. Paket gratis Cloudflare: 100.000 permintaan/hari.

### 6.4 Memeriksa
- `http://<alamat>/v1/tutor/status` → `"configured": true` berarti API KEY terbaca.
- Halaman guru → Asisten AI → "✓ Siap" berarti aplikasi tersambung.

## 7. Supabase — pengumpulan data online (opsional)

Dengan Supabase, jawaban **Tes Awal/Akhir, angket, dan catatan belajar** terkirim otomatis dari HP siswa saat ada internet. Guru tinggal menekan **Ambil** di Halaman guru, tanpa mengumpulkan berkas satu per satu. Tanpa internet, aplikasi tetap berjalan dan data dikirim nanti. Kirim berkas manual tetap bisa dipakai sebagai cadangan.

Berkas skema: [supabase/migrations/20261210000000_gradika_awal.sql](supabase/migrations/20261210000000_gradika_awal.sql). Tidak butuh Docker, tidak butuh server sendiri.

### 7.1 Membuat proyek (sekali saja, ±10 menit)
1. Buka https://supabase.com → **Start your project** → masuk dengan akun GitHub/Google.
2. **New project** → nama `gradika` → buat kata sandi database (simpan di tempat aman) → **Region: Southeast Asia (Singapore)** → paket **Free** → **Create**. Tunggu ±2 menit.
3. Menu kiri **SQL Editor** → **New query** → buka berkas SQL di atas dengan Notepad, salin **seluruh** isinya, tempel → **Run**. Harus muncul "Success. No rows returned".
4. Menu **Authentication** → **Sign In / Providers**:
   - Matikan **Allow new users to sign up** (agar orang lain tidak bisa membuat akun).
   - Pastikan **Allow anonymous sign-ins** mati.
5. **Authentication** → **Users** → **Add user** → **Create new user** → isi email & kata sandi guru/peneliti → centang **Auto Confirm User** → **Create**. Ulangi untuk dosen/guru lain bila perlu.
6. Menu **Project Settings** → **API Keys** (atau **Data API**). Salin:
   - **Project URL**, contoh `https://abcdefgh.supabase.co`
   - **Publishable key** (`sb_publishable_…`), atau **anon public** key bila proyek lama.
   - ⚠️ **Jangan pernah** memakai *secret key* / *service_role* di aplikasi.

### 7.2 Membuat kelas
1. Buka GRADIKA (di laptop/HP guru) → Pengaturan → **Halaman guru / peneliti** → PIN.
2. Bagian **1b** → isi Project URL & Publishable key → **Simpan & cek sambungan**. Bila kode kelas masih kosong, akan muncul pesan "kode kelas tidak ditemukan". Itu wajar.
3. Bagian **B. Akun guru** → masuk dengan email dari 7.1 langkah 5 → **Buat kelas baru**, contoh kode `SMPN15-8A`, nama `SMPN 15 Serang — VIII A`.

### 7.3 Menyambungkan HP siswa (pilih salah satu)
- **Cara cepat (disarankan): bakukan saat build APK/lab.** Buat berkas `apps/web/.env` (salin dari `apps/web/.env.example`):
  ```
  VITE_SUPABASE_URL=https://abcdefgh.supabase.co
  VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
  VITE_CLASS_CODE=SMPN15-8A
  ```
  Lalu buat ulang APK (§4.2) atau versi lab (§4.3). Semua HP yang memasang APK itu langsung terhubung.
- **Per HP:** buka Halaman guru di HP siswa → bagian 1b → isi tiga kolom → **Simpan & cek sambungan** → "✓ Tersambung".

Satu kode kelas boleh dipakai beberapa rombel; kelas & absen siswa tetap tercatat dari data diri.

### 7.4 Mengambil data
Halaman guru → 1b → masuk → pilih kelas →
- **⬇ Ambil jawaban & angket**: data masuk ke tabel Hasil (bagian 2) dan Angket (bagian 3), sama seperti impor berkas. Nilai, N-gain, dan ekspor CSV bekerja seperti biasa.
- **⬇ Catatan belajar kelas (CSV, anonim)**: semua catatan latihan, petunjuk, rating beban, dan Jeda/Ulangi. Isinya hanya kode peserta, tanpa nama.

### 7.5 Yang tersimpan & keamanan
| Tabel | Isi | Siapa yang bisa membaca |
|---|---|---|
| `submissions` | Berkas tes & angket apa adanya, **termasuk nama, kelas, absen** | Akun guru yang punya akses ke kelas itu |
| `events` | Catatan belajar, **hanya kode peserta** | Sama |
| `classes`, `class_access` | Kode kelas & akun yang berhak | Sama |

- HP siswa **tidak login** dan **tidak bisa membaca** data apa pun. HP siswa hanya bisa *menambah* data lewat fungsi `gradika_upload`. Kiriman ganda diabaikan.
- Guru hanya bisa membaca kelasnya sendiri (Row Level Security). Menambah akses akun lain ke kelas yang sudah ada: SQL Editor →
  `insert into class_access (class_code, user_id) select 'SMPN15-8A', id from auth.users where email = 'dosen@contoh.ac.id';`
- Hapus data: Halaman guru → 1b → **Hapus semua data kelas … di Supabase**. Data di HP tidak ikut terhapus.
- Paket gratis Supabase *dijeda* bila tidak dipakai 7 hari. Buka dashboard lalu **Restore project** sebelum pertemuan. Data tidak hilang.
- Siapa pun yang tahu *publishable key* **dan** kode kelas bisa menambah data palsu, tetapi tidak bisa membaca atau menghapus. Jangan sebarkan kode kelas di luar kelas.

## 5. Masalah Umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| `failed to connect to the docker API at npipe:////./pipe/docker_engine` | Docker Desktop belum dibuka | Buka Docker Desktop, tunggu "Engine running", ulangi perintah |
| Docker: "WSL 2 installation is incomplete" | WSL2 belum terpasang | PowerShell (Admin): `wsl --install --no-distribution`, restart |
| Docker menampilkan `Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform` | Fitur Windows "Virtual Machine Platform" belum menyala | PowerShell (Admin): jalankan perintah itu (tambahkan `-All`), lalu restart |
| Docker: "Virtualization must be enabled" | VT-x/AMD-V mati di BIOS | Aktifkan di BIOS |
| `pnpm` tidak dikenali | pnpm belum terpasang / terminal lama | `npm install -g pnpm`, buka terminal baru |
| `port 5432 is already allocated` | PostgreSQL lain sedang berjalan | Matikan layanan PostgreSQL lain atau ubah port di `docker-compose.yml` |
| Ponsel tidak bisa membuka `localhost` | `localhost` = ponsel itu sendiri | Pakai IP laptop dan `pnpm dev --host` |
| Asisten AI: "Server tidak terjangkau" | Server mati / beda Wi‑Fi / firewall | Jalankan `pnpm tutor:server`, samakan Wi‑Fi, izinkan firewall (Private) |
| Asisten AI: "API KEY belum diisi" | `.env` kosong / server belum dijalankan ulang | Isi `GROQ_API_KEY` di `apps/api/.env`, hentikan (Ctrl+C) lalu jalankan lagi |
| Tombol 🔊: "Suara Bahasa Indonesia belum terpasang" | Mesin suara HP tanpa bahasa Indonesia | Pengaturan HP → Bahasa & masukan → Output teks-ke-ucapan → Google → pasang data suara "Bahasa Indonesia" |
| Layar putih di HP lama | WebView Android terlalu lama | Perbarui "Android System WebView" dari Play Store (sekali) |
| Supabase: "Fungsi GRADIKA belum ada" | Berkas SQL belum dijalankan | §7.1 langkah 3 |
| Supabase: "Kunci salah" | Salah tempel kunci / memakai secret key | Salin ulang **Publishable key** (§7.1 langkah 6) |
| Supabase: "tidak terjangkau" padahal ada internet | Proyek gratis sedang dijeda | Dashboard Supabase → **Restore project** |
| Supabase: "Email atau kata sandi salah" | Akun belum dibuat / belum dikonfirmasi | §7.1 langkah 5, centang **Auto Confirm User** |

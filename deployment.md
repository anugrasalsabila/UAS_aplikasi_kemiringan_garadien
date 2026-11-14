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

> **Docker tidak wajib.** Aplikasi siswa (`apps/web`) berjalan tanpa Docker dan tanpa database. Docker hanya dibutuhkan nanti untuk menjalankan database server di komputer sendiri. Alternatif tanpa Docker: database online gratis (Neon/Supabase), cukup isi `DATABASE_URL`.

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
| Layar putih di HP lama | WebView Android terlalu lama | Perbarui "Android System WebView" dari Play Store (sekali) |

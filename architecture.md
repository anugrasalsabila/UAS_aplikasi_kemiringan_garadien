# Arsitektur — GRADIKA

Dokumen ini menjelaskan struktur teknis GRADIKA. Kebutuhan produk ada di [prd.md](prd.md), kontrak API di [api.md](api.md). Kode temuan (TW-x, A-x) merujuk ke [prd.md](prd.md) §2.

## 1. Prinsip Arsitektur

1. **Android dari satu basis kode** — aplikasi React yang sama dibundel ke APK dengan **Capacitor** (berjalan penuh offline, Android 5.1+), menjadi **satu berkas HTML** untuk komputer lab, dan menjadi PWA untuk web (F-62).
2. **Offline-first** — siswa tetap bisa belajar tanpa sinyal (A-1). Server hanya untuk sinkronisasi, asesmen, dan dasbor.
3. **Tempo dikendalikan siswa** — tidak ada komponen yang maju otomatis berdasarkan waktu (TW-4). Semua animasi berbasis *timeline* yang bisa dijeda, diulang, dan dilanjutkan.
4. **Konten terpisah dari kode** — modul, soal, petunjuk, dan miskonsepsi ditulis dalam JSON; aturan beban kognitif ditegakkan oleh validator.
5. **Ringan** — bundel awal ≤ 2 MB; grafik dan animasi memakai SVG buatan sendiri.
6. **Data penelitian sebagai warga kelas satu** — setiap interaksi yang menjadi indikator uji ([prd.md](prd.md) §9) dicatat sebagai *event*.

## 2. Gambaran Umum

```mermaid
flowchart LR
  subgraph Ponsel Android
    APK[APK Capacitor - offline]
    UI[PWA React<br/>UI + Bidang Koordinat + Animasi]
    AE[Mesin Adaptif & Penilai<br/>berjalan di klien]
    IDB[(IndexedDB<br/>progres + antrean event)]
    SW[Service Worker<br/>cache aplikasi & konten]
    APK --> UI
    UI <--> AE
    UI <--> IDB
    SW --- UI
  end

  subgraph Server
    API[REST API<br/>Node.js + Fastify]
    DB[(PostgreSQL)]
    CDN[Hosting statis<br/>konten JSON + aset]
    API <--> DB
  end

  IDB -- sinkronisasi saat online --> API
  SW -- unduh konten --> CDN
  Dasbor[Dasbor Guru/Peneliti<br/>bagian dari PWA, layar lebar] --> API
```

## 3. Pilihan Teknologi

| Lapisan | Teknologi | Alasan |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite | Ekosistem besar, banyak tutorial berbahasa Indonesia. |
| Gaya | Tailwind CSS (token dari [design.md](design.md) §2) | Konsistensi warna Δx/Δy. |
| Bidang koordinat & animasi | SVG buatan sendiri (`CoordinatePlane`, `DirectionWalker`) + `requestAnimationFrame` | Ringan; kendali penuh atas warna, label, dan *timeline* yang bisa dijeda. |
| Rumus | KaTeX | Ringan untuk pecahan & indeks (x₁, y₂). |
| State | Zustand | Sederhana untuk state sesi belajar. |
| Penyimpanan lokal | IndexedDB via Dexie | Progres & antrean event offline. |
| PWA | vite-plugin-pwa (Workbox) | Cache aplikasi & konten. |
| Kemasan Android | Capacitor 6 (+ plugin Filesystem & Share) | Semua berkas di dalam APK → berjalan tanpa internet; ekspor lewat lembar Bagikan. |
| Versi lab | vite-plugin-singlefile | Satu berkas HTML yang dibuka langsung di Chrome/Edge tanpa internet. |
| Backend | Node.js 20 + Fastify + TypeScript + Zod | Validasi skema bawaan. |
| ORM & DB | Prisma + PostgreSQL 16 | Migrasi mudah, cocok untuk analisis data. |
| Autentikasi | JWT (akses 1 jam, *refresh* 30 hari); kata sandi guru argon2; PIN siswa bcrypt. | |
| Pengujian | Vitest, React Testing Library, Playwright (emulasi 360 × 640). | |
| Hosting (saran) | Frontend: Cloudflare Pages/Netlify. Backend + DB: Railway/Render/Supabase. | Tingkat gratis cukup untuk skala penelitian. |

## 4. Struktur Repositori

```
gradika/
├─ apps/
│  ├─ web/                       # PWA (siswa + guru + peneliti)
│  │  ├─ src/
│  │  │  ├─ app/                 # routing, layout
│  │  │  ├─ features/
│  │  │  │  ├─ auth/
│  │  │  │  ├─ learning-map/     # peta belajar
│  │  │  │  ├─ lesson/           # pemutar segmen (penjelasan, worked example, fading, latihan)
│  │  │  │  ├─ steepness/        # pembanding kecuraman (F-14)
│  │  │  │  ├─ direction/        # animasi arah & pengelompokan tanda (F-15)
│  │  │  │  ├─ two-point/        # pemandu dua titik (F-16)
│  │  │  │  ├─ literacy-task/    # Pemandu 4 Langkah (F-24)
│  │  │  │  ├─ assessment/       # pretest/posttest, angket
│  │  │  │  ├─ load-rating/      # skala beban 1–9
│  │  │  │  └─ dashboard/        # guru & peneliti
│  │  │  ├─ components/          # CoordinatePlane, PlaybackControls, StepCard, HintLadder, ErrorLocator, ...
│  │  │  ├─ engine/              # mesin adaptif, penilai jawaban, timeline (fungsi murni, teruji)
│  │  │  ├─ offline/             # Dexie, antrean sinkronisasi
│  │  │  └─ styles/
│  │  └─ public/
│  │  └─ android/                # proyek Android Capacitor (potret, ikon, layar pembuka)
│  └─ api/
│     ├─ src/{routes,services,plugins,export}/
│     └─ prisma/schema.prisma
├─ packages/
│  ├─ content/
│  │  ├─ modules/M0.json … M5.json
│  │  ├─ misconceptions.json     # katalog miskonsepsi (§6.4)
│  │  ├─ assessments/pretest.json, posttest.json
│  │  └─ schema/
│  └─ shared/                    # tipe bersama (Item, Attempt, Event, ...)
├─ docs/
└─ package.json                  # pnpm workspaces
```

## 5. Model Konten

```mermaid
classDiagram
  Module "1" --> "*" Segment
  Segment "1" --> "*" Step
  Step <|-- ExplainStep
  Step <|-- AnimationStep
  Step <|-- WorkedExampleStep
  Step <|-- FadedExampleStep
  Step <|-- PracticeItem
  Step <|-- LiteracyTask
  PracticeItem <|-- CompareSteepnessItem
  PracticeItem <|-- ClassifySignItem
  PracticeItem <|-- TwoPointItem
  PracticeItem "1" --> "3" Hint
  PracticeItem "1" --> "*" MisconceptionRef
  LiteracyTask "1" --> "4" LiteracyPhase
```

Jenis langkah:

| `type` | Kegunaan | Temuan |
|---|---|---|
| `explain` | Satu ide, gambar dulu lalu teks ≤ 40 kata. | TW-6 |
| `animation` | *Timeline* bertahap (mis. penanda berjalan kiri → kanan). Selalu dengan Jeda/Ulangi/Lanjut. | TW-3, TW-4 |
| `worked_example` | Langkah lengkap, ditampilkan satu per satu. | TW-7 |
| `faded_example` | Contoh dengan 1 atau 2 langkah kosong. | TW-7 |
| `explore` | Garis tetap; titik digeser menempel pada garis (M3-S3). | TW-2, TW-4 |
| `number_line` | Contoh pengurangan bilangan bulat di garis bilangan (M0-S3). | A-2 |
| `practice` | Soal mandiri; `format` yang sudah didukung: `graph` (M3), `two_point` (M4), `classify_sign` (M2), `drag_point` & `integer` (M0). Direncanakan: `compare_steepness`, `choice`. Semua format memakai satu alur `PracticeSession`. | TW-2, TW-3, TW-5 |
| `literacy_task` | Tugas literasi dengan Pemandu 4 Langkah + gambar konteks (M5). | TP5, TP6 |
| `literacy_task` | Pemandu 4 Langkah. | TP5, TP6 |

Contoh potongan `M4.json` (gradien dari dua titik):

```json
{
  "id": "M4",
  "title": "Gradien dari Dua Titik",
  "prerequisites": ["M3"],
  "segments": [
    {
      "id": "M4-S1",
      "concept": "gradien-dua-titik",
      "steps": [
        {
          "type": "worked_example",
          "id": "M4-S1-WE1",
          "points": { "p1": [1, 2], "p2": [4, 8] },
          "lines": [
            "Titik 1 = (1, 2), Titik 2 = (4, 8)",
            "Δy = y₂ − y₁ = 8 − 2 = 6",
            "Δx = x₂ − x₁ = 4 − 1 = 3",
            "m = Δy / Δx = 6 / 3 = 2"
          ],
          "selfExplain": {
            "prompt": "Mengapa 8 − 2 ditulis di atas?",
            "options": ["Karena itu perubahan naik-turun (vertikal)", "Karena angkanya lebih besar"],
            "answer": 0
          }
        },
        {
          "type": "faded_example",
          "id": "M4-S1-FE1",
          "points": { "p1": [2, 1], "p2": [6, 9] },
          "lines": ["Δy = 9 − 1 = 8", "Δx = 6 − 2 = {{blank}}", "m = 8 / {{blank}} = {{blank}}"],
          "blanks": [4, 4, 2]
        },
        {
          "type": "practice",
          "id": "M4-S1-P1",
          "format": "two_point",
          "stem": "Tentukan gradien garis yang melalui A(−2, 1) dan B(2, −7).",
          "answer": { "num": -2, "den": 1 },
          "solutionSteps": ["Δy = −7 − 1 = −8", "Δx = 2 − (−2) = 4", "m = −8 / 4 = −2"],
          "hints": [
            "Gradien = perubahan y dibagi perubahan x.",
            "Pilih B sebagai titik 1. Mulai dari Δy = −7 − 1.",
            "Contoh serupa: (0, 4) dan (2, 0) → Δy = −4, Δx = 2, m = −2."
          ],
          "misconceptions": ["swap-dx-dy", "inconsistent-order", "neg-subtraction"],
          "literacyProcess": "employ"
        }
      ]
    }
  ]
}
```

Catatan matematika soal di atas: urutan B → A juga benar, (1 − (−7)) / (−2 − 2) = 8 / (−4) = −2. Yang salah adalah urutan campuran.

Skema JSON di `packages/content/schema/` divalidasi saat *build*. Konten yang melanggar aturan ([agents.md](agents.md) §2 dan §6) **gagal di-build**.

## 6. Mesin di Klien

Semua berjalan di klien (agar berfungsi offline) sebagai fungsi murni di `apps/web/src/engine/`.

### 6.1 Tahap bimbingan per konsep

```
WE (worked example) → F1 (1 langkah kosong) → F2 (2 langkah kosong) → P (mandiri) → LT (tugas literasi)
```

### 6.2 Aturan transisi (bawaan, dapat dikonfigurasi)

| Kondisi setelah satu soal | Tindakan |
|---|---|
| Benar, beban ≤ 4, berturut-turut 2× | Maju dua tahap (lewati satu fading). |
| Benar, beban 5–6 | Maju satu tahap. |
| Benar, beban ≥ 7 | Tetap di tahap yang sama, soal setara berikutnya. |
| Salah (setelah semua petunjuk) | Mundur satu tahap (contoh/fading tambahan). |
| Salah 3× berturut-turut di konsep yang sama | Tawarkan kartu "Ingat lagi" + tandai di dasbor guru. |

```ts
function nextStage(state: ConceptState, r: AttemptResult, cfg = DEFAULT_CFG): Stage {
  if (!r.correct) return demote(state.stage);
  if (r.loadRating >= cfg.highLoad) return state.stage;            // ulangi soal setara
  if (r.loadRating <= cfg.lowLoad && state.lowLoadStreak + 1 >= cfg.lowLoadStreak)
    return promote(state.stage, 2);
  return promote(state.stage, 1);
}
```

### 6.3 Timeline animasi & kendali tempo (TW-4)

- Setiap `animation` dan `worked_example` dimodelkan sebagai daftar **keyframe diskret** (`frames[]`), bukan video.
- State pemutar: `{ frameIndex, playing }`. Aksi: `play`, `pause`, `replay` (ke frame 0 langkah aktif), `next` (ke langkah berikutnya), `goto(i)` (ketuk langkah yang sudah lewat).
- **Tidak ada `setTimeout` yang memindahkan siswa ke langkah berikutnya.** Animasi di dalam satu langkah boleh berjalan, tetapi berhenti di akhir langkah dan menunggu "Lanjut".
- Mode "kurangi gerak": frame ditampilkan sebagai gambar statis berurutan, dengan kendali yang sama.
- Setiap aksi tempo menghasilkan event `playback_control` ([api.md](api.md) §6).

### 6.4 Penilai jawaban & katalog miskonsepsi

- Pecahan dinormalisasi (6/3 = 2 = 4/2). Desimal setara diterima bila soal mengizinkan.
- "Tidak terdefinisi" adalah jawaban valid untuk garis vertikal; 0 untuk garis horizontal.
- Penilai mengembalikan `{ correct, misconceptionId, wrongStepIndex }`. `wrongStepIndex` dipakai `ErrorLocator` untuk menyorot langkah yang keliru (TW-7).

Katalog `packages/content/misconceptions.json`:

| ID | Deteksi (contoh) | Umpan balik (langkah yang disorot) | Temuan |
|---|---|---|---|
| `swap-dx-dy` | Jawaban = Δx/Δy | "Cek langkah 3: Δy (naik-turun) di atas, Δx di bawah." | TW-2, TW-5 |
| `inconsistent-order` | Jawaban = −m (urutan atas & bawah berbeda) | "Cek langkah 1–2: titik yang di depan di atas harus di depan juga di bawah." | TW-5 |
| `neg-subtraction` | Δ dihitung salah karena tanda negatif, mis. 2 − (−2) = 0 | "Cek langkah 2: mengurangi bilangan negatif sama dengan menambah." | A-2 |
| `sign-direction` | Tanda terbalik pada soal grafik/klasifikasi | "Ikuti garis dari kiri ke kanan. Naik berarti positif." | TW-3 |
| `compare-dy-only` | Memilih garis dengan Δy lebih besar walau Δy/Δx lebih kecil | "Bandingkan naik **untuk setiap 1 langkah maju**, bukan naiknya saja." | TW-2 |
| `zero-undefined-swap` | Garis datar dijawab tidak terdefinisi, atau tegak dijawab 0 | "Garis datar: Δy = 0, jadi m = 0. Garis tegak: Δx = 0, tidak bisa dibagi." | TW-3 |
| `swap-xy` | Titik (a, b) diletakkan di (b, a) | "Cek urutannya: x dulu (kanan/kiri), baru y (atas/bawah)." | A-2 |
| `coordinate-sign` | Besar koordinat benar, tanda terbalik | "Kiri dari O berarti x negatif, bawah O berarti y negatif." | A-2 |
| `subtract-as-add` | a − b dijawab a + b (b positif) | "Soal ini pengurangan. Mengurangi bilangan positif berarti ke kiri." | A-2 |

Pada mode `graph` (M3), tanda Δy yang terbalik dicatat sebagai `sign-direction` (salah membaca arah, TW-3), bukan `inconsistent-order` (TW-5), karena siswa selalu menghitung dari titik kiri.

Catatan: `inconsistent-order` dan `sign-direction` sama-sama menghasilkan −m. Pada soal `two_point`, penilai memakai jejak langkah siswa (isian Δy & Δx) untuk membedakannya.

## 7. Offline & Sinkronisasi

```mermaid
sequenceDiagram
  participant S as Siswa (UI)
  participant L as IndexedDB
  participant Q as Antrean Sinkronisasi
  participant A as API
  S->>L: simpan attempt + rating beban + aksi tempo
  L->>Q: tambah event (clientEventId UUID)
  alt online
    Q->>A: POST /sync/events (batch ≤ 100)
    A-->>Q: 200 {accepted, duplicates, rejected}
    Q->>L: tandai tersinkron
  else offline
    Q-->>Q: coba lagi saat "online" (backoff bertahap)
  end
```

- Server **idempoten** berdasarkan `clientEventId`.
- Waktu dicatat di klien (`clientTs`) dan server (`serverTs`).
- Konten modul di-cache Service Worker saat pertama dibuka; M0–M1 di-*precache* saat instalasi.

## 8. Model Data

```mermaid
erDiagram
  TEACHER ||--o{ CLASSROOM : mengajar
  CLASSROOM ||--o{ STUDENT : berisi
  CLASSROOM ||--o{ ASSESSMENT_WINDOW : menjadwalkan
  STUDENT ||--o{ EVENT : menghasilkan
  STUDENT ||--o{ ATTEMPT : mengerjakan
  STUDENT ||--o{ PROGRESS : memiliki
  STUDENT ||--o{ ASSESSMENT_RESPONSE : menjawab

  TEACHER { uuid id string name string email string passwordHash string role }
  CLASSROOM { uuid id uuid teacherId string name string code string schoolName json adaptiveConfig bool unlockAllModules }
  STUDENT { uuid id uuid classroomId string nickname string pinHash string researchCode bool consent }
  ATTEMPT { uuid id uuid studentId string itemId string format string stage json answer bool correct string misconceptionId int wrongStepIndex int attemptNo int hintsUsed int loadRating int durationMs timestamp clientTs }
  PROGRESS { uuid studentId string moduleId string conceptId string stage int lowLoadStreak timestamp updatedAt }
  EVENT { uuid clientEventId uuid studentId string type json payload timestamp clientTs timestamp serverTs }
  ASSESSMENT_WINDOW { uuid id uuid classroomId string kind timestamp opensAt timestamp closesAt }
  ASSESSMENT_RESPONSE { uuid id uuid studentId string kind string itemId json answer float autoScore float teacherScore string literacyProcess }
```

- `researchCode` (mis. `S-7F3K`) menggantikan nama di ekspor penelitian.
- Indikator fitur ([prd.md](prd.md) §9) dihitung dari `ATTEMPT` (per `format` & `misconceptionId`) dan `EVENT` (`playback_control`).

## 9. Keamanan & Privasi

- HTTPS wajib; CORS hanya untuk domain aplikasi; `assetlinks.json` untuk verifikasi APK.
- Siswa tidak memberikan email, nomor HP, foto, atau lokasi.
- *Rate limit* login siswa: 5 percobaan/menit per (kode kelas, nama panggilan).
- Ekspor hanya memakai `researchCode` dan hanya siswa dengan `consent = true`.
- Guru dapat menghapus kelas beserta seluruh data siswanya.

## 10. Observabilitas

- Log server terstruktur (pino), tanpa data pribadi.
- Metrik: sinkronisasi gagal, waktu respons API, ukuran antrean di klien.

## 11. Lingkungan & Deploy

| Lingkungan | Tujuan |
|---|---|
| `local` | Pengembangan (Docker Compose PostgreSQL). |
| `staging` | Validasi ahli & uji coba terbatas (APK *debug*). |
| `production` | Uji lapangan (APK rilis + tautan web). |

CI (GitHub Actions): lint → uji unit → validasi konten → build → E2E (360 × 640) → build APK (Capacitor) & versi lab.

## 12. Keputusan Arsitektur (ADR)

| No | Keputusan | Alasan | Alternatif yang ditolak |
|---|---|---|---|
| ADR-1 | React + Capacitor (APK offline) + satu berkas HTML untuk lab (menggantikan rencana TWA, karena APK dibagikan langsung dan harus offline) | Memenuhi "aplikasi Android" sekaligus bisa dibagikan lewat tautan; satu kode untuk satu pengembang. | Flutter/Kotlin native (lebih berat dipelajari & dirawat). |
| ADR-2 | Mesin adaptif & penilai di klien | Harus berfungsi offline. | Adaptif di server. |
| ADR-3 | Konten JSON + validator | Mahasiswa/guru bisa menambah soal; aturan beban kognitif ditegakkan otomatis. | Konten di dalam komponen. |
| ADR-4 | Grafik & animasi SVG sendiri berbasis keyframe | Ringan; mudah dijeda/diulang; warna Δx/Δy terkendali. | Video (berat, tidak interaktif), embed Desmos/GeoGebra (butuh internet, sulit dicatat). |
| ADR-5 | Tidak ada maju otomatis berbasis waktu | Langsung menjawab TW-4 (penjelasan terlalu cepat). | Autoplay seperti video. |
| ADR-6 | Login siswa kode kelas + PIN | Melindungi data anak. | Email/Google login. |
| ADR-7 | Sebelum server siap: data tes dikumpulkan lewat berkas JSON yang diunduh siswa & diimpor peneliti | Penelitian bisa berjalan tanpa backend; tetap offline-first & tanpa data pribadi. | Menunda uji coba sampai server selesai. |
| ADR-8 | (10 Des 2026) Pengumpulan data online lewat **Supabase**: HP siswa memanggil fungsi `gradika_upload` (security definer) dengan publishable key; guru login & membaca dengan RLS; klien REST mini sendiri. Alur berkas (ADR-7) tetap sebagai cadangan. | Tanpa server sendiri; gratis; idempoten; HP siswa tidak bisa membaca data; APK tetap ringan. | Menyelesaikan API Fastify + Prisma (T-050…) — terlalu lama untuk jadwal skripsi; `@supabase/supabase-js` — terlalu besar untuk WebView lama (aturan 15). |

## 13. Keadaan Implementasi Saat Ini (13 Nov 2026)### 13.0 Tambahan 27 Nov 2026 — Asisten AI & Suara

| Bagian | Status |
|---|---|
| `apps/api/src/tutor/` | Inti Asisten AI (Zod strict, instruksi bertahap, pembersih balasan, penyamaran jawaban akhir, pembatas per IP). Penyedia: Groq `openai/gpt-oss-120b` (gratis) & Claude `claude-opus-5-5` (SDK resmi, effort rendah, *fallbacks*). 24 uji (HTTP ditiru). |
| Server | `app.ts` (Fastify, `pnpm tutor:server`, membaca `apps/api/.env`, mencetak IP Wi‑Fi) & `worker.ts` (Cloudflare, `wrangler.toml`, `pnpm tutor:deploy`). Belum ada server yang diunggah; API KEY belum diisi. |
| `apps/web/src/features/tutor/` | `TutorPanel` di `PracticeSession` (tertutup bawaan, 3 jenis bantuan + pertanyaan bebas, maks. 5/soal), `TutorSettings` di Halaman guru (§5). Event `tutor_*` di Dexie (dicadangkan). |
| `apps/web/src/audio/` | `sfx.ts` (Web Audio, terbuka setelah sentuhan pertama), `speech.ts` (Web Speech di browser/lab; `@capacitor-community/text-to-speech` 5.1 di APK). `SpeakButton` di soal latihan, contoh beranimasi, dan eksplorasi garis. Pengaturan → Suara. |
| Android | `usesCleartextTraffic` + `allowMixedContent` agar APK dapat memanggil server laptop `http://` di Wi‑Fi kelas. Tidak ada izin baru. |
| Menunggu | Tahapan RMT (dokumen dosen), API KEY, uji di HP nyata. || Menunggu | Tahapan RMT (PDF dosen), permainan matematika, halaman progres. || Permainan | `/permainan` (terbuka setelah M2/M3), `/permainan/tanda`, `/permainan/gradien`; mesin `engine/game.ts` (mulberry32 berbenih). |
| Progres | `/progres`; `engine/progress.ts` merangkum event (tanpa jawaban tes). |
| `CoordinatePlane` | Grafik yang tidak bisa digeser melebar otomatis bila titik di luar ±6 (perbaikan: B(2, −7) di M4 sebelumnya tidak terlihat). |



| Bagian | Status |
|---|---|
| `apps/web` | Semua modul M0–M5, Tes Awal/Akhir, Pengaturan, halaman Guru/Peneliti. PWA (Service Worker) aktif. |
| Penyimpanan lokal (Dexie, versi 2) | `events`, `progress` (+ `completed`), `settings` (kode peserta), `tests` (draf & jawaban tes), `submissions` & `scores` (perangkat peneliti). |
| Data diri siswa | Nama, kelas, absen, kode peserta di tabel `settings` (`offline/profile.ts`); ikut berkas tes (`student`) untuk guru; ekspor penelitian tetap anonim. |
| Cadangan otomatis (`offline/backup.ts`) | Setiap perubahan tes/progres/data diri → cadangan 1,5 detik kemudian ke: localStorage, berkas internal APK (`Directory.Data`), dan `Documents/GRADIKA/gradika-cadangan.json`. Saat dibuka, bila IndexedDB kosong → pulih otomatis dari cadangan terbaru. Tes yang sudah dikumpulkan tidak pernah ditimpa draf. Pulihkan manual dari berkas di Pengaturan. |
| Preferensi perangkat (localStorage) | `gk:reduceMotion`, `gk:unlockAll`. |
| Halaman modul umum | `features/lesson/ModuleLessonPage.tsx` memutar langkah apa pun (contoh, contoh bertahap, eksplorasi, garis bilangan) lalu `PracticeSession` per segmen — dipakai M0, M1, M3. |
| `PracticeSession` | Format: `graph`, `two_point`, `classify_sign`, `drag_point`, `integer`, `compare_steepness`. |
| Mesin (`engine/`) | `grader`, `basicGraders`, `literacy`, `adaptive`, `timeline`, `lattice`, `research` — semuanya fungsi murni dengan uji unit. |
| `apps/api` | Baru `/v1/health`. Login, sinkronisasi, dasbor, dan jendela tes menyusul (T-050 …). |
| Supabase (10 Des 2026, ADR-8) | `supabase/migrations/20261210000000_gradika_awal.sql`: tabel `classes`, `class_access`, `submissions`, `events` + RLS + fungsi `gradika_upload`, `gradika_check_class`, `gradika_create_class`, `gradika_delete_class_data`. Klien: `cloud/supabase.ts` (REST), `cloud/sync.ts` (antrean, dicoba saat dibuka/online/tiap 5 menit/setelah kumpul), `cloud/teacher.ts`. UI: `features/cloud/CloudSettings.tsx` (Halaman guru 1b) & `CloudSendStatus.tsx` (layar selesai tes/angket, Pengaturan). Isi berkas tes/angket dibuat oleh `offline/files.ts` (sama untuk unduhan & unggahan). SQL diuji di PGlite (18 uji hak akses); belum diuji di proyek Supabase sungguhan. |
| APK | Belum; butuh alamat web production lebih dulu (T-084). |

Format berkas jawaban tes (`AssessmentSubmission`, `packages/shared`):

```json
{
  "format": "gradika-tes-v1",
  "kind": "pretest",
  "researchCode": "S01",
  "answers": { "PRE-1": "…uraian siswa…" },
  "loadRatings": { "PRE-1": 5 },
  "startedAt": "2026-11-17T01:00:00Z",
  "submittedAt": "2026-11-17T01:40:00Z"
}
```

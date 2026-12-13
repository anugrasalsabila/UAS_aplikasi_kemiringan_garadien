# API — GRADIKA

REST API untuk autentikasi, kelas, progres, sinkronisasi event, asesmen, dasbor, dan ekspor penelitian. Arsitektur: lihat [architecture.md](architecture.md). Klien yang sama melayani APK Android (Trusted Web Activity) dan versi web.

> Bila API berubah, perbarui dokumen ini di commit yang sama. Nama event di §6 dipakai skrip analisis skripsi — jangan diganti tanpa memperbarui skrip ekspor.

## 1. Konvensi Umum

| Hal | Ketentuan |
|---|---|
| URL dasar | `https://api.gradika.example/v1` (lokal: `http://localhost:3000/v1`) |
| Format | JSON, UTF-8. Nama field `camelCase`. |
| Waktu | ISO 8601 UTC, mis. `2026-11-13T07:30:00Z`. |
| ID | UUID v4. |
| Autentikasi | Header `Authorization: Bearer <accessToken>` (JWT, berlaku 1 jam). |
| Peran | `student`, `teacher`, `researcher`. Ditulis di setiap endpoint. |
| Paginasi | `?limit=50&cursor=<id>` → respons menyertakan `nextCursor`. |
| Idempotensi | Endpoint sinkronisasi memakai `clientEventId`; kiriman ulang aman. |

### 1.1 Format galat

```json
{
  "error": {
    "code": "INVALID_PIN",
    "message": "PIN tidak cocok.",
    "details": {}
  }
}
```

| HTTP | `code` contoh | Arti |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Data tidak sesuai skema. |
| 401 | `UNAUTHENTICATED`, `INVALID_PIN`, `TOKEN_EXPIRED` | Belum/gagal masuk. |
| 403 | `FORBIDDEN`, `ASSESSMENT_CLOSED` | Tidak berhak / asesmen belum dibuka. |
| 404 | `NOT_FOUND`, `CLASS_NOT_FOUND` | Data tidak ada. |
| 409 | `CONFLICT`, `NICKNAME_TAKEN` | Bentrok data. |
| 429 | `RATE_LIMITED` | Terlalu banyak percobaan. |
| 500 | `INTERNAL` | Galat server. |

Pesan `message` ditulis dalam bahasa Indonesia sederhana karena dapat ditampilkan ke siswa.

## 2. Autentikasi

### `POST /auth/teacher/register` — publik
```json
{ "name": "Sari Wulandari", "email": "sari@sekolah.sch.id", "password": "minimal8karakter", "schoolName": "SMP Negeri 1" }
```
**201** → `{ "teacher": { "id": "…", "name": "…", "role": "teacher" }, "accessToken": "…", "refreshToken": "…" }`

### `POST /auth/teacher/login` — publik
```json
{ "email": "sari@sekolah.sch.id", "password": "…" }
```
**200** → sama seperti register.

### `POST /auth/student/join` — publik
Siswa mendaftar pertama kali ke kelas.
```json
{ "classCode": "K7Q2MX", "nickname": "Rani", "pin": "4821" }
```
**201** → `{ "student": { "id": "…", "nickname": "Rani", "classroomId": "…" }, "accessToken": "…", "refreshToken": "…" }`
Galat: `CLASS_NOT_FOUND`, `NICKNAME_TAKEN`.

### `POST /auth/student/login` — publik
```json
{ "classCode": "K7Q2MX", "nickname": "Rani", "pin": "4821" }
```
**200** → sama seperti join. *Rate limit:* 5 percobaan/menit per (classCode, nickname).

### `POST /auth/refresh` — publik
```json
{ "refreshToken": "…" }
```
**200** → `{ "accessToken": "…", "refreshToken": "…" }`

### `POST /auth/logout` — semua peran
**204**

### `GET /me` — semua peran
**200** → profil pengguna saat ini.

## 3. Kelas (Guru)

### `POST /classrooms` — teacher
```json
{ "name": "VIII-B", "schoolName": "SMP Negeri 1" }
```
**201** → `{ "id": "…", "name": "VIII-B", "code": "K7Q2MX", "createdAt": "…" }`

### `GET /classrooms` — teacher
Daftar kelas milik guru.

### `GET /classrooms/{classroomId}` — teacher
Detail kelas + jumlah siswa.

### `PATCH /classrooms/{classroomId}` — teacher
```json
{ "name": "VIII-B (2026)", "unlockAllModules": false, "adaptiveConfig": { "lowLoad": 4, "highLoad": 7, "lowLoadStreak": 2 } }
```

### `DELETE /classrooms/{classroomId}` — teacher
Menghapus kelas **beserta seluruh data siswanya**. **204**

### `GET /classrooms/{classroomId}/students` — teacher
```json
{
  "items": [
    { "id": "…", "nickname": "Rani", "researchCode": "S-7F3K", "consent": true, "lastActiveAt": "…", "currentModule": "M3" }
  ],
  "nextCursor": null
}
```

### `PATCH /classrooms/{classroomId}/students/{studentId}` — teacher
```json
{ "consent": true, "nickname": "Rani A." }
```

### `POST /classrooms/{classroomId}/students/{studentId}/reset-pin` — teacher
```json
{ "newPin": "1234" }
```
**204**

## 4. Konten

Konten statis disajikan dari CDN dan di-cache Service Worker. Endpoint ini hanya mengembalikan manifes versi.

### `GET /content/manifest` — semua peran
```json
{
  "version": "2026.11.1",
  "modules": [
    { "id": "M0", "title": "Siap-siap", "url": "https://cdn.gradika.example/content/2026.11.1/M0.json", "sizeBytes": 38211, "sha256": "…" },
    { "id": "M1", "title": "Seberapa Miring?", "url": "https://cdn.gradika.example/content/2026.11.1/M1.json", "sizeBytes": 41870, "sha256": "…" }
  ],
  "misconceptions": { "url": "https://cdn.gradika.example/content/2026.11.1/misconceptions.json", "sha256": "…" }
}
```

## 5. Progres Siswa

### `GET /students/me/progress` — student
```json
{
  "modules": [
    { "moduleId": "M2", "status": "in_progress", "completedSegments": 2, "totalSegments": 4 }
  ],
  "concepts": [
    { "conceptId": "gradien-grafik", "stage": "F2", "lowLoadStreak": 1, "updatedAt": "…" }
  ],
  "unlockAllModules": false,
  "adaptiveConfig": { "lowLoad": 4, "highLoad": 7, "lowLoadStreak": 2 }
}
```

Progres ditulis melalui sinkronisasi event (§6), bukan endpoint terpisah, agar satu sumber kebenaran.

## 6. Sinkronisasi Event (Inti Offline)

### `POST /sync/events` — student
Mengirim batch event (maksimal 100) dari antrean IndexedDB.

```json
{
  "events": [
    {
      "clientEventId": "8f0c0f5e-0b7b-4d7a-9a51-1f2b8f9b2c11",
      "type": "attempt_submitted",
      "clientTs": "2026-11-13T07:31:05Z",
      "payload": {
        "itemId": "M4-S1-P1",
        "conceptId": "gradien-dua-titik",
        "format": "two_point",
        "stage": "P",
        "answer": { "dy": -8, "dx": 4, "m": { "num": -2, "den": 1 }, "firstPoint": "B" },
        "correct": true,
        "attemptNo": 2,
        "hintsUsed": 1,
        "misconceptionId": null,
        "wrongStepIndex": null,
        "previousMisconceptionId": "neg-subtraction",
        "durationMs": 48200
      }
    },
    {
      "clientEventId": "a2d4…",
      "type": "load_rated",
      "clientTs": "2026-11-13T07:31:09Z",
      "payload": { "itemId": "M4-S1-P1", "rating": 5 }
    },
    {
      "clientEventId": "c9e1…",
      "type": "playback_control",
      "clientTs": "2026-11-13T07:25:40Z",
      "payload": { "stepId": "M2-S1-AN1", "action": "replay", "frameIndex": 3 }
    }
  ]
}
```

**200**
```json
{ "accepted": ["8f0c0f5e-…", "a2d4…"], "duplicates": [], "rejected": [] }
```

`rejected` berisi `{ "clientEventId": "…", "code": "VALIDATION_ERROR" }`; klien menyimpan event yang ditolak untuk diperiksa, tidak mengirim ulang tanpa henti.

### Jenis event

| `type` | Payload utama | Kegunaan | Indikator ([prd.md](prd.md) §9) |
|---|---|---|---|
| `segment_started` | `moduleId`, `segmentId` | Waktu belajar | — |
| `step_viewed` | `stepId`, `stepType`, `durationMs` | Waktu pada penjelasan/contoh | TW-6 |
| `playback_control` | `stepId`, `action` (`play`/`pause`/`replay`/`next`/`goto`), `frameIndex` | Pemakaian kendali tempo | TW-4 |
| `self_explain_answered` | `stepId`, `choice`, `correct` | Kemampuan menjelaskan | TW-2 |
| `hint_opened` | `itemId`, `level` (1–3) | Kebutuhan bimbingan | TW-7 |
| `recall_card_opened` | `cardId` | Kelemahan prasyarat | A-2 |
| `attempt_submitted` | `itemId`, `conceptId`, `format`, `stage`, `answer`, `correct`, `attemptNo`, `hintsUsed`, `misconceptionId`, `wrongStepIndex`, `previousMisconceptionId`, `durationMs` | Skor, jenis kesalahan, perbaikan setelah umpan balik | TW-2, TW-3, TW-5, TW-7 |
| `load_rated` | `itemId`, `rating` (1–9) | **Beban kognitif** | K2 |
| `stage_changed` | `conceptId`, `from`, `to`, `reason` | Jejak mesin adaptif | — |
| `literacy_phase_completed` | `taskId`, `phase` (`understand`/`formulate`/`employ`/`interpret`), `correct` (benar pada percobaan pertama), `attempts`, `revealed` (jawaban ditunjukkan setelah 2× salah), `literacyProcess`, `durationMs` | Literasi per proses | TP5, TP6 |
| `segment_completed` | `moduleId`, `segmentId` | Kemajuan | K4 |
| `module_completed` | `moduleId` | Kemajuan | K4 |
| `tutor_opened` | `itemId` | Minat memakai Asisten AI | TW-7 |
| `tutor_requested` | `itemId`, `helpKind` (`mulai`/`cek`/`contoh`/`tanya`), `askNo` | Jenis bantuan yang dibutuhkan (teks pertanyaan **tidak** dicatat) | TW-7, TW-4 |
| `game_round_completed` | `game` (`tanda`/`gradien`), `seed`, `round`, `correct` (benar pertama kali), `attempts`, `answer`/`key` atau `target`/`point`/`reason` | Penguasaan tanda & penyusunan Δy/Δx | TW-3, TW-2 |
| `game_completed` | `game`, `seed`, `firstTry`, `total` | Ringkasan permainan | — |
| `tutor_responded` | `itemId`, `helpKind`, `ok`, `code` (bila gagal), `level` (1–3), `replyWords` | Keberhasilan & tingkat bantuan | TW-7 |

Catatan:
- `format` pada `attempt_submitted` ∈ `graph`, `two_point`, `classify_sign`, `drag_point`, `integer`, `faded_example`, `literacy_phase` (sudah dipakai); `choice`, `compare_steepness` (direncanakan).
- Untuk `drag_point`, `answer` = `{ "point": [x, y] }`; untuk `integer`, `answer` = `{ "value": "7" }`; untuk `literacy_phase`, `itemId` = `"<taskId>:<phase>"`.
- Untuk `classify_sign`, `answer` berisi `{ "placements": [{ "lineId": "g1", "bin": "positive" }, …] }`.
- `previousMisconceptionId` diisi bila percobaan sebelumnya pada soal yang sama salah. Pasangan (`previousMisconceptionId` ≠ null, `correct` = true) dihitung sebagai **kesalahan yang diperbaiki setelah umpan balik**.

Server memperbarui tabel `progress` dan `attempt` dari event-event ini.

## 7. Asesmen (Pretest, Posttest, Angket)

> **Sementara (sebelum endpoint ini dibuat):** jawaban tes dikumpulkan sebagai berkas `AssessmentSubmission` (format `gradika-tes-v1`, lihat [architecture.md](architecture.md) §13) yang diunduh siswa dan diimpor di halaman `/peneliti`. Saat endpoint di bawah tersedia, isi `responses` memakai field yang sama (`answers`, `loadRatings`) agar data lama tetap bisa digabung.

### `PUT /classrooms/{classroomId}/assessments/{kind}` — teacher
`kind` ∈ `pretest`, `posttest`, `survey`.
```json
{ "opensAt": "2026-11-17T01:00:00Z", "closesAt": "2026-11-17T03:00:00Z" }
```
**200** → jendela asesmen.

### `GET /assessments/{kind}` — student
**200** → paket soal (tanpa kunci jawaban) jika jendela terbuka; **403** `ASSESSMENT_CLOSED` jika belum/sudah ditutup.
```json
{
  "kind": "pretest",
  "items": [
    {
      "itemId": "PRE-03",
      "literacyProcess": "formulate",
      "context": "occupational",
      "stem": "Peraturan menyebutkan ramp kursi roda paling curam naik 1 m untuk setiap 12 m mendatar. …",
      "format": "short_text"
    }
  ],
  "submitted": false
}
```

### `POST /assessments/{kind}/responses` — student
Dapat dikirim per soal (disimpan sementara) atau sekaligus dengan `final: true`.
```json
{
  "responses": [
    { "itemId": "PRE-03", "answer": { "text": "Gradiennya 1/12, ramp sekolah 1/8 terlalu curam" }, "durationMs": 120000 }
  ],
  "final": true
}
```
**200** → `{ "saved": 1, "submitted": true }`

### `GET /classrooms/{classroomId}/assessments/{kind}/responses` — teacher
Jawaban siswa untuk dinilai, termasuk `autoScore` untuk soal objektif.

### `PATCH /assessment-responses/{responseId}` — teacher
Menilai soal uraian dengan rubrik.
```json
{ "teacherScore": 3, "rubricLevel": 3, "note": "Model benar, tafsiran kurang lengkap" }
```

## 8. Dasbor

### `GET /classrooms/{classroomId}/dashboard` — teacher, researcher
```json
{
  "moduleCompletion": [ { "moduleId": "M4", "completedPct": 52 } ],
  "needsHelp": [
    { "studentId": "…", "nickname": "Dimas", "moduleId": "M4", "reason": "high_load", "avgLoad": 7.8 },
    { "studentId": "…", "nickname": "Ayu", "moduleId": "M2", "reason": "wrong_streak", "streak": 3 }
  ],
  "topMisconceptions": [
    { "misconceptionId": "inconsistent-order", "label": "Urutan pengurangan tidak konsisten", "pct": 38 },
    { "misconceptionId": "sign-direction", "label": "Tanda positif/negatif tertukar", "pct": 29 }
  ],
  "avgLoadByModule": [ { "moduleId": "M2", "avgLoad": 4.6 } ],
  "featureIndicators": {
    "compareSteepnessCorrectPct": 71,
    "classifySignCorrectPct": 64,
    "twoPointOrderCorrectPct": 60,
    "correctedAfterFeedbackPct": 58,
    "playbackPerStudent": { "pause": 1.4, "replay": 3.2 }
  },
  "assessment": {
    "pretestAvg": 42.5, "posttestAvg": 68.0, "nGainAvg": 0.44,
    "byProcess": { "reason": 0.35, "formulate": 0.38, "employ": 0.52, "interpret": 0.41 }
  }
}
```

### `GET /classrooms/{classroomId}/students/{studentId}/summary` — teacher
Ringkasan satu siswa: modul, beban rata-rata per konsep, petunjuk, miskonsepsi.

## 9. Ekspor Penelitian

### `GET /research/export` — researcher (dan teacher untuk kelasnya sendiri)
Parameter: `classroomId` (wajib), `dataset` ∈ `attempts`, `load`, `assessment`, `events`, `playback`, `features`, `summary`; `format=csv|json`.

- `playback`: satu baris per aksi tempo (`researchCode, stepId, action, frameIndex, clientTs`).
- `features`: indikator fitur per siswa (`researchCode, compareSteepnessPct, classifySignPct, twoPointOrderPct, correctedAfterFeedbackPct, pauseCount, replayCount`).

- Hanya siswa dengan `consent = true`.
- Identitas memakai `researchCode`, **tanpa** nama panggilan.

Contoh `dataset=summary&format=csv`:
```
researchCode,pretest,posttest,nGain,avgLoad,hintsTotal,modulesCompleted,reasonPost,formulatePost,employPost,interpretPost,efficiency
S-7F3K,40,75,0.58,4.2,12,6,4,5,5,4,0.61
```

Rumus yang dipakai server:
- `nGain = (posttest − pretest) / (100 − pretest)`
- `efficiency = (z(posttest) − z(avgLoad)) / √2` (z dihitung dalam kelas)

## 9a. Asisten AI (sudah berjalan — server laptop & Cloudflare Worker)

Satu kode inti (`apps/api/src/tutor/core.ts`) dipakai dua server: laptop guru (`pnpm tutor:server`, Fastify) dan online (`pnpm tutor:deploy`, Cloudflare Workers). Tanpa autentikasi akun; opsional kode kelas lewat header `X-Gradika-Kode` (= `TUTOR_ACCESS_CODE`). Asal yang diizinkan: `https://localhost` (APK), `null` (berkas lab), `http://localhost:5173`, dan tambahan `CORS_ORIGIN`. Batas 60 permintaan/menit per IP (`TUTOR_RATE_PER_MIN`).

### `GET /v1/tutor/status` — publik
**200** → `{ "configured": false, "provider": null, "model": null, "needsCode": false }` (tidak pernah memuat API KEY).

### `POST /v1/tutor` — publik (opsional kode kelas)
```json
{
  "helpKind": "cek",
  "question": "(hanya untuk helpKind tanya, ≤ 200 karakter)",
  "item": { "id": "M4-S3-P1", "format": "two_point", "stem": "…", "solutionSteps": ["…"], "answerText": "−2" },
  "student": { "answer": "Δy = −8, Δx = 0, m = ?", "attemptNo": 1, "hintsOpened": 0, "misconception": "…", "wrongStep": "…", "askedBefore": 0 },
  "history": [{ "role": "siswa", "text": "…" }, { "role": "asisten", "text": "…" }]
}
```
Semua objek **strict**: medan lain (mis. `name`, `class`, `researchCode`) → **400**. Email/nomor panjang dalam `question` disamarkan sebelum dikirim.
**200** → `{ "ok": true, "reply": "≤ 60 kata, tanpa jawaban akhir", "provider": "groq", "level": 1 }`
**Galat** (selalu dengan `message` ramah untuk siswa): `503 not_configured` (API KEY belum diisi), `400 invalid`, `403 forbidden` (kode kelas salah), `429 busy`, `502 bad_key`/`upstream`.

## 9b. Supabase (sudah berjalan — pengumpulan data online)

Menggantikan §2, §3, §6, dan §9 untuk kebutuhan penelitian, **tanpa server sendiri**. Aplikasi memanggil REST Supabase langsung (`apps/web/src/cloud/`, tanpa `@supabase/supabase-js`). Skema: `supabase/migrations/20261210000000_gradika_awal.sql`. Panduan pasang: [deployment.md](deployment.md) §7.

Header: `apikey: <publishable/anon key>`. Untuk guru, ditambah `Authorization: Bearer <access_token>`.

### Untuk HP siswa (tanpa login, peran `anon`)
| Panggilan | Isi | Hasil |
|---|---|---|
| `POST /rest/v1/rpc/gradika_check_class` | `{ "p_class_code": "SMPN15-8A" }` | `true` / `false` |
| `POST /rest/v1/rpc/gradika_upload` | `{ "p_class_code", "p_research_code", "p_submissions": [{ "kind": "pretest"\|"posttest"\|"survey", "submittedAt", "payload": <berkas gradika-tes-v2 / gradika-angket-v1> }], "p_events": [{ "clientEventId", "type", "clientTs", "payload" }] }` | `{ "submissions": n, "events": n }` (baris baru; kiriman ulang = 0) |

Batas per panggilan: ≤ 5 berkas, ≤ 300 event, ≤ 1 MB. Galat dikirim sebagai `message`: `CLASS_NOT_FOUND`, `BAD_RESEARCH_CODE`, `BAD_INPUT`, `TOO_MANY`, `TOO_LARGE`. Peran `anon` **tidak** punya hak baca/tulis tabel.

Kapan HP mengirim (`cloud/sync.ts`): 5 detik setelah aplikasi dibuka, saat kembali online, saat aplikasi dibuka lagi, tiap 5 menit, dan setelah tes/angket dikumpulkan. Event ditandai `synced: 1` setelah diterima. Berkas yang sudah terkirim dicatat di settings `cloudSent`.

### Untuk guru/peneliti (login email + kata sandi, peran `authenticated`)
| Panggilan | Keterangan |
|---|---|
| `POST /auth/v1/token?grant_type=password` | `{ email, password }` → `access_token`, `refresh_token` |
| `POST /auth/v1/token?grant_type=refresh_token` | Memperpanjang sesi |
| `GET /rest/v1/classes?select=code,name,created_at` | Kelas yang boleh dibaca akun ini |
| `GET /rest/v1/submissions?class_code=eq.<kode>&order=submitted_at.asc` | Berkas tes & angket (berisi nama) |
| `GET /rest/v1/events?class_code=eq.<kode>` | Catatan belajar (anonim). Berhalaman dengan header `Range: 0-999` |
| `POST /rest/v1/rpc/gradika_create_class` | `{ p_code, p_name }` → kode kelas; akun pembuat otomatis mendapat akses. Galat `CLASS_EXISTS`, `BAD_CLASS_CODE`, `NOT_LOGGED_IN` |
| `POST /rest/v1/rpc/gradika_delete_class_data` | `{ p_code }` → `{ submissions, events }` terhapus. Galat `FORBIDDEN` |

## 10. Kesehatan Sistem

### `GET /health` — publik
**200** → `{ "status": "ok", "version": "0.1.0" }`

## 11. Ringkasan Endpoint

| Metode | Path | Peran |
|---|---|---|
| POST | `/auth/teacher/register` | publik |
| POST | `/auth/teacher/login` | publik |
| POST | `/auth/student/join` | publik |
| POST | `/auth/student/login` | publik |
| POST | `/auth/refresh` | publik |
| POST | `/auth/logout` | semua |
| GET | `/me` | semua |
| POST/GET | `/classrooms` | teacher |
| GET/PATCH/DELETE | `/classrooms/{id}` | teacher |
| GET | `/classrooms/{id}/students` | teacher |
| PATCH | `/classrooms/{id}/students/{sid}` | teacher |
| POST | `/classrooms/{id}/students/{sid}/reset-pin` | teacher |
| GET | `/content/manifest` | semua |
| GET | `/students/me/progress` | student |
| POST | `/sync/events` | student |
| PUT | `/classrooms/{id}/assessments/{kind}` | teacher |
| GET | `/assessments/{kind}` | student |
| POST | `/assessments/{kind}/responses` | student |
| GET | `/classrooms/{id}/assessments/{kind}/responses` | teacher |
| PATCH | `/assessment-responses/{rid}` | teacher |
| GET | `/classrooms/{id}/dashboard` | teacher, researcher |
| GET | `/classrooms/{id}/students/{sid}/summary` | teacher |
| GET | `/research/export` | researcher, teacher |
| GET | `/health` | publik |

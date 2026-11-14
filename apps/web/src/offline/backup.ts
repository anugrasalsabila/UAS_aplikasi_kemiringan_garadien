// Cadangan otomatis agar jawaban siswa TIDAK hilang (permintaan pemilik proyek, 14 Nov 2026).
//
// Lapisan penyimpanan (dari yang utama):
//  1. IndexedDB (Dexie) — disimpan setiap jawaban berubah.
//  2. Salinan di localStorage — cadangan kedua di browser yang sama (komputer lab & APK).
//  3. APK: berkas di penyimpanan internal aplikasi (Directory.Data) — tahan bila data WebView dibersihkan.
//  4. APK: berkas di folder publik Documents/GRADIKA — tetap ada walau aplikasi dihapus.
// Saat aplikasi dibuka dan IndexedDB kosong, data dipulihkan otomatis dari cadangan terbaru.
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { db, type ProgressRow, type TestRecord } from './db';
import type { AppEvent } from '@gradika/shared';

export interface Backup {
  format: 'gradika-backup-v1';
  savedAt: string;
  settings: { key: string; value: string }[];
  progress: ProgressRow[];
  tests: TestRecord[];
  events: AppEvent[];
}

const LS_KEY = 'gk:backup';
const FILE = 'gradika-cadangan.json';
const PUBLIC_DIR = 'GRADIKA';

export function isBackup(x: unknown): x is Backup {
  const b = x as Backup;
  return (
    !!b &&
    b.format === 'gradika-backup-v1' &&
    Array.isArray(b.settings) &&
    Array.isArray(b.progress) &&
    Array.isArray(b.tests) &&
    Array.isArray(b.events)
  );
}

/** Pilih cadangan yang paling baru dan paling lengkap. */
export function pickNewest(candidates: (Backup | null)[]): Backup | null {
  const ok = candidates.filter((c): c is Backup => !!c);
  ok.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
  return ok[0] ?? null;
}

/**
 * Gabungkan cadangan ke data yang ada tanpa menimpa jawaban yang lebih baru.
 * Tes yang sudah dikumpulkan tidak pernah ditimpa versi yang belum dikumpulkan.
 */
export function mergeTests(current: TestRecord[], backup: TestRecord[]): TestRecord[] {
  const byKind = new Map(current.map((t) => [t.kind, t]));
  for (const b of backup) {
    const c = byKind.get(b.kind);
    if (!c) byKind.set(b.kind, b);
    else if (!c.submittedAt && b.submittedAt) byKind.set(b.kind, b);
    else if (!c.submittedAt && !b.submittedAt) {
      // Keduanya draf: ambil yang jawabannya lebih banyak.
      const n = (t: TestRecord) => Object.values(t.answers).filter((v) => v.trim()).length;
      if (n(b) > n(c)) byKind.set(b.kind, b);
    }
  }
  return [...byKind.values()];
}

export async function buildBackup(): Promise<Backup> {
  return {
    format: 'gradika-backup-v1',
    savedAt: new Date().toISOString(),
    settings: await db.settings.toArray(),
    progress: await db.progress.toArray(),
    tests: await db.tests.toArray(),
    events: await db.events.toArray(),
  };
}

let lastSaved: string | null = null;
export const lastBackupTime = () => lastSaved;

/** Menulis cadangan ke semua lapisan yang tersedia. Gagal di satu lapisan tidak menghentikan yang lain. */
export async function writeBackup(): Promise<void> {
  const b = await buildBackup();
  const json = JSON.stringify(b);
  try {
    window.localStorage.setItem(LS_KEY, json);
  } catch {
    // Kuota localStorage penuh: simpan versi tanpa catatan belajar (jawaban tes tetap aman).
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify({ ...b, events: [] }));
    } catch {
      /* abaikan */
    }
  }
  if (Capacitor.isNativePlatform()) {
    await Filesystem.writeFile({
      path: FILE,
      data: json,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    }).catch(() => undefined);
    await Filesystem.writeFile({
      path: `${PUBLIC_DIR}/${FILE}`,
      data: json,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    }).catch(() => undefined);
  }
  lastSaved = b.savedAt;
}

let timer: ReturnType<typeof setTimeout> | null = null;
/** Cadangan dijadwalkan 1,5 detik setelah perubahan terakhir (hemat baterai & RAM). */
export function scheduleBackup() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    writeBackup().catch(() => undefined);
  }, 1500);
}

async function readNative(directory: Directory, path: string): Promise<Backup | null> {
  try {
    const r = await Filesystem.readFile({ path, directory, encoding: Encoding.UTF8 });
    const data: unknown = JSON.parse(typeof r.data === 'string' ? r.data : await r.data.text());
    return isBackup(data) ? data : null;
  } catch {
    return null;
  }
}

function readLocal(): Backup | null {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    const data: unknown = raw ? JSON.parse(raw) : null;
    return isBackup(data) ? data : null;
  } catch {
    return null;
  }
}

/** Memasukkan cadangan ke IndexedDB (dipakai saat pemulihan otomatis & impor manual). */
export async function applyBackup(b: Backup): Promise<void> {
  const tests = mergeTests(await db.tests.toArray(), b.tests);
  await db.transaction('rw', [db.settings, db.progress, db.tests, db.events], async () => {
    // Pengaturan yang sudah ada di perangkat ini diutamakan.
    const existing = new Set((await db.settings.toArray()).map((s) => s.key));
    await db.settings.bulkPut(b.settings.filter((s) => !existing.has(s.key)));
    await db.progress.bulkPut(b.progress);
    await db.tests.bulkPut(tests);
    await db.events.bulkPut(b.events);
  });
}

/** Saat aplikasi dibuka: bila data utama kosong, pulihkan dari cadangan terbaru. */
export async function restoreIfEmpty(): Promise<boolean> {
  const empty = (await db.tests.count()) === 0 && (await db.progress.count()) === 0;
  if (!empty) return false;
  const native = Capacitor.isNativePlatform();
  const best = pickNewest([
    readLocal(),
    native ? await readNative(Directory.Data, FILE) : null,
    native ? await readNative(Directory.Documents, `${PUBLIC_DIR}/${FILE}`) : null,
  ]);
  if (!best || (best.tests.length === 0 && best.progress.length === 0)) return false;
  await applyBackup(best);
  return true;
}

/** Mulai cadangan otomatis: setiap perubahan tabel menjadwalkan cadangan. */
export async function initBackup(): Promise<{ restored: boolean }> {
  // Minta browser/WebView agar penyimpanan tidak dihapus otomatis saat memori penuh.
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* tidak didukung */
  }
  // Android 6–9: izin menulis ke Documents/GRADIKA diminta sekali (Android 10+ langsung diizinkan).
  if (Capacitor.isNativePlatform()) {
    try {
      const p = await Filesystem.checkPermissions();
      if (p.publicStorage === 'prompt' || p.publicStorage === 'prompt-with-rationale')
        await Filesystem.requestPermissions();
    } catch {
      /* tanpa izin: cadangan tetap ada di penyimpanan internal & browser */
    }
  }
  let restored = false;
  try {
    restored = await restoreIfEmpty();
  } catch {
    /* pemulihan gagal tidak boleh menghentikan aplikasi */
  }
  // Jawaban tes, progres, dan data diri memicu cadangan. Catatan belajar (events) ikut tersimpan
  // di setiap cadangan tetapi tidak memicunya sendiri — agar ringan di HP ber-RAM kecil.
  for (const t of [db.settings, db.progress, db.tests]) {
    t.hook('creating', () => scheduleBackup());
    t.hook('updating', () => scheduleBackup());
    t.hook('deleting', () => scheduleBackup());
  }
  // Simpan juga saat aplikasi ditutup/dipindah ke latar belakang.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') writeBackup().catch(() => undefined);
  });
  return { restored };
}

/** APK: simpan salinan berkas (mis. jawaban tes) di Documents/GRADIKA agar tidak hilang. */
export async function saveCopyToDocuments(
  filename: string,
  content: string,
): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const r = await Filesystem.writeFile({
      path: `${PUBLIC_DIR}/${filename}`,
      data: content,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    });
    return r.uri;
  } catch {
    return null;
  }
}

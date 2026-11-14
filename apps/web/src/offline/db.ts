// Penyimpanan offline-first (agents.md aturan 12). Semua aksi siswa ditulis ke sini dulu,
// lalu dikirim ke server oleh antrean sinkronisasi (T-081, belum dibuat).
// Sebelum server tersedia, jawaban tes dikumpulkan lewat berkas unduhan (lihat AssessmentPage).
import Dexie, { type Table } from 'dexie';
import type {
  AppEvent,
  AssessmentSubmission,
  EventType,
  SurveySubmission,
  TestKind,
} from '@gradika/shared';
import type { StageScores } from '../engine/research';

export interface ProgressRow {
  moduleId: string;
  completedSteps: string[];
  completed?: boolean;
  updatedAt: string;
}

/** Jawaban tes di perangkat siswa; draf tersimpan otomatis setiap mengetik. */
export interface TestRecord {
  kind: TestKind;
  answers: Record<string, string>;
  loadRatings: Record<string, number>;
  currentIndex: number;
  startedAt: string;
  submittedAt?: string;
}

/** Data di perangkat peneliti: berkas jawaban yang diimpor + skor per tahap. */
export interface ImportedSubmission extends AssessmentSubmission {
  /** `${kind}:${researchCode}` */
  key: string;
  importedAt: string;
}
/** Berkas angket yang diimpor di perangkat guru/peneliti (kunci = kode peserta). */
export interface ImportedSurvey extends SurveySubmission {
  importedAt: string;
}
export interface ScoreRow {
  key: string;
  scores: StageScores;
  updatedAt: string;
}

class GradienDB extends Dexie {
  events!: Table<AppEvent, string>;
  progress!: Table<ProgressRow, string>;
  settings!: Table<{ key: string; value: string }, string>;
  tests!: Table<TestRecord, TestKind>;
  submissions!: Table<ImportedSubmission, string>;
  scores!: Table<ScoreRow, string>;
  surveys!: Table<ImportedSurvey, string>;

  constructor() {
    super('gradika');
    this.version(1).stores({
      events: 'clientEventId, type, synced, clientTs',
      progress: 'moduleId',
    });
    this.version(2).stores({
      settings: 'key',
      tests: 'kind',
      submissions: 'key, kind, researchCode',
      scores: 'key',
    });
    this.version(3).stores({ surveys: 'researchCode' });
  }
}

export const db = new GradienDB();

export async function logEvent(type: EventType, payload: Record<string, unknown>): Promise<void> {
  try {
    await db.events.add({
      clientEventId: uuid(),
      type,
      clientTs: new Date().toISOString(),
      payload,
      synced: 0,
    });
  } catch (e) {
    // Gagal menyimpan tidak boleh menghentikan belajar siswa.
    console.error('logEvent gagal', e);
  }
}

export async function markStepDone(moduleId: string, stepId: string): Promise<void> {
  const row = await db.progress.get(moduleId);
  const completedSteps = Array.from(new Set([...(row?.completedSteps ?? []), stepId]));
  await db.progress.put({ ...row, moduleId, completedSteps, updatedAt: new Date().toISOString() });
}

/** Menandai modul selesai dan mencatat event `module_completed`. */
export async function completeModule(moduleId: string): Promise<void> {
  const row = await db.progress.get(moduleId);
  await db.progress.put({
    moduleId,
    completedSteps: row?.completedSteps ?? [],
    completed: true,
    updatedAt: new Date().toISOString(),
  });
  await logEvent('module_completed', { moduleId });
}

export async function getSetting(key: string): Promise<string | undefined> {
  return (await db.settings.get(key))?.value;
}
export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value });
}

/** Kode peserta penelitian (mis. S01) — satu-satunya identitas siswa di berkas tes (aturan 11). */
export const RESEARCH_CODE_PATTERN = /^[A-Za-z0-9-]{2,12}$/;

/** UUID v4; `crypto.randomUUID` tidak ada di WebView Android lama, jadi ada cadangan. */
export function uuid(): string {
  const c = (typeof crypto !== 'undefined' ? crypto : undefined) as
    { randomUUID?: () => string; getRandomValues?: (a: Uint8Array) => Uint8Array } | undefined;
  if (c?.randomUUID) return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

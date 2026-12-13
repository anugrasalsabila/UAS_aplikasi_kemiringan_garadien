// Antrean sinkronisasi ke Supabase (architecture.md §7, ADR-8). Offline-first (aturan 12):
// semua data tetap ditulis ke IndexedDB dulu; unggahan hanya salinan saat ada internet.
// Bila Supabase belum diatur, modul ini diam saja — alur berkas tetap berjalan seperti biasa.
import type { AppEvent, StudentProfile } from '@gradika/shared';
import { db, getSetting, setSetting, type TestRecord } from '../offline/db';
import { submissionFile, surveyFile, type SurveyState } from '../offline/files';
import { getProfile } from '../offline/profile';
import { CloudError, cloudConfig, isCloudConfigured, rpc } from './supabase';

export const EVENT_BATCH = 300;
const MAX_ROUNDS = 50;

export type SubmissionKind = 'pretest' | 'posttest' | 'survey';

export interface PlannedSubmission {
  kind: SubmissionKind;
  submittedAt: string;
  payload: unknown;
}

export interface UploadPlan {
  submissions: PlannedSubmission[];
  events: Pick<AppEvent, 'clientEventId' | 'type' | 'clientTs' | 'payload'>[];
}

/** Kunci settings: { pretest: submittedAt, … } yang SUDAH diterima Supabase. */
const SENT_KEY = 'cloudSent';
const LAST_KEY = 'cloudLastSync';

/** Fungsi murni: apa yang perlu diunggah sekarang. */
export function planUpload(input: {
  profile: StudentProfile;
  tests: TestRecord[];
  survey: SurveyState | null;
  sent: Partial<Record<SubmissionKind, string>>;
  unsyncedEvents: AppEvent[];
}): UploadPlan {
  const submissions: PlannedSubmission[] = [];
  for (const t of input.tests) {
    if (t.submittedAt && input.sent[t.kind] !== t.submittedAt)
      submissions.push({
        kind: t.kind,
        submittedAt: t.submittedAt,
        payload: submissionFile(t, input.profile),
      });
  }
  const s = input.survey;
  if (s?.submittedAt && input.sent.survey !== s.submittedAt)
    submissions.push({
      kind: 'survey',
      submittedAt: s.submittedAt,
      payload: surveyFile(s, input.profile),
    });
  const events = input.unsyncedEvents
    .slice(0, EVENT_BATCH)
    .map(({ clientEventId, type, clientTs, payload }) => ({
      clientEventId,
      type,
      clientTs,
      payload,
    }));
  return { submissions, events };
}

export type SyncResult =
  | { status: 'off' | 'no_profile' | 'nothing' }
  | { status: 'ok'; submissions: number; events: number }
  | { status: 'error'; code: string };

export interface SyncState {
  /** Hasil terakhir di sesi ini (null = belum pernah mencoba). */
  last: SyncResult | null;
  running: boolean;
  /** Masih ada tes/angket/catatan yang belum terkirim? */
  pending: boolean | null;
}

let state: SyncState = { last: null, running: false, pending: null };
const listeners = new Set<(s: SyncState) => void>();
const emit = (patch: Partial<SyncState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
};
export const getSyncState = () => state;
export function subscribeSync(fn: (s: SyncState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

async function readSent(): Promise<Partial<Record<SubmissionKind, string>>> {
  try {
    return JSON.parse((await getSetting(SENT_KEY)) ?? '{}') as Partial<
      Record<SubmissionKind, string>
    >;
  } catch {
    return {};
  }
}

async function readSurvey(): Promise<SurveyState | null> {
  try {
    const raw = await getSetting('survey');
    return raw ? (JSON.parse(raw) as SurveyState) : null;
  } catch {
    return null;
  }
}

async function currentPlan(profile: StudentProfile) {
  const [tests, survey, sent, unsyncedEvents] = await Promise.all([
    db.tests.toArray(),
    readSurvey(),
    readSent(),
    db.events.where('synced').equals(0).limit(EVENT_BATCH).toArray(),
  ]);
  return { plan: planUpload({ profile, tests, survey, sent, unsyncedEvents }), sent };
}

async function doSync(): Promise<SyncResult> {
  const cfg = cloudConfig();
  if (!isCloudConfigured(cfg)) return { status: 'off' };
  const profile = await getProfile();
  if (!profile) return { status: 'no_profile' };

  let subs = 0;
  let evs = 0;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const { plan, sent } = await currentPlan(profile);
    if (plan.submissions.length === 0 && plan.events.length === 0) break;
    await rpc(cfg, 'gradika_upload', {
      p_class_code: cfg.classCode,
      p_research_code: profile.researchCode,
      p_submissions: plan.submissions,
      p_events: plan.events,
    });
    // Diterima (termasuk yang ternyata sudah ada di server) → tandai terkirim.
    if (plan.submissions.length) {
      const next = { ...sent };
      for (const s of plan.submissions) next[s.kind] = s.submittedAt;
      await setSetting(SENT_KEY, JSON.stringify(next));
      subs += plan.submissions.length;
    }
    if (plan.events.length) {
      await db.events
        .where('clientEventId')
        .anyOf(plan.events.map((e) => e.clientEventId))
        .modify({ synced: 1 });
      evs += plan.events.length;
    }
  }
  await setSetting(LAST_KEY, new Date().toISOString());
  return subs + evs === 0
    ? { status: 'nothing' }
    : { status: 'ok', submissions: subs, events: evs };
}

async function computePending(): Promise<boolean | null> {
  const profile = await getProfile();
  if (!profile || !isCloudConfigured()) return null;
  const { plan } = await currentPlan(profile);
  return plan.submissions.length > 0 || plan.events.length > 0;
}

let running: Promise<SyncResult> | null = null;

/** Kirim sekarang (aman dipanggil berkali-kali; hanya satu proses berjalan). */
export function syncNow(): Promise<SyncResult> {
  if (running) return running;
  emit({ running: true });
  running = doSync()
    .catch((e: unknown): SyncResult => ({
      status: 'error',
      code: e instanceof CloudError ? e.code : 'unknown',
    }))
    .then(async (r) => {
      emit({ last: r, running: false, pending: await computePending().catch(() => null) });
      return r;
    })
    .finally(() => {
      running = null;
    });
  return running;
}

/** Waktu unggahan terakhir yang berhasil (ISO) — untuk ditampilkan di Pengaturan. */
export const lastSyncAt = () => getSetting(LAST_KEY);

let started = false;
/** Dipanggil sekali di main.tsx: coba kirim saat dibuka, saat online lagi, dan tiap 5 menit. */
export function startAutoSync(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const tryNow = () => {
    if (isCloudConfigured()) void syncNow();
  };
  window.setTimeout(tryNow, 5_000);
  window.addEventListener('online', tryNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tryNow();
  });
  // Coba ulang berkala untuk unggahan latar (bukan untuk memindah langkah belajar — aturan 3).
  const every5min = () => {
    tryNow();
    window.setTimeout(every5min, 5 * 60_000);
  };
  window.setTimeout(every5min, 5 * 60_000);
}

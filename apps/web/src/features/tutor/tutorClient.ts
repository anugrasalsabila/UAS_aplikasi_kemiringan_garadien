// Klien Asisten AI. Aplikasi TIDAK menyimpan API KEY — hanya alamat server (diisi guru).
// Bila offline / server tidak terjangkau, siswa mendapat pesan ramah dan tetap memakai Petunjuk.
import { tutorCodePref, tutorUrlPref } from '../../prefs';

export type HelpKind = 'mulai' | 'cek' | 'contoh' | 'tanya';

export interface TutorItem {
  id: string;
  format: string;
  stem: string;
  solutionSteps?: string[];
  answerText?: string;
}

export interface TutorStudent {
  answer?: string;
  attemptNo: number;
  hintsOpened: number;
  misconception?: string;
  wrongStep?: string;
}

export interface TutorTurn {
  role: 'siswa' | 'asisten';
  text: string;
}

export interface TutorRequestBody {
  helpKind: HelpKind;
  question?: string;
  item: TutorItem;
  student: TutorStudent & { askedBefore: number };
  history: TutorTurn[];
}

export type TutorResult =
  | { ok: true; reply: string; level: number; provider: string }
  | { ok: false; code: string; message: string };

export interface TutorConfig {
  url: string;
  code: string;
}

export const tutorConfig = (): TutorConfig => ({ url: tutorUrlPref(), code: tutorCodePref() });

/** "192.168.1.5:3000/" → "http://192.168.1.5:3000" */
export function normalizeUrl(url: string): string {
  const u = url.trim().replace(/\/+$/, '');
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `http://${u}`;
}

const MSG = {
  not_configured: 'Asisten AI belum diatur oleh guru. Pakai tombol Petunjuk dulu, ya.',
  offline: 'Asisten AI butuh internet atau Wi‑Fi kelas. Pakai Petunjuk dulu, ya.',
  unreachable: 'Asisten AI sedang tidak tersambung. Pakai Petunjuk dulu, ya.',
};

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/** fetch dengan batas waktu (tanpa AbortController wajib — Chrome 61 belum punya). */
async function fetchWithTimeout(url: string, init: RequestInit, ms: number): Promise<Response> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer = 0;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => {
      controller?.abort();
      reject(new Error('timeout'));
    }, ms);
  });
  try {
    return await Promise.race([fetch(url, { ...init, signal: controller?.signal }), timeout]);
  } finally {
    window.clearTimeout(timer);
  }
}

export async function askTutor(
  body: TutorRequestBody,
  cfg: TutorConfig = tutorConfig(),
): Promise<TutorResult> {
  const base = normalizeUrl(cfg.url);
  if (!base) return { ok: false, code: 'not_configured', message: MSG.not_configured };
  if (isOffline()) return { ok: false, code: 'offline', message: MSG.offline };
  try {
    const res = await fetchWithTimeout(
      `${base}/v1/tutor`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(cfg.code ? { 'X-Gradika-Kode': cfg.code } : {}),
        },
        body: JSON.stringify(body),
      },
      30_000,
    );
    const data = (await res.json().catch(() => null)) as TutorResult | null;
    if (data && typeof data.ok === 'boolean') return data;
    return { ok: false, code: 'upstream', message: MSG.unreachable };
  } catch {
    return { ok: false, code: 'unreachable', message: MSG.unreachable };
  }
}

export interface ServerCheck {
  reachable: boolean;
  configured: boolean;
  provider: string | null;
  model: string | null;
  needsCode: boolean;
}

/** Dipakai Halaman guru: cek server dan apakah API KEY sudah diisi. */
export async function checkTutorServer(cfg: TutorConfig = tutorConfig()): Promise<ServerCheck> {
  const none: ServerCheck = {
    reachable: false,
    configured: false,
    provider: null,
    model: null,
    needsCode: false,
  };
  const base = normalizeUrl(cfg.url);
  if (!base) return none;
  try {
    const res = await fetchWithTimeout(`${base}/v1/tutor/status`, { method: 'GET' }, 10_000);
    if (!res.ok) return none;
    const s = (await res.json()) as Omit<ServerCheck, 'reachable'>;
    return { reachable: true, ...s };
  } catch {
    return none;
  }
}

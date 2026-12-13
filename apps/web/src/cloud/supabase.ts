// Klien Supabase mini (tanpa @supabase/supabase-js agar APK tetap ringan & jalan di WebView lama,
// aturan 15). Hanya memakai REST: PostgREST (/rest/v1) dan Auth (/auth/v1).
// Skema & hak akses: supabase/migrations/*.sql. Panduan: deployment.md §7.
import { cloudClassPref, cloudKeyPref, cloudUrlPref } from '../prefs';

export interface CloudConfig {
  url: string;
  key: string;
  classCode: string;
}

export const cloudConfig = (): CloudConfig => ({
  url: cloudUrlPref(),
  key: cloudKeyPref(),
  classCode: cloudClassPref(),
});

export const isCloudConfigured = (c: CloudConfig = cloudConfig()) =>
  Boolean(normalizeCloudUrl(c.url) && c.key && c.classCode);

/** "xyz.supabase.co/" → "https://xyz.supabase.co" */
export function normalizeCloudUrl(url: string): string {
  const u = url.trim().replace(/\/+$/, '');
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

export class CloudError extends Error {
  constructor(
    /** Kode dari fungsi SQL (CLASS_NOT_FOUND, …) atau: offline, unreachable, http_401, … */
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

/** Pesan ramah untuk guru. */
export function cloudErrorMessage(e: unknown): string {
  const code = e instanceof CloudError ? e.code : 'unknown';
  const msg: Record<string, string> = {
    offline: 'Perangkat sedang offline. Sambungkan ke internet lalu coba lagi.',
    unreachable: 'Supabase tidak terjangkau. Periksa alamat proyek dan koneksi internet.',
    not_configured: 'Alamat, kunci, atau kode kelas belum diisi.',
    CLASS_NOT_FOUND:
      'Kode kelas tidak ditemukan di Supabase. Buat kelasnya dulu (bagian Akun guru).',
    CLASS_EXISTS: 'Kode kelas itu sudah dipakai. Pilih kode lain.',
    BAD_CLASS_CODE: 'Kode kelas 4–20 huruf besar/angka/tanda minus, mis. SMPN15-8A.',
    BAD_RESEARCH_CODE: 'Kode peserta siswa tidak valid.',
    FORBIDDEN: 'Akun ini tidak punya akses ke kelas tersebut.',
    NOT_LOGGED_IN: 'Silakan masuk dengan akun guru dulu.',
    invalid_credentials: 'Email atau kata sandi salah.',
    http_401:
      'Kunci (publishable/anon key) salah atau sesi guru habis. Periksa kunci / masuk ulang.',
    http_404: 'Fungsi GRADIKA belum ada di Supabase. Jalankan berkas SQL (deployment.md §7).',
  };
  return msg[code] ?? `Terjadi galat (${code}).`;
}

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/** fetch dengan batas waktu (AbortController belum ada di Chrome 61). */
async function fetchWithTimeout(url: string, init: RequestInit, ms: number): Promise<Response> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer = 0;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => {
      controller?.abort();
      reject(new CloudError('unreachable'));
    }, ms);
  });
  try {
    return await Promise.race([fetch(url, { ...init, signal: controller?.signal }), timeout]);
  } catch (e) {
    throw e instanceof CloudError ? e : new CloudError('unreachable');
  } finally {
    window.clearTimeout(timer);
  }
}

/** Ambil kode galat dari balasan Supabase: fungsi SQL mengirim "CLASS_NOT_FOUND" dll. di `message`. */
export function errorCodeFrom(status: number, body: unknown): string {
  const b = (body ?? {}) as {
    message?: string;
    error_code?: string;
    error?: string;
    code?: string;
  };
  const m = typeof b.message === 'string' ? b.message.trim() : '';
  if (/^[A-Z_]{4,40}$/.test(m)) return m;
  if (b.error_code === 'invalid_credentials' || b.error === 'invalid_grant')
    return 'invalid_credentials';
  if (status === 404 || b.code === 'PGRST202') return 'http_404';
  return `http_${status}`;
}

async function request<T>(
  cfg: CloudConfig,
  path: string,
  init: { method: string; body?: unknown; token?: string; headers?: Record<string, string> },
  ms = 20_000,
): Promise<{ data: T; headers: Headers }> {
  const base = normalizeCloudUrl(cfg.url);
  if (!base || !cfg.key) throw new CloudError('not_configured');
  if (isOffline()) throw new CloudError('offline');
  const res = await fetchWithTimeout(
    `${base}${path}`,
    {
      method: init.method,
      headers: {
        apikey: cfg.key,
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    },
    ms,
  );
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) throw new CloudError(errorCodeFrom(res.status, data));
  return { data: data as T, headers: res.headers };
}

/** Panggil fungsi SQL (RPC). Tanpa token = sebagai HP siswa (anon). */
export async function rpc<T>(
  cfg: CloudConfig,
  fn: string,
  args: Record<string, unknown>,
  token?: string,
): Promise<T> {
  return (await request<T>(cfg, `/rest/v1/rpc/${fn}`, { method: 'POST', body: args, token })).data;
}

// ---------------------------------------------------------------- Akun guru

export interface TeacherSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  email: string;
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user?: { email?: string };
}

const toSession = (r: TokenResponse, email: string): TeacherSession => ({
  accessToken: r.access_token,
  refreshToken: r.refresh_token,
  expiresAt: Date.now() + (r.expires_in - 60) * 1000,
  email: r.user?.email ?? email,
});

export async function teacherLogin(
  cfg: CloudConfig,
  email: string,
  password: string,
): Promise<TeacherSession> {
  const { data } = await request<TokenResponse>(cfg, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
  return toSession(data, email.trim());
}

/** Perpanjang sesi bila hampir habis. */
export async function freshSession(cfg: CloudConfig, s: TeacherSession): Promise<TeacherSession> {
  if (Date.now() < s.expiresAt) return s;
  const { data } = await request<TokenResponse>(cfg, '/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    body: { refresh_token: s.refreshToken },
  });
  return toSession(data, s.email);
}

/** Baca semua baris (berhalaman 1000) dari tabel yang boleh dibaca guru. */
export async function selectAll<T>(
  cfg: CloudConfig,
  token: string,
  table: string,
  query: string,
): Promise<T[]> {
  const pageSize = 1000;
  const out: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data } = await request<T[]>(
      cfg,
      `/rest/v1/${table}?${query}`,
      {
        method: 'GET',
        token,
        headers: { Range: `${from}-${from + pageSize - 1}`, 'Range-Unit': 'items' },
      },
      60_000,
    );
    out.push(...data);
    if (data.length < pageSize) return out;
  }
}

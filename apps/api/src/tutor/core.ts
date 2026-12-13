// Inti Asisten AI — dipakai bersama oleh server laptop (Fastify, app.ts) dan server online
// (Cloudflare Workers, worker.ts), sehingga perilaku keduanya sama persis.
import { buildUserMessage, cleanReply, helpLevel, SYSTEM_PROMPT } from './prompt';
import {
  callModel,
  ProviderError,
  resolveProvider,
  type ChatTurn,
  type FetchLike,
  type ModelCall,
  type TutorEnv,
} from './providers';
import { tutorRequestSchema, type TutorErrorCode, type TutorResponse } from './schema';

export interface TutorDeps {
  /** Ganti pemanggil model (dipakai uji otomatis). */
  callModel?: (call: ModelCall) => Promise<string>;
  fetchImpl?: FetchLike;
}

/** Pesan ramah untuk siswa per kode galat (ditampilkan apa adanya di aplikasi). */
export const FRIENDLY: Record<TutorErrorCode, string> = {
  not_configured: 'Asisten AI belum diatur oleh guru. Pakai tombol Petunjuk dulu, ya.',
  invalid: 'Permintaan belum lengkap. Coba ketuk tombolnya lagi.',
  forbidden: 'Kode kelas Asisten AI belum cocok. Minta bantuan gurumu.',
  busy: 'Asisten AI sedang ramai. Coba lagi sebentar, atau pakai Petunjuk.',
  bad_key: 'Asisten AI belum bisa dipakai. Minta gurumu memeriksa pengaturannya.',
  upstream: 'Asisten AI sedang tidak tersambung. Pakai Petunjuk dulu, ya.',
};

const STATUS: Record<TutorErrorCode, number> = {
  not_configured: 503,
  invalid: 400,
  forbidden: 403,
  busy: 429,
  bad_key: 502,
  upstream: 502,
};

const fail = (code: TutorErrorCode) => ({
  status: STATUS[code],
  body: { ok: false, code, message: FRIENDLY[code] } satisfies TutorResponse,
});

export function tutorStatus(env: TutorEnv) {
  const p = resolveProvider(env);
  return {
    configured: p !== null,
    provider: p?.name ?? null,
    model: p?.model ?? null,
    needsCode: Boolean(env.TUTOR_ACCESS_CODE?.trim()),
  };
}

export async function handleTutor(
  raw: unknown,
  env: TutorEnv,
  accessCode: string | undefined,
  deps: TutorDeps = {},
): Promise<{ status: number; body: TutorResponse }> {
  const provider = resolveProvider(env);
  if (!provider) return fail('not_configured');

  const expected = env.TUTOR_ACCESS_CODE?.trim();
  if (expected && (accessCode ?? '').trim().toUpperCase() !== expected.toUpperCase())
    return fail('forbidden');

  const parsed = tutorRequestSchema.safeParse(raw);
  if (!parsed.success) return fail('invalid');
  const req = parsed.data;
  if (req.helpKind === 'tanya' && !req.question?.trim()) return fail('invalid');

  const level = helpLevel(req);
  const messages: ChatTurn[] = [
    ...req.history.map((h): ChatTurn => ({
      role: h.role === 'siswa' ? 'user' : 'assistant',
      content: h.text,
    })),
    { role: 'user', content: buildUserMessage(req, level) },
  ];
  // Percakapan harus diawali giliran siswa.
  while (messages.length > 1 && messages[0]!.role !== 'user') messages.shift();

  try {
    const call: ModelCall = { provider, system: SYSTEM_PROMPT, messages };
    const text = deps.callModel
      ? await deps.callModel(call)
      : await callModel(call, deps.fetchImpl);
    const reply = cleanReply(text, req);
    if (!reply) return fail('upstream');
    return { status: 200, body: { ok: true, reply, provider: provider.name, level } };
  } catch (e) {
    return fail(e instanceof ProviderError ? e.code : 'upstream');
  }
}

/** Pembatas sederhana per alamat IP agar kuota gratis tidak habis oleh satu perangkat. */
export function createRateLimiter(limitPerMinute: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((x) => t - x < 60_000);
    if (recent.length >= limitPerMinute) {
      hits.set(key, recent);
      return false;
    }
    recent.push(t);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear();
    return true;
  };
}

/** Asal (origin) yang boleh memanggil API: web dev, APK Capacitor, berkas lab (file:// → "null"). */
export const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'null',
];

export function allowedOrigins(extra: string | undefined): string[] {
  const more = (extra ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [...DEFAULT_ORIGINS, ...more];
}

export function originAllowed(origin: string | undefined | null, allowed: string[]): boolean {
  if (!origin) return true; // bukan peramban (mis. uji, curl)
  return allowed.includes('*') || allowed.includes(origin);
}

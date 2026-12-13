// Penyedia model AI. API KEY dibaca dari environment variable di SERVER — tidak pernah dikirim
// ke aplikasi siswa. Dua penyedia (pilih dengan AI_PROVIDER):
// - groq      : paket gratis (tanpa kartu kredit; bila kuota habis hanya galat 429, tidak ditagih).
// - anthropic : Claude API (berbayar per pemakaian), dipakai bila sekolah/dosen memilihnya.
import Anthropic from '@anthropic-ai/sdk';

export type ProviderName = 'groq' | 'anthropic';

export interface TutorEnv {
  AI_PROVIDER?: string;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;
  /** Kode akses kelas (opsional). Bila diisi, aplikasi harus mengirim kode yang sama. */
  TUTOR_ACCESS_CODE?: string;
}

export interface ProviderConfig {
  name: ProviderName;
  apiKey: string;
  model: string;
}

/** Model bawaan. Bisa diganti lewat GROQ_MODEL / ANTHROPIC_MODEL tanpa mengubah kode. */
export const DEFAULT_MODELS: Record<ProviderName, string> = {
  // Model Production di Groq (llama-3.3-70b-versatile dihentikan Agustus 2026).
  groq: 'openai/gpt-oss-120b',
  anthropic: 'claude-opus-5-5',
};

const filled = (v: string | undefined) => (v && v.trim() && !v.includes('isi-') ? v.trim() : '');

/** Tentukan penyedia dari .env. AI_PROVIDER kosong → pakai yang API KEY-nya terisi. */
export function resolveProvider(env: TutorEnv): ProviderConfig | null {
  const wanted = (env.AI_PROVIDER ?? '').trim().toLowerCase();
  const groqKey = filled(env.GROQ_API_KEY);
  const claudeKey = filled(env.ANTHROPIC_API_KEY);
  const groq = (): ProviderConfig | null =>
    groqKey
      ? { name: 'groq', apiKey: groqKey, model: filled(env.GROQ_MODEL) || DEFAULT_MODELS.groq }
      : null;
  const claude = (): ProviderConfig | null =>
    claudeKey
      ? {
          name: 'anthropic',
          apiKey: claudeKey,
          model: filled(env.ANTHROPIC_MODEL) || DEFAULT_MODELS.anthropic,
        }
      : null;
  if (wanted === 'groq') return groq();
  if (wanted === 'anthropic' || wanted === 'claude') return claude();
  return groq() ?? claude();
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ModelCall {
  provider: ProviderConfig;
  system: string;
  messages: ChatTurn[];
}

/** Galat penyedia yang sudah diterjemahkan ke kode GRADIKA. */
export class ProviderError extends Error {
  constructor(
    readonly code: 'busy' | 'bad_key' | 'upstream',
    message: string,
  ) {
    super(message);
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export async function callModel(call: ModelCall, fetchImpl: FetchLike = fetch): Promise<string> {
  return call.provider.name === 'groq' ? callGroq(call, fetchImpl) : callClaude(call, fetchImpl);
}

// ---------------------------------------------------------------- Groq (REST, format OpenAI)

async function callGroq({ provider, system, messages }: ModelCall, fetchImpl: FetchLike) {
  const reasoning = /gpt-oss|qwen3/i.test(provider.model);
  const res = await fetchImpl('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: 'system', content: system }, ...messages],
      temperature: 0.3,
      max_completion_tokens: 1024,
      ...(reasoning ? { reasoning_effort: 'low' } : {}),
    }),
  });
  if (res.status === 401 || res.status === 403)
    throw new ProviderError('bad_key', 'API KEY Groq ditolak.');
  if (res.status === 429) throw new ProviderError('busy', 'Kuota gratis Groq sedang habis.');
  if (!res.ok) throw new ProviderError('upstream', `Groq galat ${res.status}.`);
  const data = (await res.json()) as {
    choices?: { message?: { content?: string | null } }[];
  };
  const text = data.choices?.[0]?.message?.content ?? '';
  if (!text.trim()) throw new ProviderError('upstream', 'Groq tidak mengirim balasan.');
  return text;
}

// ---------------------------------------------------------------- Claude (SDK resmi Anthropic)

async function callClaude({ provider, system, messages }: ModelCall, fetchImpl: FetchLike) {
  const client = new Anthropic({
    apiKey: provider.apiKey,
    fetch: fetchImpl as unknown as typeof fetch,
    maxRetries: 1,
    timeout: 30_000,
  });
  try {
    const msg = await client.beta.messages.create({
      model: provider.model,
      max_tokens: 2000,
      system,
      messages,
      // Balasan pendek → usaha berpikir rendah (lebih cepat & hemat).
      output_config: { effort: 'low' },
      // Bila model menolak karena kebijakan, server mencoba model cadangan bawaan.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    if (msg.stop_reason === 'refusal')
      return 'Yuk, kita kembali ke soal. Langkah mana yang ingin kamu periksa?';
    const text = msg.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join(' ');
    if (!text.trim()) throw new ProviderError('upstream', 'Claude tidak mengirim balasan.');
    return text;
  } catch (e) {
    if (e instanceof ProviderError) throw e;
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError)
      throw new ProviderError('bad_key', 'API KEY Anthropic ditolak.');
    if (e instanceof Anthropic.RateLimitError)
      throw new ProviderError('busy', 'Batas pemakaian Claude tercapai.');
    if (e instanceof Anthropic.APIError)
      throw new ProviderError('upstream', `Claude galat ${e.status ?? ''}.`);
    throw new ProviderError('upstream', 'Tidak dapat menghubungi Claude.');
  }
}

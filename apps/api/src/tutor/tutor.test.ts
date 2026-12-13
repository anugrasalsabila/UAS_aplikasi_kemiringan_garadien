import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app';
import { handleRequest } from '../worker';
import { createRateLimiter, handleTutor } from './core';
import { cleanReply, helpLevel, redact } from './prompt';
import { callModel, resolveProvider, type ModelCall } from './providers';
import type { TutorRequest } from './schema';

const base: TutorRequest = {
  helpKind: 'cek',
  item: {
    id: 'M4-S3-P1',
    format: 'two_point',
    stem: 'Tentukan gradien garis yang melalui A(−2, 1) dan B(2, −7).',
    solutionSteps: ['Δy = −7 − 1 = −8', 'Δx = 2 − (−2) = 4', 'm = −8 / 4 = −2'],
    answerText: '−2',
  },
  student: { answer: 'Δy = −8, Δx = 0, m = ?', attemptNo: 1, hintsOpened: 0, askedBefore: 0 },
  history: [],
};
const groqEnv = { GROQ_API_KEY: 'gsk_test' };

describe('resolveProvider', () => {
  it('null bila belum ada API KEY (tidak ada koneksi palsu)', () => {
    expect(resolveProvider({})).toBeNull();
    expect(resolveProvider({ AI_PROVIDER: 'groq', ANTHROPIC_API_KEY: 'sk' })).toBeNull();
  });
  it('memilih otomatis dan menghormati AI_PROVIDER', () => {
    expect(resolveProvider(groqEnv)).toMatchObject({ name: 'groq', model: 'openai/gpt-oss-120b' });
    expect(
      resolveProvider({ AI_PROVIDER: 'anthropic', ANTHROPIC_API_KEY: 'sk', GROQ_API_KEY: 'g' }),
    ).toMatchObject({ name: 'anthropic', model: 'claude-opus-5-5' });
  });
});

describe('helpLevel — bantuan naik sesuai kesulitan', () => {
  it('ringan di awal, kuat setelah beberapa kali salah', () => {
    expect(helpLevel(base)).toBe(1);
    expect(helpLevel({ ...base, student: { ...base.student, attemptNo: 2 } })).toBe(2);
    expect(helpLevel({ ...base, student: { ...base.student, attemptNo: 3, hintsOpened: 3 } })).toBe(
      3,
    );
    expect(helpLevel({ ...base, helpKind: 'contoh' })).toBe(2);
  });
});

describe('cleanReply', () => {
  it('membuang Markdown dan menyamarkan jawaban akhir', () => {
    const r = cleanReply('**Hampir!** Jadi m = −2. Cek lagi Δx = 2 − (−2).', base);
    expect(r).not.toContain('**');
    expect(r).toContain('m = …');
    expect(r).not.toMatch(/m = −2/);
  });
  it('tidak menyamarkan nilai m lain (mis. contoh serupa)', () => {
    expect(cleanReply('Contoh: m = 6 / 3 = 2.', base)).toContain('m = 6');
  });
  it('memotong balasan yang terlalu panjang', () => {
    const long = Array.from({ length: 30 }, () => 'Coba hitung Δx dulu.').join(' ');
    expect(cleanReply(long, base).split(' ').length).toBeLessThanOrEqual(60);
  });
  it('menyembunyikan email dan nomor HP', () => {
    expect(redact('hubungi aku 0812 3456 7890 atau a@b.id')).toBe(
      'hubungi aku [disembunyikan] atau [disembunyikan]',
    );
  });
});

describe('handleTutor', () => {
  it('503 + pesan ramah bila API KEY belum diisi', async () => {
    const r = await handleTutor(base, {}, undefined);
    expect(r.status).toBe(503);
    expect(r.body).toMatchObject({ ok: false, code: 'not_configured' });
  });
  it('menolak medan identitas siswa (nama tidak boleh terkirim)', async () => {
    const callModel = vi.fn<(c: ModelCall) => Promise<string>>();
    const bad = { ...base, student: { ...base.student, name: 'Budi' } };
    const r = await handleTutor(bad, groqEnv, undefined, { callModel });
    expect(r.status).toBe(400);
    expect(callModel).not.toHaveBeenCalled();
  });
  it('kode kelas wajib cocok bila diatur', async () => {
    const env = { ...groqEnv, TUTOR_ACCESS_CODE: 'kelas8a' };
    const callModel = vi.fn<(c: ModelCall) => Promise<string>>(async () => 'Cek lagi Δx.');
    expect((await handleTutor(base, env, 'salah', { callModel })).status).toBe(403);
    expect((await handleTutor(base, env, 'KELAS8A', { callModel })).status).toBe(200);
  });
  it('mengirim konteks soal + kunci ke model, dan membalas rapi', async () => {
    const callModel = vi.fn<(c: ModelCall) => Promise<string>>(
      async () => 'Δy sudah benar. Cek lagi Δx = 2 − (−2). Berapa hasilnya?',
    );
    const r = await handleTutor(base, groqEnv, undefined, { callModel });
    expect(r).toMatchObject({ status: 200, body: { ok: true, provider: 'groq', level: 1 } });
    const call = callModel.mock.calls[0]![0];
    const user = call.messages.at(-1)!.content;
    expect(user).toContain('KUNCI JAWABAN AKHIR: −2');
    expect(user).toContain('ISIAN SISWA: Δy = −8, Δx = 0');
    expect(call.system).toContain('JANGAN menyebut jawaban akhir');
  });
  it('pertanyaan bebas wajib berisi teks', async () => {
    const r = await handleTutor({ ...base, helpKind: 'tanya' }, groqEnv, undefined, {
      callModel: async () => 'x',
    });
    expect(r.status).toBe(400);
  });
});

describe('penyedia (HTTP ditiru, tanpa memanggil internet)', () => {
  const call = (name: 'groq' | 'anthropic', model: string) => ({
    provider: { name, apiKey: 'k', model },
    system: 'S',
    messages: [{ role: 'user' as const, content: 'halo' }],
  });

  it('Groq: memakai Bearer key, model, dan reasoning_effort rendah', async () => {
    const fetchImpl = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(
      async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: 'Coba lagi.' } }] }), {
          status: 200,
        }),
    );
    expect(await callModel(call('groq', 'openai/gpt-oss-120b'), fetchImpl)).toBe('Coba lagi.');
    const [url, init] = fetchImpl.mock.calls[0]! as unknown as [string, RequestInit];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer k');
    expect(JSON.parse(init.body as string)).toMatchObject({
      model: 'openai/gpt-oss-120b',
      reasoning_effort: 'low',
    });
  });

  it('Groq: 429 → "busy", 401 → "bad_key"', async () => {
    const r429 = async () => new Response('{}', { status: 429 });
    const r401 = async () => new Response('{}', { status: 401 });
    await expect(callModel(call('groq', 'm'), r429)).rejects.toMatchObject({ code: 'busy' });
    await expect(callModel(call('groq', 'm'), r401)).rejects.toMatchObject({ code: 'bad_key' });
  });

  it('Claude: SDK resmi, effort rendah + fallbacks, membaca blok teks', async () => {
    const fetchImpl = vi.fn<(u: string, i?: RequestInit) => Promise<Response>>(
      async () =>
        new Response(
          JSON.stringify({
            id: 'msg_1',
            type: 'message',
            role: 'assistant',
            model: 'claude-opus-5-5',
            content: [{ type: 'text', text: 'Cek tanda Δy, ya.' }],
            stop_reason: 'end_turn',
            stop_sequence: null,
            usage: { input_tokens: 10, output_tokens: 5 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );
    expect(await callModel(call('anthropic', 'claude-opus-5-5'), fetchImpl)).toBe(
      'Cek tanda Δy, ya.',
    );
    const init = fetchImpl.mock.calls[0]![1] as RequestInit;
    const sent = JSON.parse(init.body as string);
    expect(sent).toMatchObject({
      model: 'claude-opus-5-5',
      output_config: { effort: 'low' },
      fallbacks: 'default',
    });
  });

  it('Claude: key ditolak → "bad_key"', async () => {
    const fetchImpl = async () =>
      new Response(JSON.stringify({ type: 'error', error: { type: 'authentication_error' } }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    await expect(callModel(call('anthropic', 'claude-opus-5-5'), fetchImpl)).rejects.toMatchObject({
      code: 'bad_key',
    });
  });
});

describe('server laptop (Fastify)', () => {
  it('status melaporkan "belum diatur" tanpa API KEY', async () => {
    const res = await buildApp().inject({ method: 'GET', url: '/v1/tutor/status' });
    expect(res.json()).toEqual({
      configured: false,
      provider: null,
      model: null,
      needsCode: false,
    });
  });
  it('POST /v1/tutor → 503 ramah tanpa API KEY; CORS untuk berkas lab (origin "null")', async () => {
    const res = await buildApp().inject({
      method: 'POST',
      url: '/v1/tutor',
      headers: { origin: 'null' },
      payload: base,
    });
    expect(res.statusCode).toBe(503);
    expect(res.headers['access-control-allow-origin']).toBe('null');
    expect(res.json().message).toContain('belum diatur');
  });
  it('balasan model diteruskan', async () => {
    const app = buildApp({ env: groqEnv, tutorDeps: { callModel: async () => 'Cek Δx, ya.' } });
    const res = await app.inject({ method: 'POST', url: '/v1/tutor', payload: base });
    expect(res.json()).toMatchObject({ ok: true, reply: 'Cek Δx, ya.' });
  });
});

describe('server online (Cloudflare Worker)', () => {
  it('preflight CORS dari APK', async () => {
    const res = await handleRequest(
      new Request('https://x.workers.dev/v1/tutor', {
        method: 'OPTIONS',
        headers: { Origin: 'https://localhost' },
      }),
      {},
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://localhost');
  });
  it('menolak asal yang tidak dikenal', async () => {
    const res = await handleRequest(
      new Request('https://x.workers.dev/v1/tutor/status', {
        headers: { Origin: 'https://jahat.id' },
      }),
      {},
    );
    expect(res.status).toBe(403);
  });
  it('POST meneruskan balasan', async () => {
    const res = await handleRequest(
      new Request('https://x.workers.dev/v1/tutor', {
        method: 'POST',
        body: JSON.stringify(base),
        headers: { 'Content-Type': 'application/json' },
      }),
      groqEnv,
      { callModel: async () => 'Bagus. Sekarang Δx?' },
    );
    expect(await res.json()).toMatchObject({ ok: true, reply: 'Bagus. Sekarang Δx?' });
  });
});

describe('pembatas permintaan', () => {
  it('menolak setelah batas per menit', () => {
    let t = 0;
    const allow = createRateLimiter(2, () => t);
    expect([allow('a'), allow('a'), allow('a')]).toEqual([true, true, false]);
    t = 61_000;
    expect(allow('a')).toBe(true);
  });
});

// Server online (Cloudflare Workers, paket gratis): `pnpm tutor:deploy`.
// API KEY disimpan sebagai "secret" Cloudflare (`npx wrangler secret put GROQ_API_KEY`),
// bukan di kode dan bukan di aplikasi siswa.
import {
  allowedOrigins,
  createRateLimiter,
  handleTutor,
  originAllowed,
  tutorStatus,
  type TutorDeps,
} from './tutor/core';
import type { TutorEnv } from './tutor/providers';

export interface WorkerEnv extends TutorEnv {
  CORS_ORIGIN?: string;
  TUTOR_RATE_PER_MIN?: string;
}

let limiter: ((key: string) => boolean) | null = null;

export async function handleRequest(
  request: Request,
  env: WorkerEnv,
  deps: TutorDeps = {},
): Promise<Response> {
  const origin = request.headers.get('Origin');
  const origins = allowedOrigins(env.CORS_ORIGIN);
  const okOrigin = originAllowed(origin, origins);
  const cors: Record<string, string> =
    origin && okOrigin
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, X-Gradika-Kode',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        }
      : {};
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors },
    });

  if (!okOrigin)
    return json(403, { ok: false, code: 'forbidden', message: 'Asal tidak diizinkan.' });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  const path = new URL(request.url).pathname;
  if (request.method === 'GET' && path === '/v1/health')
    return json(200, { status: 'ok', version: '0.1.0' });
  if (request.method === 'GET' && path === '/v1/tutor/status') return json(200, tutorStatus(env));

  if (request.method === 'POST' && path === '/v1/tutor') {
    limiter ??= createRateLimiter(Number(env.TUTOR_RATE_PER_MIN ?? 60));
    const ip = request.headers.get('CF-Connecting-IP') ?? 'anon';
    if (!limiter(ip))
      return json(429, {
        ok: false,
        code: 'busy',
        message: 'Asisten AI sedang ramai. Coba lagi sebentar, atau pakai Petunjuk.',
      });
    const text = await request.text();
    if (text.length > 16 * 1024)
      return json(400, { ok: false, code: 'invalid', message: 'Permintaan terlalu besar.' });
    let body: unknown = null;
    try {
      body = JSON.parse(text);
    } catch {
      /* ditangani sebagai invalid */
    }
    const r = await handleTutor(
      body,
      env,
      request.headers.get('X-Gradika-Kode') ?? undefined,
      deps,
    );
    return json(r.status, r.body);
  }

  return json(404, { ok: false, code: 'invalid', message: 'Alamat tidak dikenal.' });
}

export default {
  fetch: (request: Request, env: WorkerEnv) => handleRequest(request, env),
};

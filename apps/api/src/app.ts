// REST API (api.md). Endpoint: kesehatan + Asisten AI (§5.8). Endpoint lain menyusul (T-050 … T-057).
import Fastify from 'fastify';
import cors from '@fastify/cors';
import {
  allowedOrigins,
  createRateLimiter,
  handleTutor,
  originAllowed,
  tutorStatus,
  type TutorDeps,
} from './tutor/core';
import type { TutorEnv } from './tutor/providers';

export interface AppOptions {
  /** Asal tambahan yang diizinkan, dipisah koma (CORS_ORIGIN). */
  corsOrigin?: string;
  env?: TutorEnv;
  tutorDeps?: TutorDeps;
  /** Batas permintaan Asisten AI per IP per menit (TUTOR_RATE_PER_MIN, bawaan 60). */
  ratePerMinute?: number;
}

export function buildApp(opts: AppOptions = {}) {
  const app = Fastify({ logger: false, bodyLimit: 16 * 1024 });
  const origins = allowedOrigins(opts.corsOrigin);
  app.register(cors, {
    origin: (origin, cb) => cb(null, originAllowed(origin, origins)),
  });

  const env = opts.env ?? {};
  const allow = createRateLimiter(opts.ratePerMinute ?? 60);

  app.get('/v1/health', async () => ({ status: 'ok', version: '0.1.0' }));

  app.get('/v1/tutor/status', async () => tutorStatus(env));

  app.post('/v1/tutor', async (req, reply) => {
    if (!allow(req.ip)) {
      return reply.code(429).send({
        ok: false,
        code: 'busy',
        message: 'Asisten AI sedang ramai. Coba lagi sebentar, atau pakai Petunjuk.',
      });
    }
    const code = req.headers['x-gradika-kode'];
    const result = await handleTutor(
      req.body,
      env,
      Array.isArray(code) ? code[0] : code,
      opts.tutorDeps,
    );
    return reply.code(result.status).send(result.body);
  });

  return app;
}

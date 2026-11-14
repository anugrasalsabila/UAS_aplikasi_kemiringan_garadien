// Kerangka REST API (api.md). Baru endpoint kesehatan; endpoint lain menyusul (T-050 … T-057).
import Fastify from 'fastify';
import cors from '@fastify/cors';

export function buildApp(corsOrigin = 'http://localhost:5173') {
  const app = Fastify({ logger: false });
  app.register(cors, { origin: corsOrigin });

  app.get('/v1/health', async () => ({ status: 'ok', version: '0.1.0' }));

  return app;
}

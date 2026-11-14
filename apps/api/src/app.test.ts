import { describe, expect, it } from 'vitest';
import { buildApp } from './app';

describe('GET /v1/health', () => {
  it('mengembalikan status ok', async () => {
    const res = await buildApp().inject({ method: 'GET', url: '/v1/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok', version: '0.1.0' });
  });
});

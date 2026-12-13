import { describe, expect, it } from 'vitest';
import type { AppEvent, StudentProfile } from '@gradika/shared';
import type { TestRecord } from '../offline/db';
import { errorCodeFrom, normalizeCloudUrl, isCloudConfigured } from './supabase';
import { EVENT_BATCH, planUpload } from './sync';
import { eventsToRows } from './teacher';

const profile: StudentProfile = {
  name: 'Rani Putri',
  className: 'VIII A',
  absen: 7,
  researchCode: 'S07',
};

const test = (kind: 'pretest' | 'posttest', submittedAt?: string): TestRecord => ({
  kind,
  answers: { 'PRE-1.T1': '2' },
  loadRatings: { 'PRE-1': 4 },
  currentIndex: 0,
  startedAt: '2026-12-01T01:00:00.000Z',
  submittedAt,
});

const ev = (i: number, synced: 0 | 1 = 0): AppEvent => ({
  clientEventId: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
  type: 'load_rated',
  clientTs: '2026-12-01T01:00:00.000Z',
  payload: { itemId: 'M2-P1', rating: 5 },
  synced,
});

describe('planUpload', () => {
  it('hanya tes yang sudah dikumpulkan & belum terkirim', () => {
    const p = planUpload({
      profile,
      tests: [test('pretest', '2026-12-01T02:00:00.000Z'), test('posttest')],
      survey: null,
      sent: {},
      unsyncedEvents: [],
    });
    expect(p.submissions).toHaveLength(1);
    expect(p.submissions[0]!.kind).toBe('pretest');
    const payload = p.submissions[0]!.payload as { format: string; student: { name: string } };
    expect(payload.format).toBe('gradika-tes-v2');
    expect(payload.student.name).toBe('Rani Putri');
  });

  it('tidak mengirim ulang tes yang sudah diterima server', () => {
    const at = '2026-12-01T02:00:00.000Z';
    const p = planUpload({
      profile,
      tests: [test('pretest', at)],
      survey: null,
      sent: { pretest: at },
      unsyncedEvents: [],
    });
    expect(p.submissions).toHaveLength(0);
  });

  it('angket yang sudah dikumpulkan ikut terkirim', () => {
    const p = planUpload({
      profile,
      tests: [],
      survey: {
        likert: { L1: 4 },
        load: { C1: 3 },
        index: 2,
        startedAt: 'x',
        submittedAt: '2026-12-02T00:00:00.000Z',
      },
      sent: {},
      unsyncedEvents: [],
    });
    expect(p.submissions.map((s) => s.kind)).toEqual(['survey']);
    expect((p.submissions[0]!.payload as { format: string }).format).toBe('gradika-angket-v1');
  });

  it('catatan belajar dikirim per batch tanpa kolom synced', () => {
    const many = Array.from({ length: EVENT_BATCH + 20 }, (_, i) => ev(i));
    const p = planUpload({ profile, tests: [], survey: null, sent: {}, unsyncedEvents: many });
    expect(p.events).toHaveLength(EVENT_BATCH);
    expect(p.events[0]).not.toHaveProperty('synced');
    // Catatan belajar tidak membawa nama siswa (aturan 11).
    expect(JSON.stringify(p.events)).not.toContain('Rani');
  });
});

describe('supabase helpers', () => {
  it('normalizeCloudUrl', () => {
    expect(normalizeCloudUrl('abc.supabase.co/')).toBe('https://abc.supabase.co');
    expect(normalizeCloudUrl(' https://abc.supabase.co// ')).toBe('https://abc.supabase.co');
    expect(normalizeCloudUrl('')).toBe('');
  });

  it('isCloudConfigured butuh alamat, kunci, dan kode kelas', () => {
    expect(isCloudConfigured({ url: 'https://a.supabase.co', key: 'k', classCode: 'KLS1' })).toBe(
      true,
    );
    expect(isCloudConfigured({ url: 'https://a.supabase.co', key: 'k', classCode: '' })).toBe(
      false,
    );
  });

  it('errorCodeFrom membaca kode dari fungsi SQL & Auth', () => {
    expect(errorCodeFrom(400, { code: 'P0001', message: 'CLASS_NOT_FOUND' })).toBe(
      'CLASS_NOT_FOUND',
    );
    expect(
      errorCodeFrom(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' }),
    ).toBe('invalid_credentials');
    expect(errorCodeFrom(400, { error: 'invalid_grant' })).toBe('invalid_credentials');
    expect(errorCodeFrom(404, { code: 'PGRST202', message: 'Could not find the function' })).toBe(
      'http_404',
    );
    expect(errorCodeFrom(401, { message: 'Invalid API key' })).toBe('http_401');
  });
});

describe('eventsToRows', () => {
  it('memecah kolom umum dan menyimpan payload utuh', () => {
    const rows = eventsToRows([
      {
        research_code: 'S07',
        client_event_id: 'x',
        type: 'attempt_submitted',
        client_ts: '2026-12-01T01:00:00Z',
        payload: { itemId: 'M3-P1', correct: true, hintsUsed: 1, answer: { num: -2, den: 1 } },
      },
    ]);
    expect(rows[0]![0]).toBe('researchCode');
    expect(rows[1]!.slice(0, 7)).toEqual([
      'S07',
      '2026-12-01T01:00:00Z',
      'attempt_submitted',
      null,
      'M3-P1',
      null,
      1,
    ]);
    expect(rows[1]![rows[1]!.length - 1]).toContain('"num":-2');
  });
});

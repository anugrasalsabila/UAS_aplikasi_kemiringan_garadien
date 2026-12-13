// Fungsi Supabase untuk guru/peneliti yang sudah masuk (hanya baca kelasnya sendiri — RLS).
import { rpc, selectAll, type CloudConfig } from './supabase';

export interface CloudClass {
  code: string;
  name: string;
  created_at: string;
}

export interface CloudSubmissionRow {
  research_code: string;
  kind: 'pretest' | 'posttest' | 'survey';
  payload: unknown;
  submitted_at: string;
}

export interface CloudEventRow {
  research_code: string;
  client_event_id: string;
  type: string;
  client_ts: string;
  payload: Record<string, unknown>;
}

const enc = encodeURIComponent;

export const listClasses = (cfg: CloudConfig, token: string) =>
  selectAll<CloudClass>(cfg, token, 'classes', 'select=code,name,created_at&order=code.asc');

export const createClass = (cfg: CloudConfig, token: string, code: string, name: string) =>
  rpc<string>(cfg, 'gradika_create_class', { p_code: code, p_name: name }, token);

/** Urut dari yang paling lama → yang terbaru menimpa versi lama saat disimpan di perangkat. */
export const fetchSubmissions = (cfg: CloudConfig, token: string, classCode: string) =>
  selectAll<CloudSubmissionRow>(
    cfg,
    token,
    'submissions',
    `select=research_code,kind,payload,submitted_at&class_code=eq.${enc(classCode)}&order=submitted_at.asc,id.asc`,
  );

export const fetchEvents = (cfg: CloudConfig, token: string, classCode: string) =>
  selectAll<CloudEventRow>(
    cfg,
    token,
    'events',
    `select=research_code,client_event_id,type,client_ts,payload&class_code=eq.${enc(classCode)}&order=research_code.asc,client_ts.asc`,
  );

export const deleteClassData = (cfg: CloudConfig, token: string, classCode: string) =>
  rpc<{ submissions: number; events: number }>(
    cfg,
    'gradika_delete_class_data',
    { p_code: classCode },
    token,
  );

/**
 * Catatan belajar seluruh kelas sebagai tabel (anonim: hanya kode peserta).
 * Kolom umum dipisah agar mudah diolah di Excel/SPSS; sisanya tetap utuh di kolom payload.
 */
export function eventsToRows(events: CloudEventRow[]): (string | number | null)[][] {
  const pick = (p: Record<string, unknown>, k: string): string | number | null => {
    const v = p[k];
    if (v === undefined || v === null) return null;
    if (typeof v === 'number' || typeof v === 'string') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    return JSON.stringify(v);
  };
  const header = [
    'researchCode',
    'clientTs',
    'type',
    'moduleId',
    'itemId',
    'format',
    'correct',
    'rating',
    'hintsUsed',
    'misconceptionId',
    'durationMs',
    'payload',
  ];
  const body = events.map((e) => {
    const p = e.payload ?? {};
    return [
      e.research_code,
      e.client_ts,
      e.type,
      pick(p, 'moduleId'),
      pick(p, 'itemId'),
      pick(p, 'format'),
      pick(p, 'correct'),
      pick(p, 'rating'),
      pick(p, 'hintsUsed'),
      pick(p, 'misconceptionId'),
      pick(p, 'durationMs'),
      JSON.stringify(p),
    ];
  });
  return [header, ...body];
}

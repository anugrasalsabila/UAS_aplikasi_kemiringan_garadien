import { describe, expect, it } from 'vitest';
import { initTimeline, timelineReducer as r, type TimelineState } from './timeline';

const tick = (s: TimelineState, dt: number) => r(s, { type: 'tick', dt, durationMs: 1000 });

describe('timeline (TW-4: tidak ada maju otomatis)', () => {
  it('tick tidak pernah memindah langkah, walau ditunggu lama', () => {
    let s = initTimeline(4);
    for (let i = 0; i < 1000; i++) s = tick(s, 300); // ±5 menit
    expect(s.stepIndex).toBe(0);
    expect(s.progress).toBe(1);
    expect(s.playing).toBe(false);
  });
  it('jeda menghentikan kemajuan; putar melanjutkan dari titik yang sama', () => {
    let s = tick(initTimeline(4), 400);
    s = r(s, { type: 'pause' });
    const before = s.progress;
    s = tick(s, 400);
    expect(s.progress).toBe(before);
    s = tick(r(s, { type: 'play' }), 100);
    expect(s.progress).toBeCloseTo(before + 0.1);
  });
  it('ulangi kembali ke awal langkah aktif', () => {
    const s = r(tick(initTimeline(4), 900), { type: 'replay' });
    expect(s).toMatchObject({ progress: 0, playing: true, stepIndex: 0 });
  });
  it('Ulangi (restart) kembali ke langkah 1 dan memutar animasi', () => {
    let s = r(r(initTimeline(4), { type: 'next' }), { type: 'next' });
    s = r(s, { type: 'restart' });
    expect(s).toMatchObject({ stepIndex: 0, progress: 0, playing: true, maxReached: 2 });
  });
  it('Putar setelah animasi selesai memutar ulang langkah ini', () => {
    const done = tick(initTimeline(2), 5000);
    expect(done.playing).toBe(false);
    expect(r(done, { type: 'play' })).toMatchObject({ progress: 0, playing: true });
  });
  it('lanjut berhenti di langkah terakhir', () => {
    let s = initTimeline(2);
    s = r(s, { type: 'next' });
    s = r(s, { type: 'next' });
    expect(s.stepIndex).toBe(1);
  });
  it('goto hanya ke langkah yang sudah dibuka', () => {
    let s = r(r(initTimeline(4), { type: 'next' }), { type: 'next' });
    expect(r(s, { type: 'goto', index: 3 }).stepIndex).toBe(2);
    s = r(s, { type: 'goto', index: 0 });
    expect(s.stepIndex).toBe(0);
    expect(s.maxReached).toBe(2);
  });
  it('mode kurangi gerak menampilkan frame akhir tanpa animasi', () => {
    expect(initTimeline(3, true)).toMatchObject({ progress: 1, playing: false });
  });
});

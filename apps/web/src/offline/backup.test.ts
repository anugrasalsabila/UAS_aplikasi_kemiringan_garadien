import { describe, expect, it, vi } from 'vitest';

// backup.ts mengimpor Capacitor & Dexie; untuk menguji fungsi murninya cukup di-mock.
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }));
vi.mock('@capacitor/filesystem', () => ({ Directory: {}, Encoding: {}, Filesystem: {} }));
vi.mock('./db', () => ({ db: {} }));

const { isBackup, mergeTests, pickNewest } = await import('./backup');
const { codeFrom, validateProfile } = await import('./profile');

const t = (
  kind: 'pretest' | 'posttest',
  answers: Record<string, string>,
  submittedAt?: string,
) => ({
  kind,
  answers,
  loadRatings: {},
  currentIndex: 0,
  startedAt: '2026-11-14T01:00:00Z',
  submittedAt,
});

describe('cadangan: jawaban tidak boleh hilang', () => {
  it('tes yang sudah dikumpulkan tidak ditimpa draf', () => {
    const done = t('pretest', { a: '1' }, '2026-11-14T02:00:00Z');
    const draft = t('pretest', { a: '1', b: '2', c: '3' });
    expect(mergeTests([done], [draft])[0]!.submittedAt).toBeTruthy();
    expect(mergeTests([draft], [done])[0]!.submittedAt).toBeTruthy();
  });
  it('dua draf: ambil yang jawabannya lebih banyak', () => {
    const few = t('posttest', { a: '1' });
    const many = t('posttest', { a: '1', b: '2' });
    expect(Object.keys(mergeTests([few], [many])[0]!.answers)).toHaveLength(2);
    expect(Object.keys(mergeTests([many], [few])[0]!.answers)).toHaveLength(2);
  });
  it('tes yang hanya ada di cadangan ikut dipulihkan', () => {
    const r = mergeTests([t('pretest', {})], [t('posttest', { a: '1' })]);
    expect(r.map((x) => x.kind).sort()).toEqual(['posttest', 'pretest']);
  });
  it('memilih cadangan terbaru dan mengenali format', () => {
    const mk = (savedAt: string) => ({
      format: 'gradika-backup-v1' as const,
      savedAt,
      settings: [],
      progress: [],
      tests: [],
      events: [],
    });
    expect(
      pickNewest([mk('2026-11-14T01:00:00Z'), null, mk('2026-11-14T03:00:00Z')])!.savedAt,
    ).toBe('2026-11-14T03:00:00Z');
    expect(isBackup({ format: 'lain' })).toBe(false);
    expect(isBackup(mk('x'))).toBe(true);
  });
});

describe('data diri siswa', () => {
  it('kode peserta otomatis dari kelas + absen', () => {
    expect(codeFrom('VIII A', 7)).toBe('VIIIA-07');
    expect(codeFrom('8b', 21)).toBe('8B-21');
  });
  it('validasi isian', () => {
    expect(
      validateProfile({ name: 'Siti Aisyah', className: 'VIII A', absen: '7', researchCode: '' }),
    ).toEqual({});
    const e = validateProfile({ name: 'S1', className: '', absen: '99', researchCode: 'a b' });
    expect(Object.keys(e).sort()).toEqual(['absen', 'className', 'name', 'researchCode']);
  });
});

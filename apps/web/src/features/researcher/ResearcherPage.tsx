// Halaman guru/peneliti (sementara, sebelum server & dasbor tersedia — T-092/T-093). Dilindungi PIN guru.
// 1) Impor berkas jawaban tes dari siswa. 2) Nilai dihitung OTOMATIS dari isian terstruktur.
// 3) Ringkasan: nilai, N-gain, skor per indikator, efisiensi. 4) Ekspor CSV (hanya kode peserta).
// Data tersimpan di IndexedDB perangkat ini. Bagian 1b dapat MENGAMBIL data dari Supabase (hanya baca);
// halaman ini tidak mengunggah apa pun.
import { useEffect, useMemo, useState } from 'react';
import type { AssessmentSubmission, LiteracyProcess, SurveySubmission } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { assessments } from '../../content';
import { downloadFile } from '../../download';
import {
  autoScore,
  efficiency,
  isPartCorrect,
  mean,
  nGain,
  nGainCategory,
  scoreTest,
  toCsv,
  type TestScore,
} from '../../engine/research';
import {
  db,
  RESEARCH_CODE_PATTERN,
  type ImportedSubmission,
  type ImportedSurvey,
} from '../../offline/db';
import { SurveySummary } from './SurveySummary';
import { CloudSettings } from '../cloud/CloudSettings';
import { TutorSettings } from '../tutor/TutorSettings';
import { setUnlockAllPref, unlockAllPref } from '../../prefs';
import { STUDENT_PASSWORD } from '../../access';
import { Review } from '../assessment/ResultsPage';
import { TeacherGate } from '../access/AccessGate';

const PROCESSES: { id: LiteracyProcess; label: string }[] = [
  { id: 'reason', label: 'Reasoning' },
  { id: 'formulate', label: 'Formulating' },
  { id: 'employ', label: 'Employing' },
  { id: 'interpret', label: 'Interpreting' },
];

function isSubmission(x: unknown): x is AssessmentSubmission {
  const s = x as AssessmentSubmission;
  return (
    !!s &&
    s.format === 'gradika-tes-v2' &&
    (s.kind === 'pretest' || s.kind === 'posttest') &&
    typeof s.researchCode === 'string' &&
    RESEARCH_CODE_PATTERN.test(s.researchCode) &&
    typeof s.answers === 'object'
  );
}

function isSurvey(x: unknown): x is SurveySubmission {
  const s = x as SurveySubmission;
  return (
    !!s &&
    s.format === 'gradika-angket-v1' &&
    typeof s.researchCode === 'string' &&
    RESEARCH_CODE_PATTERN.test(s.researchCode) &&
    typeof s.likert === 'object' &&
    typeof s.load === 'object'
  );
}

interface Row {
  code: string;
  /** Data diri dari berkas siswa (untuk guru; tidak ikut ekspor penelitian). */
  name: string;
  className: string;
  absen: number | null;
  pre?: { sub: ImportedSubmission; score: TestScore; avgLoad: number | null };
  post?: { sub: ImportedSubmission; score: TestScore; avgLoad: number | null };
  gain: number | null;
  eff: number | null;
}

export function ResearcherPage() {
  return (
    <TeacherGate>
      <ResearcherContent />
    </TeacherGate>
  );
}

function ResearcherContent() {
  const [subs, setSubs] = useState<ImportedSubmission[]>([]);
  const [surveys, setSurveys] = useState<ImportedSurvey[]>([]);
  const [viewing, setViewing] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [unlockAll, setUnlockAll] = useState(unlockAllPref());
  const [confirmDelete, setConfirmDelete] = useState(false);

  const reload = async () => {
    setSubs(await db.submissions.toArray());
    setSurveys(await db.surveys.toArray());
  };
  useEffect(() => {
    reload();
  }, []);

  /** Simpan satu isi berkas (dari berkas siswa ATAU dari Supabase). false = format tidak dikenali. */
  const importOne = async (data: unknown): Promise<boolean> => {
    if (isSurvey(data)) {
      await db.surveys.put({
        ...data,
        researchCode: data.researchCode.toUpperCase(),
        importedAt: new Date().toISOString(),
      });
      return true;
    }
    if (!isSubmission(data)) return false;
    const code = data.researchCode.toUpperCase();
    await db.submissions.put({
      ...data,
      key: `${data.kind}:${code}`,
      researchCode: code,
      importedAt: new Date().toISOString(),
    });
    return true;
  };

  const importFiles = async (files: FileList | null) => {
    if (!files) return;
    let ok = 0;
    const bad: string[] = [];
    for (const f of Array.from(files)) {
      try {
        if (await importOne(JSON.parse(await f.text()))) ok++;
        else bad.push(f.name);
      } catch {
        bad.push(f.name);
      }
    }
    setMessage(
      `${ok} berkas berhasil diimpor.` + (bad.length ? ` Tidak dikenali: ${bad.join(', ')}.` : ''),
    );
    reload();
  };

  /** Data dari Supabase: urut lama → baru, sehingga kiriman terbaru yang tersimpan. */
  const importCloud = async (list: unknown[]): Promise<string> => {
    let ok = 0;
    let bad = 0;
    for (const data of list) {
      if (await importOne(data).catch(() => false)) ok++;
      else bad++;
    }
    await reload();
    return (
      `${ok} jawaban/angket disimpan di perangkat ini.` + (bad ? ` ${bad} tidak dikenali.` : '')
    );
  };

  const rows: Row[] = useMemo(() => {
    const codes = Array.from(new Set(subs.map((s) => s.researchCode))).sort();
    const avg = (s: ImportedSubmission) => mean(Object.values(s.loadRatings ?? {}));
    const base = codes.map((code) => {
      const who = subs.find((s) => s.researchCode === code && s.student)?.student;
      const r: Row = {
        code,
        name: who?.name ?? '',
        className: who?.className ?? '',
        absen: who?.absen ?? null,
        gain: null,
        eff: null,
      };
      for (const kind of ['pretest', 'posttest'] as const) {
        const sub = subs.find((s) => s.key === `${kind}:${code}`);
        if (sub) {
          const t = assessments[kind];
          const v = { sub, score: scoreTest(t, autoScore(t, sub.answers)), avgLoad: avg(sub) };
          if (kind === 'pretest') r.pre = v;
          else r.post = v;
        }
      }
      if (r.pre?.score.percent != null && r.post?.score.percent != null)
        r.gain = nGain(r.pre.score.percent, r.post.score.percent);
      return r;
    });
    const ready = base.filter((r) => r.post?.score.percent != null && r.post.avgLoad !== null);
    const e = efficiency(
      ready.map((r) => r.post!.score.percent!),
      ready.map((r) => r.post!.avgLoad!),
    );
    ready.forEach((r, i) => (r.eff = ready.length >= 2 ? e[i]! : null));
    // Urut kelas → absen → kode, seperti daftar hadir.
    base.sort(
      (a, b) =>
        a.className.localeCompare(b.className) ||
        (a.absen ?? 999) - (b.absen ?? 999) ||
        a.code.localeCompare(b.code),
    );
    return base;
  }, [subs]);

  /** withNames = rekap guru; tanpa nama = data penelitian anonim (aturan 11). */
  const exportCsv = (withNames: boolean) => {
    const header = [
      ...(withNames ? ['nama', 'kelas', 'absen'] : []),
      'researchCode',
      'pretest',
      'posttest',
      'nGain',
      'nGainKategori',
      ...PROCESSES.map((p) => `${p.id}Pre`),
      ...PROCESSES.map((p) => `${p.id}Post`),
      'avgLoadPre',
      'avgLoadPost',
      'efficiency',
    ];
    const body = rows.map((r) => [
      ...(withNames ? [r.name, r.className, r.absen] : []),
      r.code,
      r.pre?.score.percent ?? null,
      r.post?.score.percent ?? null,
      r.gain,
      r.gain === null ? null : nGainCategory(r.gain),
      ...PROCESSES.map((p) => r.pre?.score.byProcess[p.id] ?? null),
      ...PROCESSES.map((p) => r.post?.score.byProcess[p.id] ?? null),
      r.pre?.avgLoad ?? null,
      r.post?.avgLoad ?? null,
      r.eff,
    ]);
    downloadFile(
      withNames ? 'gradika-rekap-guru.csv' : 'gradika-penelitian-anonim.csv',
      toCsv([header, ...body]),
      'text/csv',
    );
  };

  const exportAnswers = () => {
    // Jawaban per isian (untuk analisis butir / validitas & reliabilitas di SPSS).
    const parts = (['pretest', 'posttest'] as const).flatMap((k) =>
      assessments[k].items.flatMap((it) =>
        it.rubric.flatMap((r) => r.parts.map((p) => ({ k, p }))),
      ),
    );
    const header = ['researchCode', ...parts.map(({ p }) => p.id)];
    const body = rows.map((r) => [
      r.code,
      ...parts.map(({ k, p }) => {
        const sub = k === 'pretest' ? r.pre?.sub : r.post?.sub;
        if (!sub) return null;
        return isPartCorrect(p, sub.answers[p.id]) ? 1 : 0;
      }),
    ]);
    downloadFile('gradika-skor-per-butir.csv', toCsv([header, ...body]), 'text/csv');
  };

  if (viewing) {
    const sub = subs.find((s) => s.key === viewing)!;
    return (
      <AppShell
        title={`${sub.kind === 'pretest' ? 'Tes Awal' : 'Tes Akhir'} · ${sub.researchCode}`}
        wide
        actions={
          <Button variant="secondary" onClick={() => setViewing(null)}>
            Tutup
          </Button>
        }
      >
        <Review kind={sub.kind} answers={sub.answers} />
      </AppShell>
    );
  }

  const done = rows.filter((r) => r.gain !== null);
  const gains = done.map((r) => r.gain!);
  return (
    <AppShell title="Guru / Peneliti" back="/" wide>
      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">1. Impor berkas dari siswa</h2>
        <p className="text-small text-muted">
          Pilih berkas <code>gradika-pretest-…</code>, <code>gradika-posttest-…</code>, dan{' '}
          <code>gradika-angket-…</code> (.json). Boleh beberapa sekaligus. Nilai dihitung otomatis.
        </p>
        <input
          type="file"
          accept="application/json,.json"
          multiple
          onChange={(e) => importFiles(e.target.files)}
          className="block w-full text-small"
        />
        {message && <p className="rounded-btn bg-lemon px-3 py-2 text-small">{message}</p>}
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">1b. Atau ambil otomatis dari Supabase (online)</h2>
        <CloudSettings onImport={importCloud} />
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">2. Hasil</h2>
        {rows.length === 0 ? (
          <p className="text-muted">Belum ada berkas yang diimpor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-small">
              <thead>
                <tr className="bg-mint text-left">
                  <th className="p-2">Nama</th>
                  <th className="p-2">Kelas / absen</th>
                  <th className="p-2">Kode</th>
                  <th className="p-2">Tes awal</th>
                  <th className="p-2">Tes akhir</th>
                  <th className="p-2">N-gain</th>
                  <th className="p-2">Efisiensi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code} className="border-b border-grid">
                    <td className="p-2 font-bold">{r.name || '—'}</td>
                    <td className="p-2">
                      {r.className || '—'}
                      {r.absen !== null ? ` / ${r.absen}` : ''}
                    </td>
                    <td className="p-2 text-muted">{r.code}</td>
                    {(['pre', 'post'] as const).map((k) => {
                      const v = r[k];
                      return (
                        <td key={k} className="p-2">
                          {v ? (
                            <button
                              type="button"
                              onClick={() => setViewing(v.sub.key)}
                              className="min-h-touch rounded-btn px-2 text-primary underline"
                            >
                              {v.score.percent}
                            </button>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-2">
                      {r.gain === null ? '—' : `${r.gain} (${nGainCategory(r.gain)})`}
                    </td>
                    <td className="p-2">{r.eff ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {done.length > 0 && (
          <p className="rounded-btn bg-lemon px-3 py-2">
            Rata-rata N-gain ({done.length} siswa): <strong>{mean(gains)}</strong> —{' '}
            {nGainCategory(mean(gains))}
          </p>
        )}
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-small">
              <caption className="p-2 text-left font-bold">
                Rata-rata skor per indikator (maks 6)
              </caption>
              <thead>
                <tr className="bg-mint text-left">
                  <th className="p-2">Indikator</th>
                  <th className="p-2">Tes awal</th>
                  <th className="p-2">Tes akhir</th>
                </tr>
              </thead>
              <tbody>
                {PROCESSES.map((p) => {
                  const vals = (k: 'pre' | 'post') =>
                    rows
                      .map((r) => r[k]?.score.byProcess[p.id])
                      .filter((v): v is number => typeof v === 'number');
                  return (
                    <tr key={p.id} className="border-b border-grid">
                      <td className="p-2">{p.label}</td>
                      <td className="p-2">{mean(vals('pre')) ?? '—'}</td>
                      <td className="p-2">{mean(vals('post')) ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-3">
          <Button onClick={() => exportCsv(true)} disabled={rows.length === 0}>
            ⬇ Rekap guru (dengan nama)
          </Button>
          <Button variant="secondary" onClick={() => exportCsv(false)} disabled={rows.length === 0}>
            ⬇ Data penelitian (anonim)
          </Button>
          <Button variant="secondary" onClick={exportAnswers} disabled={rows.length === 0}>
            ⬇ Skor per butir (anonim)
          </Button>
        </div>
        <p className="text-small text-muted">
          Untuk skripsi/lampiran, pakai berkas <strong>anonim</strong> (hanya kode peserta).
        </p>
        <p className="text-small text-muted">
          Nilai = skor/24 × 100. N-gain = (akhir − awal) / (100 − awal). Efisiensi = (z skor − z
          beban) / √2, dihitung di antara siswa yang sudah mengerjakan tes akhir.
        </p>
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">3. Angket siswa</h2>
        <SurveySummary surveys={surveys} />
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">4. Pengaturan kelas</h2>
        <p className="text-small">
          Kata sandi siswa di aplikasi ini:{' '}
          <strong className="tracking-widest">{STUDENT_PASSWORD}</strong>
        </p>
        <label className="flex min-h-touch items-center justify-between gap-3">
          <span>
            <span className="block font-bold">Buka semua modul di perangkat ini</span>
            <span className="block text-small text-muted">
              Bawaan: modul terbuka berurutan setelah modul sebelumnya selesai.
            </span>
          </span>
          <input
            type="checkbox"
            checked={unlockAll}
            onChange={(e) => {
              setUnlockAll(e.target.checked);
              setUnlockAllPref(e.target.checked);
            }}
            className="h-6 w-6"
          />
        </label>
        {!confirmDelete ? (
          <Button
            variant="ghost"
            onClick={() => setConfirmDelete(true)}
            disabled={subs.length === 0}
          >
            Hapus semua berkas impor…
          </Button>
        ) : (
          <div
            className="flex flex-wrap items-center gap-2 rounded-btn bg-lemon p-2"
            role="alertdialog"
          >
            <span className="flex-1 text-small">Hapus {subs.length} berkas impor?</span>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
            <Button
              onClick={async () => {
                await db.submissions.clear();
                await db.surveys.clear();
                setConfirmDelete(false);
                reload();
              }}
            >
              Ya, hapus
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
        <h2 className="text-h2">5. Asisten AI</h2>
        <TutorSettings />
      </section>
    </AppShell>
  );
}

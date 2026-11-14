// Angket siswa (research-plan.md I-4 & I-7): respons/kepraktisan (1–4) + beban kognitif Leppink (0–10).
// Terbuka setelah Tes Akhir dikumpulkan. Satu pernyataan per layar, satu ketukan (aturan 1).
// Jawaban disimpan di tabel settings (ikut cadangan otomatis, aturan 12a).
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { StudentProfile, SurveySubmission } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { Mascot } from '../../components/Mascot';
import { studentSurvey as survey } from '../../content';
import { downloadFile } from '../../download';
import { saveCopyToDocuments, writeBackup } from '../../offline/backup';
import { db, getSetting, logEvent, setSetting } from '../../offline/db';
import { getProfile } from '../../offline/profile';

interface SurveyState {
  likert: Record<string, number>;
  load: Record<string, number>;
  index: number;
  startedAt: string;
  submittedAt?: string;
}

type Screen =
  | { kind: 'likert'; id: string; text: string; aspect: string }
  | { kind: 'load'; id: string; text: string };

export function surveyFile(s: SurveyState, p: StudentProfile): SurveySubmission {
  return {
    format: 'gradika-angket-v1',
    researchCode: p.researchCode,
    student: { name: p.name, className: p.className, absen: p.absen },
    likert: s.likert,
    load: s.load,
    submittedAt: s.submittedAt ?? new Date().toISOString(),
  };
}

export function SurveyPage() {
  const screens = useMemo<Screen[]>(
    () => [
      ...survey.likert.aspects.flatMap((a) =>
        a.items.map((i) => ({ kind: 'likert' as const, id: i.id, text: i.text, aspect: a.label })),
      ),
      ...survey.load.items.map((i) => ({ kind: 'load' as const, id: i.id, text: i.text })),
    ],
    [],
  );
  const [state, setState] = useState<SurveyState | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [savedCopy, setSavedCopy] = useState(false);

  useEffect(() => {
    (async () => {
      setProfile(await getProfile());
      const post = await db.tests.get('posttest');
      setAllowed(!!post?.submittedAt);
      const raw = await getSetting('survey');
      setState(raw ? (JSON.parse(raw) as SurveyState) : null);
    })();
  }, []);

  const save = async (s: SurveyState) => {
    setState(s);
    await setSetting('survey', JSON.stringify(s));
  };

  if (allowed === null)
    return (
      <AppShell title="Angket" back="/" narrow>
        {null}
      </AppShell>
    );

  if (!allowed)
    return (
      <AppShell title="Angket" back="/" narrow>
        <p className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
          Angket terbuka setelah kamu mengumpulkan Tes Akhir.
        </p>
      </AppShell>
    );

  // Selesai
  if (state?.submittedAt && profile) {
    const send = () =>
      downloadFile(
        `gradika-angket-${profile.researchCode}.json`,
        JSON.stringify(surveyFile(state, profile), null, 2),
      );
    return (
      <AppShell title="Angket" back="/" narrow>
        <section className="rounded-card bg-mint p-5 text-center ring-1 ring-mint-strong">
          <div className="flex justify-center">
            <Mascot mood="semangat" size={88} />
          </div>
          <p className="text-h1">Terima kasih ✓</p>
          <p className="mt-2">Pendapatmu membantu membuat GRADIKA lebih baik.</p>
        </section>
        {savedCopy && (
          <p className="text-small">✓ Salinan tersimpan di HP: folder Documents/GRADIKA.</p>
        )}
        <Button onClick={send}>📤 Kirim berkas angket ke guru</Button>
        <Link to="/" className="text-center text-primary underline">
          Kembali ke peta belajar
        </Link>
      </AppShell>
    );
  }

  // Pembuka
  if (!state)
    return (
      <AppShell title="Angket" back="/" narrow>
        <section className="space-y-2 rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
          <h2 className="text-h2">{survey.title}</h2>
          {survey.instructions.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          <p className="text-small text-muted">Ada {screens.length} pernyataan singkat.</p>
        </section>
        <div className="flex-1" />
        <Button
          onClick={() => {
            logEvent('segment_started', { moduleId: 'angket', segmentId: survey.id });
            save({ likert: {}, load: {}, index: 0, startedAt: new Date().toISOString() });
          }}
        >
          Mulai angket
        </Button>
      </AppShell>
    );

  const done = state.index >= screens.length;
  const sc = screens[Math.min(state.index, screens.length - 1)]!;

  const answer = async (v: number) => {
    const next: SurveyState =
      sc.kind === 'likert'
        ? { ...state, likert: { ...state.likert, [sc.id]: v }, index: state.index + 1 }
        : { ...state, load: { ...state.load, [sc.id]: v }, index: state.index + 1 };
    await save(next);
  };

  if (done)
    return (
      <AppShell title="Angket" back="/" narrow>
        <p className="rounded-card bg-surface p-4 ring-1 ring-mint-strong">
          Semua pernyataan sudah diisi. Kirim jawabanmu sekarang?
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => save({ ...state, index: screens.length - 1 })}>
            ← Periksa lagi
          </Button>
          <Button
            onClick={async () => {
              if (!profile) return;
              const final = { ...state, submittedAt: new Date().toISOString() };
              await save(final);
              await logEvent('segment_completed', { moduleId: 'angket', segmentId: survey.id });
              await writeBackup().catch(() => undefined);
              setSavedCopy(
                !!(await saveCopyToDocuments(
                  `gradika-angket-${profile.researchCode}.json`,
                  JSON.stringify(surveyFile(final, profile), null, 2),
                )),
              );
            }}
          >
            Kumpulkan
          </Button>
        </div>
      </AppShell>
    );

  const current =
    sc.kind === 'likert' ? state.likert[sc.id] : (state.load[sc.id] as number | undefined);

  return (
    <AppShell title={`Angket · ${state.index + 1} dari ${screens.length}`} back="/" narrow>
      <div className="h-2 overflow-hidden rounded-full bg-grid" aria-hidden>
        <div
          className="h-full bg-primary"
          style={{ width: `${(state.index / screens.length) * 100}%` }}
        />
      </div>
      {sc.kind === 'likert' ? (
        <p className="text-small text-muted">{sc.aspect}</p>
      ) : (
        <p className="text-small text-muted">Seberapa sesuai pernyataan ini? (0–10)</p>
      )}
      <p className="rounded-card bg-surface p-4 text-h2 shadow-sm ring-1 ring-mint-strong">
        {sc.text}
      </p>

      {sc.kind === 'likert' ? (
        <div className="grid gap-2">
          {survey.likert.labels.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => answer(i + 1)}
              className={`min-h-touch rounded-btn px-4 py-3 text-left font-bold ring-1 ${
                current === i + 1
                  ? 'bg-primary text-on-primary ring-primary'
                  : 'bg-surface ring-mint-strong hover:bg-mint'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                type="button"
                onClick={() => answer(n)}
                aria-label={`${n} dari 10`}
                className={`aspect-square min-h-touch rounded-full font-bold ring-1 ${
                  current === n
                    ? 'bg-primary text-on-primary ring-primary'
                    : 'bg-surface ring-mint-strong hover:bg-mint'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-small text-muted">
            <span>0 = {survey.load.minLabel}</span>
            <span>10 = {survey.load.maxLabel}</span>
          </div>
        </>
      )}

      <div className="flex-1" />
      <Button
        variant="secondary"
        disabled={state.index === 0}
        onClick={() => save({ ...state, index: state.index - 1 })}
      >
        ← Sebelumnya
      </Button>
    </AppShell>
  );
}

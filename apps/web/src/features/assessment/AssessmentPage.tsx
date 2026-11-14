// Tes awal (pretest) & tes akhir (posttest) literasi matematis (F-40, research-plan.md §3).
// Soal terstruktur: setiap tahap rubrik = isian/pilihan yang dinilai otomatis (1 isian = 1 poin).
// Selama tes: tanpa petunjuk, tanpa umpan balik, tanpa batas waktu (aturan 9).
// Skor & pembahasan KEDUA tes baru ditampilkan setelah Tes Akhir dikumpulkan (keputusan pemilik
// proyek, 13 Nov 2026) agar kunci Tes Awal tidak memengaruhi Tes Akhir.
// Jawaban tersimpan di IndexedDB setiap diubah (aturan 12); siswa mengunduh berkas jawaban.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AssessmentSubmission, StudentProfile, TestKind, TestPart } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { ContextFigure } from '../../components/ContextFigure';
import { LoadRating } from '../../components/LoadRating';
import { Mascot } from '../../components/Mascot';
import { TwoPane } from '../../components/TwoPane';
import { assessments } from '../../content';
import { downloadFile } from '../../download';
import { saveCopyToDocuments, writeBackup } from '../../offline/backup';
import { db, logEvent, type TestRecord } from '../../offline/db';
import { getProfile } from '../../offline/profile';
import { StudentProfileForm } from '../settings/StudentProfileForm';

type View = 'loading' | 'code' | 'intro' | 'item' | 'rate' | 'review' | 'done';

export function submissionFile(rec: TestRecord, p: StudentProfile): AssessmentSubmission {
  return {
    format: 'gradika-tes-v2',
    kind: rec.kind,
    researchCode: p.researchCode,
    student: { name: p.name, className: p.className, absen: p.absen },
    answers: rec.answers,
    loadRatings: rec.loadRatings,
    startedAt: rec.startedAt,
    submittedAt: rec.submittedAt ?? new Date().toISOString(),
  };
}

const allParts = (kind: TestKind) =>
  assessments[kind].items.flatMap((it) => it.rubric.flatMap((r) => r.parts));

export function AssessmentPage({ kind }: { kind: TestKind }) {
  const test = assessments[kind];
  const [view, setView] = useState<View>('loading');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [savedCopy, setSavedCopy] = useState(false);
  const [rec, setRec] = useState<TestRecord | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getProfile();
      const r = await db.tests.get(kind);
      setRec(r ?? null);
      setProfile(p);
      setView(!p ? 'code' : r?.submittedAt ? 'done' : r ? 'item' : 'intro');
    })();
  }, [kind]);

  const save = async (next: TestRecord) => {
    setRec(next);
    await db.tests.put(next);
  };

  const start = async () => {
    const r: TestRecord = rec ?? {
      kind,
      answers: {},
      loadRatings: {},
      currentIndex: 0,
      startedAt: new Date().toISOString(),
    };
    await save(r);
    logEvent('segment_started', { moduleId: kind, segmentId: kind });
    setView('item');
  };

  const title = kind === 'pretest' ? 'Tes Awal' : 'Tes Akhir';

  if (view === 'loading')
    return (
      <AppShell title={title} back="/" narrow>
        {null}
      </AppShell>
    );

  if (view === 'code')
    return (
      <AppShell title={title} back="/" narrow>
        <p>Sebelum mulai, lengkapi data dirimu.</p>
        <StudentProfileForm
          submitLabel="Simpan & lanjut"
          onSaved={(p) => {
            setProfile(p);
            setView(rec?.submittedAt ? 'done' : rec ? 'item' : 'intro');
          }}
        />
      </AppShell>
    );

  if (view === 'intro')
    return (
      <AppShell title={title} back="/" narrow>
        <section className="rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
          <h2 className="text-h2">{test.title}</h2>
          <p className="mt-1 text-small">
            {profile?.name} · {profile?.className} · absen {profile?.absen}
            <br />
            <span className="text-muted">Kode peserta: {profile?.researchCode}</span>
          </p>
          <p className="mt-2 text-small text-muted">
            Bukan kamu? Ubah di Pengaturan sebelum mulai.
          </p>
        </section>
        <ul className="space-y-2">
          {test.instructions.map((t, i) => (
            <li key={i} className="rounded-btn bg-surface px-3 py-2 ring-1 ring-mint-strong">
              {i + 1}. {t}
            </li>
          ))}
        </ul>
        <div className="flex-1" />
        <Button onClick={start}>Mulai tes</Button>
      </AppShell>
    );

  if (!rec || !profile) return null;
  const index = rec.currentIndex;
  const item = test.items[index]!;

  if (view === 'done') {
    const download = () =>
      downloadFile(
        `gradika-${kind}-${profile.researchCode}.json`,
        JSON.stringify(submissionFile(rec, profile), null, 2),
      );
    return (
      <AppShell title={title} back="/" narrow>
        <section className="rounded-card bg-mint p-5 text-center ring-1 ring-mint-strong">
          <div className="flex justify-center">
            <Mascot mood="semangat" size={88} />
          </div>
          <p className="text-h1">Jawabanmu sudah dikumpulkan ✓</p>
          <p className="mt-2">Terima kasih sudah mengerjakan dengan sungguh-sungguh.</p>
        </section>
        {kind === 'pretest' ? (
          <p className="rounded-card bg-surface p-4 ring-1 ring-mint-strong">
            Skor dan pembahasan Tes Awal akan muncul setelah kamu menyelesaikan Tes Akhir.
          </p>
        ) : (
          <Link
            to="/hasil"
            className="block rounded-btn bg-primary px-4 py-3 text-center font-bold text-on-primary"
          >
            Lihat skor & pembahasan →
          </Link>
        )}
        <section className="space-y-2 rounded-card bg-lemon p-4 ring-1 ring-lemon-strong">
          <p className="font-bold">Untuk gurumu</p>
          <p>Kirim berkas jawaban ke gurumu sesuai petunjuknya.</p>
          {savedCopy && (
            <p className="text-small">
              ✓ Salinan sudah tersimpan di HP: folder <strong>Documents/GRADIKA</strong>.
            </p>
          )}
          <Button className="w-full" variant="secondary" onClick={download}>
            📤 Kirim berkas jawaban
          </Button>
        </section>
        <Link to="/" className="text-center text-primary underline">
          Kembali ke peta belajar
        </Link>
      </AppShell>
    );
  }

  if (view === 'review') {
    const filled = (id: string) => (rec.answers[id] ?? '').trim() !== '';
    const empty = allParts(kind).filter((p) => !filled(p.id)).length;
    return (
      <AppShell title={`${title} · Periksa ulang`} back="/" narrow>
        <ol className="space-y-2">
          {test.items.map((it, i) => {
            const parts = it.rubric.flatMap((r) => r.parts);
            const done = parts.filter((p) => filled(p.id)).length;
            return (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => save({ ...rec, currentIndex: i }).then(() => setView('item'))}
                  className="flex w-full items-center justify-between rounded-btn bg-surface px-3 py-3 text-left ring-1 ring-mint-strong hover:bg-mint"
                >
                  <span>
                    Soal {i + 1}: {it.title}
                  </span>
                  <span className={done === parts.length ? 'text-success' : 'text-warn'}>
                    {done}/{parts.length} terisi
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {empty > 0 && (
          <p className="rounded-btn bg-lemon px-3 py-2 text-small">
            Masih ada {empty} langkah kosong. Ketuk soal untuk mengisinya.
          </p>
        )}
        <div className="flex-1" />
        {!confirming ? (
          <Button onClick={() => setConfirming(true)}>Kumpulkan jawaban</Button>
        ) : (
          <section
            className="space-y-2 rounded-card bg-lemon p-4 ring-1 ring-lemon-strong"
            role="alertdialog"
          >
            <p className="font-bold">Yakin mengumpulkan?</p>
            <p className="text-small">Setelah dikumpulkan, jawaban tidak bisa diubah lagi.</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Belum
              </Button>
              <Button
                onClick={async () => {
                  const final = { ...rec, submittedAt: new Date().toISOString() };
                  await save(final);
                  for (const p of allParts(kind))
                    await logEvent('attempt_submitted', {
                      itemId: p.id,
                      format: 'assessment',
                      testKind: kind,
                      answer: final.answers[p.id] ?? '',
                    });
                  await logEvent('segment_completed', { moduleId: kind, segmentId: kind });
                  // Langsung amankan: cadangan penuh + salinan berkas jawaban (APK: Documents/GRADIKA).
                  await writeBackup().catch(() => undefined);
                  const copied = await saveCopyToDocuments(
                    `gradika-${kind}-${profile.researchCode}.json`,
                    JSON.stringify(submissionFile(final, profile), null, 2),
                  );
                  setSavedCopy(!!copied);
                  setView('done');
                }}
              >
                Ya, kumpulkan
              </Button>
            </div>
          </section>
        )}
      </AppShell>
    );
  }

  const goNextAfterRating = async (r: TestRecord) => {
    if (index + 1 >= test.items.length) {
      setView('review');
    } else {
      await save({ ...r, currentIndex: index + 1 });
      setView('item');
      window.scrollTo({ top: 0 });
    }
  };

  if (view === 'rate')
    return (
      <AppShell title={`${title} · Soal ${index + 1} dari ${test.items.length}`} back="/" narrow>
        <LoadRating
          onRate={async (n) => {
            const r = { ...rec, loadRatings: { ...rec.loadRatings, [item.id]: n } };
            await save(r);
            logEvent('load_rated', { itemId: item.id, rating: n, testKind: kind });
            await goNextAfterRating(r);
          }}
        />
      </AppShell>
    );

  // view === 'item'
  const setAnswer = (id: string, v: string) =>
    save({ ...rec, answers: { ...rec.answers, [id]: v } });
  return (
    <AppShell title={`${title} · Soal ${index + 1} dari ${test.items.length}`} back="/">
      <TwoPane
        left={
          <>
            <h2 className="text-h2">{item.title}</h2>
            {item.figure && <ContextFigure figure={item.figure} />}
            <section className="space-y-2 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong">
              {item.stem.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <p className="font-bold">{item.question}</p>
            </section>
          </>
        }
        right={
          <>
            <p className="text-small text-muted">Jawaban tersimpan otomatis.</p>
            {item.rubric
              .flatMap((r) => r.parts)
              .map((p) => (
                <PartInput
                  key={p.id}
                  part={p}
                  value={rec.answers[p.id] ?? ''}
                  onChange={(v) => setAnswer(p.id, v)}
                />
              ))}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                disabled={index === 0}
                onClick={() => save({ ...rec, currentIndex: index - 1 })}
              >
                ← Sebelumnya
              </Button>
              <Button
                onClick={() =>
                  // Rating beban sekali per soal (Paas), sebelum pindah soal.
                  rec.loadRatings[item.id] ? goNextAfterRating(rec) : setView('rate')
                }
              >
                {index + 1 >= test.items.length ? 'Periksa ulang →' : 'Berikutnya →'}
              </Button>
            </div>
          </>
        }
      />
    </AppShell>
  );
}

function PartInput({
  part,
  value,
  onChange,
}: {
  part: TestPart;
  value: string;
  onChange: (v: string) => void;
}) {
  if (part.kind === 'choice')
    return (
      <fieldset className="space-y-2 rounded-card bg-surface p-3 ring-1 ring-mint-strong">
        <legend className="mb-1 px-1 font-bold">{part.prompt}</legend>
        {part.options!.map((o, i) => (
          <label
            key={i}
            className={`flex min-h-touch cursor-pointer items-center gap-3 rounded-btn px-3 py-2 ring-1 ${
              value === String(i) ? 'bg-lemon ring-lemon-strong' : 'bg-surface ring-mint-strong'
            }`}
          >
            <input
              type="radio"
              name={part.id}
              checked={value === String(i)}
              onChange={() => onChange(String(i))}
              className="h-5 w-5 shrink-0"
            />
            <span>{o}</span>
          </label>
        ))}
      </fieldset>
    );
  return (
    <label className="block rounded-card bg-surface p-3 ring-1 ring-mint-strong">
      <span className="block font-bold">{part.prompt}</span>
      <span className="mt-2 flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode="text"
          autoComplete="off"
          className="min-h-touch w-40 rounded-btn border border-mint-strong bg-lemon px-3 text-math"
          aria-label={part.prompt}
        />
        {part.unit && <span className="text-small text-muted">{part.unit}</span>}
      </span>
      <span className="mt-1 block text-small text-muted">Contoh penulisan: −3/4, 1/12, 3000</span>
    </label>
  );
}

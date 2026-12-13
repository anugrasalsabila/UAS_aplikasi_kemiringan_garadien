// Panel Asisten AI di layar latihan (BUKAN di Tes Awal/Akhir — instrumen penelitian).
// Prinsip beban kognitif:
// - tertutup bawaan (tidak menambah isi layar sampai siswa memintanya),
// - hanya satu balasan terakhir yang tampil (satu ide),
// - pilihan bantuan bertahap: mulai → cek langkah → contoh serupa (scaffolding),
// - maks. 5 pertanyaan per soal agar siswa tetap berpikir sendiri.
import { useState } from 'react';
import { Button } from '../../components/Button';
import { SpeakButton } from '../../components/SpeakButton';
import { logEvent } from '../../offline/db';
import {
  askTutor,
  type HelpKind,
  type TutorItem,
  type TutorStudent,
  type TutorTurn,
} from './tutorClient';

export const MAX_TUTOR_PER_ITEM = 5;

const KINDS: { kind: Exclude<HelpKind, 'tanya'>; label: string }[] = [
  { kind: 'mulai', label: 'Aku bingung mulai dari mana' },
  { kind: 'cek', label: 'Cek langkahku' },
  { kind: 'contoh', label: 'Beri contoh serupa' },
];

interface Props {
  item: TutorItem;
  student: TutorStudent;
  hidden?: boolean;
}

export function TutorPanel({ item, student, hidden = false }: Props) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<TutorTurn[]>([]);
  const [asked, setAsked] = useState(0);
  const [reply, setReply] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState('');

  if (hidden) return null;
  const left = MAX_TUTOR_PER_ITEM - asked;

  const ask = async (helpKind: HelpKind) => {
    if (loading || left <= 0) return;
    const q = question.trim();
    if (helpKind === 'tanya' && !q) return;
    setLoading(true);
    setError(null);
    logEvent('tutor_requested', { itemId: item.id, helpKind, askNo: asked + 1 });
    const label =
      helpKind === 'tanya' ? q : (KINDS.find((k) => k.kind === helpKind)?.label ?? helpKind);
    const r = await askTutor({
      helpKind,
      ...(helpKind === 'tanya' ? { question: q } : {}),
      item,
      student: { ...student, askedBefore: asked },
      history: history.slice(-6),
    });
    setLoading(false);
    logEvent('tutor_responded', {
      itemId: item.id,
      helpKind,
      ok: r.ok,
      code: r.ok ? null : r.code,
      level: r.ok ? r.level : null,
      replyWords: r.ok ? r.reply.split(/\s+/).length : 0,
    });
    if (r.ok) {
      setAsked((n) => n + 1);
      setReply(r.reply);
      setHistory((h) => [
        ...h,
        { role: 'siswa', text: label.slice(0, 400) },
        { role: 'asisten', text: r.reply.slice(0, 400) },
      ]);
      setQuestion('');
    } else setError(r.message);
  };

  if (!open) {
    return (
      <Button
        variant="secondary"
        onClick={() => {
          setOpen(true);
          logEvent('tutor_opened', { itemId: item.id });
        }}
      >
        💬 Tanya Asisten AI
      </Button>
    );
  }

  return (
    <section
      className="space-y-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong"
      aria-label="Asisten AI"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-h2">Asisten AI</h2>
          <p className="text-small text-muted">Memberi petunjuk, bukan jawaban.</p>
        </div>
        <Button variant="ghost" onClick={() => setOpen(false)} aria-label="Tutup Asisten AI">
          Tutup
        </Button>
      </div>

      {loading && (
        <p className="rounded-btn bg-mint px-3 py-2" role="status">
          Asisten sedang membaca soalmu…
        </p>
      )}
      {!loading && reply && (
        <div className="rounded-btn bg-mint px-3 py-2" aria-live="polite">
          <p>{reply}</p>
          <SpeakButton text={reply} />
        </div>
      )}
      {!loading && error && (
        <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="alert">
          {error}
        </p>
      )}

      {left > 0 ? (
        <>
          <div className="grid gap-2">
            {KINDS.map((k) => (
              <Button
                key={k.kind}
                variant="secondary"
                disabled={loading}
                onClick={() => ask(k.kind)}
              >
                {k.label}
              </Button>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask('tanya');
            }}
          >
            <label className="sr-only" htmlFor={`tanya-${item.id}`}>
              Pertanyaanmu
            </label>
            <input
              id={`tanya-${item.id}`}
              value={question}
              maxLength={200}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Tulis pertanyaanmu (tanpa nama)"
              className="min-h-touch min-w-0 flex-1 rounded-btn border border-mint-strong bg-surface px-3"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !question.trim()}>
              Kirim
            </Button>
          </form>
          <p className="text-small text-muted">Sisa pertanyaan untuk soal ini: {left}</p>
        </>
      ) : (
        <p className="rounded-btn bg-lemon px-3 py-2 text-small">
          Pertanyaan untuk soal ini sudah habis. Coba kerjakan langkahnya sendiri, ya.
        </p>
      )}
    </section>
  );
}

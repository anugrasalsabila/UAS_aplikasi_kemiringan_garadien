// Permainan "Tebak Tanda" (TW-3): 5 garis baru, pilih tanda gradiennya.
// Tanpa waktu, tanpa papan peringkat; satu garis per layar.
import { useState } from 'react';
import type { SignBin } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { SpeakButton } from '../../components/SpeakButton';
import { TwoPane } from '../../components/TwoPane';
import { playSfx } from '../../audio/sfx';
import { makeRng, SIGN_LABEL, signReason, signRounds } from '../../engine/game';
import { logEvent } from '../../offline/db';
import { GameDone } from './GameDone';

const BINS: SignBin[] = ['positive', 'negative', 'zero', 'undefined'];

export function SignGame() {
  const [seed, setSeed] = useState(() => Date.now());
  const [rounds, setRounds] = useState(() => signRounds(makeRng(seed)));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<SignBin | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const restart = () => {
    const s = Date.now();
    setSeed(s);
    setRounds(signRounds(makeRng(s)));
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done)
    return (
      <GameDone
        title="Tebak Tanda"
        score={score}
        total={rounds.length}
        onAgain={restart}
        tip="Kalimat pegangan: Baca garis dari kiri ke kanan."
      />
    );

  const r = rounds[i]!;
  const correct = picked === r.answer;

  const choose = (b: SignBin) => {
    if (picked) return;
    setPicked(b);
    const ok = b === r.answer;
    if (ok) setScore((n) => n + 1);
    playSfx(ok ? 'benar' : 'salah');
    logEvent('game_round_completed', {
      game: 'tanda',
      seed,
      round: i + 1,
      correct: ok,
      attempts: 1,
      answer: b,
      key: r.answer,
    });
  };

  const next = () => {
    if (i + 1 >= rounds.length) {
      playSfx('selesai');
      logEvent('game_completed', { game: 'tanda', seed, firstTry: score, total: rounds.length });
      setDone(true);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  };

  return (
    <AppShell title={`Tebak Tanda · ${i + 1} dari ${rounds.length}`} back="/permainan">
      <TwoPane
        left={
          <CoordinatePlane
            p1={r.p1}
            p2={r.p2}
            labels={['●', '■']}
            showDelta={picked !== null}
            ariaLabel={`Garis dari (${r.p1[0]}, ${r.p1[1]}) ke (${r.p2[0]}, ${r.p2[1]}).`}
          />
        }
        right={
          <>
            <p className="text-body font-bold">Apa tanda gradien garis ini?</p>
            <div className="grid grid-cols-2 gap-2">
              {BINS.map((b) => (
                <Button
                  key={b}
                  variant={picked === b ? 'primary' : 'secondary'}
                  disabled={picked !== null && picked !== b}
                  onClick={() => choose(b)}
                >
                  {SIGN_LABEL[b]}
                </Button>
              ))}
            </div>
            {picked && (
              <section
                className={`rounded-card p-4 ring-1 ${
                  correct ? 'bg-mint ring-mint-strong' : 'bg-lemon ring-lemon-strong'
                }`}
                aria-live="polite"
              >
                <p className={`text-h2 ${correct ? 'text-success' : ''}`}>
                  {correct ? '✓ Benar!' : `Belum tepat — jawabannya ${SIGN_LABEL[r.answer]}.`}
                </p>
                <p className="mt-1">{signReason(r.answer)}</p>
                <SpeakButton text={signReason(r.answer)} />
              </section>
            )}
            <div className="flex-1" />
            {picked && (
              <Button onClick={next}>
                {i + 1 >= rounds.length ? 'Lihat hasilku' : 'Garis berikutnya →'}
              </Button>
            )}
          </>
        }
      />
    </AppShell>
  );
}

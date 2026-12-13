// Permainan "Cocokkan Gradien" (TW-2, TW-5): A tetap, siswa meletakkan B agar m(AB) = target.
// Gradien garis siswa baru ditampilkan setelah "Periksa" (bukan langsung), agar siswa menalar
// Δy & Δx lebih dulu, bukan menebak-nebak. 3 percobaan per ronde, lalu contoh jawaban.
import { useState } from 'react';
import type { Point } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { SpeakButton } from '../../components/SpeakButton';
import { TwoPane } from '../../components/TwoPane';
import { playSfx } from '../../audio/sfx';
import { format } from '../../engine/fraction';
import { delta } from '../../engine/geometry';
import {
  checkMatch,
  GAME_RANGE,
  makeRng,
  MATCH_FEEDBACK,
  matchRounds,
  type MatchResult,
} from '../../engine/game';
import { logEvent } from '../../offline/db';
import { GameDone } from './GameDone';

const MAX_TRIES = 3;
const num = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);

export function SlopeMatchGame() {
  const [seed, setSeed] = useState(() => Date.now());
  const [rounds, setRounds] = useState(() => matchRounds(makeRng(seed)));
  const [i, setI] = useState(0);
  const [b, setB] = useState<Point>(() => rounds[0]!.a);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const r = rounds[i]!;
  const solved = result?.status === 'correct';
  const out = !solved && tries >= MAX_TRIES;
  const finished = solved || out;
  const shownB: Point = out ? r.example : b;

  const restart = () => {
    const s = Date.now();
    const rs = matchRounds(makeRng(s));
    setSeed(s);
    setRounds(rs);
    setI(0);
    setB(rs[0]!.a);
    setTries(0);
    setResult(null);
    setScore(0);
    setDone(false);
  };

  if (done)
    return (
      <GameDone
        title="Cocokkan Gradien"
        score={score}
        total={rounds.length}
        onAgain={restart}
        tip="Gradien = Δy / Δx. Dari A, maju Δx lalu naik/turun Δy."
      />
    );

  const place = (p: Point) => {
    if (finished) return;
    const clamp = (v: number) => Math.max(-GAME_RANGE, Math.min(GAME_RANGE, v));
    setB([clamp(p[0]), clamp(p[1])]);
    setResult(null);
  };

  const check = () => {
    const res = checkMatch(r.a, b, r.target);
    const n = tries + 1;
    setTries(n);
    setResult(res);
    const ok = res.status === 'correct';
    if (ok && n === 1) setScore((s) => s + 1);
    playSfx(ok ? 'benar' : 'salah');
    if (ok || n >= MAX_TRIES)
      logEvent('game_round_completed', {
        game: 'gradien',
        seed,
        round: i + 1,
        correct: ok && n === 1,
        solved: ok,
        attempts: n,
        target: format(r.target),
        point: b,
        reason: res.status === 'wrong' ? res.reason : null,
      });
  };

  const next = () => {
    if (i + 1 >= rounds.length) {
      playSfx('selesai');
      logEvent('game_completed', { game: 'gradien', seed, firstTry: score, total: rounds.length });
      setDone(true);
      return;
    }
    setI(i + 1);
    setB(rounds[i + 1]!.a);
    setTries(0);
    setResult(null);
  };

  const d = delta(r.a, shownB);
  const feedback = result?.status === 'wrong' ? MATCH_FEEDBACK[result.reason](r.target) : null;

  return (
    <AppShell title={`Cocokkan Gradien · ${i + 1} dari ${rounds.length}`} back="/permainan">
      <TwoPane
        left={
          <>
            <CoordinatePlane
              p1={r.a}
              p2={shownB}
              labels={['A', 'B']}
              hideCoordinates
              draggable={!finished}
              onChange={(_a, nb) => place(nb)}
              onPlaneTap={place}
              showDelta={result !== null || out}
              hideLine={b[0] === r.a[0] && b[1] === r.a[1] && !out}
              ariaLabel={`Titik A di (${r.a[0]}, ${r.a[1]}), titik B di (${shownB[0]}, ${shownB[1]}). Ketuk kisi untuk memindah B.`}
            />
            <p className="text-center text-small text-muted">
              A di ({num(r.a[0])}, {num(r.a[1])}) · B di ({num(shownB[0])}, {num(shownB[1])})
            </p>
          </>
        }
        right={
          <>
            <div className="rounded-card bg-lemon p-4 text-center ring-1 ring-lemon-strong">
              <p className="text-small">Buat garis AB dengan gradien</p>
              <p className="text-[2rem] font-bold leading-tight text-math">
                m = {format(r.target)}
              </p>
            </div>
            <p className="text-small">Ketuk kisi atau seret titik B. Lalu tekan Periksa.</p>

            {result && (
              <section
                className={`rounded-card p-4 ring-1 ${
                  solved ? 'bg-mint ring-mint-strong' : 'bg-lemon ring-lemon-strong'
                }`}
                aria-live="polite"
              >
                {result.got && result.got !== 'undefined_slope' && (
                  <p className="text-math">
                    Garismu: m = <span className="font-bold text-dy">{num(d.dy)}</span> /{' '}
                    <span className="font-bold text-dx">{num(d.dx)}</span> ={' '}
                    <strong>{format(result.got)}</strong>
                  </p>
                )}
                {solved && <p className="mt-1 text-h2 text-success">✓ Cocok!</p>}
                {feedback && !out && (
                  <>
                    <p className="mt-1">{feedback}</p>
                    <SpeakButton text={feedback} />
                  </>
                )}
                {out && (
                  <p className="mt-1">
                    Salah satu jawabannya: dari A maju Δx = {r.target.den}, lalu{' '}
                    {r.target.num >= 0 ? 'naik' : 'turun'} Δy = {num(r.target.num)}.
                  </p>
                )}
              </section>
            )}

            <div className="flex-1" />
            {!finished ? (
              <Button onClick={check} disabled={b[0] === r.a[0] && b[1] === r.a[1]}>
                Periksa {tries > 0 ? `(percobaan ${tries + 1} dari ${MAX_TRIES})` : ''}
              </Button>
            ) : (
              <Button onClick={next}>
                {i + 1 >= rounds.length ? 'Lihat hasilku' : 'Ronde berikutnya →'}
              </Button>
            )}
          </>
        }
      />
    </AppShell>
  );
}

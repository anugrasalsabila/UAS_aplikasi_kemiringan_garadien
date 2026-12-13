// M3-S3: geser dua titik di sepanjang garis tetap — gradiennya selalu sama (TW-2, TW-4).
import { useMemo, useState } from 'react';
import type { ExploreStep, Point } from '@gradika/shared';
import { Button } from '../../components/Button';
import { CoordinatePlane } from '../../components/CoordinatePlane';
import { TwoPane } from '../../components/TwoPane';
import { format } from '../../engine/fraction';
import { delta, slope } from '../../engine/geometry';
import { latticePointsOnLine, snapToLine } from '../../engine/lattice';
import { SpeakButton } from '../../components/SpeakButton';

interface Props {
  step: ExploreStep;
  onDone: () => void;
}

const RANGE = 6;

export function LineExplorer({ step, onDone }: Props) {
  const candidates = useMemo(() => latticePointsOnLine(step.line.p1, step.line.p2, RANGE), [step]);
  const [p1, setP1] = useState<Point>(step.line.p1);
  const [p2, setP2] = useState<Point>(step.line.p2);
  const [moves, setMoves] = useState(0);
  const { dx, dy } = delta(p1, p2);

  const onChange = (a: Point, b: Point) => {
    // Titik yang digeser menempel ke titik kisi terdekat PADA garis.
    if (a !== p1) {
      const s = snapToLine(a, candidates, p2);
      if (s && (s[0] !== p1[0] || s[1] !== p1[1])) {
        setP1(s);
        setMoves((n) => n + 1);
      }
    } else if (b !== p2) {
      const s = snapToLine(b, candidates, p1);
      if (s && (s[0] !== p2[0] || s[1] !== p2[1])) {
        setP2(s);
        setMoves((n) => n + 1);
      }
    }
  };

  return (
    <TwoPane
      left={<CoordinatePlane p1={p1} p2={p2} labels={['●', '■']} draggable onChange={onChange} />}
      right={
        <>
          <div className="rounded-card bg-surface p-4 text-center text-math shadow-sm ring-1 ring-mint-strong">
            m = <span className="font-bold text-dy">{dy}</span> /{' '}
            <span className="font-bold text-dx">{dx}</span> ={' '}
            <strong>{format(slope(p1, p2))}</strong>
          </div>
          <p className="rounded-card bg-mint p-4">
            {moves < 2
              ? step.text
              : `Titik berpindah, Δy dan Δx berubah. Gradiennya tetap ${format(slope(p1, p2))}.`}
          </p>
          <SpeakButton text={step.text} />
          <div className="flex-1" />
          <Button onClick={onDone} disabled={moves < 2}>
            {moves < 2 ? 'Coba geser 2 kali dulu' : 'Lanjut ke latihan →'}
          </Button>
        </>
      }
    />
  );
}

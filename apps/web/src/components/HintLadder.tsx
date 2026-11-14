// Petunjuk bertingkat (F-21): konsep → langkah pertama → contoh serupa. Dibuka satu per satu.
import { Button } from './Button';

interface Props {
  hints: readonly string[];
  opened: number;
  onOpen: () => void;
}

export function HintLadder({ hints, opened, onOpen }: Props) {
  return (
    <div className="space-y-2">
      {hints.slice(0, opened).map((h, i) => (
        <p key={i} className="rounded-btn bg-mint px-3 py-2 text-small">
          <strong>
            Petunjuk {i + 1}/{hints.length}:
          </strong>{' '}
          {h}
        </p>
      ))}
      {opened < hints.length && (
        <Button variant="ghost" onClick={onOpen}>
          💡 {opened === 0 ? 'Butuh petunjuk?' : 'Petunjuk berikutnya'}
        </Button>
      )}
    </div>
  );
}

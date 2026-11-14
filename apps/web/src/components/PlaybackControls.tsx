// Kendali tempo Jeda / Ulangi / Lanjut (F-13, TW-4). Dipakai semua penjelasan & animasi.
import { Button } from './Button';

interface Props {
  stepIndex: number;
  stepCount: number;
  playing: boolean;
  onPlayPause: () => void;
  onReplay: () => void;
  onNext: () => void;
  nextLabel?: string;
}

export function PlaybackControls({
  stepIndex,
  stepCount,
  playing,
  onPlayPause,
  onReplay,
  onNext,
  nextLabel = 'Lanjut',
}: Props) {
  const last = stepIndex >= stepCount - 1;
  return (
    <div className="sticky bottom-0 -mx-4 border-t border-mint-strong bg-surface px-4 pb-4 pt-3 md:mx-0 md:rounded-card md:border md:shadow-sm">
      <p className="mb-2 text-center text-small text-muted" aria-live="polite">
        Langkah {stepIndex + 1} dari {stepCount}
      </p>
      <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2">
        <Button variant="secondary" onClick={onPlayPause} aria-label={playing ? 'Jeda' : 'Putar'}>
          {playing ? '⏸ Jeda' : '▶ Putar'}
        </Button>
        <Button
          variant="secondary"
          onClick={onReplay}
          title="Mulai lagi dari langkah 1"
          aria-label="Ulangi dari langkah 1"
        >
          ↺ Ulangi
        </Button>
        <Button onClick={onNext}>{last ? 'Selesai ✓' : `${nextLabel} →`}</Button>
      </div>
    </div>
  );
}

// Layar selesai permainan (layar non-belajar: maskot diam boleh, aturan 7).
// Hanya hasil siswa sendiri — tanpa peringkat atau perbandingan (aturan 9).
import { Link } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { Mascot } from '../../components/Mascot';

export function GameDone({
  title,
  score,
  total,
  onAgain,
  tip,
}: {
  title: string;
  score: number;
  total: number;
  onAgain: () => void;
  tip: string;
}) {
  const stars = '⭐'.repeat(score) + '☆'.repeat(Math.max(0, total - score));
  return (
    <AppShell title={`${title} · Selesai`} back="/permainan" narrow>
      <section className="rounded-card bg-lemon p-5 text-center ring-1 ring-lemon-strong">
        <div className="flex justify-center">
          <Mascot mood="semangat" size={88} />
        </div>
        <p className="text-h1">Permainan selesai ✓</p>
        <p className="mt-2 text-h2" aria-label={`${score} bintang dari ${total}`}>
          {stars}
        </p>
        <p className="mt-2">
          {score} dari {total} benar pada percobaan pertama.
        </p>
        <p className="mt-2 text-small">{tip}</p>
      </section>
      <Button onClick={onAgain}>Main lagi (soal baru)</Button>
      <Link to="/" className="block py-2 text-center text-primary underline">
        Kembali ke peta belajar
      </Link>
    </AppShell>
  );
}

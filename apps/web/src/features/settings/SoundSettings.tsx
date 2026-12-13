// Pengaturan → Suara: efek suara, tombol Dengarkan (narasi), volume, kecepatan bicara.
// Tidak ada musik latar. Bila perangkat tidak mendukung, tampil pemberitahuan ramah.
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { playSfx, sfxSupported } from '../../audio/sfx';
import { speak, speechStatus, SPEAK_NOTICE, type SpeakResult } from '../../audio/speech';
import {
  narrationPref,
  setNarrationPref,
  setSfxPref,
  setSpeechRatePref,
  setVolumePref,
  sfxPref,
  speechRatePref,
  volumePref,
} from '../../prefs';

const RATES = [
  { v: 0.75, label: 'Lambat' },
  { v: 0.9, label: 'Biasa' },
  { v: 1.05, label: 'Cepat' },
];

export function SoundSettings() {
  const [sfx, setSfx] = useState(sfxPref());
  const [narration, setNarration] = useState(narrationPref());
  const [volume, setVolume] = useState(volumePref());
  const [rate, setRate] = useState(speechRatePref());
  const [speech, setSpeech] = useState<SpeakResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    speechStatus().then(setSpeech);
  }, []);

  const tryIt = async () => {
    const beep = playSfx('benar', true);
    const r = narration ? await speak('Halo, ini suara GRADIKA.') : 'ok';
    setNotice(
      r !== 'ok'
        ? SPEAK_NOTICE[r]
        : !beep && !sfxSupported()
          ? 'Perangkat ini belum bisa memutar efek suara.'
          : null,
    );
  };

  return (
    <section className="space-y-2">
      <h2 className="text-h2">Suara</h2>
      <Toggle
        label="Efek suara"
        hint="Bunyi pendek saat jawaban benar, salah, dan latihan selesai."
        checked={sfx}
        onChange={(on) => {
          setSfx(on);
          setSfxPref(on);
        }}
      />
      <Toggle
        label="Tombol Dengarkan (narasi)"
        hint="Teks dibacakan hanya saat kamu menekan 🔊."
        checked={narration}
        onChange={(on) => {
          setNarration(on);
          setNarrationPref(on);
        }}
      />
      <label className="block rounded-card bg-surface p-4 ring-1 ring-mint-strong">
        <span className="block font-bold">Volume: {Math.round(volume * 100)}%</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={volume}
          onChange={(e) => {
            const v = Number(e.target.value);
            setVolume(v);
            setVolumePref(v);
          }}
          className="mt-2 w-full"
        />
      </label>
      {narration && (
        <div className="rounded-card bg-surface p-4 ring-1 ring-mint-strong">
          <span className="block font-bold">Kecepatan bicara</span>
          <div className="mt-2 flex gap-2">
            {RATES.map((r) => (
              <Button
                key={r.v}
                variant={Math.abs(rate - r.v) < 0.01 ? 'primary' : 'secondary'}
                className="flex-1"
                onClick={() => {
                  setRate(r.v);
                  setSpeechRatePref(r.v);
                }}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {narration && speech && speech !== 'ok' && (
        <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="status">
          {SPEAK_NOTICE[speech]}
        </p>
      )}
      <Button variant="secondary" className="w-full" onClick={tryIt}>
        🔊 Coba suara
      </Button>
      {notice && (
        <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="status">
          {notice}
        </p>
      )}
    </section>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-touch items-center justify-between gap-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-small text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-6 w-6"
      />
    </label>
  );
}

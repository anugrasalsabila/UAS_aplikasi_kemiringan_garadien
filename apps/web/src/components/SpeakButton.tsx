// Tombol 🔊 "Dengarkan": membacakan teks HANYA saat ditekan (tidak otomatis).
// Narasi opsional — bisa disembunyikan di Pengaturan → Suara (mengurangi efek redundansi).
import { useState } from 'react';
import { speak, SPEAK_NOTICE } from '../audio/speech';
import { narrationPref } from '../prefs';

export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  const [notice, setNotice] = useState<string | null>(null);
  if (!narrationPref() || !text.trim()) return null;
  return (
    <span className={`inline-flex flex-col items-start ${className}`}>
      <button
        type="button"
        onClick={async () => {
          const r = await speak(text);
          setNotice(r === 'ok' ? null : SPEAK_NOTICE[r]);
        }}
        className="inline-flex min-h-touch min-w-touch items-center justify-center gap-1 rounded-btn px-2 text-small font-bold text-primary hover:bg-mint"
        aria-label="Dengarkan teks ini"
      >
        🔊 <span>Dengarkan</span>
      </button>
      {notice && (
        <span className="mt-1 rounded-btn bg-lemon px-2 py-1 text-small" role="status">
          {notice}
        </span>
      )}
    </span>
  );
}

// Status pengiriman ke guru lewat Supabase (tampil hanya bila guru sudah mengatur Supabase).
// Bahasa untuk siswa: singkat dan menenangkan (aturan 9 & 13). Berkas tetap bisa dikirim manual.
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { getSyncState, subscribeSync, syncNow, type SyncState } from '../../cloud/sync';
import { isCloudConfigured } from '../../cloud/supabase';

export function CloudSendStatus({ autoSend = true }: { autoSend?: boolean }) {
  const [s, setS] = useState<SyncState>(getSyncState());
  const configured = isCloudConfigured();

  useEffect(() => {
    const off = subscribeSync(setS);
    if (configured && autoSend) void syncNow();
    return off;
  }, [configured, autoSend]);

  if (!configured) return null;

  let text: string;
  let tone = 'bg-lemon ring-lemon-strong';
  if (s.running) text = 'Mengirim ke gurumu…';
  else if (s.pending === false) {
    text = '✓ Sudah terkirim otomatis ke gurumu.';
    tone = 'bg-mint ring-mint-strong';
  } else if (s.last?.status === 'error' && s.last.code === 'offline')
    text = 'HP sedang offline. Jawabanmu aman dan akan terkirim otomatis saat ada internet.';
  else if (s.last?.status === 'error')
    text = 'Belum terkirim. Jawabanmu aman di HP ini. Coba lagi nanti atau kirim berkasnya.';
  else text = 'Jawabanmu akan terkirim otomatis saat ada internet.';

  return (
    <div className={`space-y-2 rounded-btn px-3 py-2 text-small ring-1 ${tone}`} role="status">
      <p>{text}</p>
      {!s.running && s.pending !== false && (
        <Button variant="secondary" className="w-full" onClick={() => void syncNow()}>
          🔄 Kirim sekarang
        </Button>
      )}
    </div>
  );
}

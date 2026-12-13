// Halaman guru → Asisten AI: alamat server + kode kelas, dan cek apakah API KEY sudah diisi.
// API KEY TIDAK dimasukkan di sini — hanya di server (apps/api/.env atau secret Cloudflare).
import { useState } from 'react';
import { Button } from '../../components/Button';
import { setTutorCodePref, setTutorUrlPref, tutorCodePref, tutorUrlPref } from '../../prefs';
import { checkTutorServer, normalizeUrl, type ServerCheck } from './tutorClient';

export function TutorSettings() {
  const [url, setUrl] = useState(tutorUrlPref());
  const [code, setCode] = useState(tutorCodePref());
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState<ServerCheck | null>(null);

  const saveAndCheck = async () => {
    const clean = normalizeUrl(url);
    setUrl(clean);
    setTutorUrlPref(clean);
    setTutorCodePref(code);
    if (!clean) {
      setCheck(null);
      return;
    }
    setChecking(true);
    setCheck(await checkTutorServer({ url: clean, code }));
    setChecking(false);
  };

  return (
    <div className="space-y-2">
      <p className="text-small">
        Asisten AI hanya muncul di latihan, tidak di Tes Awal/Akhir. Kosongkan alamat untuk
        mematikannya di perangkat ini.
      </p>
      <label className="block">
        <span className="block text-small font-bold">Alamat server</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="mis. http://192.168.1.5:3000 atau https://gradika-api.….workers.dev"
          className="min-h-touch w-full rounded-btn border border-mint-strong bg-surface px-3"
          inputMode="url"
          autoCapitalize="off"
          autoCorrect="off"
        />
      </label>
      <label className="block">
        <span className="block text-small font-bold">Kode kelas (bila diatur di server)</span>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="min-h-touch w-full rounded-btn border border-mint-strong bg-surface px-3"
          autoCapitalize="characters"
        />
      </label>
      <Button onClick={saveAndCheck} disabled={checking}>
        {checking ? 'Memeriksa…' : 'Simpan & cek sambungan'}
      </Button>
      {check && <CheckResult check={check} hasCode={Boolean(code.trim())} />}
      {!check && !url && (
        <p className="text-small text-muted">Asisten AI mati di perangkat ini (alamat kosong).</p>
      )}
    </div>
  );
}

function CheckResult({ check, hasCode }: { check: ServerCheck; hasCode: boolean }) {
  if (!check.reachable)
    return (
      <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="alert">
        Server tidak terjangkau. Pastikan server menyala, alamatnya benar, dan perangkat ini satu
        Wi‑Fi dengan laptop (atau tersambung internet untuk server online).
      </p>
    );
  if (!check.configured)
    return (
      <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="alert">
        Server tersambung, tetapi <strong>API KEY belum diisi</strong>. Isi GROQ_API_KEY (atau
        ANTHROPIC_API_KEY) di server, lalu jalankan ulang. Lihat deployment.md §6.
      </p>
    );
  return (
    <p className="rounded-btn bg-mint px-3 py-2 text-small" role="status">
      ✓ Siap. Penyedia: <strong>{check.provider}</strong>, model {check.model}.
      {check.needsCode && !hasCode && ' Server meminta kode kelas — isi kodenya di atas.'}
    </p>
  );
}

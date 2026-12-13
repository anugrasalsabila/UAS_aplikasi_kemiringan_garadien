// Pengaturan siswa: data diri, "Kurangi gerak" (design.md §2.4), cadangan & pemulihan jawaban,
// privasi (privacy.md §6), dan unduh catatan belajar untuk guru/peneliti.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { StudentProfile } from '@gradika/shared';
import { AppShell } from '../../components/AppShell';
import { Button } from '../../components/Button';
import { downloadFile } from '../../download';
import { applyBackup, buildBackup, isBackup, writeBackup } from '../../offline/backup';
import { db } from '../../offline/db';
import { getProfile } from '../../offline/profile';
import { reduceMotionPref, setReduceMotionPref } from '../../prefs';
import { CloudSendStatus } from '../cloud/CloudSendStatus';
import { SoundSettings } from './SoundSettings';
import { StudentProfileForm } from './StudentProfileForm';

export function SettingsPage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [reduce, setReduce] = useState(reduceMotionPref());
  const [counts, setCounts] = useState({ events: 0, tests: 0 });
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = async () => {
    setProfile(await getProfile());
    setCounts({ events: await db.events.count(), tests: await db.tests.count() });
  };
  useEffect(() => {
    refresh();
  }, []);

  const code = profile?.researchCode ?? 'tanpa-kode';

  const saveNow = async () => {
    await writeBackup();
    const b = await buildBackup();
    await downloadFile(`gradika-cadangan-${code}.json`, JSON.stringify(b));
    setMsg('Cadangan tersimpan. Simpan berkasnya di tempat aman.');
  };

  const restore = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    try {
      const data: unknown = JSON.parse(await f.text());
      if (!isBackup(data)) throw new Error('format');
      await applyBackup(data);
      await writeBackup();
      await refresh();
      setMsg('Data berhasil dipulihkan. Jawaban yang lebih baru di HP ini tetap dipertahankan.');
    } catch {
      setMsg('Berkas tidak dikenali. Pilih berkas gradika-cadangan-….json.');
    }
  };

  return (
    <AppShell title="Pengaturan" back="/" narrow>
      <section className="space-y-2">
        <h2 className="text-h2">Data diri</h2>
        {profile && !editing ? (
          <div className="flex items-start justify-between gap-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
            <div>
              <p className="text-h2">{profile.name}</p>
              <p>
                Kelas {profile.className} · absen {profile.absen}
              </p>
              <p className="text-small text-muted">Kode peserta: {profile.researchCode}</p>
            </div>
            <Button variant="ghost" onClick={() => setEditing(true)}>
              Ubah
            </Button>
          </div>
        ) : (
          <StudentProfileForm
            initial={profile}
            onSaved={(p) => {
              setProfile(p);
              setEditing(false);
            }}
          />
        )}
      </section>

      <section className="space-y-2 rounded-card bg-mint p-4">
        <h2 className="text-h2">Cadangan jawaban</h2>
        <p className="text-small">
          Jawabanmu tersimpan otomatis setiap kali kamu mengisi, dan dicadangkan di beberapa tempat
          di HP ini. Bila aplikasi dibuka lagi dan datanya hilang, cadangan dipulihkan otomatis.
        </p>
        <p className="text-small text-muted">
          Tersimpan: {counts.tests} tes, {counts.events} catatan belajar.
        </p>
        <Button className="w-full" onClick={saveNow}>
          💾 Simpan cadangan sekarang
        </Button>
        <label className="block">
          <span className="block text-small font-bold">Pulihkan dari berkas cadangan</span>
          <span className="block text-small text-muted">
            Dipakai bila pindah HP atau aplikasi dipasang ulang.
          </span>
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => restore(e.target.files)}
            className="mt-1 block w-full text-small"
          />
        </label>
        {msg && (
          <p className="rounded-btn bg-lemon px-3 py-2 text-small" role="status">
            {msg}
          </p>
        )}
      </section>

      <SoundSettings />

      <section className="space-y-2">
        <h2 className="text-h2">Tampilan</h2>
        <label className="flex min-h-touch items-center justify-between gap-3 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
          <span>
            <span className="block font-bold">Kurangi gerak</span>
            <span className="block text-small text-muted">
              Animasi diganti gambar diam per langkah.
            </span>
          </span>
          <input
            type="checkbox"
            checked={reduce}
            onChange={(e) => {
              setReduce(e.target.checked);
              setReduceMotionPref(e.target.checked);
            }}
            className="h-6 w-6"
          />
        </label>
      </section>

      <section className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-mint-strong">
        <h2 className="text-h2">Privasi kamu</h2>
        <p>Nama, kelas, dan nomor absenmu hanya untuk gurumu.</p>
        <p>Untuk penelitian, namamu diganti dengan kode peserta.</p>
        <p>GRADIKA tidak meminta email, nomor HP, foto, atau lokasimu.</p>
        <p>Kamu boleh meminta datamu dihapus melalui gurumu.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-h2">Untuk guru</h2>
        <CloudSendStatus autoSend={false} />
        <Button
          variant="secondary"
          className="w-full"
          onClick={async () =>
            downloadFile(
              `gradika-catatan-${code}.json`,
              JSON.stringify({
                format: 'gradika-events-v1',
                researchCode: profile?.researchCode ?? null,
                events: await db.events.toArray(),
              }),
            )
          }
        >
          📤 Kirim catatan belajar
        </Button>
        <Link to="/peneliti" className="block py-2 text-center text-small text-primary underline">
          Halaman guru / peneliti
        </Link>
      </section>
    </AppShell>
  );
}

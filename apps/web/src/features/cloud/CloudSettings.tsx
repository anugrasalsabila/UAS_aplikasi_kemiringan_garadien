// Halaman guru → Supabase (pengumpulan data online). Panduan: deployment.md §7.
// A. Sambungan perangkat ini (alamat, publishable key, kode kelas) — diisi di setiap HP siswa,
//    atau sekali saat build APK (VITE_SUPABASE_URL / VITE_SUPABASE_KEY / VITE_CLASS_CODE).
// B. Akun guru (email + kata sandi Supabase): buat kelas, ambil jawaban, unduh catatan, hapus data.
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { downloadFile } from '../../download';
import { toCsv } from '../../engine/research';
import { syncNow } from '../../cloud/sync';
import {
  CloudError,
  cloudConfig,
  cloudErrorMessage,
  freshSession,
  normalizeCloudUrl,
  rpc,
  teacherLogin,
  type CloudConfig,
  type TeacherSession,
} from '../../cloud/supabase';
import {
  createClass,
  deleteClassData,
  eventsToRows,
  fetchEvents,
  fetchSubmissions,
  listClasses,
  type CloudClass,
} from '../../cloud/teacher';
import { setCloudPrefs } from '../../prefs';

const inputCls = 'min-h-touch w-full rounded-btn border border-mint-strong bg-surface px-3';

type Msg = { ok: boolean; text: string } | null;

function Note({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <p
      className={`rounded-btn px-3 py-2 text-small ${msg.ok ? 'bg-mint' : 'bg-lemon'}`}
      role={msg.ok ? 'status' : 'alert'}
    >
      {msg.text}
    </p>
  );
}

export function CloudSettings({ onImport }: { onImport: (data: unknown[]) => Promise<string> }) {
  const [cfg, setCfg] = useState<CloudConfig>(cloudConfig());
  const [busy, setBusy] = useState(false);
  const [deviceMsg, setDeviceMsg] = useState<Msg>(null);

  const saveAndCheck = async () => {
    const clean = {
      ...cfg,
      url: normalizeCloudUrl(cfg.url),
      classCode: cfg.classCode.trim().toUpperCase(),
    };
    setCfg(clean);
    setCloudPrefs(clean);
    if (!clean.url && !clean.key && !clean.classCode) {
      setDeviceMsg({ ok: true, text: 'Supabase dimatikan di perangkat ini.' });
      return;
    }
    setBusy(true);
    try {
      const exists = await rpc<boolean>(clean, 'gradika_check_class', {
        p_class_code: clean.classCode,
      });
      if (!exists)
        setDeviceMsg({ ok: false, text: cloudErrorMessage(new CloudError('CLASS_NOT_FOUND')) });
      else {
        setDeviceMsg({
          ok: true,
          text: `✓ Tersambung ke kelas ${clean.classCode}. Mengirim data…`,
        });
        const r = await syncNow();
        setDeviceMsg(
          r.status === 'error'
            ? { ok: false, text: cloudErrorMessage(new CloudError(r.code)) }
            : {
                ok: true,
                text: `✓ Tersambung ke kelas ${clean.classCode}. Data perangkat ini terkirim.`,
              },
        );
      }
    } catch (e) {
      setDeviceMsg({ ok: false, text: cloudErrorMessage(e) });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-small">
        Bila diatur, jawaban tes, angket, dan catatan belajar siswa{' '}
        <strong>terkirim otomatis</strong> saat HP tersambung internet. Tanpa internet, aplikasi
        tetap berjalan dan mengirim nanti. Kirim berkas manual tetap bisa dipakai.
      </p>

      <div className="space-y-2">
        <h3 className="font-bold">A. Sambungan perangkat ini</h3>
        <label className="block">
          <span className="block text-small font-bold">Project URL</span>
          <input
            value={cfg.url}
            onChange={(e) => setCfg({ ...cfg, url: e.target.value })}
            placeholder="https://xxxx.supabase.co"
            className={inputCls}
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </label>
        <label className="block">
          <span className="block text-small font-bold">Publishable key (atau anon key)</span>
          <input
            value={cfg.key}
            onChange={(e) => setCfg({ ...cfg, key: e.target.value })}
            placeholder="sb_publishable_… atau eyJ…"
            className={inputCls}
            autoCapitalize="off"
            autoCorrect="off"
          />
          <span className="block text-small text-muted">
            Jangan pernah memakai secret key / service_role di sini.
          </span>
        </label>
        <label className="block">
          <span className="block text-small font-bold">Kode kelas</span>
          <input
            value={cfg.classCode}
            onChange={(e) => setCfg({ ...cfg, classCode: e.target.value })}
            placeholder="mis. SMPN15-8A"
            className={inputCls}
            autoCapitalize="characters"
          />
        </label>
        <Button onClick={saveAndCheck} disabled={busy}>
          {busy ? 'Memeriksa…' : 'Simpan & cek sambungan'}
        </Button>
        <Note msg={deviceMsg} />
      </div>

      <TeacherAccount cfg={cloudConfig()} onImport={onImport} />
    </div>
  );
}

function TeacherAccount({
  cfg,
  onImport,
}: {
  cfg: CloudConfig;
  onImport: (data: unknown[]) => Promise<string>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<TeacherSession | null>(null);
  const [classes, setClasses] = useState<CloudClass[]>([]);
  const [selected, setSelected] = useState(cfg.classCode);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  /** Jalankan aksi dengan sesi yang masih berlaku; galat ditampilkan ramah. */
  const run = async (fn: (token: string) => Promise<void>) => {
    if (!session) return;
    setBusy(true);
    setMsg(null);
    try {
      const s = await freshSession(cfg, session);
      setSession(s);
      await fn(s.accessToken);
    } catch (e) {
      setMsg({ ok: false, text: cloudErrorMessage(e) });
    }
    setBusy(false);
  };

  const refreshClasses = (token: string) =>
    listClasses(cfg, token).then((c) => {
      setClasses(c);
      if (!c.some((x) => x.code === selected) && c[0]) setSelected(c[0].code);
    });

  useEffect(() => {
    if (session) void run(refreshClasses);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.email]);

  const login = async () => {
    setBusy(true);
    setMsg(null);
    try {
      setSession(await teacherLogin(cfg, email, password));
      setPassword('');
    } catch (e) {
      setMsg({ ok: false, text: cloudErrorMessage(e) });
    }
    setBusy(false);
  };

  if (!session)
    return (
      <div className="space-y-2">
        <h3 className="font-bold">B. Akun guru / peneliti</h3>
        <p className="text-small text-muted">
          Akun dibuat di Supabase Dashboard → Authentication → Users (deployment.md §7). Siswa tidak
          perlu akun.
        </p>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email guru"
          type="email"
          autoComplete="username"
          className={inputCls}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Kata sandi"
          type="password"
          autoComplete="current-password"
          className={inputCls}
        />
        <Button onClick={login} disabled={busy || !email || !password}>
          {busy ? 'Masuk…' : 'Masuk'}
        </Button>
        <Note msg={msg} />
      </div>
    );

  const date = () => new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">B. Akun guru: {session.email}</h3>
        <Button variant="ghost" onClick={() => setSession(null)}>
          Keluar
        </Button>
      </div>

      {classes.length > 0 ? (
        <label className="block">
          <span className="block text-small font-bold">Kelas</span>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className={inputCls}
          >
            {classes.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="text-small text-muted">Belum ada kelas. Buat dulu di bawah.</p>
      )}

      {classes.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            disabled={busy}
            onClick={() =>
              run(async (token) => {
                const rows = await fetchSubmissions(cfg, token, selected);
                const text = await onImport(rows.map((r) => r.payload));
                setMsg({ ok: true, text: `Dari Supabase (${selected}): ${text}` });
              })
            }
          >
            ⬇ Ambil jawaban & angket
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() =>
              run(async (token) => {
                const ev = await fetchEvents(cfg, token, selected);
                await downloadFile(
                  `gradika-catatan-kelas-${selected}-${date()}.csv`,
                  toCsv(eventsToRows(ev)),
                  'text/csv',
                );
                setMsg({ ok: true, text: `${ev.length} catatan belajar diunduh (anonim).` });
              })
            }
          >
            ⬇ Catatan belajar kelas (CSV, anonim)
          </Button>
        </div>
      )}

      <details className="rounded-btn bg-surface p-3 ring-1 ring-mint-strong">
        <summary className="cursor-pointer font-bold">Buat kelas baru</summary>
        <div className="mt-2 space-y-2">
          <input
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            placeholder="Kode kelas, mis. SMPN15-8A"
            className={inputCls}
            autoCapitalize="characters"
          />
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama, mis. SMPN 15 Serang — VIII A"
            className={inputCls}
          />
          <Button
            disabled={busy || !newCode.trim() || !newName.trim()}
            onClick={() =>
              run(async (token) => {
                const code = await createClass(cfg, token, newCode, newName);
                await refreshClasses(token);
                setSelected(code);
                setNewCode('');
                setNewName('');
                setMsg({
                  ok: true,
                  text: `✓ Kelas ${code} dibuat. Isi kode ini di bagian A pada setiap HP siswa (atau saat build APK).`,
                });
              })
            }
          >
            Buat kelas
          </Button>
        </div>
      </details>

      {classes.length > 0 &&
        (!confirmDelete ? (
          <Button variant="ghost" disabled={busy} onClick={() => setConfirmDelete(true)}>
            Hapus semua data kelas {selected} di Supabase…
          </Button>
        ) : (
          <div className="space-y-2 rounded-btn bg-lemon p-3" role="alertdialog">
            <p className="text-small">
              Semua jawaban, angket, dan catatan belajar kelas <strong>{selected}</strong> di
              Supabase akan dihapus permanen. Data di perangkat ini tidak ikut terhapus.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
                Batal
              </Button>
              <Button
                disabled={busy}
                onClick={() =>
                  run(async (token) => {
                    const r = await deleteClassData(cfg, token, selected);
                    setConfirmDelete(false);
                    setMsg({
                      ok: true,
                      text: `Terhapus: ${r.submissions} jawaban/angket, ${r.events} catatan belajar.`,
                    });
                  })
                }
              >
                Ya, hapus
              </Button>
            </div>
          </div>
        ))}

      <Note msg={msg} />
    </div>
  );
}

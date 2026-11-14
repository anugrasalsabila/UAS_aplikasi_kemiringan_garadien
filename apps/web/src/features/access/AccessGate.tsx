// Layar masuk: (1) kata sandi dari guru, (2) data diri siswa — masing-masing sekali per perangkat.
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Mascot } from '../../components/Mascot';
import { checkStudentPassword, checkTeacherPin } from '../../access';
import { getSetting, logEvent, setSetting } from '../../offline/db';
import { getProfile } from '../../offline/profile';
import { StudentProfileForm } from '../settings/StudentProfileForm';

export function AccessGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'locked' | 'profile' | 'open'>('loading');
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const access = await getSetting('access');
        if (access !== 'granted') return setState('locked');
        setState((await getProfile()) ? 'open' : 'profile');
      } catch {
        setState('locked');
      }
    })();
  }, []);

  if (state === 'loading') return null;
  if (state === 'open') return <>{children}</>;

  if (state === 'profile')
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-8">
        <div className="text-center">
          <div className="flex justify-center">
            <Mascot mood="senang" size={88} />
          </div>
          <h1 className="text-h1 text-primary">Data diri</h1>
          <p className="text-muted">
            Isi sekali saja. Gurumu memakai data ini untuk mengenali jawabanmu.
          </p>
        </div>
        <StudentProfileForm submitLabel="Mulai belajar" onSaved={() => setState('open')} />
      </div>
    );

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-4 py-8">
      <div className="text-center">
        <div className="flex justify-center">
          <Mascot mood="hai" size={120} />
        </div>
        <h1 className="mt-3 text-[2rem] font-bold tracking-wide text-primary">GRADIKA</h1>
        <p className="text-muted">Belajar Kemiringan Garis Langkah demi Langkah</p>
      </div>
      <form
        className="space-y-3 rounded-card bg-surface p-5 shadow-sm ring-1 ring-mint-strong"
        onSubmit={async (e) => {
          e.preventDefault();
          if (checkStudentPassword(value)) {
            await setSetting('access', 'granted');
            logEvent('segment_started', { moduleId: 'app', segmentId: 'access' });
            setState((await getProfile()) ? 'open' : 'profile');
          } else setWrong(true);
        }}
      >
        <label className="block">
          <span className="font-bold">Kata sandi</span>
          <span className="block text-small text-muted">
            Gurumu akan menyebutkan kata sandinya.
          </span>
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setWrong(false);
            }}
            autoComplete="off"
            autoCapitalize="characters"
            className="mt-2 min-h-touch w-full rounded-btn border border-mint-strong bg-lemon px-3 text-h2 uppercase tracking-widest"
            aria-invalid={wrong}
          />
        </label>
        {wrong && (
          <p className="text-small text-warn" role="alert">
            Kata sandi belum tepat. Cek huruf dan angkanya, atau tanya gurumu.
          </p>
        )}
        <Button type="submit" className="w-full" disabled={value.trim() === ''}>
          Masuk
        </Button>
      </form>
    </div>
  );
}

/** PIN guru untuk halaman guru/peneliti (berlaku selama halaman dibuka). */
export function TeacherGate({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState(false);
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);
  if (ok) return <>{children}</>;
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4">
      <div className="flex justify-center">
        <Mascot mood="senang" size={80} />
      </div>
      <h1 className="text-center text-h1">Halaman Guru / Peneliti</h1>
      <form
        className="space-y-3 rounded-card bg-surface p-5 shadow-sm ring-1 ring-mint-strong"
        onSubmit={(e) => {
          e.preventDefault();
          if (checkTeacherPin(pin)) setOk(true);
          else setWrong(true);
        }}
      >
        <label className="block">
          <span className="font-bold">PIN guru</span>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setWrong(false);
            }}
            className="mt-2 min-h-touch w-full rounded-btn border border-mint-strong bg-lemon px-3 text-h2 tracking-widest"
          />
        </label>
        {wrong && <p className="text-small text-warn">PIN tidak cocok.</p>}
        <Button type="submit" className="w-full">
          Buka
        </Button>
        <a href="#/" className="block text-center text-small text-primary underline">
          Kembali
        </a>
      </form>
    </div>
  );
}

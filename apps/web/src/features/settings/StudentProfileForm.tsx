// Isian data diri siswa: nama lengkap, kelas, nomor absen, dan kode peserta.
// Kode peserta boleh dikosongkan → dibuat otomatis dari kelas + absen (mis. VIIIA-07).
import { useState } from 'react';
import type { StudentProfile } from '@gradika/shared';
import { Button } from '../../components/Button';
import { codeFrom, saveProfile, validateProfile, type ProfileErrors } from '../../offline/profile';

interface Props {
  initial?: StudentProfile | null;
  onSaved: (p: StudentProfile) => void;
  submitLabel?: string;
}

export function StudentProfileForm({ initial, onSaved, submitLabel = 'Simpan' }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [className, setClassName] = useState(initial?.className ?? '');
  const [absen, setAbsen] = useState(initial ? String(initial.absen) : '');
  const [code, setCode] = useState(initial?.researchCode ?? '');
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [tried, setTried] = useState(false);

  const autoCode = className.trim() && Number(absen) > 0 ? codeFrom(className, Number(absen)) : '';

  const field = (
    label: string,
    hint: string,
    value: string,
    set: (v: string) => void,
    error: string | undefined,
    extra: Record<string, string> = {},
  ) => (
    <label className="block">
      <span className="font-bold">{label}</span>
      <span className="block text-small text-muted">{hint}</span>
      <input
        value={value}
        onChange={(e) => set(e.target.value)}
        autoComplete="off"
        className={`mt-1 min-h-touch w-full rounded-btn border bg-lemon px-3 text-body ${
          tried && error ? 'border-warn' : 'border-mint-strong'
        }`}
        aria-invalid={tried && !!error}
        {...extra}
      />
      {tried && error && <span className="mt-1 block text-small text-warn">{error}</span>}
    </label>
  );

  return (
    <form
      className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-mint-strong"
      onSubmit={async (e) => {
        e.preventDefault();
        setTried(true);
        const errs = validateProfile({ name, className, absen, researchCode: code });
        setErrors(errs);
        if (Object.keys(errs).length) return;
        const p: StudentProfile = {
          name: name.trim().replace(/\s+/g, ' '),
          className: className.trim().toUpperCase(),
          absen: Number(absen),
          researchCode: (code.trim() || autoCode).toUpperCase(),
        };
        await saveProfile(p);
        onSaved(p);
      }}
    >
      {field('Nama lengkap', 'Sesuai daftar hadir kelas.', name, setName, errors.name, {
        autoCapitalize: 'words',
      })}
      <div className="grid grid-cols-2 gap-3">
        {field('Kelas', 'Misalnya VIII A', className, setClassName, errors.className, {
          autoCapitalize: 'characters',
        })}
        {field('Nomor absen', '1–60', absen, setAbsen, errors.absen, { inputMode: 'numeric' })}
      </div>
      {field(
        'Kode peserta',
        autoCode
          ? `Kosongkan untuk memakai ${autoCode}, atau isi kode dari guru.`
          : 'Dari guru (boleh dikosongkan).',
        code,
        setCode,
        errors.researchCode,
        { autoCapitalize: 'characters' },
      )}
      <Button type="submit" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}

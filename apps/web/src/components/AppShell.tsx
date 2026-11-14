// Kerangka layar.
// - HP: satu kolom potret.
// - Tablet/komputer lab (≥ 768 px): kolom lebar (maks. 1100 px) + hiasan pastel diam di latar
//   (di luar area isi, tidak mengganggu belajar).
// Aplikasi sepenuhnya offline, jadi tidak ada lencana status jaringan.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  title: string;
  back?: string;
  children: ReactNode;
  actions?: ReactNode;
  /** Batasi lebar seperti HP juga di komputer (formulir pendek). */
  narrow?: boolean;
  /** @deprecated lebar sudah otomatis; dibiarkan agar pemanggil lama tetap berjalan. */
  wide?: boolean;
}

export function AppShell({ title, back, children, actions, narrow = false }: Props) {
  return (
    <div className="relative min-h-screen">
      <BackgroundDecor />
      <div
        className={`relative mx-auto flex min-h-screen flex-col ${
          narrow ? 'max-w-md' : 'max-w-md md:max-w-[1100px]'
        }`}
      >
        <header className="sticky top-0 z-10 flex items-center gap-2 bg-mint px-4 py-3 shadow-sm md:mt-4 md:rounded-card md:px-6">
          {back && (
            <Link
              to={back}
              className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-btn text-h2 text-primary hover:bg-mint-strong"
              aria-label="Kembali"
            >
              ←
            </Link>
          )}
          <h1 className="flex-1 truncate text-h2">{title}</h1>
          {actions}
        </header>
        <main className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-4 md:px-6 md:pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Hiasan latar pastel (diam). Hanya tampil di layar lebar, di luar kolom isi. */
function BackgroundDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 hidden overflow-hidden md:block">
      <svg className="absolute -left-16 top-24 h-64 w-64 opacity-60" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="90" className="fill-lemon" />
        <path d="M40 150 L160 150 L160 60 Z" className="fill-mint-strong" opacity="0.7" />
      </svg>
      <svg className="absolute -right-10 bottom-10 h-72 w-72 opacity-60" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="95" className="fill-mint" />
        <path
          d="M30 160 L170 40"
          className="stroke-mint-strong"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="170" cy="40" r="12" className="fill-lemon-strong" />
      </svg>
      <svg className="absolute right-[12%] top-10 h-20 w-20 opacity-70" viewBox="0 0 40 40">
        <path
          d="M20 3 l4.5 9.2 10 1.5 -7.3 7.1 1.8 10 -9 -4.8 -9 4.8 1.8 -10 -7.3 -7.1 10 -1.5z"
          className="fill-lemon-strong"
        />
      </svg>
      <svg className="absolute bottom-24 left-[8%] h-16 w-16 opacity-60" viewBox="0 0 40 40">
        <rect x="6" y="6" width="28" height="28" rx="6" className="fill-lemon" />
      </svg>
    </div>
  );
}

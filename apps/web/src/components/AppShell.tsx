// Kerangka layar: kolom potret (maks. 448 px) di HP maupun di komputer lab.
// Aplikasi sepenuhnya offline, jadi tidak ada lencana status jaringan (mengurangi beban ekstrinsik).
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  title: string;
  back?: string;
  children: ReactNode;
  actions?: ReactNode;
  /** Layar guru/peneliti boleh lebih lebar. */
  wide?: boolean;
}

export function AppShell({ title, back, children, actions, wide = false }: Props) {
  return (
    <div className={`mx-auto flex min-h-screen flex-col bg-bg ${wide ? 'max-w-4xl' : 'max-w-md'}`}>
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-mint px-4 py-3 shadow-sm">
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
      <main className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-4">{children}</main>
    </div>
  );
}

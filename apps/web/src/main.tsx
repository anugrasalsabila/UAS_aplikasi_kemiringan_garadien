import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// HashRouter: alamat berbentuk "#/m1/…" sehingga berjalan di APK, di berkas lokal (lab), dan di web.
import { HashRouter } from 'react-router-dom';
// Huruf dibundel di dalam aplikasi (tanpa internet).
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import { App } from './App';
import { initAudioUnlock } from './audio/sfx';
import { startAutoSync } from './cloud/sync';
import { initBackup } from './offline/backup';
import './styles/index.css';

// Cadangan otomatis & pemulihan dijalankan SEBELUM aplikasi tampil,
// sehingga jawaban yang hilang dari penyimpanan utama sudah kembali saat siswa membuka aplikasi.
// Suara baru boleh berbunyi setelah sentuhan pertama siswa.
initAudioUnlock();

initBackup()
  .then(({ restored }) => {
    if (restored) {
      try {
        window.sessionStorage.setItem('gk:restored', '1');
      } catch {
        /* abaikan */
      }
    }
  })
  .catch(() => undefined)
  .finally(() => {
    // Unggah ke Supabase bila guru sudah mengaturnya (diam saja bila belum).
    startAutoSync();
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <HashRouter>
          <App />
        </HashRouter>
      </StrictMode>,
    );
  });

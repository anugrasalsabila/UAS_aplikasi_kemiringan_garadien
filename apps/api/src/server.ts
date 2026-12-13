// Server laptop guru: `pnpm tutor:server`. HP siswa di Wi‑Fi yang sama memakai alamat IP laptop.
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app';
import { tutorStatus } from './tutor/core';

// Baca apps/api/.env (API KEY tetap di laptop, tidak ikut Git).
try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  /* .env belum dibuat — Asisten AI akan melapor "belum diatur" */
}

const port = Number(process.env.PORT ?? 3000);
const env = process.env;
const app = buildApp({
  corsOrigin: env.CORS_ORIGIN,
  env,
  ratePerMinute: Number(env.TUTOR_RATE_PER_MIN ?? 60),
});

function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => `http://${a!.address}:${port}`);
}

app
  .listen({ port, host: '0.0.0.0' })
  .then(() => {
    const s = tutorStatus(env);
    console.log(`\nServer GRADIKA berjalan di http://localhost:${port}`);
    console.log(
      s.configured
        ? `Asisten AI: SIAP — penyedia ${s.provider}, model ${s.model}`
        : 'Asisten AI: BELUM DIATUR — isi API KEY di apps/api/.env (lihat deployment.md §6)',
    );
    const lan = lanAddresses();
    if (lan.length) {
      console.log('\nAlamat untuk diisi di aplikasi (Halaman guru → Asisten AI):');
      for (const a of lan) console.log(`  ${a}`);
    }
    console.log('\nBiarkan jendela ini terbuka selama pelajaran. Tekan Ctrl+C untuk berhenti.\n');
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

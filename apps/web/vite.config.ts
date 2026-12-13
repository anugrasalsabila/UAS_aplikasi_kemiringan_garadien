import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Mode build:
 * - (bawaan) `web`  : PWA untuk dibuka lewat internet / localhost.
 * - `app`           : untuk APK Android (Capacitor) — semua berkas di dalam APK, tanpa Service Worker.
 * - `lab`           : SATU berkas HTML (GRADIKA-lab.html) untuk komputer lab, dibuka langsung tanpa internet.
 */
export default defineConfig(({ mode }) => ({
  // Jalur relatif agar bisa dibuka dari APK maupun dari berkas lokal.
  base: './',
  plugins: [
    react(),
    ...(mode === 'lab' ? [viteSingleFile()] : []),
    ...(mode === 'web'
      ? [
          VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png'],
            manifest: {
              name: 'GRADIKA — Belajar Kemiringan Garis',
              short_name: 'GRADIKA',
              description: 'Belajar kemiringan garis langkah demi langkah.',
              lang: 'id',
              theme_color: '#2F6B4F',
              background_color: '#F4FAF2',
              display: 'standalone',
              orientation: 'portrait',
              start_url: './',
              // Ikon sama dengan ikon adaptif APK (android/.../drawable/ic_gradika_foreground.xml
              // di atas latar #DCF2E1), sehingga ikon di layar utama HP tidak berbeda.
              icons: [
                { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
              ],
            },
            workbox: { globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'] },
          }),
        ]
      : []),
  ],
  build: {
    // Ponsel lama: WebView Chrome 61+ (Android 5 ke atas yang WebView-nya pernah diperbarui).
    target: 'es2017',
    cssTarget: 'chrome61',
    outDir: mode === 'lab' ? 'dist-lab' : mode === 'app' ? 'dist-app' : 'dist',
    // Berkas kecil = hemat RAM & penyimpanan.
    assetsInlineLimit: mode === 'lab' ? 100_000_000 : 4096,
  },
  server: { port: 5173 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}));

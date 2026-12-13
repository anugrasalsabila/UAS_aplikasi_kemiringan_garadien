// Narasi (text-to-speech) Bahasa Indonesia, hanya saat siswa menekan tombol 🔊 (tidak otomatis).
// - APK Android: plugin @capacitor-community/text-to-speech (suara bawaan HP, bisa offline).
//   WebView Android tidak menyediakan Web Speech API, jadi plugin ini diperlukan.
// - Browser / versi lab: Web Speech API (window.speechSynthesis).
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { speechRatePref, volumePref } from '../prefs';
import { audioUnlocked } from './sfx';

export type SpeakResult = 'ok' | 'tidak-didukung' | 'tanpa-suara-indonesia' | 'gagal';

export const SPEAK_NOTICE: Record<Exclude<SpeakResult, 'ok'>, string> = {
  'tidak-didukung':
    'Perangkat ini belum bisa membacakan teks. Kamu tetap bisa membaca tulisannya, ya.',
  'tanpa-suara-indonesia':
    'Suara Bahasa Indonesia belum terpasang di perangkat ini. Minta bantuan guru untuk memasangnya.',
  gagal: 'Suara belum bisa diputar. Coba ketuk sekali lagi.',
};

const SUB: Record<string, string> = { '₁': ' satu', '₂': ' dua' };

/** Ubah teks matematika agar terbaca wajar (fungsi murni, diuji). */
export function toSpeech(text: string): string {
  return (
    text
      .replace(/Δ\s*y/g, 'delta y')
      .replace(/Δ\s*x/g, 'delta x')
      .replace(/[₁₂]/g, (c) => SUB[c] ?? c)
      .replace(/●/g, 'titik bulat')
      .replace(/■/g, 'titik kotak')
      // minus di antara dua suku (berspasi) = "dikurangi"; menempel pada angka = "minus"
      .replace(/\s[−–-]\s/g, ' dikurangi ')
      .replace(/[−–-](?=\s*[\d(])/g, 'minus ')
      .replace(/\s*\/\s*/g, ' per ')
      .replace(/\s*=\s*/g, ' sama dengan ')
      .replace(/\s*×\s*/g, ' kali ')
      .replace(/→/g, ', jadi ')
      .replace(/[()]/g, ' ')
      .replace(/[✓✔⚠💬🔊💾📤←]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

let webVoice: SpeechSynthesisVoice | null | undefined;

function hasWebSpeech(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Suara id-ID di peramban. Daftar suara kadang dimuat terlambat, jadi ditunggu sebentar. */
async function findWebVoice(): Promise<SpeechSynthesisVoice | null> {
  if (webVoice !== undefined) return webVoice;
  const pick = () =>
    window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('id')) ?? null;
  let v = pick();
  if (!v && window.speechSynthesis.getVoices().length === 0) {
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      window.speechSynthesis.addEventListener?.('voiceschanged', done, { once: true });
      window.setTimeout(done, 1200);
    });
    v = pick();
  }
  webVoice = v;
  return v;
}

/** Cek kesiapan narasi (untuk pemberitahuan di Pengaturan). */
export async function speechStatus(): Promise<SpeakResult> {
  try {
    if (Capacitor.isNativePlatform()) {
      const { supported } = await TextToSpeech.isLanguageSupported({ lang: 'id-ID' });
      return supported ? 'ok' : 'tanpa-suara-indonesia';
    }
    if (!hasWebSpeech()) return 'tidak-didukung';
    return (await findWebVoice()) ? 'ok' : 'tanpa-suara-indonesia';
  } catch {
    return 'tidak-didukung';
  }
}

export async function speak(text: string): Promise<SpeakResult> {
  const spoken = toSpeech(text);
  if (!spoken) return 'gagal';
  if (!audioUnlocked()) return 'gagal';
  try {
    if (Capacitor.isNativePlatform()) {
      const { supported } = await TextToSpeech.isLanguageSupported({ lang: 'id-ID' });
      if (!supported) return 'tanpa-suara-indonesia';
      await TextToSpeech.stop().catch(() => undefined);
      // Tidak ditunggu sampai selesai: tombol langsung siap ditekan lagi.
      TextToSpeech.speak({
        text: spoken,
        lang: 'id-ID',
        rate: speechRatePref(),
        volume: volumePref(),
        category: 'ambient',
      }).catch(() => undefined);
      return 'ok';
    }
    if (!hasWebSpeech()) return 'tidak-didukung';
    const voice = await findWebVoice();
    if (!voice) return 'tanpa-suara-indonesia';
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(spoken);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = speechRatePref();
    u.volume = volumePref();
    window.speechSynthesis.speak(u);
    return 'ok';
  } catch {
    return 'gagal';
  }
}

export function stopSpeaking() {
  try {
    if (Capacitor.isNativePlatform()) TextToSpeech.stop().catch(() => undefined);
    else if (hasWebSpeech()) window.speechSynthesis.cancel();
  } catch {
    /* abaikan */
  }
}

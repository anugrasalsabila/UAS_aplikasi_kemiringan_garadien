// Efek suara singkat (≤ 0,5 detik) dibuat langsung dengan Web Audio — tanpa berkas suara,
// tanpa musik latar (agents.md §2.7, keputusan 27 Nov 2026).
// Suara TIDAK diputar sebelum interaksi pertama siswa (sentuh/klik/tombol keyboard).
import { sfxPref, volumePref } from '../prefs';

let ctx: AudioContext | null = null;
let unlocked = false;

function getCtx(): AudioContext | null {
  if (ctx) return ctx;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const C = w.AudioContext ?? w.webkitAudioContext;
  if (!C) return null;
  try {
    ctx = new C();
  } catch {
    return null;
  }
  return ctx;
}

const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'keydown'];

/** Dipanggil sekali saat aplikasi dibuka. Suara baru "terbuka" setelah sentuhan pertama. */
export function initAudioUnlock() {
  const unlock = () => {
    unlocked = true;
    const c = getCtx();
    if (c && c.state === 'suspended') c.resume().catch(() => undefined);
    UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, unlock, true));
  };
  UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, unlock, true));
}

export function audioUnlocked(): boolean {
  return unlocked;
}

export type Sfx = 'benar' | 'salah' | 'selesai';

interface Note {
  f: number;
  t: number;
  d: number;
  type: OscillatorType;
}

// Nada lembut. "Salah" sengaja rendah & pelan agar tidak terasa menghukum.
const NOTES: Record<Sfx, Note[]> = {
  benar: [
    { f: 659, t: 0, d: 0.12, type: 'sine' },
    { f: 880, t: 0.1, d: 0.2, type: 'sine' },
  ],
  salah: [
    { f: 392, t: 0, d: 0.14, type: 'triangle' },
    { f: 330, t: 0.13, d: 0.22, type: 'triangle' },
  ],
  selesai: [
    { f: 523, t: 0, d: 0.12, type: 'sine' },
    { f: 659, t: 0.11, d: 0.12, type: 'sine' },
    { f: 784, t: 0.22, d: 0.28, type: 'sine' },
  ],
};

/** Putar efek suara. `force` dipakai tombol "Coba suara" di Pengaturan. Mengembalikan false bila tidak berbunyi. */
export function playSfx(kind: Sfx, force = false): boolean {
  if (!unlocked || (!force && !sfxPref())) return false;
  const c = getCtx();
  if (!c) return false;
  const peak = Math.max(0.0002, volumePref() * 0.25);
  const now = c.currentTime;
  try {
    for (const n of NOTES[kind]) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = n.type;
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(peak, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    }
    return true;
  } catch {
    return false;
  }
}

/** Apakah perangkat punya Web Audio sama sekali. */
export function sfxSupported(): boolean {
  const w = window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown };
  return Boolean(w.AudioContext ?? w.webkitAudioContext);
}

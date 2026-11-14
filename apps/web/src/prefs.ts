// Preferensi kecil per perangkat (localStorage). Dibungkus try/catch: bila penyimpanan diblokir,
// aplikasi tetap berjalan dengan nilai bawaan.

const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* abaikan */
  }
};

/** "Kurangi gerak" (design.md §2.4): pilihan di Pengaturan, atau pengaturan sistem. */
export function reduceMotionPref(): boolean {
  return read('gk:reduceMotion') === '1';
}
export function setReduceMotionPref(on: boolean) {
  write('gk:reduceMotion', on ? '1' : '0');
}

/** F-10: modul terbuka berurutan; guru/peneliti dapat membuka semua (mode uji coba). */
export function unlockAllPref(): boolean {
  return read('gk:unlockAll') === '1';
}
export function setUnlockAllPref(on: boolean) {
  write('gk:unlockAll', on ? '1' : '0');
}

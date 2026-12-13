// Ekspor berkas (jawaban tes, catatan belajar, CSV penelitian).
// - Di APK Android: simpan ke penyimpanan aplikasi lalu buka lembar "Bagikan"
//   (WhatsApp, Bluetooth, Google Drive, dll.). Tidak butuh izin penyimpanan.
// - Di browser HP (versi link): lembar "Bagikan" yang sama lewat Web Share API, agar sama dengan APK.
//   Bila tidak didukung (Chrome lama), unduh biasa.
// - Di browser komputer / komputer lab: unduh biasa ke folder Unduhan.
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const isMobileBrowser = () =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

/** true = sudah ditangani (dibagikan atau dibatalkan siswa); false = pakai unduhan biasa. */
async function webShare(filename: string, content: string, type: string): Promise<boolean> {
  const nav = navigator as Navigator & {
    canShare?: (d: { files: File[] }) => boolean;
    share?: (d: { files: File[]; title?: string }) => Promise<void>;
  };
  if (!isMobileBrowser() || typeof File === 'undefined' || !nav.share || !nav.canShare)
    return false;
  let file: File;
  try {
    // Android tidak selalu mengenal application/json di lembar Bagikan; text/plain paling aman.
    file = new File([content], filename, {
      type: type === 'text/csv' ? 'text/csv' : 'text/plain',
    });
    if (!nav.canShare({ files: [file] })) return false;
  } catch {
    return false;
  }
  try {
    await nav.share({ files: [file], title: filename });
    return true;
  } catch (e) {
    // Siswa menutup lembar Bagikan → sama seperti APK: tidak terjadi apa-apa.
    if ((e as { name?: string }).name === 'AbortError') return true;
    return false;
  }
}

export async function downloadFile(
  filename: string,
  content: string,
  type = 'application/json',
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: filename, dialogTitle: 'Kirim berkas ke guru', files: [uri] });
    return;
  }
  if (await webShare(filename, content, type)) return;
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

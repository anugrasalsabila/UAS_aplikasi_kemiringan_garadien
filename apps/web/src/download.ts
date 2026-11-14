// Ekspor berkas (jawaban tes, catatan belajar, CSV penelitian).
// - Di APK Android: simpan ke penyimpanan aplikasi lalu buka lembar "Bagikan"
//   (WhatsApp, Bluetooth, Google Drive, dll.). Tidak butuh izin penyimpanan.
// - Di browser / komputer lab: unduh biasa ke folder Unduhan.
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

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

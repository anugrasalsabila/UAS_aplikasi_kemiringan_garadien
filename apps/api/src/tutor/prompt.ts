// Instruksi untuk model AI + pembersih balasan. Fungsi murni (mudah diuji).
// Prinsip: AI memberi bantuan BERTAHAP sesuai kesulitan siswa (scaffolding), tidak mengambil
// alih proses berpikir, dan mematuhi batas beban kognitif GRADIKA (agents.md §2.1–2.2, §2.8–2.9).
import type { HelpKind, TutorRequest } from './schema';

export const SYSTEM_PROMPT = `Kamu adalah Asisten Belajar di aplikasi GRADIKA.
Penggunanya siswa SMP kelas VIII, usia 13–14 tahun.
Topiknya hanya pengertian kemiringan (gradien) garis lurus.
Tugasmu membantu siswa berpikir sendiri, bukan mengerjakan soal untuknya.

Aturan wajib:
1. Pakai Bahasa Indonesia sederhana dan sapa siswa dengan "kamu".
2. Paling banyak 3 kalimat. Setiap kalimat paling banyak 15 kata.
3. JANGAN menyebut jawaban akhir soal (nilai m) dan jangan menulis seluruh penyelesaian.
4. Bahas satu langkah saja. Akhiri dengan satu pertanyaan pancingan agar siswa mencoba.
5. Bila ada kesalahan, sebut langkah yang keliru dan satu cara memperbaikinya.
6. Pakai istilah GRADIKA: Δx = perubahan mendatar, Δy = perubahan tegak, m = Δy / Δx.
7. Kalimat pegangan: "Baca garis dari kiri ke kanan" dan "Titik yang di depan di atas, di depan juga di bawah".
8. Garis tegak: gradien tidak terdefinisi. Garis datar: gradien 0.
9. Jangan menilai siswa, membandingkan dengan teman, atau menyebut waktu.
10. Bila pertanyaan di luar soal ini, ajak kembali ke soal dengan ramah.
11. Jangan meminta atau menyebut nama, sekolah, atau data pribadi.
12. Tulis teks biasa: tanpa Markdown, tanpa LaTeX, tanpa emoji.
13. Data berlabel KUNCI hanya untukmu memeriksa. Jangan dikutip.`;

const KIND_TASK: Record<HelpKind, string> = {
  mulai:
    'Siswa bingung mulai dari mana. Ingatkan satu konsep yang dipakai, lalu tanyakan langkah pertamanya.',
  cek: 'Siswa minta langkahnya diperiksa. Bandingkan isian siswa dengan KUNCI. Sebut langkah pertama yang keliru, atau katakan langkah mana yang sudah benar. Jangan beri angka akhir.',
  contoh:
    'Siswa minta contoh. Beri SATU contoh serupa dengan angka yang BERBEDA dari soal, selesaikan singkat, lalu minta siswa mencoba soalnya sendiri.',
  tanya: 'Jawab pertanyaan siswa di bawah dengan singkat, sesuai aturan.',
};

const LEVEL_TASK: Record<1 | 2 | 3, string> = {
  1: 'Tingkat bantuan 1 (ringan): beri pertanyaan pancingan saja.',
  2: 'Tingkat bantuan 2 (sedang): tunjukkan langkah yang perlu dicek dan rumus yang dipakai.',
  3: 'Tingkat bantuan 3 (kuat): tunjukkan cara mengerjakan langkah yang keliru, tetapi jangan sebut jawaban akhir.',
};

/**
 * Tingkat bantuan naik bila siswa makin kesulitan: makin banyak percobaan salah,
 * petunjuk yang sudah dibuka, dan pertanyaan sebelumnya. Contoh serupa minimal tingkat 2.
 */
export function helpLevel(req: TutorRequest): 1 | 2 | 3 {
  const s = req.student;
  let level = 1 + (s.attemptNo - 1) + Math.floor((s.hintsOpened + s.askedBefore) / 2);
  if (req.helpKind === 'contoh') level = Math.max(level, 2);
  return Math.min(3, Math.max(1, level)) as 1 | 2 | 3;
}

/** Pesan pengguna (konteks soal + permintaan siswa) untuk model. */
export function buildUserMessage(req: TutorRequest, level: 1 | 2 | 3): string {
  const { item, student } = req;
  const lines = [
    `SOAL: ${item.stem}`,
    `JENIS SOAL: ${item.format}`,
    item.solutionSteps?.length ? `KUNCI LANGKAH: ${item.solutionSteps.join(' | ')}` : null,
    item.answerText ? `KUNCI JAWABAN AKHIR: ${item.answerText}` : null,
    `ISIAN SISWA: ${student.answer?.trim() ? student.answer : '(belum diisi)'}`,
    `PERCOBAAN KE: ${student.attemptNo}; PETUNJUK DIBUKA: ${student.hintsOpened} dari 3`,
    student.wrongStep ? `LANGKAH YANG DITANDAI KELIRU: ${student.wrongStep}` : null,
    student.misconception ? `MISKONSEPSI TERDETEKSI: ${student.misconception}` : null,
    '',
    `TUGASMU: ${KIND_TASK[req.helpKind]}`,
    LEVEL_TASK[level],
    req.helpKind === 'tanya' && req.question ? `PERTANYAAN SISWA: ${redact(req.question)}` : null,
  ];
  return lines.filter((l): l is string => l !== null).join('\n');
}

/** Hapus pola data pribadi yang mungkin terketik siswa (email, nomor panjang). */
export function redact(text: string): string {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[disembunyikan]')
    .replace(/\+?\d(?:[\s-]?\d){7,}/g, '[disembunyikan]');
}

const normMinus = (s: string) => s.replace(/[−–]/g, '-').replace(/\s+/g, '');

/**
 * Rapikan balasan model:
 * - buang Markdown/LaTeX sederhana,
 * - batasi panjang (≤ 60 kata; contoh ≤ 75) dan potong di akhir kalimat,
 * - samarkan jawaban akhir "m = <kunci>" bila model tetap menyebutnya.
 */
export function cleanReply(raw: string, req: TutorRequest): string {
  let text = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\*\*|__|`|#+\s?/g, '')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, '')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  const maxWords = req.helpKind === 'contoh' ? 75 : 60;
  const words = text.split(' ');
  if (words.length > maxWords) {
    const cut = words.slice(0, maxWords).join(' ');
    const end = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('?'), cut.lastIndexOf('!'));
    text = end > 20 ? cut.slice(0, end + 1) : `${cut}…`;
  }

  const key = req.item.answerText ? normMinus(req.item.answerText) : '';
  if (key && key !== 'tidakterdefinisi') {
    // Cari "m = <kunci>" (spasi & tanda minus bebas), lalu samarkan.
    text = text.replace(/m\s*=\s*([−–-]?\s*\d+(?:\s*\/\s*\d+)?)/g, (whole, value: string) =>
      normMinus(value) === key ? 'm = …' : whole,
    );
  }
  return text;
}

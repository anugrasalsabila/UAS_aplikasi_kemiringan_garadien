// Bentuk permintaan Asisten AI (api.md §5.8).
// `.strict()` di setiap objek: medan lain (mis. nama, kelas, absen) DITOLAK — identitas siswa
// tidak pernah boleh sampai ke penyedia AI (agents.md §2.11, privacy.md §7).
import { z } from 'zod';

/** Jenis bantuan yang dipilih siswa. */
export const HELP_KINDS = ['mulai', 'cek', 'contoh', 'tanya'] as const;
export type HelpKind = (typeof HELP_KINDS)[number];

export const tutorRequestSchema = z
  .object({
    helpKind: z.enum(HELP_KINDS),
    /** Pertanyaan bebas (hanya untuk helpKind "tanya"). */
    question: z.string().trim().max(200).optional(),
    item: z
      .object({
        id: z.string().max(40),
        format: z.string().max(30),
        stem: z.string().max(400),
        solutionSteps: z.array(z.string().max(160)).max(6).optional(),
        /** Kunci jawaban akhir (mis. "−2", "1/2", "tidak terdefinisi"). Tidak boleh disebut AI. */
        answerText: z.string().max(40).optional(),
      })
      .strict(),
    student: z
      .object({
        /** Isian siswa saat ini, mis. "Δy = 6, Δx = 3, m = 2". */
        answer: z.string().max(200).optional(),
        attemptNo: z.number().int().min(1).max(10),
        hintsOpened: z.number().int().min(0).max(3),
        /** Umpan balik miskonsepsi yang sudah terdeteksi penilai (bila ada). */
        misconception: z.string().max(300).optional(),
        /** Langkah yang ditandai keliru oleh penilai (bila ada). */
        wrongStep: z.string().max(160).optional(),
        /** Berapa kali siswa sudah bertanya pada soal ini. */
        askedBefore: z.number().int().min(0).max(10),
      })
      .strict(),
    history: z
      .array(z.object({ role: z.enum(['siswa', 'asisten']), text: z.string().max(400) }).strict())
      .max(6)
      .default([]),
  })
  .strict();

export type TutorRequest = z.infer<typeof tutorRequestSchema>;

export type TutorErrorCode =
  'not_configured' | 'invalid' | 'forbidden' | 'busy' | 'bad_key' | 'upstream';

export type TutorResponse =
  | { ok: true; reply: string; provider: string; level: 1 | 2 | 3 }
  | { ok: false; code: TutorErrorCode; message: string };

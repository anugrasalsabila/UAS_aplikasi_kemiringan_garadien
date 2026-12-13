// Sumber tunggal tipe bersama (agents.md §4). Kontrak event mengikuti api.md §6.

export type Point = readonly [number, number];

export type LiteracyProcess = 'reason' | 'formulate' | 'employ' | 'interpret';

/** Tahap bimbingan per konsep (architecture.md §6.1). */
export type Stage = 'WE' | 'F1' | 'F2' | 'P' | 'LT';

export type MisconceptionId =
  | 'swap-dx-dy'
  | 'inconsistent-order'
  | 'neg-subtraction'
  | 'sign-direction'
  | 'compare-dy-only'
  | 'zero-undefined-swap'
  | 'swap-xy'
  | 'coordinate-sign'
  | 'subtract-as-add';

export interface Misconception {
  id: MisconceptionId;
  label: string;
  /** Umpan balik untuk siswa: sebut langkah yang dicek (aturan 8). */
  feedback: string;
  /** Satu langkah perbaikan. */
  fix: string;
  findings: string[];
}

/** Kelompok tanda gradien (M2, TW-3). */
export type SignBin = 'positive' | 'negative' | 'zero' | 'undefined';

// ---------------------------------------------------------------- Langkah materi

export interface ExplainStep {
  type: 'explain';
  id: string;
  text: string;
}

export interface AnimationStep {
  type: 'animation';
  id: string;
  /** Garis yang dianimasikan; titik dibaca dari kiri ke kanan. */
  line: { p1: Point; p2: Point };
  text: string;
  /** Tanda yang muncul di samping penanda. */
  sign: '+' | '−' | '0' | 'tidak terdefinisi';
}

/** Apa yang "tumbuh"/disorot di grafik saat sebuah baris contoh dibuka. */
export type Reveal = 'points' | 'dx' | 'dy' | 'all';

export interface WorkedExampleStep {
  type: 'worked_example';
  id: string;
  points: { p1: Point; p2: Point };
  lines: string[];
  /** Opsional: satu nilai per baris. Bila ada, grafik dianimasikan per baris. */
  reveal?: Reveal[];
  /** Sembunyikan angka koordinat (soal membaca grafik). */
  hideCoordinates?: boolean;
  /** Nama titik di grafik; bawaan ● dan ■. */
  labels?: [string, string];
  /** Mode titik (M0): tanpa garis, tanpa label Δ — hanya gerak kanan/kiri lalu atas/bawah. */
  pointMode?: boolean;
}

export interface FadedBlank {
  /** Jawaban yang diharapkan, diurai seperti isian siswa (mis. "-6", "-3/2"). */
  answer: string;
  /** Umpan balik bila isian keliru: sebut apa yang perlu dicek (aturan 8). */
  feedback: string;
}

export interface FadedExampleStep {
  type: 'faded_example';
  id: string;
  points: { p1: Point; p2: Point };
  /** Baris contoh; `{{blank}}` menandai kotak isian. */
  lines: string[];
  blanks: FadedBlank[];
  hideCoordinates?: boolean;
}

export interface ExploreStep {
  type: 'explore';
  id: string;
  /** Garis tetap; titik digeser tetapi selalu menempel pada garis. */
  line: { p1: Point; p2: Point };
  text: string;
}

/** Contoh pengurangan bilangan bulat di garis bilangan (M0-S3). Menghitung a − b. */
export interface NumberLineStep {
  type: 'number_line';
  id: string;
  a: number;
  b: number;
  /** Tiga baris: titik awal → arah lompatan → hasil. */
  lines: [string, string, string];
}

// ---------------------------------------------------------------- Soal latihan

export interface SignLine {
  id: string;
  p1: Point;
  p2: Point;
}

export interface PracticeItem {
  type: 'practice';
  id: string;
  /**
   * `graph` = membaca gradien dari grafik (M3); `two_point` = dari dua titik (M4);
   * `classify_sign` = kelompokkan tanda (M2); `drag_point` = letakkan titik (M0);
   * `integer` = hitung pengurangan bilangan bulat (M0).
   */
  format:
    | 'two_point'
    | 'graph'
    | 'classify_sign'
    | 'drag_point'
    | 'integer'
    | 'choice'
    | 'compare_steepness';
  stem: string;
  /** compare_steepness (M1): dua ruas garis a & b; siswa memilih yang lebih curam + alasannya. */
  compare?: { lines: [SignLine, SignLine]; reasons: ChoiceOption[] };
  points?: { p1: Point; p2: Point };
  labels?: [string, string];
  /** Gradien kunci (two_point/graph). `null` = tidak terdefinisi. */
  answer?: { num: number; den: number } | null;
  /** drag_point: titik yang harus ditempatkan. */
  target?: Point;
  /** integer: hitung a − b. */
  operands?: [number, number];
  /** classify_sign: garis yang dikelompokkan (wajib garis baru, agents.md §6.8). */
  lines?: SignLine[];
  solutionSteps?: string[];
  hints: [string, string, string];
  misconceptions: MisconceptionId[];
  literacyProcess: LiteracyProcess;
}

// ---------------------------------------------------------------- Tugas literasi (M5)

export interface ChoiceOption {
  text: string;
  correct: boolean;
  /** Wajib untuk opsi salah: sebut apa yang perlu dicek. */
  feedback?: string;
}

export interface ChoiceQuestion {
  prompt: string;
  options: ChoiceOption[];
}

/**
 * Benda 3D (proyeksi miring/oblique): sisi depan digambar tegak lurus pandangan sehingga
 * perbandingan naik : mendatar tetap BENAR, kedalaman hanya memberi kesan 3D.
 */
export type Object3D = 'wedge' | 'slide' | 'roof' | 'stairs' | 'cable';

export type ContextFigure =
  | {
      kind: 'triangle';
      /** Bentuk benda 3D; bawaan `wedge` (bidang miring naik ke kanan). */
      object?: Object3D;
      /** Nama benda pada sisi miring, mis. "ramp". */
      name: string;
      rise: number;
      run: number;
      /** Label sisi tegak/mendatar; kosongkan bila siswa harus menghitung sendiri. */
      riseLabel?: string;
      runLabel?: string;
      /** Nama titik ujung bawah-kiri & ujung lain (mis. ["P", "Q"]) untuk soal koordinat. */
      pointLabels?: [string, string];
      /** Tangga: rise/run adalah ukuran SATU anak tangga (segitiga Δ di anak tangga pertama). */
      oneStep?: boolean;
    }
  | {
      kind: 'two_points';
      xLabel: string;
      yLabel: string;
      p1: Point;
      p2: Point;
      p1Label: string;
      p2Label: string;
    };

export interface LiteracyFact {
  id: string;
  text: string;
  /** Apakah informasi ini dibutuhkan untuk menyelesaikan masalah. */
  relevant: boolean;
}

export interface LiteracyTask {
  type: 'literacy_task';
  id: string;
  title: string;
  context: 'personal' | 'occupational' | 'societal' | 'scientific';
  literacyProcess: LiteracyProcess;
  figure: ContextFigure;
  /** Cerita dipotong per kalimat (≤ 15 kata per kalimat). */
  story: string[];
  /** Tahap 1 Pahami: pilih informasi penting. */
  facts: LiteracyFact[];
  /** Tahap 2 Rumuskan. */
  formulate: ChoiceQuestion;
  /** Tahap 3 Hitung. */
  employ: { prompt: string; answer: string; unit?: string; feedback: string; hint: string };
  /** Tahap 4 Tafsirkan. */
  interpret: ChoiceQuestion;
}

export type Step =
  | ExplainStep
  | AnimationStep
  | WorkedExampleStep
  | FadedExampleStep
  | ExploreStep
  | NumberLineStep
  | PracticeItem
  | LiteracyTask
  | FreeExploreStep;

/** M1: geser dua titik bebas, lihat Δy, Δx, dan m berubah (F-12, TW-4). */
export interface FreeExploreStep {
  type: 'free_explore';
  id: string;
  start: { p1: Point; p2: Point };
  text: string;
}

// ---------------------------------------------------------------- Tes literasi (pretest/posttest)

export type TestKind = 'pretest' | 'posttest';

/** Satu isian bernilai 1 poin. Tahap bernilai 2 berisi 2 isian (skor parsial tetap terjaga). */
export interface TestPart {
  /** Unik di seluruh tes, mis. "PRE-1.T2a". */
  id: string;
  prompt: string;
  kind: 'choice' | 'number';
  /** choice: pilihan jawaban & indeks yang benar. */
  options?: string[];
  correct?: number;
  /** number: kunci (diurai seperti isian siswa: "−3/4", "3000", "1/12"). */
  answer?: string;
  unit?: string;
  /** Pembahasan yang ditampilkan setelah Tes Akhir dikumpulkan. */
  explanation: string;
}

export interface RubricStage {
  /** Kunci jawaban tahap ini (ringkasan untuk guru/validator). */
  key: string;
  maxScore: number;
  /** Isian siswa untuk tahap ini; jumlahnya = maxScore. */
  parts: TestPart[];
}

export interface AssessmentItem {
  id: string;
  /** Indikator kisi-kisi; urutan Reasoning → Formulating → Employing → Interpreting. */
  literacyProcess: LiteracyProcess;
  indicator: string;
  title: string;
  /** Paragraf cerita soal. */
  stem: string[];
  question: string;
  rubric: RubricStage[];
  /** Pasangan soal paralel di tes lain (pretest ↔ posttest). */
  parallelOf?: string;
  /** Gambar konteks 3D (opsional). */
  figure?: ContextFigure;
}

export interface Assessment {
  kind: TestKind;
  title: string;
  instructions: string[];
  items: AssessmentItem[];
}

/**
 * Data diri siswa (keputusan pemilik proyek, 14 Nov 2026). Hanya untuk guru;
 * ekspor penelitian tetap anonim memakai `researchCode`.
 */
export interface StudentProfile {
  name: string;
  className: string;
  absen: number;
  researchCode: string;
}

/** Berkas jawaban tes yang diunduh siswa dan diimpor peneliti (sebelum server tersedia). */
export interface AssessmentSubmission {
  format: 'gradika-tes-v2';
  kind: TestKind;
  researchCode: string;
  /** Data diri siswa untuk guru (tidak ikut ekspor penelitian anonim). */
  student?: Omit<StudentProfile, 'researchCode'>;
  /** Jawaban per isian: id isian (mis. "PRE-1.T2a") → teks/angka, atau indeks pilihan sebagai teks. */
  answers: Record<string, string>;
  /** Rating beban Paas 1–9 per soal. */
  loadRatings: Record<string, number>;
  startedAt: string;
  submittedAt: string;
}

export interface Segment {
  id: string;
  concept: string;
  title: string;
  steps: Step[];
}

export interface Module {
  id: string;
  title: string;
  prerequisites: string[];
  segments: Segment[];
}

export interface ModuleSummary {
  id: string;
  title: string;
  summary: string;
  findings: string[];
  available: boolean;
}

// ---------------------------------------------------------------- Event (api.md §6)

export type EventType =
  | 'segment_started'
  | 'step_viewed'
  | 'playback_control'
  | 'self_explain_answered'
  | 'hint_opened'
  | 'recall_card_opened'
  | 'attempt_submitted'
  | 'load_rated'
  | 'stage_changed'
  | 'literacy_phase_completed'
  | 'segment_completed'
  | 'module_completed'
  // Asisten AI (api.md §6): hanya jenis bantuan & hasil, bukan teks pertanyaan.
  | 'tutor_opened'
  | 'tutor_requested'
  | 'tutor_responded'
  // Permainan matematika (api.md §6)
  | 'game_round_completed'
  | 'game_completed';

export interface AppEvent {
  clientEventId: string;
  type: EventType;
  clientTs: string;
  payload: Record<string, unknown>;
  synced: 0 | 1;
}

// ---------------------------------------------------------------- Angket (kepraktisan & beban kognitif)

export interface SurveyItem {
  id: string;
  text: string;
}

export interface SurveyAspect {
  id: string;
  label: string;
  items: SurveyItem[];
}

export type LoadType = 'IL' | 'EL' | 'GL';

export interface Survey {
  id: string;
  title: string;
  instructions: string[];
  /** Respons/kepraktisan: skala 1–4. */
  likert: { labels: [string, string, string, string]; aspects: SurveyAspect[] };
  /** Beban kognitif (Leppink dkk., 2013), skala 0–10. */
  load: {
    source: string;
    minLabel: string;
    maxLabel: string;
    items: (SurveyItem & { type: LoadType })[];
  };
}

/** Berkas angket yang dikirim siswa ke guru. */
export interface SurveySubmission {
  format: 'gradika-angket-v1';
  researchCode: string;
  student?: Omit<StudentProfile, 'researchCode'>;
  likert: Record<string, number>;
  load: Record<string, number>;
  submittedAt: string;
}

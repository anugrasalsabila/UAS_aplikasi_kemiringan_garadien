// Mesin permainan matematika (fungsi murni, agents.md §4).
// Dua permainan, masing-masing 5 ronde (aturan 10), tanpa waktu & tanpa papan peringkat (aturan 9):
// - "Tebak Tanda"      : garis baru acak → positif/negatif/nol/tidak terdefinisi (TW-3).
// - "Cocokkan Gradien" : titik A tetap, geser B sampai gradien garis AB = target (TW-2, TW-5).
import type { Point, SignBin } from '@gradika/shared';
import { equals, fraction, type Fraction, type SlopeValue } from './fraction';
import { signOf, slope } from './geometry';

export const GAME_ROUNDS = 5;
/** Titik permainan di −4 … 4 (grafik −6 … 6) agar label tidak terpotong di tepi. */
export const GAME_RANGE = 4;

export type Rng = () => number;

/** Pembangkit acak deterministik (mulberry32) — ronde dapat diulang & diuji. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(rng, 0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

// ---------------------------------------------------------------- Tebak Tanda

export interface SignRound {
  p1: Point;
  p2: Point;
  answer: SignBin;
}

const R = 4; // titik tanda di −4 … 4 agar label tidak terpotong

function lineFor(rng: Rng, bin: SignBin): [Point, Point] {
  if (bin === 'undefined') {
    const x = int(rng, -R, R);
    const dy = int(rng, 2, 5);
    const y1 = int(rng, -R, R - dy);
    return [
      [x, y1],
      [x, y1 + dy],
    ];
  }
  const dx = bin === 'zero' ? int(rng, 2, 5) : int(rng, 1, 4);
  const mag = bin === 'zero' ? 0 : int(rng, 1, 4);
  const dy = bin === 'negative' ? -mag : mag;
  const x1 = int(rng, -R, R - dx);
  const y1 = dy >= 0 ? int(rng, -R, R - dy) : int(rng, -R - dy, R);
  return [
    [x1, y1],
    [x1 + dx, y1 + dy],
  ];
}

/** 5 ronde: keempat jenis tanda pasti muncul, urutan diacak. Titik 1 selalu di kiri (dibaca kiri → kanan). */
export function signRounds(rng: Rng, n = GAME_ROUNDS): SignRound[] {
  const bins: SignBin[] = ['positive', 'negative', 'zero', 'undefined'];
  while (bins.length < n) bins.push(rng() < 0.5 ? 'positive' : 'negative');
  return shuffle(rng, bins.slice(0, n)).map((bin) => {
    const [p1, p2] = lineFor(rng, bin);
    return { p1, p2, answer: signOf(p1, p2) };
  });
}

// ---------------------------------------------------------------- Cocokkan Gradien

/** Target gradien yang "enak" dibuat di kisi −5 … 5. */
export const MATCH_TARGETS: Fraction[] = [
  { num: 1, den: 1 },
  { num: 2, den: 1 },
  { num: 3, den: 1 },
  { num: -1, den: 1 },
  { num: -2, den: 1 },
  { num: 1, den: 2 },
  { num: -1, den: 2 },
  { num: 2, den: 3 },
  { num: -2, den: 3 },
  { num: 3, den: 2 },
  { num: -3, den: 2 },
  { num: 1, den: 3 },
  { num: 0, den: 1 },
];

export interface MatchRound {
  a: Point;
  target: Fraction;
  /** Satu letak B yang benar (ditunjukkan bila 3 percobaan habis). */
  example: Point;
}

/** 5 ronde berbeda: minimal satu positif, satu negatif; urutan diacak. */
export function matchRounds(rng: Rng, n = GAME_ROUNDS): MatchRound[] {
  const pos = shuffle(
    rng,
    MATCH_TARGETS.filter((t) => t.num > 0),
  );
  const neg = shuffle(
    rng,
    MATCH_TARGETS.filter((t) => t.num < 0),
  );
  const rest = shuffle(rng, [...pos.slice(1), ...neg.slice(1), { num: 0, den: 1 }]);
  const picked = shuffle(rng, [pos[0]!, neg[0]!, ...rest.slice(0, n - 2)]);
  return picked.map((target) => {
    const dx = target.den;
    const dy = target.num;
    const ax = int(rng, -GAME_RANGE, GAME_RANGE - dx);
    const ay = int(
      rng,
      Math.max(-GAME_RANGE, -GAME_RANGE - dy),
      Math.min(GAME_RANGE, GAME_RANGE - dy),
    );
    return { a: [ax, ay], target, example: [ax + dx, ay + dy] };
  });
}

export type MatchReason =
  'same-point' | 'vertical' | 'zero-needed' | 'sign' | 'too-steep' | 'too-flat';

export type MatchResult =
  | { status: 'correct'; got: SlopeValue }
  | { status: 'wrong'; reason: MatchReason; got: SlopeValue | null };

const value = (f: Fraction) => f.num / f.den;

/** Periksa letak B. Umpan balik menyebut apa yang perlu diubah (aturan 8). */
export function checkMatch(a: Point, b: Point, target: Fraction): MatchResult {
  if (a[0] === b[0] && a[1] === b[1]) return { status: 'wrong', reason: 'same-point', got: null };
  const got = slope(a, b);
  if (got === 'undefined_slope') return { status: 'wrong', reason: 'vertical', got };
  if (equals(got, fraction(target.num, target.den))) return { status: 'correct', got };
  if (target.num === 0) return { status: 'wrong', reason: 'zero-needed', got };
  if (Math.sign(got.num) !== Math.sign(target.num)) return { status: 'wrong', reason: 'sign', got };
  return {
    status: 'wrong',
    reason: Math.abs(value(got)) > Math.abs(value(target)) ? 'too-steep' : 'too-flat',
    got,
  };
}

export const MATCH_FEEDBACK: Record<MatchReason, (t: Fraction) => string> = {
  'same-point': () => 'Titik B masih menumpuk di A. Geser B ke titik lain.',
  vertical: () => 'Garismu tegak, jadi gradiennya tidak terdefinisi. Geser B ke kanan atau kiri.',
  'zero-needed': () => 'Gradien 0 berarti garis datar. Buat Δy = 0.',
  sign: (t) =>
    t.num > 0
      ? 'Baca garis dari kiri ke kanan. Gradien positif berarti garis naik.'
      : 'Baca garis dari kiri ke kanan. Gradien negatif berarti garis turun.',
  'too-steep': () => 'Garismu terlalu curam. Kecilkan Δy atau besarkan Δx.',
  'too-flat': () => 'Garismu terlalu landai. Besarkan Δy atau kecilkan Δx.',
};

export const SIGN_LABEL: Record<SignBin, string> = {
  positive: 'Positif',
  negative: 'Negatif',
  zero: 'Nol',
  undefined: 'Tidak terdefinisi',
};

/** Alasan singkat tanda sebuah garis (dipakai di umpan balik Tebak Tanda). */
export function signReason(bin: SignBin): string {
  return {
    positive: 'Dibaca dari kiri ke kanan, garis ini naik. Jadi gradiennya positif.',
    negative: 'Dibaca dari kiri ke kanan, garis ini turun. Jadi gradiennya negatif.',
    zero: 'Garis ini datar, Δy = 0. Jadi gradiennya 0.',
    undefined: 'Garis ini tegak, Δx = 0. Jadi gradiennya tidak terdefinisi.',
  }[bin];
}

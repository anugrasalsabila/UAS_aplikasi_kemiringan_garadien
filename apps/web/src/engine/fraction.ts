// Pecahan & penguraian jawaban siswa. Fungsi murni (agents.md §4).

export interface Fraction {
  num: number;
  den: number;
}

/** Jawaban gradien: pecahan, atau `undefined_slope` untuk garis tegak. */
export type SlopeValue = Fraction | 'undefined_slope';

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function fraction(num: number, den: number): SlopeValue {
  if (den === 0) return 'undefined_slope';
  if (num === 0) return { num: 0, den: 1 };
  const g = gcd(num, den);
  const s = den < 0 ? -1 : 1;
  return { num: (s * num) / g, den: (s * den) / g };
}

export function equals(a: SlopeValue, b: SlopeValue): boolean {
  if (a === 'undefined_slope' || b === 'undefined_slope') return a === b;
  return a.num * b.den === b.num * a.den;
}

export function negate(a: SlopeValue): SlopeValue {
  return a === 'undefined_slope' ? a : fraction(-a.num, a.den);
}

export function format(a: SlopeValue): string {
  if (a === 'undefined_slope') return 'tidak terdefinisi';
  const sign = a.num < 0 ? '−' : '';
  const n = Math.abs(a.num);
  return a.den === 1 ? `${sign}${n}` : `${sign}${n}/${a.den}`;
}

/**
 * Mengurai ketikan siswa: "−8/4", "-2", "2,5", "1/2", "tidak terdefinisi".
 * Mengembalikan `null` bila masukan tidak valid (tidak menghabiskan percobaan).
 */
export function parseSlope(raw: string): SlopeValue | null {
  let t = raw.trim().toLowerCase().replace(/−/g, '-').replace(/\s+/g, '').replace(/^rp/, '');
  // Penulisan Indonesia: titik = pemisah ribuan ("4.000"), koma = desimal ("0,5").
  if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  if (t === '') return null;
  if (/^(tidak|tak)?terdefinisi$|^td$/.test(t)) return 'undefined_slope';
  const frac = /^(-?\d+)\/(-?\d+)$/.exec(t);
  if (frac) return fraction(Number(frac[1]), Number(frac[2]));
  const dec = /^-?\d+([.,]\d+)?$/.exec(t);
  if (dec) {
    const [intPart, decPart = ''] = t.replace(',', '.').split('.');
    const den = 10 ** decPart.length;
    const sign = t.startsWith('-') ? -1 : 1;
    const num = Math.abs(Number(intPart)) * den + Number(decPart || 0);
    return fraction(sign * num, den);
  }
  return null;
}

/** Mengurai bilangan bulat (untuk isian Δy dan Δx). */
export function parseInteger(raw: string): number | null {
  const t = raw.trim().replace(/−/g, '-').replace(/\s+/g, '');
  return /^-?\d+$/.test(t) ? Number(t) : null;
}

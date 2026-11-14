// Validator konten GRADIKA (agents.md §2 aturan 2, §6).
// Menjalankan: pnpm content:validate
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const MAX_WORDS = 40;
const MAX_SENTENCE_WORDS = 15;
const PROCESSES = ['reason', 'formulate', 'employ', 'interpret'];

const errors = [];
const warnings = [];
const err = (id, msg) => errors.push(`✗ ${id}: ${msg}`);
const warn = (id, msg) => warnings.push(`! ${id}: ${msg}`);

const words = (t) => t.trim().split(/\s+/).filter(Boolean);
function checkText(id, text) {
  const n = words(text).length;
  if (n > MAX_WORDS) err(id, `teks ${n} kata (maks ${MAX_WORDS})`);
  for (const s of text
    .split(/[.!?]+/)
    .map((x) => x.trim())
    .filter(Boolean)) {
    const k = words(s).length;
    if (k > MAX_SENTENCE_WORDS) warn(id, `kalimat ${k} kata (maks ${MAX_SENTENCE_WORDS}): "${s}"`);
  }
}

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function slope([x1, y1], [x2, y2]) {
  const dy = y2 - y1;
  const dx = x2 - x1;
  if (dx === 0) return null;
  const g = gcd(dy, dx) || 1;
  const s = dx < 0 ? -1 : 1;
  return { num: (s * dy) / g, den: (s * dx) / g };
}
const frac = (num, den) => {
  const g = gcd(num, den) || 1;
  const s = den < 0 ? -1 : 1;
  return { num: (s * num) / g, den: (s * den) / g };
};
/** "−6", "-3/2", "tidak terdefinisi" → pecahan / null; undefined bila tidak terbaca. */
function parseAnswer(raw) {
  const t = String(raw).trim().replace(/−/g, '-').toLowerCase();
  if (t === 'tidak terdefinisi') return null;
  const f = /^(-?\d+)(?:\/(-?\d+))?$/.exec(t);
  if (!f) return undefined;
  const den = f[2] === undefined ? 1 : Number(f[2]);
  return den === 0 ? null : frac(Number(f[1]), den);
}
const sameFraction = (a, b) =>
  a === null || b === null ? a === b : a.num * b.den === b.num * a.den;

const catalog = new Set(readJson('misconceptions.json').map((m) => m.id));
const index = readJson('modules/index.json');
const ids = new Set();

const files = readdirSync(join(root, 'modules')).filter((f) => /^M\d+\.json$/.test(f));

// Garis yang sudah dipakai di animasi — tidak boleh dipakai lagi untuk soal pengelompokan tanda.
const animationLines = new Set();
for (const file of files)
  for (const seg of readJson(`modules/${file}`).segments)
    for (const s of seg.steps)
      if (s.type === 'animation') animationLines.add(`${s.line.p1}|${s.line.p2}`);
for (const file of files) {
  const mod = readJson(`modules/${file}`);
  if (!index.some((m) => m.id === mod.id)) err(mod.id, 'tidak terdaftar di modules/index.json');
  for (const seg of mod.segments) {
    for (const step of seg.steps) {
      const id = step.id;
      if (ids.has(id)) err(id, 'ID ganda');
      ids.add(id);
      if (step.text) checkText(id, step.text);

      if (step.type === 'worked_example' && step.reveal && step.reveal.length !== step.lines.length)
        err(id, `reveal harus berisi ${step.lines.length} nilai (satu per baris)`);

      if (step.type === 'faded_example') {
        const holes = step.lines.join(' ').match(/\{\{blank\}\}/g)?.length ?? 0;
        if (holes !== step.blanks.length)
          err(id, `${holes} kotak {{blank}} tetapi ${step.blanks.length} jawaban`);
        if (holes < 1 || holes > 2) err(id, 'contoh bertahap berisi 1 atau 2 kotak kosong');
        // Setiap isian harus sama dengan Δy, Δx, atau m dari grafiknya.
        const [x1, y1] = step.points.p1;
        const [x2, y2] = step.points.p2;
        const valid = [frac(y2 - y1, 1), frac(x2 - x1, 1), slope(step.points.p1, step.points.p2)];
        for (const b of step.blanks) {
          const v = parseAnswer(b.answer);
          if (v === undefined) err(id, `jawaban isian "${b.answer}" tidak dapat dibaca`);
          else if (!valid.some((k) => sameFraction(k, v)))
            err(id, `jawaban isian "${b.answer}" bukan Δy, Δx, atau m dari grafik`);
          if (!b.feedback) err(id, 'setiap isian wajib punya umpan balik');
        }
      }

      if (step.type === 'number_line') {
        const r = step.a - step.b;
        if ([step.a, r].some((v) => v < -8 || v > 8)) err(id, 'garis bilangan hanya −8 … 8');
        const shown = step.lines[2].replace(/−/g, '-').replace(/\s+/g, '');
        if (!shown.endsWith(`=${r}.`) && !shown.endsWith(`=${r}`))
          err(id, `baris terakhir harus berakhir dengan "= ${r}"`);
      }

      if (step.type === 'literacy_task') {
        checkText(id, step.story.join(' '));
        if (!PROCESSES.includes(step.literacyProcess))
          err(id, `literacyProcess harus salah satu dari ${PROCESSES.join(', ')}`);
        if (!step.facts.some((f) => f.relevant) || !step.facts.some((f) => !f.relevant))
          err(id, 'tahap Pahami butuh info penting DAN info pengecoh');
        for (const [name, q] of [
          ['formulate', step.formulate],
          ['interpret', step.interpret],
        ]) {
          const n = q.options.filter((o) => o.correct).length;
          if (n !== 1) err(id, `${name}: harus tepat 1 opsi benar (ada ${n})`);
          for (const o of q.options)
            if (!o.correct && !o.feedback)
              err(id, `${name}: opsi "${o.text}" belum punya umpan balik`);
        }
        // Jawaban tahap Hitung harus sama dengan gradien dari gambar konteks.
        const f = step.figure;
        const fromFigure =
          f.kind === 'triangle' ? f.rise / f.run : (f.p2[1] - f.p1[1]) / (f.p2[0] - f.p1[0]);
        const ans = parseAnswer(step.employ.answer);
        if (!ans) err(id, `jawaban Hitung "${step.employ.answer}" tidak dapat dibaca`);
        else if (Math.abs(ans.num / ans.den - fromFigure) > 1e-9)
          err(id, `jawaban Hitung ${step.employ.answer} ≠ gradien gambar (${fromFigure})`);
        continue;
      }

      if (step.type !== 'practice') continue;

      if (step.format === 'classify_sign') {
        if (!step.lines || step.lines.length < 4) err(id, 'pengelompokan tanda butuh ≥ 4 garis');
        const want = { positif: [], negatif: [], nol: [], 'tidak terdefinisi': [] };
        for (const l of step.lines ?? []) {
          const key = `${l.p1}|${l.p2}`;
          if (animationLines.has(key) || animationLines.has(`${l.p2}|${l.p1}`))
            err(id, `garis ${l.id} sudah dipakai di animasi; pakai garis baru (agents.md §6.8)`);
          const dx = l.p2[0] - l.p1[0];
          const dy = l.p2[1] - l.p1[1];
          const bin =
            dx === 0 ? 'tidak terdefinisi' : dy === 0 ? 'nol' : dy / dx > 0 ? 'positif' : 'negatif';
          want[bin].push(l.id);
        }
        // Pembahasan harus cocok dengan kelompok yang dihitung dari koordinat.
        const text = (step.solutionSteps ?? []).join(' ').toLowerCase();
        for (const [bin, ids] of Object.entries(want)) {
          if (!ids.length) continue;
          const m = new RegExp(`${bin}: ([a-z](?:, [a-z])*)`).exec(text);
          if (!m || m[1].split(', ').sort().join() !== [...ids].sort().join())
            err(id, `pembahasan kelompok "${bin}" seharusnya: ${ids.join(', ')}`);
        }
      }
      if (step.format === 'compare_steepness') {
        const ls = step.compare?.lines ?? [];
        if (ls.length !== 2) err(id, 'bandingkan kecuraman butuh tepat 2 garis');
        else {
          const m = (l) => Math.abs((l.p2[1] - l.p1[1]) / (l.p2[0] - l.p1[0]));
          if (m(ls[0]) === m(ls[1])) err(id, 'kedua garis sama curam; tidak ada jawaban');
          const steeper = m(ls[0]) > m(ls[1]) ? ls[0] : ls[1];
          const other = steeper === ls[0] ? ls[1] : ls[0];
          const dy = (l) => Math.abs(l.p2[1] - l.p1[1]);
          if (dy(other) <= dy(steeper))
            warn(id, 'tidak ada pengecoh: garis yang lebih landai sebaiknya naik lebih tinggi');
          const text = (step.solutionSteps ?? []).join(' ');
          if (!text.includes(`garis ${steeper.id} lebih curam`))
            err(id, `pembahasan harus menyimpulkan "garis ${steeper.id} lebih curam"`);
        }
        const reasons = step.compare?.reasons ?? [];
        if (reasons.filter((r) => r.correct).length !== 1) err(id, 'harus tepat 1 alasan benar');
        for (const r of reasons)
          if (!r.correct && !r.feedback) err(id, `alasan "${r.text}" belum punya umpan balik`);
      }
      if (step.format === 'drag_point') {
        if (!step.target) err(id, 'soal letakkan titik wajib punya target');
        else if (step.target[0] === 0 && step.target[1] === 0)
          err(id, 'target tidak boleh O(0, 0)');
      }
      if (step.format === 'integer' && step.operands?.length !== 2)
        err(id, 'soal pengurangan wajib punya operands [a, b]');

      checkText(id, step.stem);
      if (!Array.isArray(step.hints) || step.hints.length !== 3) err(id, 'wajib 3 petunjuk');
      if (!step.misconceptions?.length) err(id, 'wajib minimal 1 miskonsepsi');
      for (const m of step.misconceptions ?? [])
        if (!catalog.has(m)) err(id, `miskonsepsi "${m}" tidak ada di misconceptions.json`);
      if (!PROCESSES.includes(step.literacyProcess))
        err(id, `literacyProcess harus salah satu dari ${PROCESSES.join(', ')}`);

      if (step.format === 'two_point' || step.format === 'graph') {
        if (!step.solutionSteps?.length) err(id, 'soal dua titik/grafik wajib punya solutionSteps');
        if (!step.points) err(id, 'soal dua titik/grafik wajib punya points');
        else {
          if (step.format === 'graph' && step.points.p1[0] >= step.points.p2[0])
            err(id, 'soal grafik: titik pertama harus di kiri (dibaca dari kiri ke kanan)');
          const key = slope(step.points.p1, step.points.p2);
          if (!sameFraction(key, step.answer))
            err(
              id,
              `kunci jawaban salah: dihitung ${key ? `${key.num}/${key.den}` : 'tidak terdefinisi'}`,
            );
          else if (key && step.answer && gcd(step.answer.num, step.answer.den) !== 1)
            err(id, 'kunci jawaban belum disederhanakan');
        }
      }
    }
  }
}

// ---------------------------------------------------------------- Pretest & posttest
const ORDER = ['reason', 'formulate', 'employ', 'interpret'];
const tests = {};
for (const kind of ['pretest', 'posttest']) {
  const t = readJson(`assessments/${kind}.json`);
  tests[kind] = t;
  if (t.kind !== kind) err(kind, `kind harus "${kind}"`);
  if (t.items.length !== 4) err(kind, 'tes literasi berisi tepat 4 soal (satu per indikator)');
  t.items.forEach((it, i) => {
    if (ids.has(it.id)) err(it.id, 'ID ganda');
    ids.add(it.id);
    if (it.literacyProcess !== ORDER[i])
      err(it.id, `soal ke-${i + 1} harus indikator ${ORDER[i]} (struktur konstruk kisi-kisi)`);
    const total = it.rubric.reduce((s, r) => s + r.maxScore, 0);
    if (total !== 6) err(it.id, `skor maksimum ${total}, seharusnya 6`);
    if (it.rubric.some((r) => !r.key)) err(it.id, 'setiap tahap rubrik wajib punya kunci');
    it.rubric.forEach((r, si) => {
      // Tes terstruktur: setiap isian = 1 poin, jadi jumlah isian = skor maksimum tahap.
      if (!Array.isArray(r.parts) || r.parts.length !== r.maxScore)
        err(it.id, `tahap ${si + 1}: harus ${r.maxScore} isian (1 isian = 1 poin)`);
      for (const p of r.parts ?? []) {
        if (ids.has(p.id)) err(p.id, 'ID isian ganda');
        ids.add(p.id);
        if (!p.id.startsWith(`${it.id}.`)) err(p.id, `ID isian harus diawali "${it.id}."`);
        if (!p.explanation) err(p.id, 'wajib punya pembahasan');
        if (p.kind === 'choice') {
          if (!Array.isArray(p.options) || p.options.length < 2) err(p.id, 'pilihan minimal 2');
          else if (!(p.correct >= 0 && p.correct < p.options.length))
            err(p.id, 'indeks jawaban benar tidak valid');
        } else if (p.kind === 'number') {
          if (parseAnswer(p.answer) === undefined)
            err(p.id, `kunci "${p.answer}" tidak dapat dibaca`);
        } else err(p.id, `jenis isian "${p.kind}" tidak dikenal`);
      }
    });
  });
}
// Posttest harus paralel dengan pretest: indikator & pola skor tahap sama.
tests.posttest.items.forEach((post) => {
  const pre = tests.pretest.items.find((p) => p.id === post.parallelOf);
  if (!pre) return err(post.id, 'parallelOf harus menunjuk soal pretest');
  if (pre.literacyProcess !== post.literacyProcess)
    err(post.id, 'indikator berbeda dari pasangannya');
  const pattern = (it) => it.rubric.map((r) => r.maxScore).join('-');
  if (pattern(pre) !== pattern(post))
    err(post.id, `pola skor tahap ${pattern(post)} ≠ pretest ${pattern(pre)}`);
});

for (const w of warnings) console.warn(w);
for (const e of errors) console.error(e);
console.log(
  `\nKonten: ${files.length} modul, ${ids.size} langkah. ${errors.length} galat, ${warnings.length} peringatan.`,
);
process.exit(errors.length ? 1 : 0);

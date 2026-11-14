// Membuat dokumen Word: lembar validasi ahli materi & media, serta angket siswa (respons + beban
// kognitif) dan angket guru. Sumber isi: packages/content/surveys/*.json (sama dengan aplikasi).
// Jalankan dari akar proyek: pnpm forms:docx
const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  ShadingType,
  BorderStyle,
  PageBreak,
} = require('docx');

const root = process.argv[2] || '.';
const outDir = process.argv[3] || root;
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const siswa = read('packages/content/surveys/angket-siswa.json');
const kertas = read('packages/content/surveys/instrumen-kertas.json');

const FONT = 'Arial';
const SZ = 21;
const PAGE_W = 9638; // A4 potret, margin 2 cm
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const M = { top: 60, bottom: 60, left: 80, right: 80 };

const runs = (t, extra = {}) =>
  String(t)
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((s) =>
      s.startsWith('**')
        ? new TextRun({ text: s.slice(2, -2), bold: true, font: FONT, size: SZ, ...extra })
        : new TextRun({ text: s, font: FONT, size: SZ, ...extra }),
    );
const P = (t, o = {}) => new Paragraph({ children: runs(t), spacing: { after: 80 }, ...o });
const H1 = (t) =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [new TextRun({ text: t, bold: true, font: FONT, size: 28 })],
  });
const H2 = (t) =>
  new Paragraph({
    spacing: { before: 240, after: 120 },
    keepNext: true,
    children: [new TextRun({ text: t, bold: true, font: FONT, size: 24, color: '2F6B4F' })],
  });
const cell = (t, w, o = {}) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders,
    margins: M,
    children: (Array.isArray(t) ? t : [t]).map((x) =>
      P(x, { alignment: o.center ? AlignmentType.CENTER : undefined }),
    ),
    ...(o.fill ? { shading: { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } } : {}),
    ...(o.span ? { columnSpan: o.span } : {}),
  });
const table = (widths, rows) =>
  new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows,
  });
const head = (labels, widths) =>
  new TableRow({
    tableHeader: true,
    children: labels.map((l, i) => cell(`**${l}**`, widths[i], { fill: 'E8F5EC', center: i > 0 })),
  });
const blankLines = (n) =>
  Array.from({ length: n }, () => P('…………………………………………………………………………………………………………………………'));

function identity(fields) {
  const w = [3000, PAGE_W - 3000];
  return table(
    w,
    fields.map((f) => new TableRow({ children: [cell(f, w[0]), cell(':', w[1])] })),
  );
}

// ---------------------------------------------------------------- Lembar validasi
function validationDoc(spec, kind) {
  const W = [550, 5400, 520, 520, 520, 520, 1608];
  const rows = [head(['No', 'Indikator', '1', '2', '3', '4', 'Catatan'], W)];
  let n = 0;
  for (const a of spec.aspects) {
    rows.push(
      new TableRow({ children: [cell(`**${a.label}**`, PAGE_W, { span: 7, fill: 'FFF8D6' })] }),
    );
    for (const it of a.items) {
      n++;
      rows.push(
        new TableRow({
          children: [
            cell(String(n), W[0], { center: true }),
            cell(it, W[1]),
            cell('', W[2]),
            cell('', W[3]),
            cell('', W[4]),
            cell('', W[5]),
            cell('', W[6]),
          ],
        }),
      );
    }
  }
  const total = n;
  const crit = [2400, PAGE_W - 2400];
  return new Document({
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [
      {
        properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
        children: [
          H1(spec.title.toUpperCase()),
          P(
            'Aplikasi **GRADIKA** — Belajar Kemiringan Garis Langkah demi Langkah (materi gradien, SMP kelas VIII)',
            { alignment: AlignmentType.CENTER },
          ),
          H2('A. Identitas Validator'),
          identity([
            'Nama',
            'NIP/NIDN',
            'Instansi',
            kind === 'materi'
              ? 'Bidang keahlian (Pendidikan Matematika)'
              : 'Bidang keahlian (Media/Teknologi Pendidikan)',
            'Tanggal validasi',
          ]),
          H2('B. Petunjuk'),
          P(
            `1. Mohon Bapak/Ibu ${kind === 'materi' ? 'mencermati isi modul M0–M5, soal latihan, dan instrumen tes (dokumen "Instrumen Pretest-Posttest Literasi Gradien")' : 'memasang dan mencoba aplikasi (GRADIKA.apk dan/atau GRADIKA-lab.html) pada HP/komputer'}.`,
          ),
          P(
            '2. Beri tanda centang (✓) pada kolom skor yang sesuai: **1** = tidak baik/tidak sesuai, **2** = kurang baik, **3** = baik, **4** = sangat baik.',
          ),
          P('3. Tuliskan catatan atau saran perbaikan pada kolom Catatan dan bagian D.'),
          H2('C. Penilaian'),
          table(W, rows),
          H2('D. Saran Perbaikan'),
          ...blankLines(5),
          H2('E. Kesimpulan'),
          P('Aplikasi GRADIKA dinyatakan (lingkari salah satu):'),
          P('1. Layak digunakan tanpa revisi'),
          P('2. Layak digunakan dengan revisi sesuai saran'),
          P('3. Tidak layak digunakan'),
          H2('F. Pedoman Penskoran (diisi peneliti)'),
          P(
            `Rata-rata skor = jumlah skor ÷ ${total} butir. Rata-rata per aspek = jumlah skor aspek ÷ banyak butir aspek.`,
          ),
          table(crit, [
            head(['Rata-rata', 'Kategori'], crit),
            ...[
              ['3,25 – 4,00', 'Sangat valid'],
              ['2,50 – 3,24', 'Valid'],
              ['1,75 – 2,49', 'Kurang valid'],
              ['1,00 – 1,74', 'Tidak valid'],
            ].map(
              ([a, b]) =>
                new TableRow({ children: [cell(a, crit[0], { center: true }), cell(b, crit[1])] }),
            ),
          ]),
          P(
            'Target penelitian: kategori **valid** (rata-rata ≥ 2,50), diharapkan **sangat valid** (≥ 3,25).',
          ),
          new Paragraph({
            spacing: { before: 480 },
            alignment: AlignmentType.RIGHT,
            children: runs('……………, …………………… 2026'),
          }),
          new Paragraph({ alignment: AlignmentType.RIGHT, children: runs('Validator,') }),
          new Paragraph({
            spacing: { before: 900 },
            alignment: AlignmentType.RIGHT,
            children: runs('(…………………………………………)'),
          }),
        ],
      },
    ],
  });
}

// ---------------------------------------------------------------- Angket
function surveyDoc() {
  const LW = [550, 5568, 880, 880, 880, 880];
  const likertRows = [head(['No', 'Pernyataan', 'STS', 'TS', 'S', 'SS'], LW)];
  let n = 0;
  for (const a of siswa.likert.aspects) {
    likertRows.push(
      new TableRow({ children: [cell(`**${a.label}**`, PAGE_W, { span: 6, fill: 'FFF8D6' })] }),
    );
    for (const it of a.items) {
      n++;
      likertRows.push(
        new TableRow({
          children: [
            cell(String(n), LW[0], { center: true }),
            cell(it.text, LW[1]),
            cell('', LW[2]),
            cell('', LW[3]),
            cell('', LW[4]),
            cell('', LW[5]),
          ],
        }),
      );
    }
  }
  const BW = [450, 4068, ...Array(11).fill(465)];
  const loadRows = [
    head(['No', 'Pernyataan', ...Array.from({ length: 11 }, (_, i) => String(i))], BW),
    ...siswa.load.items.map(
      (it, i) =>
        new TableRow({
          children: [
            cell(String(i + 1), BW[0], { center: true }),
            cell(it.text, BW[1]),
            ...Array.from({ length: 11 }, (_, k) => cell('', BW[k + 2])),
          ],
        }),
    ),
  ];

  const g = kertas.angketGuru;
  const guruRows = [head(['No', 'Pernyataan', 'STS', 'TS', 'S', 'SS'], LW)];
  let m = 0;
  for (const a of g.aspects) {
    guruRows.push(
      new TableRow({ children: [cell(`**${a.label}**`, PAGE_W, { span: 6, fill: 'FFF8D6' })] }),
    );
    for (const it of a.items) {
      m++;
      guruRows.push(
        new TableRow({
          children: [
            cell(String(m), LW[0], { center: true }),
            cell(it, LW[1]),
            cell('', LW[2]),
            cell('', LW[3]),
            cell('', LW[4]),
            cell('', LW[5]),
          ],
        }),
      );
    }
  }
  const crit = [2400, PAGE_W - 2400];
  const practicality = table(crit, [
    head(['Persentase', 'Kategori'], crit),
    ...[
      ['81 – 100 %', 'Sangat praktis'],
      ['61 – 80 %', 'Praktis'],
      ['41 – 60 %', 'Cukup praktis'],
      ['21 – 40 %', 'Kurang praktis'],
      ['0 – 20 %', 'Tidak praktis'],
    ].map(
      ([a, b]) =>
        new TableRow({ children: [cell(a, crit[0], { center: true }), cell(b, crit[1])] }),
    ),
  ]);

  const loadItemsByType = (t) =>
    siswa.load.items
      .map((it, i) => (it.type === t ? i + 1 : null))
      .filter(Boolean)
      .join(', ');

  return new Document({
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    sections: [
      {
        properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
        children: [
          H1('ANGKET RESPONS SISWA TERHADAP APLIKASI GRADIKA'),
          P(
            'Versi kertas. Isi yang sama tersedia di aplikasi (menu **Angket**, terbuka setelah Tes Akhir).',
            { alignment: AlignmentType.CENTER },
          ),
          H2('Identitas'),
          identity(['Nama lengkap', 'Kelas', 'Nomor absen', 'Kode peserta']),
          H2('Petunjuk'),
          ...siswa.instructions.map((t, i) => P(`${i + 1}. ${t}`)),
          P(
            `${siswa.instructions.length + 1}. Beri tanda centang (✓): **STS** = sangat tidak setuju, **TS** = tidak setuju, **S** = setuju, **SS** = sangat setuju.`,
          ),
          H2('Bagian A. Respons terhadap aplikasi'),
          table(LW, likertRows),
          H2('Bagian B. Beban berpikir saat belajar dengan aplikasi'),
          P(
            `Lingkari angka 0–10: **0** = ${siswa.load.minLabel.toLowerCase()}, **10** = ${siswa.load.maxLabel.toLowerCase()}.`,
          ),
          table(BW, loadRows),
          P(`Sumber: ${siswa.load.source}`),
          H2('Pedoman Penskoran (diisi peneliti)'),
          P('**Bagian A.** Skor STS = 1, TS = 2, S = 3, SS = 4 (semua pernyataan positif).'),
          P(`Persentase kepraktisan = jumlah skor ÷ (${n} × 4) × 100 %. Hitung juga per aspek.`),
          practicality,
          P('Target penelitian: kategori **praktis** (≥ 70 %).'),
          P(
            `**Bagian B.** Rata-rata butir ${loadItemsByType('IL')} = beban intrinsik (IL); butir ${loadItemsByType('EL')} = beban ekstrinsik (EL); butir ${loadItemsByType('GL')} = germane load (GL). Harapan desain: EL rendah, GL tinggi.`,
          ),

          new Paragraph({ children: [new PageBreak()] }),
          H1(g.title.toUpperCase()),
          H2('Identitas'),
          identity(['Nama guru', 'Sekolah', 'Mata pelajaran', 'Kelas yang diajar', 'Tanggal']),
          H2('Petunjuk'),
          P(
            'Beri tanda centang (✓): **STS** = sangat tidak setuju, **TS** = tidak setuju, **S** = setuju, **SS** = sangat setuju.',
          ),
          table(LW, guruRows),
          H2('Saran dan komentar'),
          ...blankLines(4),
          H2('Pedoman Penskoran (diisi peneliti)'),
          P(
            `Persentase kepraktisan = jumlah skor ÷ (${m} × 4) × 100 %. Kategori sama dengan angket siswa.`,
          ),
          new Paragraph({
            spacing: { before: 480 },
            alignment: AlignmentType.RIGHT,
            children: runs('……………, …………………… 2026'),
          }),
          new Paragraph({ alignment: AlignmentType.RIGHT, children: runs('Guru Matematika,') }),
          new Paragraph({
            spacing: { before: 900 },
            alignment: AlignmentType.RIGHT,
            children: runs('(…………………………………………)'),
          }),
        ],
      },
    ],
  });
}

(async () => {
  const out = [
    ['Lembar Validasi Ahli Materi.docx', validationDoc(kertas.validasiMateri, 'materi')],
    ['Lembar Validasi Ahli Media.docx', validationDoc(kertas.validasiMedia, 'media')],
    ['Angket Respons Siswa dan Guru.docx', surveyDoc()],
  ];
  for (const [name, doc] of out) {
    fs.writeFileSync(path.join(outDir, name), await Packer.toBuffer(doc));
    console.log('ok', name);
  }
})();

// Membuat "Instrumen Pretest-Posttest Literasi Gradien.docx" dari assessments/*.json.
// Jalankan dari akar proyek: pnpm instrument:docx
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
  PageOrientation,
  ShadingType,
  BorderStyle,
  PageBreak,
} = require('docx');

const repo = process.argv[2];
const out = process.argv[3];
const pre = JSON.parse(
  fs.readFileSync(path.join(repo, 'packages/content/assessments/pretest.json'), 'utf8'),
);
const post = JSON.parse(
  fs.readFileSync(path.join(repo, 'packages/content/assessments/posttest.json'), 'utf8'),
);

const FONT = 'Arial',
  SZ = 20;
const FULL = 13958;
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const M = { top: 80, bottom: 80, left: 100, right: 100 };

const runs = (text) =>
  text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((t) =>
      t.startsWith('**')
        ? new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, size: SZ })
        : new TextRun({ text: t, font: FONT, size: SZ }),
    );
const P = (t, o = {}) => new Paragraph({ children: runs(t), spacing: { after: 80 }, ...o });
const cell = (lines, w, o = {}) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders,
    margins: M,
    children: lines.map((l) => P(l)),
    ...o,
  });
const head = (labels, widths) =>
  new TableRow({
    tableHeader: true,
    children: labels.map((l, i) =>
      cell([`**${l}**`], widths[i], {
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'E8F5EC' },
      }),
    ),
  });
const table = (widths, header, rows) =>
  new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      head(header, widths),
      ...rows.map(
        (r) =>
          new TableRow({ children: r.map((c, i) => cell(Array.isArray(c) ? c : [c], widths[i])) }),
      ),
    ],
  });
const H1 = (t) =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 80 },
    keepNext: true,
    children: [new TextRun({ text: t, bold: true, font: FONT, size: 26 })],
  });
const H2 = (t) =>
  new Paragraph({
    spacing: { before: 240, after: 120 },
    keepNext: true,
    children: [new TextRun({ text: t, bold: true, font: FONT, size: 24, color: '2F6B4F' })],
  });

const DESC = {
  reason:
    'Siswa mampu mengidentifikasi hubungan matematis, membandingkan alternatif, memberikan alasan, dan menentukan keputusan yang dapat dipertanggungjawabkan.',
  formulate:
    'Siswa mampu mengidentifikasi informasi relevan, menentukan besaran, dan menerjemahkan situasi nyata menjadi model matematika.',
  employ:
    'Siswa mampu memilih serta menggunakan konsep, operasi, prosedur, dan strategi matematika untuk memperoleh solusi.',
  interpret:
    'Siswa mampu menafsirkan hasil matematika dalam konteks, menilai kewajaran hasil, dan mengambil keputusan berdasarkan hasil perhitungan.',
};
const W5 = [600, 2400, 3700, 4958, 2300];

const LETTERS = 'ABCDE';
const fmtKey = (s) => String(s).replace(/^-/, '−');
function partLines(p) {
  if (p.kind === 'choice')
    return [
      `**${p.prompt}**`,
      ...p.options.map((o, i) => `${LETTERS[i]}. ${o}${i === p.correct ? '  ✔' : ''}`),
    ];
  return [
    `**${p.prompt}**`,
    `Kunci: ${fmtKey(p.answer)}${p.unit ? ` ${p.unit}` : ''} (bentuk setara diterima)`,
  ];
}
function testTable(t) {
  return table(
    W5,
    [
      'No.',
      'Indikator',
      'Soal',
      'Langkah Terstruktur & Kunci (1 isian = 1 poin)',
      'Skor per Tahapan',
    ],
    t.items.map((it, n) => [
      `**${n + 1}**`,
      [`**${it.indicator}**. ${DESC[it.literacyProcess]}`],
      [
        `**${it.title}.**`,
        ...it.stem,
        `**${it.question}**`,
        ...(it.figure ? ['(Disertai gambar 3D konteks.)'] : []),
      ],
      it.rubric.flatMap((r, i) => [`**Tahap ${i + 1}** — ${r.key}`, ...r.parts.flatMap(partLines)]),
      [
        ...it.rubric.map(
          (r, i) => `Tahap ${i + 1} = **${r.maxScore}**${i === it.rubric.length - 1 ? '.' : ';'}`,
        ),
        '**Skor maksimum = 6**',
      ],
    ]),
  );
}

const parallelRows = post.items.map((p, n) => {
  const q = pre.items.find((x) => x.id === p.parallelOf);
  return [
    `${n + 1}`,
    q.indicator,
    `${q.title} (${q.id})`,
    `${p.title} (${p.id})`,
    q.rubric.map((r) => r.maxScore).join('-'),
    ['Sama: indikator, jumlah & bobot tahap, jenis langkah.', 'Berbeda: konteks dan angka.'],
  ];
});

const sumRows = [
  ...pre.items.map((it) => [it.indicator, '6', '6']),
  ['**Total**', '**24**', '**24**'],
];

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE },
          margin: { top: 1240, bottom: 1240, left: 1440, right: 1440 },
        },
      },
      children: [
        H1('INSTRUMEN TES LITERASI MATEMATIS (PRETEST DAN POSTTEST)'),
        P(
          'Materi: Kemiringan (Gradien) Garis Lurus — Kelas VIII SMP. Disusun berdasarkan hasil wawancara siswa S01 dan kisi-kisi indikator Mathematical Literacy.',
          { alignment: AlignmentType.CENTER },
        ),
        P(
          'Status: **draf untuk divalidasi ahli materi**. Isi dokumen ini dibuat otomatis dari berkas yang sama dengan yang dipakai aplikasi GRADIKA, sehingga soal di aplikasi dan di dokumen selalu sama.',
          { alignment: AlignmentType.CENTER },
        ),

        H2('A. Petunjuk untuk Siswa (sama pada pretest dan posttest)'),
        ...pre.instructions.map((t, i) => P(`${i + 1}. ${t}`)),

        H2('B. Tabel 2. Soal dan Kisi-kisi Jawaban — PRETEST (Tes Awal)'),
        testTable(pre),

        new Paragraph({ children: [new PageBreak()] }),
        H2('C. Tabel 3. Soal dan Kisi-kisi Jawaban — POSTTEST (Tes Akhir, soal paralel)'),
        testTable(post),

        H2('D. Kesetaraan Soal Pretest dan Posttest'),
        table(
          [600, 3100, 3100, 3100, 1300, 2758],
          ['No.', 'Indikator', 'Pretest', 'Posttest', 'Pola skor', 'Keterangan'],
          parallelRows,
        ),

        H2('E. Skor Maksimum per Indikator'),
        table([7000, 2000, 2000], ['Indikator', 'Pretest', 'Posttest'], sumRows),

        H2('F. Pedoman Umum Penskoran'),
        P(
          '**Penilaian otomatis:** setiap tahap rubrik diubah menjadi isian atau pilihan bernilai 1 poin; tahap bernilai 2 berisi 2 isian. Skor tahap = jumlah isian benar.',
        ),
        P(
          '**Skor parsial** tetap terjaga: kesalahan di satu tahap tidak membuat tahap lain bernilai nol. Isian angka menerima bentuk setara (mis. 1/10 = 0,1; Rp3.000 = 3000).',
        ),
        P(
          'Urutan pengurangan boleh dimulai dari titik mana saja, asalkan sama pada pembilang dan penyebut. Jawaban dengan urutan sebaliknya yang konsisten diberi skor penuh.',
        ),
        P(
          'Nilai = skor / 24 × 100. N-gain = (nilai posttest − nilai pretest) / (100 − nilai pretest); kategori: g ≥ 0,7 tinggi; 0,3 ≤ g < 0,7 sedang; g < 0,3 rendah.',
        ),
        P(
          'Setelah setiap soal, siswa menilai beban berpikirnya pada skala 1–9 (Paas). Data ini dipakai untuk menghitung efisiensi instruksional E = (z skor − z beban) / √2.',
        ),
        P(
          'Prinsip ini penting karena instrumen ditujukan untuk mengukur **proses mathematical literacy**, bukan hanya ketepatan jawaban akhir.',
        ),

        H2('G. Struktur Konstruk'),
        P(
          'Keempat soal pada setiap tes merepresentasikan alur kemampuan: **Mathematical Reasoning → Formulating → Employing → Interpreting and Evaluating.** Analisis dapat dilakukan berdasarkan skor total Mathematical Literacy sekaligus skor pada masing-masing indikator.',
        ),

        H2('H. Keterkaitan Soal dengan Hasil Wawancara'),
        table(
          [600, 3000, 5179, 5179],
          ['No.', 'Indikator', 'Temuan Wawancara (S01)', 'Bagaimana Soal Mengujinya'],
          [
            [
              '1',
              'Reasoning',
              'P2: siswa paham gradien sebagai "seberapa miring", tetapi belum bisa menjelaskannya.',
              'Siswa membandingkan kecuraman dengan Δy/Δx, bukan memilih yang paling pendek.',
            ],
            [
              '2',
              'Formulating',
              'P5: siswa bingung menyusun gradien dari dua titik.',
              'Siswa mengubah cerita menjadi dua titik lalu menyusun model gradien.',
            ],
            [
              '3',
              'Employing',
              'P5 dan P3: lupa urutan pengurangan; tertukar tanda positif/negatif.',
              'Tahap 1–2 menilai pemasangan koordinat dan urutan; Tahap 4 menilai tanda dan arah garis.',
            ],
            [
              '4',
              'Interpreting & Evaluating',
              'P7: ingin tahu letak kesalahan. P3 & P5: tanda dan urutan.',
              'Siswa menemukan letak kesalahan pada jawaban orang lain dan menilai kewajaran tanda gradien.',
            ],
          ],
        ),

        H2('I. Catatan untuk Validator'),
        P(
          '1. Mohon menilai kesesuaian setiap soal dengan indikatornya, kebenaran kunci, kejelasan bahasa untuk siswa SMP, dan kesetaraan pasangan soal pretest–posttest.',
        ),
        P(
          '2. Konteks soal tes sengaja tidak dipakai sebagai tugas latihan di aplikasi (ojek daring, seluncuran, atap Bimo, jalur sepeda, tarif parkir, flying fox, tangga Rani) agar tidak terjadi efek latihan soal.',
        ),
        P(
          '3. Soal posttest adalah soal baru; mohon perhatian khusus pada tingkat kesulitannya agar setara dengan pretest.',
        ),
      ],
    },
  ],
});
Packer.toBuffer(doc).then((b) => {
  fs.writeFileSync(out, b);
  console.log('ok', out);
});

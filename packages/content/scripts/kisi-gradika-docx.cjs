// Membuat "Kisi-Kisi Soal Mathematical Literacy - GRADIKA.docx" (format tugas: Tabel 2 Tes Awal, Tabel 3 Tes Akhir).
// Soal, indikator, dan skor diambil dari assessments/pretest.json & posttest.json (Tes Awal & Tes Akhir di aplikasi GRADIKA)
// agar dokumen selalu sama dengan aplikasi. Jalankan dari akar proyek: pnpm kisi:docx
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

const root = process.argv[2] || '.';
const out =
  process.argv[3] || path.join(root, 'Kisi-Kisi Soal Mathematical Literacy - GRADIKA.docx');
const pre = JSON.parse(
  fs.readFileSync(path.join(root, 'packages/content/assessments/pretest.json'), 'utf8'),
);

// Kisi-kisi jawaban per tahap (uraian lengkap, sesuai kunci di aplikasi).
const post = JSON.parse(
  fs.readFileSync(path.join(root, 'packages/content/assessments/posttest.json'), 'utf8'),
);

const NARASI = {
  'PRE-1': [
    'Kemiringan ramp diukur dengan gradien, yaitu perbandingan tinggi (perubahan tegak) terhadap panjang mendatar, m = Δy/Δx. Ramp yang dipilih harus memenuhi m ≤ 1/12 dan sependek mungkin. Satuan disamakan dulu: 60 cm = 0,6 m. Jadi saya harus menghitung gradien setiap rancangan, bukan hanya memilih ramp yang paling pendek.',
    'Rancangan A: m = 0,6 : 6 = 1/10. Rancangan B: m = 0,6 : 7,2 = 1/12. Rancangan C: m = 0,6 : 9 = 1/15.',
    'Dibandingkan dengan batas 1/12: 1/10 > 1/12 sehingga Rancangan A terlalu curam; 1/12 = 1/12 sehingga Rancangan B tepat memenuhi batas; 1/15 < 1/12 sehingga Rancangan C juga memenuhi.',
    'Sekolah sebaiknya memilih Rancangan B.',
    'Alasannya, Rancangan B memenuhi batas kemiringan dan paling pendek di antara rancangan yang aman. Rancangan A memang paling pendek, tetapi terlalu curam untuk kursi roda. Rancangan C juga aman, tetapi 1,8 m lebih panjang, padahal halaman sekolah sempit.',
  ],
  'PRE-2': [
    'Diketahui: perjalanan 3 km ongkosnya Rp14.000, perjalanan 7 km ongkosnya Rp26.000, ongkos bertambah sama besar untuk setiap 1 km, dan uang Dina Rp20.000. Ditanya: apakah uang Dina cukup untuk perjalanan 6 km?',
    'Menentukan besaran: misalkan x = jarak perjalanan (km) dan y = ongkos (rupiah). Data ditulis sebagai dua titik, yaitu (3, 14.000) dan (7, 26.000).',
    'Karena ongkos bertambah tetap untuk setiap 1 km, modelnya adalah gradien m = (y₂ − y₁)/(x₂ − x₁), yaitu tambahan ongkos untuk setiap 1 km.',
    'm = (26.000 − 14.000)/(7 − 3) = 12.000/4 = 3.000. Artinya, ongkos bertambah Rp3.000 setiap 1 km.',
    'Ongkos perjalanan 6 km = ongkos 3 km + (6 − 3) × 3.000 = 14.000 + 9.000 = Rp23.000.',
    'Uang cukup jika uang ≥ ongkos. Ternyata Rp20.000 < Rp23.000. Jadi, uang Dina tidak cukup; masih kurang Rp3.000.',
  ],
  'PRE-3': [
    'Memasangkan koordinat dengan A sebagai titik 1: A(1, 4) → x₁ = 1, y₁ = 4; B(5, 1) → x₂ = 5, y₂ = 1.',
    'Menghitung selisih dengan urutan yang sama (titik 2 dikurangi titik 1): Δy = y₂ − y₁ = 1 − 4 = −3 dan Δx = x₂ − x₁ = 5 − 1 = 4.',
    'm = Δy/Δx = −3/4. Jika titik B dihitung lebih dulu, m = (4 − 1)/(1 − 5) = 3/(−4) = −3/4. Hasilnya sama karena urutan pengurangan di atas dan di bawah konsisten.',
    'Jadi, gradien lintasan seluncuran adalah −3/4. Tanda negatif sesuai dengan lintasan yang turun dari kiri ke kanan: setiap maju 4 m mendatar, lintasan turun 3 m.',
  ],
  'PRE-4': [
    'Letak kesalahan Bimo: urutan pengurangan tidak konsisten. Pada pembilang Bimo memakai Q − P (3 − 1), tetapi pada penyebut memakai P − Q (−4 − 0).',
    'Δy dengan urutan Q − P: Δy = 3 − 1 = 2.',
    'Δx dengan urutan yang sama (Q − P): Δx = 0 − (−4) = 0 + 4 = 4.',
    'm = Δy/Δx = 2/4 = 1/2.',
    'Menilai kewajaran: dari P ke Q bergerak ke kanan (x: −4 → 0) dan tinggi bertambah (y: 1 → 3). Garis naik dari kiri ke kanan, jadi gradiennya harus positif. Hasil −1/2 tidak masuk akal.',
    'Saya tidak setuju dengan kesimpulan Bimo. Gradien sisi kiri atap adalah 1/2: atap naik 1 m untuk setiap 2 m mendatar menuju puncak, bukan turun.',
  ],
  'POST-1': [
    'Kemiringan jalur diukur dengan gradien, yaitu perbandingan tinggi (perubahan tegak) terhadap panjang mendatar, m = Δy/Δx. Jalur yang dipilih harus memenuhi m ≤ 1/10 dan sependek mungkin. Jadi saya harus menghitung gradien setiap jalur, bukan hanya memilih jalur yang paling pendek.',
    'Jalur A: m = 15 : 120 = 1/8. Jalur B: m = 15 : 150 = 1/10. Jalur C: m = 15 : 200 = 3/40.',
    'Dibandingkan dengan batas 1/10: 1/8 > 1/10 sehingga Jalur A terlalu curam; 1/10 = 1/10 sehingga Jalur B tepat memenuhi batas; 3/40 < 1/10 sehingga Jalur C juga memenuhi.',
    'Panitia sebaiknya memilih Jalur B.',
    'Alasannya, Jalur B memenuhi batas kemiringan dan paling pendek di antara jalur yang memenuhi. Jalur A memang paling pendek, tetapi terlalu curam bagi anak-anak. Jalur C juga memenuhi, tetapi 50 m lebih panjang.',
  ],
  'POST-2': [
    'Diketahui: parkir 2 jam tarifnya Rp5.000, parkir 5 jam tarifnya Rp11.000, tarif bertambah sama besar untuk setiap 1 jam, dan uang Ayah Rp14.000. Ditanya: apakah uang Ayah cukup untuk parkir 7 jam?',
    'Menentukan besaran: misalkan x = lama parkir (jam) dan y = tarif (rupiah). Data ditulis sebagai dua titik, yaitu (2, 5.000) dan (5, 11.000).',
    'Karena tarif bertambah tetap untuk setiap 1 jam, modelnya adalah gradien m = (y₂ − y₁)/(x₂ − x₁), yaitu tambahan tarif untuk setiap 1 jam.',
    'm = (11.000 − 5.000)/(5 − 2) = 6.000/3 = 2.000. Artinya, tarif bertambah Rp2.000 setiap 1 jam.',
    'Tarif parkir 7 jam = tarif 5 jam + (7 − 5) × 2.000 = 11.000 + 4.000 = Rp15.000.',
    'Uang cukup jika uang ≥ tarif. Ternyata Rp14.000 < Rp15.000. Jadi, uang Ayah tidak cukup; masih kurang Rp1.000.',
  ],
  'POST-3': [
    'Memasangkan koordinat dengan A sebagai titik 1: A(1, 6) → x₁ = 1, y₁ = 6; B(7, 2) → x₂ = 7, y₂ = 2.',
    'Menghitung selisih dengan urutan yang sama (titik 2 dikurangi titik 1): Δy = y₂ − y₁ = 2 − 6 = −4 dan Δx = x₂ − x₁ = 7 − 1 = 6.',
    'm = Δy/Δx = −4/6 = −2/3. Jika titik B dihitung lebih dulu, m = (6 − 2)/(1 − 7) = 4/(−6) = −2/3. Hasilnya sama karena urutan pengurangan di atas dan di bawah konsisten.',
    'Jadi, gradien tali flying fox adalah −2/3. Tanda negatif sesuai dengan tali yang turun dari kiri ke kanan: setiap maju 3 m mendatar, tali turun 2 m.',
  ],
  'POST-4': [
    'Letak kesalahan Rani: urutan pengurangan tidak konsisten. Pada pembilang Rani memakai L − K (2 − 0), tetapi pada penyebut memakai K − L (−6 − 0).',
    'Δy dengan urutan L − K: Δy = 2 − 0 = 2.',
    'Δx dengan urutan yang sama (L − K): Δx = 0 − (−6) = 0 + 6 = 6.',
    'm = Δy/Δx = 2/6 = 1/3.',
    'Menilai kewajaran: dari K ke L bergerak ke kanan (x: −6 → 0) dan tinggi bertambah (y: 0 → 2). Garis naik dari kiri ke kanan, jadi gradiennya harus positif. Hasil −1/3 tidak masuk akal.',
    'Saya tidak setuju dengan kesimpulan Rani. Gradien tangga adalah 1/3: tangga naik 1 m untuk setiap 3 m mendatar, bukan turun.',
  ],
};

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

const FONT = 'Times New Roman';
const SZ = 20;
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const M = { top: 60, bottom: 60, left: 90, right: 90 };
const GREY = 'D9D9D9';

const runs = (t) =>
  String(t)
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((s) =>
      s.startsWith('**')
        ? new TextRun({ text: s.slice(2, -2), bold: true, font: FONT, size: SZ })
        : new TextRun({ text: s, font: FONT, size: SZ }),
    );
const P = (t, o = {}) => new Paragraph({ children: runs(t), spacing: { after: 60 }, ...o });
const cell = (lines, w, o = {}) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders,
    margins: M,
    children: (Array.isArray(lines) ? lines : [lines]).map((l) =>
      P(l, o.center ? { alignment: AlignmentType.CENTER } : {}),
    ),
    ...(o.fill ? { shading: { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } } : {}),
  });

// A4 mendatar, margin 2 cm → lebar isi 16838 − 2×1134 = 14570
const W = [600, 2500, 4000, 5770, 1700];
const makeHeader = () =>
  new TableRow({
    tableHeader: true,
    children: [
      'No.',
      'Indikator',
      'Soal',
      'Kisi-kisi Jawaban per Tahapan Penyelesaian',
      'Skor per Tahapan',
    ].map((h, i) => cell(`**${h}**`, W[i], { fill: GREY, center: true })),
  });

const makeRows = (test) =>
  test.items.map((it, n) => {
    const narasi = NARASI[it.id];
    if (!narasi || narasi.length !== it.rubric.length)
      throw new Error(
        `${it.id}: jumlah tahap narasi (${narasi?.length}) ≠ rubrik (${it.rubric.length})`,
      );
    const indikatorName = it.indicator.replace(
      'Employing Mathematical Concepts',
      'Employing Mathematical Concepts',
    );
    return new TableRow({
      children: [
        cell(String(n + 1), W[0], { center: true }),
        cell(`**${indikatorName}.** ${DESC[it.literacyProcess]}`, W[1]),
        cell([`**${it.title}.** ${it.stem.join(' ')}`, `**${it.question}**`], W[2]),
        cell(
          narasi.map((t, i) => `**Tahap ${i + 1}:** ${t}`),
          W[3],
        ),
        cell(
          [
            ...it.rubric.map(
              (r, i) => `Tahap ${i + 1} = ${r.maxScore}${i === it.rubric.length - 1 ? '.' : ';'}`,
            ),
            '**Skor maksimum = 6**',
          ],
          W[4],
        ),
      ],
    });
  });

const SW = [5800, 1900];
const summary = new Table({
  width: { size: SW[0] + SW[1], type: WidthType.DXA },
  columnWidths: SW,
  rows: [
    new TableRow({
      children: [
        cell('**Indikator**', SW[0], { fill: GREY }),
        cell('**Skor Maksimum**', SW[1], { fill: GREY, center: true }),
      ],
    }),
    ...pre.items.map(
      (it) =>
        new TableRow({
          children: [
            cell(
              it.indicator.replace(
                'Employing Mathematical Concepts, Facts, and Procedures',
                'Employing Mathematical Concepts, Facts, and Procedures',
              ),
              SW[0],
            ),
            cell('6', SW[1], { center: true }),
          ],
        }),
    ),
    new TableRow({
      children: [
        cell('**Total**', SW[0], { fill: GREY }),
        cell('**24**', SW[1], { fill: GREY, center: true }),
      ],
    }),
  ],
});

const line = (label, value) =>
  new Paragraph({
    spacing: { after: 40 },
    children: [new TextRun({ text: `${label}\t: ${value}`, font: FONT, size: 22 })],
    tabStops: [{ type: 'left', position: 1000 }],
  });

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE },
          margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
        },
      },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: 'KISI-KISI SOAL MATHEMATICAL LITERACY',
              bold: true,
              font: FONT,
              size: 24,
            }),
          ],
        }),
        line('Nama', 'Intan Anugra Salsabila'),
        line('Kelas', '3F'),
        line('Materi', 'Kemiringan (Gradien) pada Persamaan Garis Lurus — aplikasi GRADIKA'),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 120 },
          children: [
            new TextRun({
              text: 'TABEL 2. SOAL DAN KISI-KISI JAWABAN TES AWAL',
              bold: true,
              font: FONT,
              size: 22,
            }),
          ],
        }),
        new Table({
          width: { size: W.reduce((a, b) => a + b, 0), type: WidthType.DXA },
          columnWidths: W,
          rows: [makeHeader(), ...makeRows(pre)],
        }),
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: 'TABEL 3. SOAL DAN KISI-KISI JAWABAN TES AKHIR (SOAL PARALEL)',
              bold: true,
              font: FONT,
              size: 22,
            }),
          ],
        }),
        new Table({
          width: { size: W.reduce((a, b) => a + b, 0), type: WidthType.DXA },
          columnWidths: W,
          rows: [makeHeader(), ...makeRows(post)],
        }),
        new Paragraph({ spacing: { after: 200 }, children: [] }),
        summary,
        new Paragraph({
          spacing: { before: 200 },
          children: runs(
            '**Catatan:** Tabel 2 adalah **Tes Awal** dan Tabel 3 adalah **Tes Akhir** pada aplikasi GRADIKA. Soal Tes Akhir paralel dengan Tes Awal: indikator, jumlah tahap, dan skor per tahap sama; konteks dan angka berbeda. Skor maksimum di atas berlaku untuk masing-masing tes. Di aplikasi, setiap tahap disajikan sebagai langkah isian atau pilihan, sehingga skor parsial tetap terjaga dan nilai dihitung otomatis.',
          ),
        }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((b) => {
  fs.writeFileSync(out, b);
  console.log('ok', out);
});

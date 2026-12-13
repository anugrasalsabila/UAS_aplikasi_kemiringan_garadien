// Membuat bahan ajar cetak setara untuk pembelajaran gradien tanpa aplikasi.
// Jalankan dari akar proyek:
// node packages/content/scripts/bahan-ajar-tanpa-aplikasi.cjs .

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
  BorderStyle,
  ShadingType,
  PageBreak,
  SectionType,
} = require('docx');

const root = process.argv[2] || '.';
const out = path.join(root, 'Bahan-Ajar-Gradien-Tanpa-Aplikasi.docx');
const FONT = 'Arial';
const SZ = 20;
const PAGE = 9638;
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const margins = { top: 80, bottom: 80, left: 100, right: 100 };

const run = (text, opts = {}) =>
  new TextRun({ text, font: FONT, size: SZ, ...opts });
const P = (text, opts = {}) =>
  new Paragraph({
    children: typeof text === 'string' ? [run(text)] : text,
    spacing: { after: 100, line: 260 },
    ...opts,
  });
const boldP = (text, opts = {}) =>
  P([run(text, { bold: true })], opts);
const H1 = (text) =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 160, after: 180 },
    children: [run(text, { bold: true, size: 30 })],
  });
const H2 = (text) =>
  new Paragraph({
    spacing: { before: 220, after: 100 },
    keepNext: true,
    children: [run(text, { bold: true, size: 26, color: '2F6B4F' })],
  });
const H3 = (text) =>
  new Paragraph({
    spacing: { before: 160, after: 80 },
    keepNext: true,
    children: [run(text, { bold: true, size: 22 })],
  });
const cell = (text, width, opts = {}) =>
  new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    margins,
    shading: opts.fill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.fill }
      : undefined,
    children: (Array.isArray(text) ? text : [text]).map((t) =>
      typeof t === 'string' ? P(t) : t,
    ),
  });
const table = (widths, rows) =>
  new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows,
  });
const box = (title, lines, fill = 'F3F8F5') =>
  table([PAGE], [
    new TableRow({
      children: [cell([boldP(title), ...lines.map((line) => P(line))], PAGE, { fill })],
    }),
  ]);
const pageBreak = () => new Paragraph({ children: [new (require('docx').PageBreak)()] });
const blanks = (n = 3) =>
  Array.from({ length: n }, () => P('Jawaban: ................................................................................................'));

const children = [
  H1('BAHAN AJAR GRADIKA'),
  P('Pembelajaran Kemiringan (Gradien) Garis Lurus', {
    alignment: AlignmentType.CENTER,
  }),
  P('Versi cetak setara dengan aplikasi — untuk siswa kelas VIII SMP', {
    alignment: AlignmentType.CENTER,
  }),
  P('Nama: ........................................  Kelas: ................  Tanggal: ................', {
    alignment: AlignmentType.CENTER,
  }),
  box('Tujuan', [
    'Kamu dapat membandingkan kecuraman, membaca tanda gradien, menghitung gradien dari grafik atau dua titik, dan menafsirkannya dalam masalah sehari-hari.',
  ]),
  H2('Petunjuk guru'),
  P('Baca soal atau tunjukkan gambar dulu. Berikan waktu berpikir. Jangan membuka kunci sebelum siswa mencoba.'),
  P('Gunakan urutan yang sama di semua modul: worked example, contoh dengan satu bagian kosong, contoh dengan dua bagian kosong, lalu latihan mandiri.'),
  box('Kalimat yang wajib dipakai', [
    '“Baca garis dari kiri ke kanan.”',
    '“Titik yang di depan di atas, di depan juga di bawah.”',
    '“Gradien = naik untuk setiap maju satu langkah.”',
  ]),
  H2('Pengaturan kegiatan'),
  table([3000, 6638], [
    new TableRow({ children: [cell('Pertemuan', 3000, { fill: 'E8F5EC' }), cell('Isi', 6638, { fill: 'E8F5EC' })] }),
    new TableRow({ children: [cell('1', 3000), cell('M0 Siap-siap dan M1 Seberapa Miring?', 6638)] }),
    new TableRow({ children: [cell('2', 3000), cell('M2 Arah Garis dan M3 Gradien dari Grafik', 6638)] }),
    new TableRow({ children: [cell('3', 3000), cell('M4 Gradien dari Dua Titik dan M5 Konteks Nyata', 6638)] }),
  ]),
  pageBreak(),

  H1('PERTEMUAN 1'),
  H2('M0 — Membaca Titik dan Bilangan Negatif'),
  H3('Contoh lengkap'),
  box('Gambar 1', [
    'Bidang koordinat: titik O = (0, 0).',
    'Mulai O, ke kanan 3 kotak, lalu ke atas 2 kotak.',
    'Titik P = (3, 2).',
    'x ditulis dulu, baru y.',
  ], 'EAF2FF'),
  P('Kelompokkan dengan arah: kanan (+x), kiri (−x), atas (+y), bawah (−y).'),
  H3('Contoh dengan satu bagian kosong'),
  P('Letakkan titik Q di (−4, −3). Mulai O. Bergerak ke _____ 4 kotak. Lalu ke _____ 3 kotak.'),
  P('Jawaban: kiri; bawah.'),
  H3('Latihan — maksimal 5 soal'),
  P('1. Letakkan titik P di (−3, 2).'),
  P('2. Letakkan titik P di (4, −1).'),
  P('3. Letakkan titik P di (−2, −5).'),
  P('4. Hitung: 3 − (−4) = …'),
  P('5. Hitung: −2 − 3 = …'),
  box('3 Petunjuk bertingkat', [
    '1) x dulu, kiri atau kanan. y kedua, atas atau bawah.',
    '2) Mengurangi bilangan negatif sama dengan menambah.',
    '3) Contoh serupa: −5 − (−1) = −5 + 1 = −4.',
  ], 'FFF8D6'),
  pageBreak(),

  H2('M1 — Kecuraman dan Gradien'),
  H3('Contoh lengkap'),
  box('Garis a', [
    'Titik awal → maju 1 kotak ke kanan.',
    'Naik 3 kotak.',
    'Untuk setiap maju 1, naik 3.',
    'Gradien garis a = 3.',
  ], 'EAF2FF'),
  box('Garis b', [
    'Maju 4 kotak dan naik 6 kotak.',
    'Untuk setiap maju 1, naik 6/4 = 1,5.',
    'Garis a lebih curam karena 3 lebih besar dari 1,5.',
  ], 'FFF1E6'),
  H3('Bandingkan kecuraman'),
  P('Garis mana yang lebih curam?'),
  table([480, 4508, 4650], [
    new TableRow({ children: [cell('No.', 480, { fill: 'E8F5EC' }), cell('Garis a', 4508, { fill: 'E8F5EC' }), cell('Garis b', 4650, { fill: 'E8F5EC' })] }),
    new TableRow({ children: [cell('1', 480), cell('maju 2, naik 4 → 4/2 = 2', 4508), cell('maju 5, naik 5 → 5/5 = 1', 4650)] }),
  ]),
  P('Jawab: Garis ____ lebih curam. Alasan: __________________________________________'),
  box('Umpan balik jika salah', [
    'Jangan hanya melihat ujung garis yang lebih tinggi.',
    'Hitung naik dibagi maju untuk setiap garis.',
  ], 'FFF8D6'),
  pageBreak(),

  H1('PERTEMUAN 2'),
  H2('M2 — Arah Garis dan Tanda Gradien'),
  box('Pegangan arah', [
    'Baca garis dari kiri ke kanan.',
    'Naik → gradien positif (+).',
    'Turun → gradien negatif (−).',
    'Datar → gradien 0.',
    'Tegak → gradien tidak terdefinisi.',
  ], 'FFF8D6'),
  H3('Tunjukkan empat garis'),
  table([480, 3000, 6158], [
    new TableRow({ children: [cell('No.', 480, { fill: 'E8F5EC' }), cell('Arah', 3000, { fill: 'E8F5EC' }), cell('Tanda', 6158, { fill: 'E8F5EC' })] }),
    new TableRow({ children: [cell('1', 480), cell('Naik', 3000), cell('Positif', 6158)] }),
    new TableRow({ children: [cell('2', 480), cell('Turun', 3000), cell('Negatif', 6158)] }),
    new TableRow({ children: [cell('3', 480), cell('Datar', 3000), cell('0', 6158)] }),
    new TableRow({ children: [cell('4', 480), cell('Tegak', 3000), cell('Tidak terdefinisi', 6158)] }),
  ]),
  H3('Kelompokkan garis'),
  P('Garis a: naik. Garis b: turun. Garis c: datar. Garis d: tegak. Garis e: turun sedikit. Garis f: naik.'),
  P('Kelompok positif: __________  Negatif: __________  Nol: __________  Tidak terdefinisi: __________'),
  P('Cek jawabanmu: positif = naik ke kanan; negatif = turun ke kanan.'),
  pageBreak(),

  H2('M3 — Gradien dari Grafik'),
  H3('Contoh lengkap'),
  box('Garis naik', [
    'Mulai dari titik kiri. Maju 3 kotak.',
    'Naik 6 kotak.',
    'Δx = 3; Δy = 6.',
    'm = Δy/Δx = 6/3 = 2.',
  ], 'EAF2FF'),
  H3('Contoh turun'),
  box('Garis turun', [
    'Maju 4 kotak. Δx = 4.',
    'Turun 2 kotak. Turun ditulis negatif. Δy = −2.',
    'm = −2/4 = −1/2.',
  ], 'FFF1E6'),
  H3('Dua contoh kosong'),
  P('A. Maju 4, turun 6: Δx = ___, Δy = ___, m = ___'),
  P('B. Maju 3, turun 6: Δx = ___, Δy = ___, m = ___'),
  P('Jawaban A: 4, −6, −3/2. Jawaban B: 3, −6, −2.'),
  H3('Latihan mandiri'),
  P('Gambar garis-garis berikut pada kertas berpetak atau salin koordinatnya. Hitung m.'),
  table([480, 3000, 3000, 3158], [
    new TableRow({ children: [cell('No.', 480, { fill: 'E8F5EC' }), cell('A', 3000, { fill: 'E8F5EC' }), cell('B', 3000, { fill: 'E8F5EC' }), cell('Jawaban', 3158, { fill: 'E8F5EC' })] }),
    new TableRow({ children: [cell('1', 480), cell('(-3, -2)', 3000), cell('(1, 2)', 3000), cell('', 3158)] }),
    new TableRow({ children: [cell('2', 480), cell('(-2, 3)', 3000), cell('(2, 1)', 3000), cell('', 3158)] }),
    new TableRow({ children: [cell('3', 480), cell('(-4, -1)', 3000), cell('(2, 2)', 3000), cell('', 3158)] }),
    new TableRow({ children: [cell('4', 480), cell('(-1, 3)', 3000), cell('(1, -3)', 3000), cell('', 3158)] }),
    new TableRow({ children: [cell('5', 480), cell('(-2, -4)', 3000), cell('(1, 5)', 3000), cell('', 3158)] }),
  ]),
  box('Kunci perbaikan', [
    'Hitung maju ke kanan untuk Δx. Hitung naik atau turun untuk Δy.',
    'Jika salah, lihat langkah yang keliru: tukar Δx/Δy atau salah tanda.',
  ], 'FFF8D6'),
  pageBreak(),

  H1('PERTEMUAN 3'),
  H2('M4 — Gradien dari Dua Titik'),
  H3('Contoh lengkap'),
  box('A(1, 2) dan B(4, 8)', [
    'Titik 1 ● = (1, 2); titik 2 ■ = (4, 8).',
    'Δy = y₂ − y₁ = 8 − 2 = 6.',
    'Δx = x₂ − x₁ = 4 − 1 = 3.',
    'm = Δy/Δx = 6/3 = 2.',
  ], 'EAF2FF'),
  H3('Latihan — 5 soal'),
  P('1. A(−2, 1) dan B(2, −7).'),
  P('2. C(1, −2) dan D(4, 4).'),
  P('3. E(−3, 2) dan F(3, 5).'),
  P('4. G(−1, 3) dan H(4, 3).'),
  P('5. K(2, −3) dan L(2, 4).'),
  box('3 Petunjuk bertingkat', [
    '1) Gradien = perubahan y dibagi perubahan x.',
    '2) Titik yang di depan di atas, di depan juga di bawah.',
    '3) Contoh serupa: C(0, 4), D(2, 0) → Δy = −4, Δx = 2, m = −2.',
  ], 'FFF8D6'),
  box('Umpan balik spesifik', [
    'Jika hasil salah karena tanda: cek pengurangan bilangan negatif.',
    'Jika urutan campur: titik depan harus digunakan konsisten pada pembilang dan penyebut.',
    'Jika Δx = 0: garis tegak. Gradien tidak terdefinisi.',
  ], 'FFF8D6'),
  pageBreak(),

  H2('M5 — Pemandu 4 Langkah'),
  P('Pahami → Rumuskan → Hitung → Tafsirkan'),

  H3('Tugas 1 — Papan untuk Gerobak'),
  P('Bak truk tingginya 1 m. Papan mendatar 3 m. Pak Udin kuat mendorong gerobak di papan dengan gradien paling besar 1/4.'),
  P('Pahami: informasi relevan = tinggi bak _____ dan panjang mendatar _____. Warna papan tidak digunakan.'),
  P('Rumuskan: m = (naik) / (mendatar) = _____ / _____'),
  P('Hitung: m = _____'),
  P('Tafsirkan: Apakah papan bisa dipakai? _____ Alasan: ______________________________'),
  P('Kunci: m = 1/3 ≈ 0,33. Ini lebih besar dari 1/4 = 0,25, jadi papan terlalu curam.'),

  H3('Tugas 2 — Ongkos Kirim Paket'),
  P('Paket 2 kg ongkosnya Rp18.000. Paket 5 kg ongkosnya Rp30.000. Ongkos bertambah sama untuk setiap 1 kg.'),
  P('Pahami: tulis dua titik: (2, 18.000) dan (____, ____).'),
  P('Rumuskan: m = (30.000 − 18.000)/(5 − 2).'),
  P('Hitung: tambahan ongkos tiap 1 kg = Rp________ per kg.'),
  P('Tafsirkan: ongkos paket 8 kg = Rp________.'),
  P('Kunci: Rp4.000/kg; ongkos 8 kg = Rp30.000 + 3 × Rp4.000 = Rp42.000.'),

  H3('Tugas 3 — Rangka Atap Rumah'),
  P('Puncak atap 1,5 m lebih tinggi dari dinding. Jarak mendatar tepi dinding ke tengah adalah 3 m.'),
  P('Rumuskan: m = 1,5/3.'),
  P('Sederhanakan: 1,5/3 = ____/____'),
  P('Tafsirkan arti: atap naik ____ m untuk setiap ____ m mendatar.'),
  P('Kunci: 1/2; naik 1 m setiap 2 m mendatar.'),

  H3('Tugas 4 — Tangga Rumah Sinta'),
  P('Satu anak tangga tingginya 18 cm dan lebarnya 27 cm.'),
  P('Rumuskan: m = 18/27.'),
  P('Sederhanakan: m = ____/____'),
  P('Pilihan tangga lebih landai: 15/30, 20/25, atau 18/24?'),
  P('Kunci: 18/27 = 2/3. Pilih 15/30 = 1/2 karena lebih kecil dari 2/3.'),
  pageBreak(),

  H1('KUNCI JAWABAN GURU'),
  H2('M0'),
  P('M0-S2: Q = (−4, −3), kanan kiri dan atas bawah mengikuti tanda koordinat.'),
  P('Mengurangi negatif: 3 − (−4) = 7; −2 − 3 = −5.'),
  H2('M1'),
  P('Garis a pada soal pertama lebih curam: 4/2 = 2 dan 5/5 = 1.'),
  P('Garis b pada contoh 6/3 dan 2/1: b lebih curam.'),
  H2('M2'),
  P('Positif: garis naik. Negatif: garis turun. 0: garis datar. Tidak terdefinisi: garis tegak.'),
  H2('M3'),
  P('Jawaban lima soal: 1, −1/2, 1/2, −3, 3.'),
  H2('M4'),
  P('Jawaban lima soal: −2, 2, 1/2, 0, tidak terdefinisi.'),
  P('Urutan titik boleh dibalik jika pembilang dan penyebut menggunakan urutan yang sama.'),
  H2('M5'),
  P('Papan = 1/3 → terlalu curam. Ongkos = Rp4.000/kg → Rp42.000 untuk 8 kg.'),
  P('Atap = 1/2. Tangga = 2/3; tangga 15/30 = 1/2 lebih landai.'),
  H2('Refleksi singkat'),
  P('Berilah satu kesempatan: “Bagian mana yang paling sulit? Langkah mana yang akan kamu perbaiki?”'),
  P('Jangan menyebut jawaban akhir Tes Awal sebelum Tes Akhir. Bahan ini khusus untuk pembelajaran.'),
];

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: SZ },
      },
    },
  },
  sections: [
    {
      properties: {
        type: SectionType.CONTINUOUS,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 900, bottom: 900, left: 1200, right: 1200 },
        },
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  require('fs').writeFileSync(out, buffer);
  console.log(`Berkas dibuat: ${out}`);
});

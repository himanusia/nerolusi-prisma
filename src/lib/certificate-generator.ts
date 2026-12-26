import fs from "fs";
import path from "path";
import {
  PDFDocument,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { SUBTEST_NAMES } from "~/app/(main)/(soal)/tryout/[packageId]/_components/subtest-utils";
import { MAX_SCORE, type getTryoutSummary } from "~/lib/tryoutScore";

interface CertificateData {
  name: string;
  birthDate: Date;
  birthPlace: string;
  school: string;
  testDate: Date;
  testName: string;
  testYear: number;
  summary: ReturnType<typeof getTryoutSummary>;
  /** Nilai akhir per kode subtes, sama dengan yang tampil di halaman skor. */
  scores: Record<string, number>;
}

const PAGE = { width: 842, height: 595 };
const MARGIN = 48;

const hex = (value: string) => {
  const n = parseInt(value, 16);
  return rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

// Warna sama dengan tema website (tailwind.config.ts).
const COLOR = {
  green: hex("2b7f57"),
  lit: hex("32b274"),
  deep: hex("12402c"),
  tint: hex("eef6f1"),
  ink: hex("0d1b14"),
  soft: hex("4c5b53"),
  faint: hex("7a8780"),
  line: hex("dfe7e2"),
  amber: hex("f0ad2c"),
  red: hex("c2412d"),
  redTint: hex("fcefec"),
  gray: hex("eef0ef"),
  mint: hex("b9d8c8"),
  white: rgb(1, 1, 1),
};

const GROUPS = [
  { title: "Tes Potensi Skolastik", types: ["pu", "pk", "ppu", "pbm"] },
  { title: "Tes Literasi", types: ["lbi", "lbe"] },
  { title: "Tes Penalaran Matematika", types: ["pm"] },
] as const;

/** Tryout mulai bulan Juni adalah persiapan UTBK tahun berikutnya. */
export function getUtbkYear(date: Date): number {
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return wib.getUTCFullYear() + (wib.getUTCMonth() >= 5 ? 1 : 0);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

/** Font bawaan PDF tidak punya emoji dan huruf non-Latin, jadi dibuang. */
function printable(text: string, font: PDFFont): string {
  const supported = new Set(font.getCharacterSet());
  return [...text.normalize("NFC")]
    .filter((char) => supported.has(char.codePointAt(0)!))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/** Mengecilkan huruf, lalu memotong, supaya teks panjang tidak keluar batas. */
function fit(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
  minSize: number,
) {
  let value = printable(text, font);
  while (size > minSize && font.widthOfTextAtSize(value, size) > maxWidth) {
    size -= 0.5;
  }
  if (font.widthOfTextAtSize(value, size) > maxWidth) {
    while (value && font.widthOfTextAtSize(`${value}...`, size) > maxWidth) {
      value = value.slice(0, -1);
    }
    value = `${value.trimEnd()}...`;
  }
  return { value, size };
}

function roundedRect(
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: ReturnType<typeof rgb>,
) {
  const r = Math.min(radius, width / 2, height / 2);
  // Koordinat SVG dimulai dari kiri atas.
  page.drawSvgPath(
    `M${r},0 H${width - r} Q${width},0 ${width},${r} V${height - r} Q${width},${height} ${width - r},${height} H${r} Q0,${height} 0,${height - r} V${r} Q0,0 ${r},0 Z`,
    { x, y: y + height, color },
  );
}

const readPublic = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), "public", file));

export async function generateCertificate(
  data: CertificateData,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Sertifikat ${data.testName}`);
  pdf.setAuthor("Nerolusi");
  const page = pdf.addPage([PAGE.width, PAGE.height]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);

  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    font = regular,
    color = COLOR.ink,
  ) => page.drawText(value, { x, y, size, font, color });
  const centered = (
    value: string,
    center: number,
    y: number,
    size: number,
    font: PDFFont,
    color: ReturnType<typeof rgb>,
  ) =>
    text(value, center - font.widthOfTextAtSize(value, size) / 2, y, size, font, color);

  // ---- Latar ----
  // Garis miring di pojok mengikuti bentuk huruf N di logo.
  const stripes: [string, ReturnType<typeof rgb>][] = [
    ["M640,0 H842 V202 Z", COLOR.deep],
    ["M606,0 H626 L842,216 V236 Z", COLOR.green],
    ["M586,0 H594 L842,248 V256 Z", COLOR.amber],
  ];
  for (const [shape, color] of stripes) {
    page.drawSvgPath(shape, { x: 0, y: PAGE.height, color });
  }
  page.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: 8, color: COLOR.deep });
  page.drawRectangle({ x: 0, y: 8, width: PAGE.width, height: 3, color: COLOR.amber });

  try {
    const watermark = await pdf.embedPng(readPublic("logo_black.png"));
    page.drawImage(watermark, { x: 20, y: 20, width: 400, height: 400, opacity: 0.03 });
    // Isi gambar logo2.png hanya di bagian tengah, sisanya kosong.
    const logo = await pdf.embedPng(readPublic("logo2.png"));
    page.drawImage(logo, { x: MARGIN - 4, y: 427, width: 210, height: 210 });
  } catch (error) {
    console.error("Gagal memuat logo sertifikat:", error);
    text("NEROLUSI", MARGIN, 520, 28, bold, COLOR.green);
  }

  centered("UTBK", 776, 540, 13, bold, COLOR.mint);
  centered(String(data.testYear), 776, 512, 30, bold, COLOR.white);

  // ---- Judul ----
  const title = fit(`SERTIFIKAT HASIL ${data.testName}`, bold, 25, 620, 13);
  text(title.value, MARGIN, 450, title.size, bold, COLOR.deep);
  text(
    `Ujian Tulis Berbasis Komputer (UTBK) ${data.testYear}`,
    MARGIN,
    430,
    12.5,
    regular,
    COLOR.soft,
  );

  // ---- Data siswa ----
  const leftWidth = 350;
  text("Nama", MARGIN, 377, 9.5, regular, COLOR.faint);
  const name = fit(data.name, bold, 25, leftWidth, 9);
  text(name.value, MARGIN, 350, name.size, bold, COLOR.ink);
  page.drawRectangle({ x: MARGIN, y: 337, width: 56, height: 3, color: COLOR.amber });

  const details: [string, string][] = [
    ["Tempat / Tanggal Lahir", `${data.birthPlace}, ${formatDate(data.birthDate)}`],
    ["Asal Sekolah", data.school],
  ];
  details.forEach(([label, value], index) => {
    const y = 311 - index * 38;
    const shown = fit(value, bold, 12, leftWidth, 8.5);
    text(label, MARGIN, y, 9.5, regular, COLOR.faint);
    text(shown.value, MARGIN, y - 15, shown.size, bold, COLOR.ink);
  });

  // Lebar teks dari pdf-lib sedikit lebih kecil dari aslinya, jadi ditambah jarak.
  let x = MARGIN;
  const sentence: [string, PDFFont, ReturnType<typeof rgb>][] = [
    ["Telah mengikuti TO UTBK ", regular, COLOR.soft],
    ["by Nerolusi", italic, COLOR.green],
    [` pada tanggal ${formatDate(data.testDate)}.`, regular, COLOR.soft],
  ];
  for (const [part, font, color] of sentence) {
    text(part, x, 224, 10, font, color);
    x += font.widthOfTextAtSize(part, 10) + 1.5;
  }
  text("Dengan hasil UTBK sebagai berikut:", MARGIN, 209, 10, regular, COLOR.soft);

  // ---- Rekap ----
  const cardY = 62;
  const cardHeight = 122;
  roundedRect(page, MARGIN, cardY, leftWidth, cardHeight, 14, COLOR.deep);
  text("Skor rata-rata", MARGIN + 20, cardY + 91, 11, bold, COLOR.mint);
  text(String(data.summary.averageScore), MARGIN + 18, cardY + 38, 54, bold, COLOR.white);

  const tiles = [
    { label: "Benar", value: data.summary.correct, color: COLOR.green, bg: COLOR.tint },
    { label: "Salah", value: data.summary.wrong, color: COLOR.red, bg: COLOR.redTint },
    { label: "Kosong", value: data.summary.empty, color: COLOR.soft, bg: COLOR.gray },
  ];
  tiles.forEach((tile, index) => {
    const tileX = MARGIN + 145 + index * 64;
    roundedRect(page, tileX, cardY + 21, 58, 80, 10, tile.bg);
    centered(String(tile.value), tileX + 29, cardY + 60, 23, bold, tile.color);
    centered(tile.label, tileX + 29, cardY + 39, 9, regular, tile.color);
  });

  // ---- Nilai per subtes ----
  const rightX = 446;
  const rightEnd = PAGE.width - MARGIN;
  const barWidth = rightEnd - rightX;
  let y = 356;
  for (const group of GROUPS) {
    text(group.title, rightX, y, 12, bold, COLOR.green);
    y -= 21;
    for (const type of group.types) {
      const score = Math.round(data.scores[type] ?? 0);
      const value = String(score);
      text(SUBTEST_NAMES[type].full, rightX, y, 10.5, regular, COLOR.ink);
      text(value, rightEnd - bold.widthOfTextAtSize(value, 12), y, 12, bold, COLOR.ink);
      roundedRect(page, rightX, y - 9, barWidth, 4, 2, COLOR.line);
      if (score > 0) {
        const filled = Math.max((score / MAX_SCORE) * barWidth, 4);
        roundedRect(page, rightX, y - 9, filled, 4, 2, COLOR.lit);
      }
      y -= 30;
    }
    y -= 8;
  }

  return pdf.save();
}

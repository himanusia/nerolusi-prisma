import type ExcelJS from "exceljs";
import { YEARS, type MajorDetail, type YearRow } from "./jurusanDetail";

export interface JurusanRow {
  university: string;
  /** Kosong berarti hanya menambah universitas. */
  major: string;
  passingGrade: number | null;
  /** Data halaman Cek Peluang PTN, kalau kolomnya diisi. */
  detail?: MajorDetail;
}

export interface ParsedJurusan {
  rows: JurusanRow[];
  errors: string[];
}

const HEADER = {
  university: /^(universitas|nama universitas|nama perguruan tinggi)$/i,
  major: /^(jurusan|nama jurusan|prodi|program studi)$/i,
  grade: /^passing ?grade$/i,
  level: /^jenjang$/i,
};
/** Nama sheet yang boleh dianggap sebagai nama universitas. */
const CAMPUS = /universitas|institut|politeknik|sekolah tinggi|akademi/i;

const clean = (value: string) => value.replace(/\s+/g, " ").trim();

const cellText = (row: ExcelJS.Row, column: number) => {
  if (!column) return "";
  const cell = row.getCell(column);
  return cell.value == null ? "" : clean(String(cell.text ?? ""));
};

const SUBTES: Record<string, string> = {
  PU: "kpu",
  KPU: "kpu",
  PPU: "ppu",
  PBM: "pbm",
  PK: "pk",
  LBI: "lbi",
  LIP: "lbi",
  LBE: "lbe",
  PM: "pm",
};
const SUBTES_CODE: Record<string, string> = {
  kpu: "PU",
  ppu: "PPU",
  pbm: "PBM",
  pk: "PK",
  lbi: "LIP",
  lbe: "LBE",
  pm: "PM",
};

const yearTitles = (title: string) => YEARS.map((year) => `${title} ${year}`);
/** Judul kolom detail, urut seperti di template Data Jurusan. */
const DETAIL_COLUMNS = [
  "Jenjang",
  "Rumpun",
  "Deskripsi",
  "Mata Kuliah",
  "Prospek Kerja",
  ...yearTitles("SNBP Kuota"),
  ...yearTitles("SNBP Pendaftar"),
  ...yearTitles("Nilai Rapor"),
  "Status Rapor",
  "Mapel Utama 1",
  "Mapel Utama 2",
  ...yearTitles("SNBT Kuota"),
  ...yearTitles("SNBT Pendaftar"),
  ...yearTitles("SNBT Passing Grade"),
  "Subtes 1",
  "Bobot 1 (%)",
  "Subtes 2",
  "Bobot 2 (%)",
  "Subtes 3",
  "Bobot 3 (%)",
  "Saran Materi Yang Ditingkatkan",
];

/** Menerima 1231, 1.231, dan 92,5. Kosong menjadi null. */
function toNumber(value: string) {
  let plain = value.replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+$/.test(plain)) plain = plain.replace(/\./g, "");
  plain = plain.replace(",", ".");
  return plain === "" ? null : Number(plain);
}

/** Membaca kolom detail satu baris. Null kalau semuanya kosong. */
function readDetail(
  row: ExcelJS.Row,
  titles: Map<string, number>,
  warn: (message: string) => void,
): MajorDetail | null {
  const raw = (title: string) => {
    const column = titles.get(title.toLowerCase());
    const cell = column ? row.getCell(column) : null;
    return cell?.value == null ? "" : String(cell.text ?? "").trim();
  };
  const number = (title: string, min: number, max: number) => {
    const value = toNumber(raw(title));
    if (value === null) return null;
    if (Number.isNaN(value) || value < min || value > max) {
      warn(`${title} "${raw(title)}" tidak wajar, jadi dikosongkan.`);
      return null;
    }
    return value;
  };
  const whole = (title: string) => {
    const value = number(title, 1, 10_000_000);
    return value === null ? null : Math.round(value);
  };
  const list = (value: string, separator: RegExp) =>
    value
      .split(separator)
      .map((item) => clean(item).slice(0, 300))
      .filter(Boolean)
      .slice(0, 30);

  const jalur = (tag: string, gradeTitle: string, max: number): YearRow[] =>
    YEARS.map((year) => ({
      year,
      quota: whole(`${tag} Kuota ${year}`),
      applicants: whole(`${tag} Pendaftar ${year}`),
      grade: number(`${gradeTitle} ${year}`, 0, max),
    }));

  const snbp = jalur("SNBP", "Nilai Rapor", 100);
  // Template lama hanya punya satu kolom "Nilai Rapor".
  snbp[2]!.grade ??= number("Nilai Rapor", 0, 100);

  const detail: MajorDetail = {
    jenjang: clean(raw("Jenjang")).slice(0, 50),
    rumpun: clean(raw("Rumpun")).slice(0, 200),
    deskripsi: clean(raw("Deskripsi")).slice(0, 2000),
    matkul: list(raw("Mata Kuliah"), /;/),
    prospek: list(raw("Prospek Kerja"), /;/),
    raporResmi: /^resmi$/i.test(raw("Status Rapor")),
    mapel: [raw("Mapel Utama 1"), raw("Mapel Utama 2")]
      .map((item) => clean(item).slice(0, 300))
      .filter(Boolean),
    snbp,
    snbt: jalur("SNBT", "SNBT Passing Grade", 1000),
    subtes: [1, 2, 3].flatMap((i) => {
      const code = raw(`Subtes ${i}`).toUpperCase();
      if (!code) return [];
      const slug = SUBTES[code];
      if (!slug) warn(`Kode subtes "${code}" tidak dikenal.`);
      return slug ? [{ slug, bobot: number(`Bobot ${i} (%)`, 0, 100) ?? 0 }] : [];
    }),
    saran: list(raw("Saran Materi Yang Ditingkatkan"), /\n|;/).map((item) =>
      item.replace(/^\d+[.)]\s*/, ""),
    ),
  };

  // Jenjang dan passing grade UTBK 2027 saja belum cukup untuk dianalisis.
  const filled =
    detail.rumpun ||
    detail.deskripsi ||
    detail.matkul.length ||
    detail.prospek.length ||
    detail.mapel.length ||
    detail.subtes.length ||
    detail.saran.length ||
    [...detail.snbp, ...detail.snbt].some((r) => r.quota ?? r.applicants) ||
    detail.snbp.some((r) => r.grade !== null) ||
    detail.snbt.slice(0, 2).some((r) => r.grade !== null);
  return filled ? detail : null;
}

/** Cari baris judul kolom di 10 baris pertama. */
function findHeader(sheet: ExcelJS.Worksheet) {
  for (let number = 1; number <= Math.min(10, sheet.rowCount); number++) {
    const row = sheet.getRow(number);
    const columns = { university: 0, major: 0, grade: 0, level: 0 };
    const titles = new Map<string, number>();
    for (let column = 1; column <= row.cellCount; column++) {
      const title = cellText(row, column);
      if (title) titles.set(title.toLowerCase(), column);
      for (const key of Object.keys(HEADER) as (keyof typeof HEADER)[]) {
        if (HEADER[key].test(title)) columns[key] ||= column;
      }
    }
    if (columns.major || columns.university) {
      return { number, columns, titles };
    }
  }
  return null;
}

/**
 * Membaca tiga bentuk Excel:
 * 1. Template Data Jurusan, sama dengan hasil "Download Excel".
 * 2. Tiga kolom saja: Universitas, Jurusan, Passing Grade.
 * 3. Daftar PTN: satu sheet per universitas dengan kolom Prodi/Program Studi.
 */
export function parseJurusanWorkbook(workbook: ExcelJS.Workbook): ParsedJurusan {
  const rows: JurusanRow[] = [];
  const errors: string[] = [];

  // Sheet daftar kampus dipakai untuk melengkapi nama sheet yang terpotong
  // (Excel membatasi nama sheet 31 huruf).
  const campusNames: string[] = [];
  workbook.eachSheet((sheet) => {
    const header = findHeader(sheet);
    if (!header || header.columns.major) return;
    sheet.eachRow((row, number) => {
      const value = cellText(row, header.columns.university);
      if (number > header.number && value) campusNames.push(value);
    });
  });

  workbook.eachSheet((sheet) => {
    const header = findHeader(sheet);
    if (!header?.columns.major) return;
    const { columns, titles } = header;
    const isTemplate = titles.has("rumpun");

    let sheetCampus = "";
    if (!columns.university) {
      const name = clean(sheet.name);
      sheetCampus =
        campusNames.find((c) => name.length >= 31 && c.startsWith(name)) ?? name;
      if (!CAMPUS.test(sheetCampus) && !campusNames.includes(sheetCampus)) {
        errors.push(
          `Sheet "${sheet.name}" dilewati: tidak ada kolom Universitas.`,
        );
        return;
      }
    }

    sheet.eachRow((row, number) => {
      if (number <= header.number) return;
      const university = sheetCampus || cellText(row, columns.university);
      let major = cellText(row, columns.major);
      const grade = cellText(row, columns.grade);
      const where = `Sheet "${sheet.name}" baris ${number}`;

      if (sheetCampus && !major) return;
      if (!university && !major && !grade) return;
      if (!university) {
        errors.push(`${where}: nama universitas kosong.`);
        return;
      }

      // S1 dan D3 bisa punya nama prodi yang sama.
      const level = cellText(row, columns.level);
      const hasLevel =
        isTemplate &&
        new RegExp(`^${level}\\b|\\(${level}\\)$`, "i").test(major);
      if (major && /^[ds]-?\d$/i.test(level) && !/^s-?1$/i.test(level) && !hasLevel) {
        major += ` (${level})`;
      }

      if (isTemplate) {
        if (university.length > 200 || major.length > 200) {
          errors.push(`${where}: nama lebih dari 200 huruf.`);
          return;
        }
        const detail = major
          ? readDetail(row, titles, (message) =>
              errors.push(`${where} (${major}): ${message}`),
            )
          : null;
        const grades = YEARS.map((year) => {
          const value = toNumber(
            cellText(row, titles.get(`snbt passing grade ${year}`) ?? 0),
          );
          return value !== null && value >= 0 && value <= 1000
            ? Math.round(value)
            : null;
        });
        rows.push({
          university,
          major,
          passingGrade: grades[2] ?? grades[1] ?? grades[0] ?? null,
          ...(detail && { detail }),
        });
        return;
      }


      const passingGrade = grade ? Number(grade) : null;
      if (
        passingGrade !== null &&
        (!Number.isInteger(passingGrade) ||
          passingGrade < 0 ||
          passingGrade > 1000)
      ) {
        errors.push(`${where}: passing grade "${grade}" harus angka 0-1000.`);
        return;
      }
      if (university.length > 200 || major.length > 200) {
        errors.push(`${where}: nama lebih dari 200 huruf.`);
        return;
      }

      rows.push({ university, major, passingGrade });
    });
  });

  return { rows, errors };
}

/** Kebalikan dari readDetail, untuk "Download Excel". */
function detailCells(detail: MajorDetail) {
  const cells: Record<string, string | number | null> = {
    Jenjang: detail.jenjang,
    Rumpun: detail.rumpun,
    Deskripsi: detail.deskripsi,
    "Mata Kuliah": detail.matkul.join("; "),
    "Prospek Kerja": detail.prospek.join("; "),
    "Status Rapor": detail.raporResmi ? "Resmi" : "Prediksi",
    "Mapel Utama 1": detail.mapel[0] ?? null,
    "Mapel Utama 2": detail.mapel[1] ?? null,
    "Saran Materi Yang Ditingkatkan": detail.saran.join("\n"),
  };
  for (const [tag, rows, grade] of [
    ["SNBP", detail.snbp, "Nilai Rapor"],
    ["SNBT", detail.snbt, "SNBT Passing Grade"],
  ] as const) {
    for (const row of rows) {
      cells[`${tag} Kuota ${row.year}`] = row.quota;
      cells[`${tag} Pendaftar ${row.year}`] = row.applicants;
      cells[`${grade} ${row.year}`] = row.grade;
    }
  }
  detail.subtes.forEach(({ slug, bobot }, i) => {
    cells[`Subtes ${i + 1}`] = SUBTES_CODE[slug] ?? null;
    cells[`Bobot ${i + 1} (%)`] = bobot;
  });
  return cells;
}

/** Isi workbook dengan data website, supaya admin tinggal melanjutkan. */
export function fillJurusanWorkbook(
  workbook: ExcelJS.Workbook,
  universities: {
    name: string;
    Major: { id: number; name: string; passingGrade: number | null }[];
  }[],
  details: Map<number, MajorDetail>,
) {
  const sheet = workbook.addWorksheet("Data Jurusan", {
    views: [{ state: "frozen", xSplit: 2, ySplit: 1 }],
  });
  sheet.columns = [
    { header: "Universitas", width: 45 },
    { header: "Jurusan", width: 45 },
    ...DETAIL_COLUMNS.map((header) => ({ header, width: 18 })),
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).alignment = { wrapText: true, vertical: "top" };

  for (const university of universities) {
    if (!university.Major.length) sheet.addRow([university.name]);
    for (const major of university.Major) {
      const detail = details.get(major.id);
      const cells = detail ? detailCells(detail) : {};
      cells["SNBT Passing Grade 2027"] ??= detail ? null : major.passingGrade;
      sheet.addRow([
        university.name,
        major.name,
        ...DETAIL_COLUMNS.map((title) => cells[title] ?? null),
      ]);
    }
  }

  const help = workbook.addWorksheet("Petunjuk");
  help.getColumn(1).width = 90;
  for (const line of [
    "Tambahkan data baru di baris paling bawah sheet Data Jurusan.",
    "Satu baris berisi satu jurusan. Nama universitas ditulis di setiap baris.",
    "Judul kolom di baris 1 jangan diubah. Kolom yang belum ada datanya boleh dikosongkan.",
    "Jurusan baru muncul di Cek Peluang PTN kalau kolom detailnya diisi.",
    "Kolom 2027 tampil sebagai prediksi. Kalau kosong, dihitung dari 2025 dan 2026.",
    "Mata Kuliah dan Prospek Kerja dipisah titik koma (;). Saran Materi satu per baris.",
    "Kode subtes: PU, PPU, PBM, PK, LIP, LBE, PM. Status Rapor: Resmi atau Prediksi.",
    "Untuk mengubah data, ganti isinya lalu import lagi. Isi detail satu baris ditimpa semuanya.",
    "Menghapus baris di Excel TIDAK menghapus data di website.",
    "Mengganti nama di Excel akan membuat data baru. Ganti nama lewat website.",
  ]) {
    help.addRow([line]);
  }
}

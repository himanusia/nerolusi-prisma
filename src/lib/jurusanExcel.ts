import type ExcelJS from "exceljs";

export interface JurusanRow {
  university: string;
  /** Kosong berarti hanya menambah universitas. */
  major: string;
  passingGrade: number | null;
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

/** Cari baris judul kolom di 10 baris pertama. */
function findHeader(sheet: ExcelJS.Worksheet) {
  for (let number = 1; number <= Math.min(10, sheet.rowCount); number++) {
    const row = sheet.getRow(number);
    const columns = { university: 0, major: 0, grade: 0, level: 0 };
    for (let column = 1; column <= row.cellCount; column++) {
      const title = cellText(row, column);
      for (const key of Object.keys(HEADER) as (keyof typeof HEADER)[]) {
        if (HEADER[key].test(title)) columns[key] ||= column;
      }
    }
    if (columns.major || columns.university) return { number, columns };
  }
  return null;
}

/**
 * Membaca dua bentuk Excel:
 * 1. Hasil "Download Excel": kolom Universitas, Jurusan, Passing Grade.
 * 2. Daftar PTN: satu sheet per universitas dengan kolom Prodi/Program Studi.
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
    const { columns } = header;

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
      if (major && level && !/^s-?1$/i.test(level)) major += ` (${level})`;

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

/** Isi workbook dengan data website, supaya admin tinggal melanjutkan. */
export function fillJurusanWorkbook(
  workbook: ExcelJS.Workbook,
  universities: {
    name: string;
    Major: { name: string; passingGrade: number | null }[];
  }[],
) {
  const sheet = workbook.addWorksheet("Jurusan", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sheet.columns = [
    { header: "Universitas", width: 45 },
    { header: "Jurusan", width: 45 },
    { header: "Passing Grade", width: 16 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const university of universities) {
    if (!university.Major.length) sheet.addRow([university.name]);
    for (const major of university.Major) {
      sheet.addRow([university.name, major.name, major.passingGrade]);
    }
  }

  const help = workbook.addWorksheet("Petunjuk");
  help.getColumn(1).width = 90;
  for (const line of [
    "Tambahkan data baru di baris paling bawah sheet Jurusan.",
    "Satu baris berisi satu jurusan. Nama universitas ditulis di setiap baris.",
    "Passing Grade boleh dikosongkan.",
    "Untuk mengubah passing grade, ganti angkanya lalu import lagi.",
    "Menghapus baris di Excel TIDAK menghapus data di website.",
    "Mengganti nama di Excel akan membuat data baru. Ganti nama lewat website.",
  ]) {
    help.addRow([line]);
  }
}

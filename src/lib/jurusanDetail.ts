import { z } from "zod";

export const YEARS = [2025, 2026, 2027] as const;
/** Tahun yang angkanya masih perkiraan. */
export const PREDICTED_YEAR = 2027;

const amount = z.number().int().min(1).nullable();
const yearRow = z.object({
  year: z.number().int(),
  quota: amount,
  applicants: amount,
  /** Passing grade: nilai rapor untuk SNBP, skor UTBK untuk SNBT. */
  grade: z.number().min(0).max(1000).nullable(),
});
const text = z.string().max(2000);
const list = z.array(z.string().max(300)).max(30);

/** Isi kolom `data` di tabel MajorDetail. */
export const majorDetailSchema = z.object({
  jenjang: text,
  rumpun: text,
  deskripsi: text,
  matkul: list,
  prospek: list,
  raporResmi: z.boolean(),
  mapel: list,
  snbp: z.array(yearRow).length(YEARS.length),
  snbt: z.array(yearRow).length(YEARS.length),
  subtes: z
    .array(z.object({ slug: z.string(), bobot: z.number().min(0).max(100) }))
    .max(3),
  saran: list,
});

export type MajorDetail = z.infer<typeof majorDetailSchema>;
export type YearRow = MajorDetail["snbp"][number];
export type Jalur = "snbp" | "snbt";

const trend = (before: number | null, last: number | null) =>
  before !== null && last !== null ? Math.max(0, last + (last - before)) : last;

/** Sel 2027 yang kosong diperkirakan dari dua tahun sebelumnya. */
export function withPrediction(rows: YearRow[], jalur: Jalur): YearRow[] {
  const [a, b, c] = rows as [YearRow, YearRow, YearRow];
  let grade = c.grade ?? trend(a.grade, b.grade);
  if (grade !== null) {
    grade =
      jalur === "snbp"
        ? Math.min(100, Math.round(grade * 10) / 10)
        : Math.min(1000, Math.round(grade));
  }
  return [
    a,
    b,
    {
      year: c.year,
      quota: c.quota ?? b.quota,
      applicants: c.applicants ?? trend(a.applicants, b.applicants),
      grade,
    },
  ];
}

/** Passing grade terbaru satu jalur. */
export const latestGrade = (detail: MajorDetail, jalur: Jalur) =>
  withPrediction(detail[jalur], jalur)[2]!.grade;

/** Persentase pendaftar yang diterima. */
export const acceptance = ({ quota, applicants }: YearRow) =>
  quota && applicants ? (quota / applicants) * 100 : null;

export const formatNumber = (value: number | null) =>
  value === null
    ? "–"
    : value.toLocaleString("id-ID", { maximumFractionDigits: 1 });

export const formatPercent = (value: number | null) =>
  value === null ? "–" : `${formatNumber(value)}%`;

/** Nilai rapor siswa dibanding passing grade: 60% rata-rata, 40% mapel utama. */
export function compareRapor(
  passingGrade: number,
  average: number,
  subjects: number[],
) {
  const core = subjects.reduce((sum, v) => sum + v, 0) / subjects.length;
  const score = Math.round((average * 0.6 + core * 0.4) * 10) / 10;
  const diff = Math.round((score - passingGrade) * 10) / 10;
  const level = diff >= 1 ? "Aman" : diff >= -1.5 ? "Bersaing" : "Berisiko";
  return { score, diff, level: level as "Aman" | "Bersaing" | "Berisiko" };
}

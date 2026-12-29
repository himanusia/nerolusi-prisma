import {
  acceptance,
  formatNumber,
  formatPercent,
  PREDICTED_YEAR,
  type YearRow,
} from "~/lib/jurusanDetail";
import { cn } from "~/lib/utils";

/** Tanda ketat atau longgarnya seleksi. */
export function LevelBadge({
  row,
  children,
}: {
  row: YearRow;
  children?: React.ReactNode;
}) {
  const rate = acceptance(row);
  const [label, color] =
    rate === null
      ? ["Data belum lengkap", "bg-nero-tint text-nero-soft"]
      : rate < 5
        ? ["Sangat ketat", "bg-nero-red-tint text-nero-red"]
        : rate < 12
          ? ["Ketat", "bg-[#fdf1dc] text-nero-amber-ink"]
          : ["Sedang", "bg-nero-tint2 text-nero-deep"];
  return (
    <b
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-[13px] font-bold",
        color,
      )}
    >
      {children ?? label}
    </b>
  );
}

/** Kalimat singkat: naik atau turun dari tahun sebelumnya. */
function summary([, old, now]: YearRow[]) {
  if (!old || !now) return "";
  const move = (d: number, unit: string) =>
    d === 0
      ? "tetap"
      : `${d > 0 ? "naik" : "turun"} ${formatNumber(Math.abs(d))}${unit}`;
  const parts: string[] = [];
  if (now.grade !== null && old.grade !== null) {
    const d = Math.round((now.grade - old.grade) * 10) / 10;
    parts.push(`passing grade diprediksi ${move(d, " poin")}`);
  }
  if (now.applicants && old.applicants) {
    const d = Math.round((now.applicants / old.applicants - 1) * 100);
    parts.push(`pendaftar ${move(d, "%")}`);
  }
  return parts.length
    ? `Tahun ${now.year}, ${parts.join(" dan ")} dari ${old.year}.`
    : "Data tahun sebelumnya belum diisi.";
}

/** Satu grafik: garis passing grade, angka lain tepat di bawah tahunnya. */
export default function YearChart({
  rows,
  title,
  minSpan,
}: {
  rows: YearRow[];
  title: string;
  /** Rentang terkecil sumbu, supaya beda tipis tidak terlihat curam. */
  minSpan: number;
}) {
  const grades = rows.flatMap((r) => (r.grade === null ? [] : [r.grade]));
  const max = Math.max(...grades);
  const min = Math.min(...grades);
  const span = Math.max(minSpan, max - min);
  const points = rows.map((r, i) =>
    r.grade === null
      ? null
      : {
          x: ((i * 2 + 1) / (rows.length * 2)) * 100,
          y: 60 - ((r.grade - (max + min) / 2) / span) * 45,
          grade: r.grade,
          predicted: r.year === PREDICTED_YEAR,
        },
  );
  const label =
    "w-1/4 pr-1 text-left text-[13px] font-semibold text-nero-soft sm:w-[22%] sm:text-sm";
  const lines: [string, (row: YearRow) => React.ReactNode][] = [
    ["Pendaftar", (r) => formatNumber(r.applicants)],
    ["Kuota", (r) => formatNumber(r.quota)],
    [
      "Diterima",
      (r) =>
        acceptance(r) === null ? (
          "–"
        ) : (
          <LevelBadge row={r}>{formatPercent(acceptance(r))}</LevelBadge>
        ),
    ],
  ];

  return (
    <section className="rounded-2xl border border-nero-line bg-white p-5 sm:p-6">
      <h2 className="text-lg font-extrabold">{title} per tahun</h2>
      <p className="mb-3 text-sm text-nero-soft">{summary(rows)}</p>
      <table className="tabular mx-auto w-full max-w-[820px] table-fixed border-collapse text-center">
        <thead>
          <tr className="border-b border-nero-line align-top">
            <td className={label} />
            {rows.map((r) => (
              <th key={r.year} scope="col" className="py-3 font-extrabold">
                {r.year}
                {r.year === PREDICTED_YEAR && (
                  <small className="block text-xs font-medium text-nero-soft">
                    Prediksi
                  </small>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-nero-line">
            <th scope="row" className={label}>
              Passing grade
            </th>
            <td colSpan={rows.length}>
              {grades.length ? (
                <div
                  role="img"
                  aria-label={rows
                    .map((r) => `${r.year}: ${formatNumber(r.grade)}`)
                    .join(", ")}
                  className="relative h-[190px]"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 size-full fill-none stroke-nero-green"
                  >
                    {points.slice(1).map((to, i) => {
                      const from = points[i];
                      return from && to ? (
                        <path
                          key={i}
                          d={`M${from.x} ${from.y}L${to.x} ${to.y}`}
                          strokeWidth={3}
                          strokeDasharray={to.predicted ? "6 6" : undefined}
                          vectorEffect="non-scaling-stroke"
                        />
                      ) : null;
                    })}
                  </svg>
                  {points.map(
                    (p, i) =>
                      p && (
                        <span
                          key={i}
                          className="absolute"
                          style={{ left: `${p.x}%`, top: `${p.y}%` }}
                        >
                          <i
                            className={cn(
                              "absolute -left-2 -top-2 size-4 rounded-full border-[3px]",
                              p.predicted
                                ? "border-nero-green bg-white"
                                : "border-white bg-nero-green",
                            )}
                          />
                          <b className="absolute -translate-x-1/2 -translate-y-11 text-[22px] font-extrabold">
                            {formatNumber(p.grade)}
                          </b>
                        </span>
                      ),
                  )}
                </div>
              ) : (
                <p className="py-6 text-sm text-nero-soft">
                  Passing grade belum diisi.
                </p>
              )}
            </td>
          </tr>
          {lines.map(([name, render]) => (
            <tr
              key={name}
              className="border-b border-nero-line last:border-b-0"
            >
              <th scope="row" className={label}>
                {name}
              </th>
              {rows.map((r) => (
                <td key={r.year} className="py-3 font-bold">
                  {render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

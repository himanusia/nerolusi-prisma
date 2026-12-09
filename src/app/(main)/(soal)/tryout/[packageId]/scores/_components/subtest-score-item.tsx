"use client";

export function getProgressColor(
  correctAnswers: number,
  totalQuestions: number,
) {
  const percentage =
    totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
  if (percentage >= 70) return { fill: "bg-nero-green", bg: "bg-nero-tint2" };
  if (percentage >= 60) return { fill: "bg-[#84b338]", bg: "bg-[#eef6dc]" };
  if (percentage >= 50) return { fill: "bg-[#d38b10]", bg: "bg-[#fdf1dc]" };
  return { fill: "bg-nero-red", bg: "bg-nero-red-tint" };
}

interface SubtestScoreItemProps {
  subtestShort: string;
  subtestFull: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  emptyAnswers: number;
  isCompleted: boolean;
  isPackageEndDatePassed: boolean;
}

export function SubtestScoreItem({
  subtestShort,
  subtestFull,
  score,
  totalQuestions,
  correctAnswers,
  wrongAnswers,
  emptyAnswers,
  isCompleted,
  isPackageEndDatePassed,
}: SubtestScoreItemProps) {
  const showDetail = isPackageEndDatePassed && isCompleted;
  const pct =
    totalQuestions > 0 ? Math.min((correctAnswers / totalQuestions) * 100, 100) : 0;
  const color = getProgressColor(correctAnswers, totalQuestions);

  return (
    <li className="border-t border-nero-line first:border-t-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-1 py-3.5 md:grid-cols-[minmax(0,1fr)_auto_140px_48px]">
        <div className="min-w-0">
          <b className="block text-[15px] font-semibold">{subtestShort}</b>
          <small className="block truncate text-[13px] text-nero-soft">
            {subtestFull}
            {!isCompleted && " · belum dikerjakan"}
          </small>
        </div>

        <b className="tabular col-start-2 row-start-1 text-right text-lg font-extrabold md:col-start-4">
          {showDetail ? Math.round(score) : isCompleted ? "✓" : "--"}
        </b>

        {showDetail && (
          <div className="col-span-2 flex gap-1.5 md:col-span-1 md:col-start-2 md:row-start-1">
            <span className="tabular rounded-lg bg-nero-tint2 px-2 py-1 text-xs font-bold text-nero-green">
              Benar {correctAnswers}
            </span>
            <span className="tabular rounded-lg bg-nero-red-tint px-2 py-1 text-xs font-bold text-nero-red">
              Salah {wrongAnswers}
            </span>
            <span className="tabular rounded-lg bg-[#eef1ef] px-2 py-1 text-xs font-bold text-nero-soft">
              Kosong {emptyAnswers}
            </span>
          </div>
        )}

        {showDetail && (
          <div
            className={`col-span-2 h-2 overflow-hidden rounded-full md:col-span-1 md:col-start-3 md:row-start-1 ${color.bg}`}
          >
            <span
              className={`block h-full rounded-full ${color.fill}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        {!isPackageEndDatePassed && isCompleted && (
          <p className="col-span-2 text-[13px] text-nero-faint">
            Skor detail akan tersedia setelah tryout berakhir
          </p>
        )}
      </div>
    </li>
  );
}

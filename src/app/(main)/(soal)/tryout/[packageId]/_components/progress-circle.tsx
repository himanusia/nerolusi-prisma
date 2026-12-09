"use client";

interface ProgressCircleProps {
  completed: number;
  total: number;
}

export function ProgressCircle({ completed, total }: ProgressCircleProps) {
  const C = 2 * Math.PI * 28;
  const filled = total > 0 ? (completed / total) * C : 0;

  return (
    <div
      className="flex items-center gap-3"
      role="img"
      aria-label={`${completed} dari ${total} subtes selesai`}
    >
      <div className="relative size-16 shrink-0">
        <svg className="size-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" strokeWidth="7" stroke="#e2f0e8" />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            strokeWidth="7"
            stroke="#2b7f57"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${C}`}
            className="transition-[stroke-dasharray] duration-[600ms]"
          />
        </svg>
        <b className="tabular absolute inset-0 grid place-items-center text-[15px] font-extrabold">
          {completed}/{total}
        </b>
      </div>
      <div>
        <small className="mb-1.5 block text-[13px] font-semibold text-nero-soft">
          Subtes
        </small>
        <b className="text-[15px]">
          {total > 0 && completed === total ? "Semua selesai" : `${completed} selesai`}
        </b>
      </div>
    </div>
  );
}

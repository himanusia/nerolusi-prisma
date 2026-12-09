"use client";

import { ArrowRight, Check, Clock, LineChart, Pencil } from "lucide-react";
import { Button } from "~/app/_components/ui/button";
import { getSubtestDisplayName } from "./subtest-utils";

interface SubtestInfoPanelProps {
  currentSubtest?: {
    id?: string;
    type?: string;
    duration?: number;
    _count?: { questions: number };
  };
  isPackageEndDatePassed: boolean;
  packageEndDate: Date | string;
  onStartSubtest: (subtestId: string, duration: number) => void;
  onViewScores: () => void;
}

export function SubtestInfoPanel({
  currentSubtest,
  isPackageEndDatePassed,
  packageEndDate,
  onStartSubtest,
  onViewScores,
}: SubtestInfoPanelProps) {
  if (
    currentSubtest &&
    currentSubtest.id &&
    currentSubtest.type &&
    currentSubtest.duration &&
    currentSubtest._count
  ) {
    const subtestName = getSubtestDisplayName(currentSubtest.type);

    return (
      <div className="sticky top-[88px] w-full rounded-2xl border border-nero-line bg-white px-7 py-8 text-center">
        <span className="mx-auto mb-4 grid size-[60px] place-items-center rounded-full bg-nero-tint2 text-nero-green">
          <Pencil className="size-7" />
        </span>
        <h2 className="text-[22px] font-extrabold">Sudah siap?</h2>
        <p className="mt-1.5 text-nero-soft">
          <b className="text-nero-ink">{subtestName.short}</b> · {subtestName.full}
        </p>

        <dl className="mt-[22px] grid grid-cols-2 gap-2.5 text-left">
          <div className="rounded-xl border border-nero-line bg-nero-bg px-3.5 py-3">
            <dt className="text-xs font-semibold text-nero-soft">Jumlah soal</dt>
            <dd className="tabular text-xl font-extrabold">
              {currentSubtest._count.questions ?? "?"}
              <small className="ml-[3px] text-[13px] font-semibold text-nero-soft">soal</small>
            </dd>
          </div>
          <div className="rounded-xl border border-nero-line bg-nero-bg px-3.5 py-3">
            <dt className="text-xs font-semibold text-nero-soft">Durasi</dt>
            <dd className="tabular text-xl font-extrabold">
              {currentSubtest.duration}
              <small className="ml-[3px] text-[13px] font-semibold text-nero-soft">menit</small>
            </dd>
          </div>
        </dl>

        <Button
          variant="default"
          className="mt-[22px] h-12 w-full text-[15px]"
          onClick={() =>
            onStartSubtest(currentSubtest.id!, currentSubtest.duration!)
          }
        >
          Start!
          <ArrowRight className="ml-2 size-4" />
        </Button>
      </div>
    );
  }

  // All subtests completed
  return (
    <div className="sticky top-[88px] w-full rounded-2xl border border-nero-line bg-white px-7 py-8 text-center">
      <span className="mx-auto mb-4 grid size-[60px] place-items-center rounded-full bg-nero-tint2 text-nero-green">
        <Check className="size-7" />
      </span>
      <h3 className="text-[22px] font-extrabold">Selesai!</h3>
      <p className="mt-1.5 text-nero-soft">Semua subtest telah diselesaikan</p>

      <Button
        variant="default"
        className="mt-[22px] h-12 w-full text-[15px]"
        onClick={onViewScores}
      >
        <LineChart className="mr-2 size-4" />
        {isPackageEndDatePassed ? "Lihat Hasil" : "Lihat Status"}
      </Button>

      {!isPackageEndDatePassed && (
        <p className="mt-4 flex items-start justify-center gap-2 text-left text-[13px] text-nero-soft">
          <Clock className="mt-0.5 size-4 shrink-0" />
          <span>
            Skor detail akan tersedia setelah:{" "}
            <b>
              {new Date(packageEndDate).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </b>
          </span>
        </p>
      )}
    </div>
  );
}

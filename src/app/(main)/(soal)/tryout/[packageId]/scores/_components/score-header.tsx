"use client";

import { Check, X } from "lucide-react";

interface ScoreHeaderProps {
  packageName: string;
  averageScore: number;
  userName: string;
  totalCorrect: number;
  totalWrong: number;
  totalKosong: number;
  isPackageEndDatePassed: boolean;
}

export function ScoreHeader({
  packageName,
  averageScore,
  userName,
  totalCorrect,
  totalWrong,
  totalKosong,
  isPackageEndDatePassed,
}: ScoreHeaderProps) {
  const v = (x: number) => (isPackageEndDatePassed ? x : "-");

  return (
    <section className="grid items-center rounded-2xl border border-nero-deep bg-nero-deep px-5 py-8 text-center text-white sm:px-8 sm:py-9 md:grid-cols-2">
      <div className="px-2 md:px-6">
        <h1 className="text-[22px] font-extrabold leading-tight md:text-[28px]">
          {packageName}
        </h1>
        <p className="mt-1 text-sm text-[#c4e2d3]">
          {isPackageEndDatePassed ? "Hasil akhir" : "Status pengerjaan"}
        </p>
        <b
          className={`tabular mt-[18px] block text-[clamp(76px,9vw,124px)] font-extrabold leading-[.95] tracking-[-0.045em] ${
            isPackageEndDatePassed ? "" : "text-white/40"
          }`}
        >
          {isPackageEndDatePassed ? averageScore : "-"}
        </b>
        <small className="mt-2 block text-[15px] font-bold">
          Nilai rata-rata mu!
        </small>
      </div>

      <div className="mt-6 border-t border-white/20 px-2 pt-[22px] md:mt-0 md:border-l md:border-t-0 md:px-6 md:py-2">
        <b className="block text-2xl font-extrabold">{userName}</b>
        <div className="mt-[22px] grid grid-cols-3 justify-center gap-2.5 md:mx-auto md:max-w-[390px]">
          <div className="rounded-[14px] bg-[#e6f6ec] px-2 py-3.5 text-nero-green">
            <b className="tabular block text-2xl font-extrabold leading-[1.1] md:text-3xl">
              {v(totalCorrect)}
            </b>
            <span className="mt-0.5 inline-flex items-center gap-[5px] text-sm font-bold">
              <Check className="size-[15px]" />
              Benar
            </span>
          </div>
          <div className="rounded-[14px] bg-[#fde8e6] px-2 py-3.5 text-nero-red">
            <b className="tabular block text-2xl font-extrabold leading-[1.1] md:text-3xl">
              {v(totalWrong)}
            </b>
            <span className="mt-0.5 inline-flex items-center gap-[5px] text-sm font-bold">
              <X className="size-[15px]" />
              Salah
            </span>
          </div>
          <div className="rounded-[14px] bg-[#f0f2f1] px-2 py-3.5 text-nero-soft">
            <b className="tabular block text-2xl font-extrabold leading-[1.1] md:text-3xl">
              {v(totalKosong)}
            </b>
            <span className="mt-0.5 inline-flex items-center gap-[5px] text-sm font-bold">
              Kosong
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { CalendarDays, ArrowLeft } from "lucide-react";

interface TryoutHeaderProps {
  packageName: string;
  startDate: Date | string;
  endDate: Date | string;
  onBack: () => void;
  children?: React.ReactNode;
}

export function TryoutHeader({
  packageName,
  startDate,
  endDate,
  onBack,
  children,
}: TryoutHeaderProps) {
  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="-mb-6 -ml-2 inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
      >
        <ArrowLeft className="size-[18px]" />
        Kembali
      </button>

      <section className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-2xl border border-nero-line bg-white p-5 sm:p-7">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">
            {packageName}
          </h1>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-nero-soft">
            <CalendarDays className="size-4 shrink-0" />
            {new Date(startDate).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
            })}{" "}
            -{" "}
            {new Date(endDate).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-x-7 gap-y-4 sm:w-auto">
          {children}
        </div>
      </section>
    </>
  );
}

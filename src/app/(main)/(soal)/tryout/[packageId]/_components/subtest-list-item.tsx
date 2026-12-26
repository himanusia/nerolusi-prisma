"use client";

import { Check, ChevronRight, Lock } from "lucide-react";
import { getSubtestResult } from "~/lib/tryoutScore";
import { getSubtestDisplayName } from "./subtest-utils";

interface SubtestListItemProps {
  subtest: {
    id?: string;
    type?: string;
    duration?: number;
    _count?: { questions: number };
    quizSession?: Array<{
      endTime?: Date | string | null;
      score?: number | null;
      numCorrect?: number | null;
      numAnswered?: number | null;
      numQuestion?: number | null;
    }>;
  };
  index?: number;
  isSubmitted: boolean;
  isCurrentSubtest: boolean;
  isPackageEndDatePassed: boolean;
  onClick: () => void;
}

export function SubtestListItem({
  subtest,
  index = 0,
  isSubmitted,
  isCurrentSubtest,
  isPackageEndDatePassed,
  onClick,
}: SubtestListItemProps) {
  const subtestName = getSubtestDisplayName(subtest.type || "");
  const interactive = isSubmitted || isCurrentSubtest;
  const session = subtest.quizSession?.[0];
  const { score } = getSubtestResult(session);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      aria-current={isCurrentSubtest}
      className={`grid w-full grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3.5 rounded-xl border-[1.5px] px-3.5 py-3 text-left transition-colors ${
        isCurrentSubtest
          ? "border-nero-green bg-nero-tint"
          : interactive
            ? "border-nero-line bg-white hover:border-[#a6c8b4] hover:bg-nero-bg"
            : "cursor-not-allowed border-nero-line bg-white opacity-60"
      }`}
    >
      <span
        className={`grid size-9 place-items-center rounded-full border-[1.5px] text-sm font-bold ${
          isSubmitted
            ? "border-nero-green bg-nero-green text-white"
            : isCurrentSubtest
              ? "border-nero-amber bg-white text-nero-amber-ink"
              : "border-nero-line bg-white text-nero-soft"
        }`}
      >
        {isSubmitted ? (
          <Check className="size-4" />
        ) : interactive ? (
          index + 1
        ) : (
          <Lock className="size-3.5" />
        )}
      </span>
      <span className="min-w-0">
        <b className="block text-[15px] font-semibold">{subtestName.full}</b>
        <small
          className={`tabular mt-px block text-[13px] ${
            isCurrentSubtest ? "font-semibold text-nero-amber-ink" : "text-nero-soft"
          }`}
        >
          {isSubmitted
            ? isPackageEndDatePassed && session
              ? `Skor ${score} · ${session.numCorrect ?? 0}/${session.numQuestion ?? 0} benar`
              : "Sudah dikerjakan"
            : subtest._count
              ? `${subtest._count.questions} soal · ${subtest.duration ?? "?"} menit`
              : `${subtest.duration ?? "?"} menit`}
        </small>
      </span>
      {isSubmitted && isPackageEndDatePassed && session ? (
        <span className="tabular grid h-8 min-w-11 place-items-center rounded-[9px] bg-nero-tint2 px-2.5 font-extrabold text-nero-deep">
          {score}
        </span>
      ) : (
        <ChevronRight className="size-4 text-nero-faint" />
      )}
    </button>
  );
}

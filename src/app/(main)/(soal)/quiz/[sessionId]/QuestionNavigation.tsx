import { Button } from "~/app/_components/ui/button";
import { Flag } from "lucide-react";
import Link from "next/link";

type Question = {
  id: number;
};

interface QuestionNavigationProps {
  questions: Question[];
  currentQuestionIndex: number;
  answeredQuestions: Set<number>;
  isQuizEnded: boolean;
  isUserRole: boolean;
  isSubmitting: boolean;
  isSaving: boolean;
  sessionId: string;
  onQuestionSelect: (index: number) => void;
  onSubmit: () => void;
}

export function QuestionNavigation({
  questions,
  currentQuestionIndex,
  answeredQuestions,
  isQuizEnded,
  isUserRole,
  isSubmitting,
  isSaving,
  sessionId,
  onQuestionSelect,
  onSubmit,
}: QuestionNavigationProps) {
  return (
    <aside className="rounded-2xl border border-nero-line bg-white p-6 lg:sticky lg:top-[200px]">
      <h3 className="text-[15px] font-bold">Navigasi Soal</h3>

      {/* Question Grid */}
      <div className="mt-3.5 grid grid-cols-5 gap-2">
        {questions.map((question, index) => (
          <button
            key={index}
            type="button"
            aria-current={index === currentQuestionIndex ? "step" : undefined}
            className={`tabular h-11 rounded-[10px] border-[1.5px] text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
              index === currentQuestionIndex
                ? "border-nero-green bg-nero-green text-white"
                : answeredQuestions.has(question.id)
                  ? "border-nero-tint2 bg-nero-tint2 text-nero-deep"
                  : "border-nero-line bg-white hover:border-nero-green"
            }`}
            onClick={() => onQuestionSelect(index)}
            disabled={isSaving}
          >
            {index + 1}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-nero-soft">
        <span className="flex items-center gap-1.5">
          <i className="size-3 rounded border-[1.5px] border-nero-green bg-nero-green" />
          Sedang dibuka
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-3 rounded border-[1.5px] border-nero-tint2 bg-nero-tint2" />
          Sudah dijawab
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-3 rounded border-[1.5px] border-nero-line" />
          Belum dijawab
        </span>
      </div>

      {/* Submit Button */}
      {!isQuizEnded && isUserRole ? (
        <Button
          onClick={onSubmit}
          disabled={isSubmitting || isSaving || isQuizEnded}
          className="mt-[18px] h-[46px] w-full gap-2 bg-nero-deep text-white hover:bg-[#0b2d1e]"
        >
          <Flag className="h-4 w-4" />
          {isSaving
            ? "Menyimpan..."
            : isSubmitting
              ? "Mengirim..."
              : "Selesai"}
        </Button>
      ) : (
        <Link href={`/quiz/${sessionId}/score`}>
          <Button
            className="mt-[18px] h-[46px] w-full gap-2"
            disabled={!isQuizEnded}
          >
            <Flag className="h-4 w-4" />
            Lihat Hasil
          </Button>
        </Link>
      )}
    </aside>
  );
}

import { Button } from "~/app/_components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Editor from "~/app/_components/editor";
import { AnswerOptions } from "./AnswerOptions";
import { QuestionExplanation } from "./QuestionExplanation";

type Question = {
  id: number;
  content: string;
  imageUrl: string | null;
  type: string;
  explanation: string | null;
  videoExplanation: string | null;
  answers: {
    id: number;
    content: string;
    isCorrect?: boolean;
    index: number;
  }[];
};

interface QuestionCardProps {
  question: Question;
  currentIndex: number;
  totalQuestions: number;
  selectedAnswer: number[] | string | undefined;
  isQuizEnded: boolean;
  isUserRole: boolean;
  isSaving: boolean;
  onAnswerChange: (questionId: number, answerValue: string | number[]) => void;
  onAnswerToggle: (questionId: number, answerId: number) => void;
  onSingleAnswerSelect: (questionId: number, answerId: number) => void;
  onNavigate: (direction: "prev" | "next") => void;
  onSubmit: () => void;
}

export function QuestionCard({
  question,
  currentIndex,
  totalQuestions,
  selectedAnswer,
  isQuizEnded,
  isUserRole,
  isSaving,
  onAnswerChange,
  onAnswerToggle,
  onSingleAnswerSelect,
  onNavigate,
  onSubmit,
}: QuestionCardProps) {
  return (
    <article className="rounded-2xl border border-nero-line bg-white p-5 sm:px-8 sm:py-7">
      <div className="space-y-6">
        {/* Question Header */}
        <div className="flex items-center justify-between">
          <span className="inline-flex rounded-full bg-nero-tint2 px-2.5 py-1 text-xs font-bold text-nero-green">
            Soal {currentIndex + 1}
          </span>
        </div>

        {/* Question Content */}
        <div className="rounded-xl bg-nero-bg p-4">
          <Editor
            key={question.id}
            content={question.content}
            className="border-none"
          />
          {question.imageUrl && (
            <Image
              src={question.imageUrl}
              alt="Question Image"
              width={400}
              height={300}
              className="mt-4 max-h-[50vh] w-auto rounded-lg"
            />
          )}
        </div>

        {/* Answer Options */}
        <div className="space-y-3">
          <AnswerOptions
            question={question}
            selectedAnswer={selectedAnswer}
            isQuizEnded={isQuizEnded}
            isUserRole={isUserRole}
            onAnswerChange={onAnswerChange}
            onAnswerToggle={onAnswerToggle}
            onSingleAnswerSelect={onSingleAnswerSelect}
          />
        </div>

        {/* Explanation (shown after session ends) */}
        {isQuizEnded && (
          <QuestionExplanation
            explanation={question.explanation}
            videoExplanation={question.videoExplanation}
            questionId={question.id}
          />
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-nero-line pt-5 md:flex-row">
          <Button
            variant="outline"
            onClick={() => onNavigate("prev")}
            disabled={currentIndex === 0 || isSaving}
            className="h-[46px] w-full items-center gap-2 md:w-auto"
          >
            <ChevronLeft className="h-4 w-4" />
            {isSaving ? "Menyimpan..." : "Sebelumnya"}
          </Button>

          {currentIndex === totalQuestions - 1 ? (
            <Button
              onClick={onSubmit}
              disabled={isSaving || isQuizEnded}
              className="h-[46px] w-full items-center gap-2 bg-nero-deep text-white hover:bg-[#0b2d1e] md:w-auto"
            >
              {isSaving ? "Menyimpan..." : "Selesai"}
            </Button>
          ) : (
            <Button
              onClick={() => onNavigate("next")}
              disabled={isSaving}
              className="h-[46px] w-full items-center gap-2 md:w-auto"
            >
              {isSaving ? "Menyimpan..." : "Selanjutnya"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

import { CheckCircle } from "lucide-react";
import { Input } from "~/app/_components/ui/input";
import Editor from "~/app/_components/editor";

type Question = {
  id: number;
  type: string;
  answers: {
    id: number;
    content: string;
    isCorrect?: boolean;
    index: number;
  }[];
};

interface AnswerOptionsProps {
  question: Question;
  selectedAnswer: number[] | string | undefined;
  isQuizEnded: boolean;
  isUserRole: boolean;
  onAnswerChange: (questionId: number, answerValue: string | number[]) => void;
  onAnswerToggle: (questionId: number, answerId: number) => void;
  onSingleAnswerSelect: (questionId: number, answerId: number) => void;
}

export function AnswerOptions({
  question,
  selectedAnswer,
  isQuizEnded,
  isUserRole,
  onAnswerChange,
  onAnswerToggle,
  onSingleAnswerSelect,
}: AnswerOptionsProps) {
  if (question.type === "essay") {
    return (
      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-nero-soft">
            Jawaban Anda:
          </label>
          <textarea
            rows={4}
            className="w-full rounded-xl border-[1.5px] border-nero-line p-3 text-sm outline-none transition-colors focus:border-nero-green focus:ring-[3px] focus:ring-nero-lit/20"
            placeholder="Tulis jawaban Anda di sini..."
            value={typeof selectedAnswer === "string" ? selectedAnswer : ""}
            onChange={(e) => onAnswerChange(question.id, e.target.value)}
            disabled={isQuizEnded && isUserRole}
          />
        </div>

        {/* Show correct answer after quiz ends */}
        {isQuizEnded && question.answers[0] && (
          <>
            {/* User's Answer */}
            {(() => {
              const userAnswerText =
                typeof selectedAnswer === "string" ? selectedAnswer : "";
              const correctAnswer = question.answers[0].content;
              const isCorrect =
                userAnswerText.trim().toLowerCase() ===
                correctAnswer.trim().toLowerCase();

              return (
                <div
                  className={`rounded-lg border p-4 ${
                    isCorrect
                      ? "border-nero-green bg-nero-tint"
                      : "border-nero-red bg-nero-red-tint"
                  }`}
                >
                  <label
                    className={`mb-2 block text-sm font-medium ${
                      isCorrect ? "text-nero-deep" : "text-nero-red"
                    }`}
                  >
                    Jawaban Anda: {isCorrect ? "(Benar)" : "(Salah)"}
                  </label>
                  <div className="rounded-lg bg-white p-3 text-sm text-gray-900">
                    {userAnswerText || "Tidak dijawab"}
                  </div>
                </div>
              );
            })()}

            {/* Correct Answer */}
            <div className="rounded-lg border border-nero-green bg-nero-tint p-4">
              <label className="mb-2 block text-sm font-medium text-nero-deep">
                Jawaban Benar:
              </label>
              <div className="rounded-lg bg-white p-3 text-gray-900">
                <Editor
                  key={question.id}
                  content={question.answers[0].content}
                  className="border-none"
                />
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Multiple choice or single answer
  const isMultipleAnswer = question.type === "mulAnswer";

  return (
    <div className="space-y-2">
      {question.answers.map((answer) => {
        const isSelected = Array.isArray(selectedAnswer)
          ? selectedAnswer.includes(answer.id)
          : typeof selectedAnswer === "number" && selectedAnswer === answer.id;
        const isCorrect = isQuizEnded && answer.isCorrect;
        const isWrong =
          (isQuizEnded && isSelected && !answer.isCorrect) ||
          (!isSelected && answer.isCorrect);

        return (
          <label
            key={answer.id}
            className={`flex cursor-pointer items-center gap-3.5 rounded-xl border-[1.5px] px-4 py-3.5 text-[15px] leading-snug transition-colors ${
              isCorrect
                ? isSelected
                  ? "border-nero-green bg-nero-tint"
                  : isWrong
                    ? "border-nero-red bg-nero-red-tint"
                    : "border-nero-line bg-nero-bg"
                : isSelected
                  ? isWrong
                    ? "border-nero-red bg-nero-red-tint"
                    : "border-nero-green bg-nero-tint"
                  : "border-nero-line hover:border-[#a6c8b4] hover:bg-nero-bg"
            } ${isQuizEnded && isUserRole ? "cursor-default" : ""}`}
          >
            <Input
              type={isMultipleAnswer ? "checkbox" : "radio"}
              disabled={isQuizEnded && isUserRole}
              name={
                isMultipleAnswer
                  ? `question-${question.id}-answer-${answer.id}`
                  : `question-${question.id}`
              }
              value={answer.id}
              className="absolute h-0 w-0 opacity-0"
              checked={isSelected}
              onChange={() =>
                isMultipleAnswer
                  ? onAnswerToggle(question.id, answer.id)
                  : onSingleAnswerSelect(question.id, answer.id)
              }
            />
            <span
              className={`flex size-8 flex-shrink-0 items-center justify-center border-[1.5px] text-sm font-bold transition-colors ${
                isMultipleAnswer ? "rounded-lg" : "rounded-full"
              } ${
                isSelected
                  ? isCorrect
                    ? "border-nero-green bg-nero-green text-white"
                    : isWrong
                      ? "border-nero-red bg-nero-red text-white"
                      : "border-nero-green bg-nero-green text-white"
                  : isCorrect
                    ? "border-nero-green bg-nero-green text-white"
                    : "border-nero-line bg-white text-nero-soft"
              }`}
            >
              {String.fromCharCode(65 + answer.index)}
            </span>
            <span className="min-w-0 flex-1">{answer.content}</span>
            {isCorrect && (
              <CheckCircle className="h-5 w-5 flex-shrink-0 text-nero-green" />
            )}
          </label>
        );
      })}
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, ArrowUp, List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/motion";

export interface SummaryQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

interface QuizSummaryProps {
  questions: SummaryQuestion[];
  answers: Record<string, string>;
  results: Record<string, boolean>;
  correctOptions: Record<string, string>;
  explanations?: Record<string, string>;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  onRetry?: () => void;
  retryLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  title?: string;
}

const optionText = (question: SummaryQuestion, option?: string) => {
  if (!option) return "—";
  return (question[`option_${option.toLowerCase()}` as keyof SummaryQuestion] as string) || "—";
};

export const QuizSummary = ({
  questions,
  answers,
  results,
  correctOptions,
  explanations = {},
  correctCount,
  totalCount,
  passed,
  onRetry,
  retryLabel = "Powtórz tę próbę",
  onNext,
  nextLabel = "Przejdź dalej",
  title = "Podsumowanie quizu",
}: QuizSummaryProps) => {
  return (
    <div
      className={`rounded-xl border-2 p-4 md:p-6 space-y-5 ${
        passed
          ? "border-emerald-500 bg-emerald-500/5"
          : "border-destructive bg-destructive/5"
      }`}
    >
      <div className="space-y-1 text-center">
        <h4 className="text-lg md:text-xl font-bold text-foreground">{title}</h4>
        <p className="text-3xl font-bold text-foreground">
          {correctCount} / {totalCount}
        </p>
        <p className="text-sm text-muted-foreground">
          {passed
            ? "Wszystkie odpowiedzi poprawne — możesz przejść dalej."
            : "Poniżej znajdziesz poprawne odpowiedzi i krótkie wyjaśnienia."}
        </p>
      </div>

      <ol className="space-y-3">
        {questions.map((question, index) => {
          const userAnswer = answers[question.id];
          const correct = correctOptions[question.id];
          const isOk = results[question.id];

          return (
            <li
              key={question.id}
              className="rounded-lg border border-border bg-background p-3 space-y-2"
            >
              <div className="flex items-start gap-2">
                {isOk ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 mt-0.5 text-destructive shrink-0" />
                )}
                <p className="text-sm font-medium text-foreground">
                  {index + 1}. {question.question_text}
                </p>
              </div>

              {!isOk && (
                <p className="text-xs md:text-sm text-muted-foreground pl-6">
                  <span className="font-semibold text-foreground">Twoja odpowiedź: </span>
                  {userAnswer ? `${userAnswer}. ${optionText(question, userAnswer)}` : "brak"}
                </p>
              )}

              <p className="text-xs md:text-sm text-muted-foreground pl-6">
                <span className="font-semibold text-emerald-600">Poprawna odpowiedź: </span>
                {correct ? `${correct}. ${optionText(question, correct)}` : "—"}
              </p>

              {explanations[question.id] && (
                <p className="text-xs md:text-sm text-muted-foreground pl-6">
                  <span className="font-semibold text-foreground">Wyjaśnienie: </span>
                  {explanations[question.id]}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {(onRetry || onNext) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {onRetry && (
            <Button variant="outline" onClick={onRetry} className="w-full sm:w-auto">
              <RotateCcw className="mr-2 h-4 w-4" />
              {retryLabel}
            </Button>
          )}
          {onNext && (
            <Button onClick={onNext} className="w-full sm:w-auto">
              {nextLabel}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

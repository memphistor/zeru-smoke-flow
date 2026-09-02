import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, ArrowUp, List, Target, Lightbulb } from "lucide-react";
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
  retryLabel = "Spróbuj ponownie",
  onNext,
  nextLabel = "Przejdź dalej",
  title = "Podsumowanie quizu",
}: QuizSummaryProps) => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 180);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Zarządzanie fokusem: po pokazaniu podsumowania (także po odświeżeniu strony)
  // przenosimy fokus na nagłówek, aby czytnik ekranu ogłosił wynik.
  useEffect(() => {
    const node = topRef.current;
    if (!node) return;
    const timer = window.setTimeout(() => {
      node.focus({ preventScroll: true });
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  const scrollToTop = () => {
    if (topRef.current) {
      topRef.current.focus({ preventScroll: true });
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToQuestion = (index: number) => {
    scrollToId(`quiz-question-${questions[index].id}`);
  };

  return (
    <div
      ref={topRef}
      tabIndex={-1}
      role="region"
      aria-labelledby="quiz-summary-title"
      aria-describedby="quiz-summary-score"
      className={`rounded-xl border-2 p-4 md:p-6 space-y-5 outline-none ${
        passed
          ? "border-emerald-500 bg-emerald-500/5"
          : "border-destructive bg-destructive/5"
      }`}
    >
      <div className="space-y-2 text-center">
        <h4 id="quiz-summary-title" className="text-lg md:text-xl font-bold text-foreground">
          {title}
        </h4>
        <p
          id="quiz-summary-score"
          className="text-3xl font-bold text-foreground"
          role="status"
          aria-live="polite"
          aria-label={`Wynik: ${correctCount} na ${totalCount} poprawnych odpowiedzi. ${
            passed ? "Quiz zaliczony." : "Quiz niezaliczony."
          }`}
        >
          {correctCount} / {totalCount}
        </p>
        <p className="text-sm text-muted-foreground">
          {passed
            ? "Wszystkie odpowiedzi poprawne — możesz przejść dalej."
            : "Poniżej znajdziesz poprawne odpowiedzi i krótkie uzasadnienia."}
        </p>
      </div>

      {(onRetry || onNext) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {onRetry && (
            <Button
              variant="outline"
              onClick={onRetry}
              className="w-full sm:w-auto h-11"
              aria-label={`${retryLabel} — rozpocznij nową próbę tego quizu`}
            >
              <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
          {onNext && (
            <Button onClick={onNext} className="w-full sm:w-auto h-11">
              {nextLabel}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      )}


      {questions.length > 0 && (
        <nav
          className="rounded-lg border border-border bg-background p-3 space-y-2"
          aria-label="Nawigacja po pytaniach"
        >
          <div className="flex items-center gap-2 text-xs md:text-sm font-medium text-muted-foreground">
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Skocz do pytania</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {questions.map((question, index) => {
              const isOk = results[question.id];
              return (
                <Button
                  key={question.id}
                  variant="outline"
                  size="sm"
                  onClick={() => scrollToQuestion(index)}
                  className={`h-9 min-w-[2.25rem] px-2 text-sm touch-manipulation ${
                    isOk
                      ? "border-emerald-500/40 hover:bg-emerald-500/10"
                      : "border-destructive/40 hover:bg-destructive/10"
                  }`}
                  aria-label={`Pytanie ${index + 1}${isOk ? " — poprawnie" : " — błąd"}`}
                >
                  {index + 1}
                  {isOk ? (
                    <CheckCircle2 className="ml-1 h-3 w-3 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="ml-1 h-3 w-3 text-destructive" aria-hidden="true" />
                  )}
                </Button>
              );
            })}
          </div>
        </nav>
      )}

      <ol ref={listRef} className="space-y-4 md:space-y-5" aria-label="Lista pytań z odpowiedziami">
        {questions.map((question, index) => {
          const userAnswer = answers[question.id];
          const correct = correctOptions[question.id];
          const isOk = results[question.id];

          return (
            <li
              key={question.id}
              id={`quiz-question-${question.id}`}
              className="scroll-mt-28 rounded-lg border border-border bg-background p-4 md:p-5 space-y-3"
              aria-label={`Pytanie ${index + 1} z ${questions.length} — ${
                isOk ? "odpowiedź poprawna" : "odpowiedź błędna"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                    isOk
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-destructive/10 text-destructive"
                  }`}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                {isOk ? (
                  <CheckCircle2 className="h-5 w-5 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-5 w-5 mt-0.5 text-destructive shrink-0" aria-hidden="true" />
                )}
                <p className="text-sm md:text-base font-medium text-foreground flex-1">
                  {question.question_text}
                </p>
              </div>

              <div className="grid gap-2 md:grid-cols-2 md:pl-10 pl-0">
                <div
                  className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
                    isOk
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-destructive/40 bg-destructive/10"
                  }`}
                >
                  {isOk ? (
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
                  )}
                  <p className="flex-1 text-foreground">
                    <span
                      className={`font-semibold ${isOk ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}
                    >
                      Twoja odpowiedź:{" "}
                    </span>
                    {userAnswer
                      ? `Opcja ${userAnswer} — ${optionText(question, userAnswer)}`
                      : "brak odpowiedzi"}
                  </p>
                </div>

                <div className="space-y-2">
                  {!isOk && (
                    <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm">
                      <Target className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <p className="flex-1 text-foreground">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Poprawna odpowiedź:{" "}
                        </span>
                        {correct ? `Opcja ${correct} — ${optionText(question, correct)}` : "—"}
                      </p>
                    </div>
                  )}

                  {explanations[question.id] && (
                    <div className="flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/5 p-3 text-sm">
                      <Lightbulb className="h-4 w-4 mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                      <p className="flex-1 text-muted-foreground">
                        <span className="font-semibold text-foreground">Dlaczego tak: </span>
                        {explanations[question.id]}
                      </p>
                    </div>
                  )}
                </div>
              </div>


            </li>
          );
        })}
      </ol>

      {showBackToTop && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 md:hidden">
          <Button
            onClick={scrollToTop}
            size="sm"
            className="shadow-lg rounded-full px-4 h-11"
            aria-label="Wróć do góry podsumowania"
          >
            <ArrowUp className="mr-2 h-4 w-4" />
            Do góry
          </Button>
        </div>
      )}
    </div>
  );
};

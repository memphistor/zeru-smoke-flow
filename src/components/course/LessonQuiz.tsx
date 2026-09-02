import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import { useQuizDraft, saveQuizResult, loadQuizResult, clearQuizResult } from "@/lib/quizDraft";
import { QuizSummary } from "@/components/course/QuizSummary";
import { scrollToId } from "@/lib/motion";

interface QuizQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  question_order: number;
}

interface ValidationResult {
  results: Record<string, boolean>;
  correct_options?: Record<string, string>;
  explanations?: Record<string, string>;
  correct_count: number;
  total_count: number;
  passed: boolean;
  error?: string;
}

interface LessonQuizProps {
  lessonId: string;
  completed: boolean;
  onPassed: () => void;
  onNext?: () => void;
  nextLabel?: string;
}

export const LessonQuiz = ({ lessonId, completed, onPassed, onNext, nextLabel }: LessonQuizProps) => {
  const resultKey = `lesson:${lessonId}`;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const { answers, setAnswers, reset: resetDraft } = useQuizDraft(`lesson:${lessonId}`);
  const [summaryAnswers, setSummaryAnswers] = useState<Record<string, string> | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [correctOptions, setCorrectOptions] = useState<Record<string, string>>({});
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checked, setChecked] = useState(false);
  const [lastScore, setLastScore] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const { toast } = useToast();

  // Przywróć ostatni stan próby po odświeżeniu strony
  useEffect(() => {
    const saved = loadQuizResult(resultKey);
    if (!saved) return;
    setSummaryAnswers(saved.answers);
    setResults(saved.results);
    setCorrectOptions(saved.correctOptions);
    setExplanations(saved.explanations);
    setLastScore({ correct: saved.correctCount, total: saved.totalCount, passed: saved.passed });
    setChecked(true);
  }, [resultKey]);



  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("quiz_questions_public")
        .select("id, question_text, option_a, option_b, option_c, option_d, question_order")
        .eq("lesson_id", lessonId)
        .order("question_order");

      if (!active) return;
      if (error) {
        toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
      } else {
        setQuestions(data || []);
      }
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [lessonId, toast]);

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast({
        title: "Niepełne odpowiedzi",
        description: "Odpowiedz na wszystkie pytania.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("validate_lesson_quiz_answers", {
        _lesson_id: lessonId,
        _answers: answers,
      });
      if (error) throw error;

      const validation = data as unknown as ValidationResult;
      if (validation.error) {
        toast({ title: "Błąd", description: validation.error, variant: "destructive" });
        return;
      }

      setResults(validation.results || {});
      setCorrectOptions(validation.correct_options || {});
      setExplanations(validation.explanations || {});
      setLastScore({ correct: validation.correct_count, total: validation.total_count, passed: validation.passed });
      setSummaryAnswers(answers);
      setChecked(true);

      saveQuizResult(resultKey, {
        answers,
        results: validation.results || {},
        correctOptions: validation.correct_options || {},
        explanations: validation.explanations || {},
        correctCount: validation.correct_count,
        totalCount: validation.total_count,
        passed: validation.passed,
      });

      if (validation.passed) {
        resetDraft();
        toast({
          title: "Lekcja zaliczona!",
          description: `Wynik: ${validation.correct_count}/${validation.total_count}. Kolejna lekcja odblokowana.`,
        });
        onPassed();
      } else {
        toast({
          title: "Spróbuj jeszcze raz",
          description: `Wynik: ${validation.correct_count}/${validation.total_count}. Potrzebujesz 100% poprawnych odpowiedzi.`,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const retry = () => {
    resetDraft();
    clearQuizResult(resultKey);
    setSummaryAnswers(null);
    setResults({});
    setCorrectOptions({});
    setExplanations({});
    setChecked(false);
    setLastScore(null);
    // Nowa próba tej samej lekcji — przewiń do pierwszego pytania
    requestAnimationFrame(() => scrollToId(`lesson-quiz-${lessonId}`));
  };



  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
        <Loader2 className="h-4 w-4 animate-spin" /> Ładowanie quizu...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Quiz do tej lekcji pojawi się wkrótce.
      </p>
    );
  }

  return (
    <div className="space-y-6" id={`lesson-quiz-${lessonId}`}>
      <div>

        <h4 className="text-sm md:text-base font-semibold text-foreground">
          Szybki quiz (3 pytania)
        </h4>
        <p className="text-xs md:text-sm text-muted-foreground">
          {completed
            ? "Lekcja już zaliczona — możesz powtórzyć quiz dla utrwalenia."
            : "Zalicz co najmniej 2 z 3 pytań, aby odblokować kolejną lekcję."}
        </p>
      </div>

      {checked && lastScore && (
        <QuizSummary
          questions={questions}
          answers={summaryAnswers ?? answers}
          results={results}
          correctOptions={correctOptions}
          explanations={explanations}
          correctCount={lastScore.correct}
          totalCount={lastScore.total}
          passed={lastScore.passed}
          onRetry={retry}
          onNext={lastScore.passed ? onNext : undefined}
          nextLabel={nextLabel}
        />
      )}

      {questions.map((question, index) => (
        <div key={question.id} className="space-y-3">
          <p className="text-sm md:text-base font-medium text-foreground">

            {index + 1}. {question.question_text}
          </p>
          <RadioGroup
            value={answers[question.id] || ""}
            onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
            disabled={checked}
            className="space-y-2"
          >
            {["A", "B", "C", "D"].map((option) => {
              const optionText = question[
                `option_${option.toLowerCase()}` as keyof QuizQuestion
              ] as string;
              const isSelected = answers[question.id] === option;
              const isCorrect = checked && correctOptions[question.id] === option;
              const isWrong = checked && isSelected && !results[question.id];

              return (
                <div
                  key={option}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    isCorrect
                      ? "border-emerald-500 bg-emerald-500/10"
                      : isWrong
                      ? "border-destructive bg-destructive/10"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                  <Label
                    htmlFor={`${question.id}-${option}`}
                    className="flex-1 cursor-pointer flex items-center justify-between gap-2 text-sm"
                  >
                    <span>
                      <span className="font-semibold mr-2">{option}.</span>
                      {optionText}
                    </span>
                    {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                    {isWrong && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>

          {checked && explanations[question.id] && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Wyjaśnienie: </span>
              {explanations[question.id]}
            </div>
          )}
        </div>
      ))}

      {!checked ? (
        <Button
          onClick={handleSubmit}
          disabled={submitting || Object.keys(answers).length < questions.length}
          className="w-full sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sprawdzanie...
            </>
          ) : (
            "Sprawdź odpowiedzi"
          )}
        </Button>
      ) : (
        <Button
          variant="outline"
          onClick={retry}
          className="w-full sm:w-auto"
          aria-label="Spróbuj ponownie — nowa próba quizu tej lekcji"
        >
          Spróbuj ponownie
        </Button>

      )}
    </div>
  );
};

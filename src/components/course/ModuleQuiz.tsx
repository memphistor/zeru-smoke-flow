import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuizDraft, saveQuizResult, loadQuizResult, clearQuizResult } from "@/lib/quizDraft";
import { QuizSummary } from "@/components/course/QuizSummary";

interface QuizQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  question_order: number;
}

interface ModuleQuizProps {
  moduleId: string;
  userId: string;
  onQuizComplete: () => void;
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

const MAX_ATTEMPTS = 5;

export const ModuleQuiz = ({ moduleId, userId, onQuizComplete }: ModuleQuizProps) => {
  const resultKey = `module:${moduleId}:${userId}`;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const { answers, setAnswers, reset: resetDraft } = useQuizDraft(resultKey);
  const [summaryAnswers, setSummaryAnswers] = useState<Record<string, string> | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState<any>(null);
  const [validationResults, setValidationResults] = useState<Record<string, boolean>>({});
  const [correctOptions, setCorrectOptions] = useState<Record<string, string>>({});
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [lastScore, setLastScore] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const { toast } = useToast();

  // Przywróć ostatni stan próby po odświeżeniu strony
  useEffect(() => {
    const saved = loadQuizResult(resultKey);
    if (!saved) return;
    setSummaryAnswers(saved.answers);
    setValidationResults(saved.results);
    setCorrectOptions(saved.correctOptions);
    setExplanations(saved.explanations);
    setLastScore({ correct: saved.correctCount, total: saved.totalCount, passed: saved.passed });
    setSubmitted(true);
  }, [resultKey]);

  useEffect(() => {
    fetchQuizData();
  }, [moduleId, userId]);


  const fetchQuizData = async () => {
    try {
      setLoading(true);

      // Check if user already completed quiz
      const { data: attempt } = await supabase
        .from("user_quiz_attempts")
        .select("*")
        .eq("user_id", userId)
        .eq("module_id", moduleId)
        .maybeSingle();

      setAttemptsUsed(attempt?.attempts ?? 0);

      if (attempt?.completed) {
        setQuizAttempt(attempt);
        setSubmitted(true);
        setLoading(false);
        return;
      }

      // Fetch questions from the secure public view (without correct_option)
      const { data: questionsData, error } = await supabase
        .from("quiz_questions_public")
        .select("id, module_id, question_text, option_a, option_b, option_c, option_d, question_order")
        .eq("module_id", moduleId)
        .is("lesson_id", null)
        .eq("is_final", false)
        .order("question_order");

      if (error) throw error;
      setQuestions(questionsData || []);
    } catch (error) {
      console.error("Error fetching quiz:", error);
      toast({
        title: "Błąd",
        description: "Nie udało się załadować quizu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast({
        title: "Niepełne odpowiedzi",
        description: "Odpowiedz na wszystkie pytania przed wysłaniem.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      // Validate answers server-side using the secure RPC
      const { data: validationData, error: validationError } = await supabase
        .rpc('validate_quiz_answers', {
          _module_id: moduleId,
          _answers: answers
        });

      if (validationError) throw validationError;

      const validation = validationData as unknown as ValidationResult;
      
      if (validation.error) {
        toast({
          title: "Błąd",
          description: validation.error,
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }

      const correctCount = validation.correct_count;
      const passed = validation.passed;
      
      // Store validation results for UI display
      setValidationResults(validation.results || {});
      setCorrectOptions(validation.correct_options || {});
      setExplanations(validation.explanations || {});
      setLastScore({ correct: correctCount, total: validation.total_count, passed });
      setSummaryAnswers(answers);

      saveQuizResult(resultKey, {
        answers,
        results: validation.results || {},
        correctOptions: validation.correct_options || {},
        explanations: validation.explanations || {},
        correctCount,
        totalCount: validation.total_count,
        passed,
      });


      // Save attempt
      const newAttempts = attemptsUsed + 1;
      setAttemptsUsed(newAttempts);
      const { error } = await supabase
        .from("user_quiz_attempts")
        .upsert(
          {
            user_id: userId,
            module_id: moduleId,
            score: correctCount,
            total_questions: validation.total_count,
            completed: passed,
            completed_at: passed ? new Date().toISOString() : null,
            attempts: newAttempts,
          },
          { onConflict: "user_id,module_id" }
        );

      if (error) throw error;

      setSubmitted(true);

      if (passed) {
        resetDraft();
        toast({
          title: "Gratulacje!",
          description: `Ukończyłeś quiz z wynikiem ${correctCount}/${validation.total_count}. Możesz przejść dalej!`,
        });
        onQuizComplete();
      } else {
        toast({
          title: "Spróbuj ponownie",
          description: `Wynik: ${correctCount}/${validation.total_count}. Potrzebujesz 100% poprawnych odpowiedzi.`,
          variant: "destructive",
        });
        
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      toast({
        title: "Błąd",
        description: "Nie udało się zapisać wyników quizu.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-8">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Card>
    );
  }

  if (quizAttempt?.completed) {
    return (
      <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <div className="text-center space-y-4">
          <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
          <h3 className="text-2xl font-bold">Quiz ukończony!</h3>
          <p className="text-muted-foreground">
            Wynik: {quizAttempt.score}/{quizAttempt.total_questions}
          </p>
        </div>
      </Card>
    );
  }

  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - attemptsUsed);

  return (
    <Card className="p-8 space-y-8">
      <div className="space-y-2">
        <h3 className="text-2xl font-bold">Quiz podsumowujący moduł</h3>
        <p className="text-muted-foreground">
          Odpowiedz na pytania podsumowujące moduł. Potrzebujesz 100% poprawnych odpowiedzi, aby odblokować kolejny moduł.
        </p>
        <p className="text-sm font-medium text-muted-foreground">
          Wykorzystane podejścia: {attemptsUsed} z {MAX_ATTEMPTS} · pozostało {attemptsLeft}
        </p>
      </div>

      {submitted && lastScore && (
        <div className="space-y-3">
          <QuizSummary
            title={lastScore.passed ? "Quiz zaliczony!" : "Quiz niezaliczony"}
            questions={questions}
            answers={summaryAnswers ?? answers}
            results={validationResults}
            correctOptions={correctOptions}
            explanations={explanations}
            correctCount={lastScore.correct}
            totalCount={lastScore.total}
            passed={lastScore.passed}
            onRetry={
              !lastScore.passed && attemptsLeft > 0
                ? () => {
                    setSubmitted(false);
                    resetDraft();
                    clearQuizResult(resultKey);
                    setSummaryAnswers(null);
                    setValidationResults({});
                    setCorrectOptions({});
                    setExplanations({});
                    setLastScore(null);
                  }
                : undefined
            }

            onNext={lastScore.passed ? onQuizComplete : undefined}
            nextLabel="Przejdź dalej"
          />
          {!lastScore.passed && (
            <p className="text-sm font-medium text-center">
              {attemptsLeft > 0
                ? `Pozostało Ci ${attemptsLeft} z ${MAX_ATTEMPTS} podejść.`
                : "Wykorzystałeś wszystkie podejścia. Wróć do lekcji i powtórz materiał, a następnie napisz do nas przez zakładkę Pomoc."}
            </p>
          )}
        </div>
      )}


      <div className="space-y-8">
        {questions.map((question, index) => (
          <div key={question.id} className="space-y-4">
            <div className="flex gap-3">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                {index + 1}
              </span>
              <div className="flex-1 space-y-4">
                <p className="font-medium text-lg">{question.question_text}</p>
                
                <RadioGroup
                  value={answers[question.id]}
                  onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
                  disabled={submitted}
                  className="space-y-3"
                >
                  {["A", "B", "C", "D"].map((option) => {
                    const optionText = question[`option_${option.toLowerCase()}` as keyof QuizQuestion] as string;
                    const isSelected = answers[question.id] === option;
                    const showResult = submitted && Object.keys(validationResults).length > 0;
                    const isCorrect = showResult && correctOptions[question.id] === option;
                    const isWrong = showResult && isSelected && !validationResults[question.id];

                    return (
                      <div
                        key={option}
                        className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all ${
                          isCorrect
                            ? "border-green-500 bg-green-50 dark:bg-green-950"
                            : isWrong
                            ? "border-red-500 bg-red-50 dark:bg-red-950"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                        <Label
                          htmlFor={`${question.id}-${option}`}
                          className="flex-1 cursor-pointer flex items-center justify-between"
                        >
                          <span>
                            <span className="font-semibold mr-2">{option}.</span>
                            {optionText}
                          </span>
                          {isCorrect && (
                            <span className="flex items-center gap-2 text-green-600 text-xs font-semibold">
                              Poprawna odpowiedź
                              <CheckCircle2 className="h-5 w-5" />
                            </span>
                          )}
                          {isWrong && <XCircle className="h-5 w-5 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>

                {submitted && explanations[question.id] && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">Wyjaśnienie: </span>
                    {explanations[question.id]}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!submitted && (
        <Button
          onClick={handleSubmit}
          disabled={submitting || attemptsLeft === 0 || Object.keys(answers).length < questions.length}
          className="w-full"
          size="lg"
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
      )}
    </Card>
  );
};

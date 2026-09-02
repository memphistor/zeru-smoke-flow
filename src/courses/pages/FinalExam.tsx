import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2, XCircle, Loader2, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import { useQuizDraft, saveQuizResult, loadQuizResult, clearQuizResult } from "@/lib/quizDraft";

const EXAM_RESULT_KEY = "final-exam";
import { QuizSummary } from "@/components/course/QuizSummary";

interface ExamQuestion {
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

const MAX_EXAM_ATTEMPTS = 5;

const FinalExam = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const { answers, setAnswers, reset: resetDraft } = useQuizDraft("final-exam");
  const [submitted, setSubmitted] = useState(false);
  const [validationResults, setValidationResults] = useState<Record<string, boolean>>({});
  const [correctOptions, setCorrectOptions] = useState<Record<string, string>>({});
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [lastScore, setLastScore] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [bestAttempt, setBestAttempt] = useState<{ score: number; total_questions: number } | null>(null);
  const [summaryAnswers, setSummaryAnswers] = useState<Record<string, string> | null>(null);

  // Przywróć ostatni stan próby po odświeżeniu strony
  useEffect(() => {
    const saved = loadQuizResult(EXAM_RESULT_KEY);
    if (!saved) return;
    setSummaryAnswers(saved.answers);
    setValidationResults(saved.results);
    setCorrectOptions(saved.correctOptions);
    setExplanations(saved.explanations);
    setLastScore({ correct: saved.correctCount, total: saved.totalCount, passed: saved.passed });
    setSubmitted(true);
  }, []);



  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      try {
        const [{ data: questionsData, error }, { data: attempts }, { count: attemptsCount }] = await Promise.all([
          supabase
            .from("quiz_questions_public")
            .select("id, question_text, option_a, option_b, option_c, option_d, question_order")
            .eq("is_final", true)
            .order("question_order"),
          supabase
            .from("user_final_exam_attempts")
            .select("score, total_questions, passed")
            .eq("user_id", session.user.id)
            .eq("passed", true)
            .order("score", { ascending: false })
            .limit(1),
          supabase
            .from("user_final_exam_attempts")
            .select("id", { count: "exact", head: true })
            .eq("user_id", session.user.id),
        ]);

        if (error) throw error;
        setQuestions(questionsData || []);
        setAttemptsUsed(attemptsCount ?? 0);
        if (attempts && attempts.length > 0) {
          setBestAttempt(attempts[0]);
        }
      } catch (error) {
        toast({
          title: "Błąd",
          description: getErrorMessage(error),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [navigate, toast]);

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
      const { data, error } = await supabase.rpc("validate_final_exam_answers", { _answers: answers });
      if (error) throw error;

      const validation = data as unknown as ValidationResult;
      if (validation.error) {
        toast({ title: "Błąd", description: validation.error, variant: "destructive" });
        return;
      }

      setValidationResults(validation.results || {});
      setCorrectOptions(validation.correct_options || {});
      setExplanations(validation.explanations || {});
      setLastScore({ correct: validation.correct_count, total: validation.total_count, passed: validation.passed });
      setSummaryAnswers(answers);
      setAttemptsUsed((prev) => prev + 1);
      setSubmitted(true);

      saveQuizResult(EXAM_RESULT_KEY, {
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
        setBestAttempt({ score: validation.correct_count, total_questions: validation.total_count });
        toast({
          title: "Gratulacje! Kurs ukończony",
          description: `Zdałeś egzamin końcowy z wynikiem ${validation.correct_count}/${validation.total_count}.`,
        });
      } else {
        toast({
          title: "Spróbuj ponownie",
          description: `Wynik: ${validation.correct_count}/${validation.total_count}. Potrzebujesz 100% poprawnych odpowiedzi.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const examAttemptsLeft = Math.max(0, MAX_EXAM_ATTEMPTS - attemptsUsed);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} className="text-muted-foreground hover:text-foreground text-xs md:text-sm px-2 md:px-4">
            <ArrowLeft className="mr-1 md:mr-2 h-4 w-4" />
            Panel użytkownika
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-10 max-w-3xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Egzamin końcowy kursu</h1>
          <p className="text-muted-foreground text-sm md:text-base">
            Sprawdź wiedzę z całego kursu Zero Dymu. Do zaliczenia potrzebujesz 100% poprawnych odpowiedzi.
          </p>
          <p className="text-sm font-medium text-muted-foreground">
            Wykorzystane podejścia: {attemptsUsed} z {MAX_EXAM_ATTEMPTS} · pozostało {examAttemptsLeft}
          </p>
        </div>

        {bestAttempt && (
          <Card className="p-6 bg-primary/5 border-primary/20 text-center space-y-2">
            <Trophy className="h-10 w-10 text-primary mx-auto" />
            <h2 className="text-xl font-bold">Egzamin zdany!</h2>
            <p className="text-muted-foreground">
              Najlepszy wynik: {bestAttempt.score}/{bestAttempt.total_questions}
            </p>
          </Card>
        )}

        {submitted && lastScore && (
          <div className="space-y-3">
            <QuizSummary
              title={lastScore.passed ? "Egzamin zaliczony!" : "Egzamin niezaliczony"}
              questions={questions}
              answers={summaryAnswers ?? answers}
              results={validationResults}
              correctOptions={correctOptions}
              explanations={explanations}
              correctCount={lastScore.correct}
              totalCount={lastScore.total}
              passed={lastScore.passed}
              onRetry={
                !lastScore.passed && examAttemptsLeft > 0
                  ? () => {
                      setSubmitted(false);
                      setAnswers({});
                      clearQuizResult(EXAM_RESULT_KEY);
                      setSummaryAnswers(null);
                      setValidationResults({});
                      setCorrectOptions({});
                      setExplanations({});
                      setLastScore(null);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  : undefined
              }

              onNext={lastScore.passed ? () => navigate("/dashboard") : undefined}
              nextLabel="Wróć do panelu"
            />
            {!lastScore.passed && (
              <p className="text-sm font-medium text-center">
                {examAttemptsLeft > 0
                  ? `Pozostało Ci ${examAttemptsLeft} z ${MAX_EXAM_ATTEMPTS} podejść.`
                  : "Wykorzystałeś wszystkie podejścia do egzaminu. Napisz do nas przez zakładkę Pomoc, aby odblokować kolejne."}
              </p>
            )}
          </div>
        )}


        {questions.length === 0 ? (
          <Card className="p-6">
            <p className="text-muted-foreground">Egzamin będzie dostępny wkrótce.</p>
          </Card>
        ) : (
          <Card className="p-5 md:p-8 space-y-8">
            {questions.map((question, index) => (
              <div key={question.id} className="flex gap-3">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {index + 1}
                </span>
                <div className="flex-1 space-y-4">
                  <p className="font-medium">{question.question_text}</p>
                  <RadioGroup
                    value={answers[question.id]}
                    onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
                    disabled={submitted}
                    className="space-y-3"
                  >
                    {["A", "B", "C", "D"].map((option) => {
                      const optionText = question[`option_${option.toLowerCase()}` as keyof ExamQuestion] as string;
                      const isSelected = answers[question.id] === option;
                      const showResult = submitted && Object.keys(validationResults).length > 0;
                      const isCorrectAnswer = showResult && correctOptions[question.id] === option;
                      const isCorrect = isCorrectAnswer;
                      const isWrong = showResult && isSelected && !validationResults[question.id];

                      return (
                        <div
                          key={option}
                          className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${
                            isCorrect
                              ? "border-green-500 bg-green-50 dark:bg-green-950"
                              : isWrong
                              ? "border-red-500 bg-red-50 dark:bg-red-950"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                          <Label htmlFor={`${question.id}-${option}`} className="flex-1 cursor-pointer flex items-center justify-between">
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
            ))}

            {!submitted && (
              <Button
                onClick={handleSubmit}
                disabled={submitting || examAttemptsLeft === 0 || Object.keys(answers).length < questions.length}
                className="w-full"
                size="lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sprawdzanie...
                  </>
                ) : (
                  "Zakończ egzamin"
                )}
              </Button>
            )}
          </Card>
        )}
      </main>
    </div>
  );
};

export default FinalExam;

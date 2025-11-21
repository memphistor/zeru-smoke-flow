import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuizQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  question_order: number;
}

interface ModuleQuizProps {
  moduleId: string;
  userId: string;
  onQuizComplete: () => void;
}

export const ModuleQuiz = ({ moduleId, userId, onQuizComplete }: ModuleQuizProps) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState<any>(null);
  const { toast } = useToast();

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

      if (attempt?.completed) {
        setQuizAttempt(attempt);
        setSubmitted(true);
        setLoading(false);
        return;
      }

      // Fetch questions
      const { data: questionsData, error } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("module_id", moduleId)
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
      // Calculate score
      let correctCount = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.correct_option) {
          correctCount++;
        }
      });

      const passed = correctCount >= 2; // Need 2/3 to pass

      // Save attempt
      const { error } = await supabase
        .from("user_quiz_attempts")
        .upsert({
          user_id: userId,
          module_id: moduleId,
          score: correctCount,
          total_questions: questions.length,
          completed: passed,
          completed_at: passed ? new Date().toISOString() : null,
        });

      if (error) throw error;

      setSubmitted(true);

      if (passed) {
        toast({
          title: "Gratulacje!",
          description: `Ukończyłeś quiz z wynikiem ${correctCount}/${questions.length}. Możesz przejść dalej!`,
        });
        onQuizComplete();
      } else {
        toast({
          title: "Spróbuj ponownie",
          description: `Wynik: ${correctCount}/${questions.length}. Potrzebujesz co najmniej 2 poprawnych odpowiedzi.`,
          variant: "destructive",
        });
        
        // Reset for retry
        setTimeout(() => {
          setSubmitted(false);
          setAnswers({});
        }, 3000);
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

  return (
    <Card className="p-8 space-y-8">
      <div className="space-y-2">
        <h3 className="text-2xl font-bold">Quiz sprawdzający</h3>
        <p className="text-muted-foreground">
          Odpowiedz na pytania, aby przejść do kolejnej lekcji. Potrzebujesz co najmniej 2 poprawnych odpowiedzi.
        </p>
      </div>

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
                    const isCorrect = question.correct_option === option;
                    const isSelected = answers[question.id] === option;
                    const showResult = submitted;

                    return (
                      <div
                        key={option}
                        className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all ${
                          showResult && isCorrect
                            ? "border-green-500 bg-green-50 dark:bg-green-950"
                            : showResult && isSelected && !isCorrect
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
                          {showResult && isCorrect && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                          {showResult && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!submitted && (
        <Button
          onClick={handleSubmit}
          disabled={submitting || Object.keys(answers).length < questions.length}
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

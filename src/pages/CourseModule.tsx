import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { ModuleQuiz } from "@/components/course/ModuleQuiz";

interface Module {
  id: string;
  module_number: number;
  title: string;
  description: string;
}

interface UserProgress {
  id: string;
  completed: boolean;
  notes: string | null;
}

const CourseModule = () => {
  const { moduleNumber } = useParams<{ moduleNumber: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [module, setModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user && moduleNumber) {
      fetchModuleData();
    }
  }, [user, moduleNumber]);

  const fetchModuleData = async () => {
    try {
      // Fetch module
      const { data: moduleData, error: moduleError } = await supabase
        .from("course_modules")
        .select("*")
        .eq("module_number", parseInt(moduleNumber!))
        .single();

      if (moduleError) throw moduleError;
      setModule(moduleData);

      // Fetch or create user progress
      const { data: progressData, error: progressError } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", user.id)
        .eq("module_id", moduleData.id)
        .maybeSingle();

      if (progressError && progressError.code !== "PGRST116") throw progressError;

      if (!progressData) {
        // Create progress entry
        const { data: newProgress, error: createError } = await supabase
          .from("user_progress")
          .insert([{ user_id: user.id, module_id: moduleData.id, completed: false }])
          .select()
          .single();

        if (createError) throw createError;
        setProgress(newProgress);
      } else {
        setProgress(progressData);
      }

      // Check quiz completion
      const { data: quizAttempt } = await supabase
        .from("user_quiz_attempts")
        .select("*")
        .eq("user_id", user.id)
        .eq("module_id", moduleData.id)
        .maybeSingle();

      setQuizCompleted(quizAttempt?.completed || false);
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleCompletion = async () => {
    if (!progress || !module) return;

    try {
      const { error } = await supabase
        .from("user_progress")
        .update({ 
          completed: !progress.completed,
          completed_at: !progress.completed ? new Date().toISOString() : null
        })
        .eq("id", progress.id);

      if (error) throw error;

      setProgress({ ...progress, completed: !progress.completed });
      
      toast({
        title: !progress.completed ? "Moduł ukończony!" : "Moduł oznaczony jako nieukończony",
        description: !progress.completed 
          ? "Gratulacje! Możesz przejść do kolejnego modułu." 
          : "Moduł został oznaczony jako nieukończony.",
      });
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const goToNextModule = () => {
    const nextModule = parseInt(moduleNumber!) + 1;
    if (nextModule <= 6) {
      navigate(`/course/module/${nextModule}`);
    }
  };

  const goToPreviousModule = () => {
    const prevModule = parseInt(moduleNumber!) - 1;
    if (prevModule >= 1) {
      navigate(`/course/module/${prevModule}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Ładowanie...</p>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Moduł nie znaleziony</CardTitle>
            <CardDescription>Nie udało się znaleźć tego modułu kursu.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/dashboard")}>Wróć do dashboardu</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Moduł {module.module_number} z 6
              </span>
              <Progress value={(module.module_number / 6) * 100} className="w-32" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Moduł {module.module_number}</p>
                <CardTitle className="text-4xl mb-4">{module.title}</CardTitle>
                <CardDescription className="text-lg">{module.description}</CardDescription>
              </div>
              {progress && (
                <Button
                  variant={progress.completed ? "default" : "outline"}
                  onClick={toggleCompletion}
                  className="shrink-0"
                >
                  {progress.completed ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Ukończono
                    </>
                  ) : (
                    "Oznacz jako ukończone"
                  )}
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Course Content */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Zawartość modułu</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-slate max-w-none">
            <h3>Wprowadzenie</h3>
            <p>
              Witaj w pierwszym module kursu ZeroDymu. To początek Twojej drogi do wolności od nałogu.
              W tym module poznasz podstawy metody małych kroków i zrozumiesz, dlaczego tradycyjne
              podejścia często zawodzą.
            </p>

            <h3>Kluczowe zagadnienia</h3>
            <ul>
              <li>Zrozumienie mechanizmów nałogu nikotynowego</li>
              <li>Dlaczego siła woli nie wystarcza</li>
              <li>Wprowadzenie do metody Kaizen</li>
              <li>Pierwsze małe kroki w kierunku wolności</li>
            </ul>

            <h3>Ćwiczenia praktyczne</h3>
            <p>
              W tym tygodniu Twoim zadaniem jest obserwacja własnych nawyków związanych z paleniem.
              Zapisuj w dzienniku: kiedy palisz, co się wtedy dzieje, jak się czujesz przed i po.
            </p>

            <div className="bg-muted p-6 rounded-lg my-6">
              <p className="font-semibold mb-2">💡 Wskazówka</p>
              <p className="mb-0">
                Nie próbuj jeszcze ograniczać palenia. Po prostu obserwuj i notuj. To fundament
                dla kolejnych kroków.
              </p>
            </div>

            <h3>Podsumowanie</h3>
            <p>
              Ukończenie tego modułu to pierwszy krok na drodze do wolności. Pamiętaj: małe kroki,
              konsekwencja, zrozumienie siebie.
            </p>
          </CardContent>
        </Card>

        {/* Quiz Section */}
        <div className="mb-8">
          <ModuleQuiz
            moduleId={module.id}
            userId={user.id}
            onQuizComplete={() => setQuizCompleted(true)}
          />
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={goToPreviousModule}
            disabled={parseInt(moduleNumber!) === 1}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Poprzedni moduł
          </Button>
          <Button
            onClick={goToNextModule}
            disabled={parseInt(moduleNumber!) === 6 || !quizCompleted}
          >
            Następny moduł
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        {!quizCompleted && parseInt(moduleNumber!) < 6 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            Ukończ quiz, aby przejść do kolejnego modułu
          </p>
        )}
      </main>
    </div>
  );
};

export default CourseModule;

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
import { logDailyActivity } from "@/lib/activity";
import { getErrorMessage } from "@/lib/errors";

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
        description: getErrorMessage(error),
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

      if (!progress.completed) {
        await logDailyActivity(user?.id);
      }
      
      toast({
        title: !progress.completed ? "Moduł ukończony!" : "Moduł oznaczony jako nieukończony",
        description: !progress.completed 
          ? "Gratulacje! Możesz przejść do kolejnego modułu." 
          : "Moduł został oznaczony jako nieukończony.",
      });
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  // Zdany quiz = moduł ukończony (jedno źródło prawdy dla postępu)
  const handleQuizComplete = async () => {
    setQuizCompleted(true);

    if (!progress || progress.completed) return;

    const { error } = await supabase
      .from("user_progress")
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq("id", progress.id);

    if (error) {
      console.error("Nie udało się oznaczyć modułu jako ukończonego:", error.message);
      return;
    }

    setProgress({ ...progress, completed: true });
    await logDailyActivity(user?.id);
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
            <Button onClick={() => navigate("/dashboard")}>Wróć do panelu użytkownika</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/dashboard")} className="text-muted-foreground hover:text-foreground text-xs md:text-sm px-2 md:px-4">
              <ArrowLeft className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Panel użytkownika</span>
              <span className="sm:hidden">Wróć</span>
            </Button>
            <div className="flex items-center gap-2 md:gap-4">
              <span className="text-xs md:text-sm text-muted-foreground font-medium">
                <span className="hidden sm:inline">Moduł </span>{module.module_number}/6
              </span>
              <Progress value={(module.module_number / 6) * 100} className="w-16 md:w-32" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-16 max-w-3xl">
        {/* Module Header */}
        <header className="mb-8 md:mb-16">
          <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4 md:mb-6">
            <span className="text-[10px] md:text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 md:px-3 py-1 rounded-full">
              Moduł {module.module_number}
            </span>
            {progress?.completed && (
              <span className="text-[10px] md:text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2 md:px-3 py-1 rounded-full flex items-center gap-1">
                <Check className="h-3 w-3" />
                Ukończono
              </span>
            )}
          </div>
          
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4 md:mb-6 leading-tight">
            {module.title}
          </h1>
          
          <p className="text-base md:text-xl text-muted-foreground leading-relaxed mb-6 md:mb-8">
            {module.description}
          </p>

          {progress && !progress.completed && (
            <Button
              onClick={toggleCompletion}
              variant="outline"
              size="default"
              className="border-primary/20 hover:bg-primary/5 text-sm md:text-base"
            >
              Oznacz jako ukończone
            </Button>
          )}
        </header>

        {/* Course Content */}
        <article className="mb-8 md:mb-16">
          <div className="prose prose-sm md:prose-lg max-w-none
            prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground
            prose-h2:text-lg prose-h2:md:text-2xl prose-h2:mt-8 prose-h2:md:mt-16 prose-h2:mb-4 prose-h2:md:mb-6 prose-h2:pb-3 prose-h2:md:pb-4 prose-h2:border-b prose-h2:border-border
            prose-h3:text-base prose-h3:md:text-xl prose-h3:mt-6 prose-h3:md:mt-10 prose-h3:mb-3 prose-h3:md:mb-4
            prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-4 prose-p:md:mb-6 prose-p:text-sm prose-p:md:text-base
            prose-li:text-muted-foreground prose-li:leading-relaxed prose-li:text-sm prose-li:md:text-base
            prose-ul:my-4 prose-ul:md:my-6 prose-ul:space-y-2
            prose-strong:text-foreground prose-strong:font-semibold
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          ">
            <h2>Wprowadzenie</h2>
            <p>
              Witaj w module kursu ZeroDymu. To kolejny krok na Twojej drodze do wolności od nałogu.
              W tym module poznasz kluczowe elementy metody małych kroków i zrozumiesz, dlaczego tradycyjne
              podejścia często zawodzą.
            </p>

            <h2>Kluczowe zagadnienia</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0 mt-0.5">1</span>
                <span>Zrozumienie mechanizmów nałogu nikotynowego</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0 mt-0.5">2</span>
                <span>Dlaczego siła woli nie wystarcza</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0 mt-0.5">3</span>
                <span>Wprowadzenie do metody Kaizen</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0 mt-0.5">4</span>
                <span>Pierwsze małe kroki w kierunku wolności</span>
              </li>
            </ul>

            <h2>Ćwiczenia praktyczne</h2>
            <p>
              W tym tygodniu Twoim zadaniem jest obserwacja własnych nawyków związanych z paleniem.
              Zapisuj w dzienniku: kiedy palisz, co się wtedy dzieje, jak się czujesz przed i po.
            </p>

            <div className="not-prose my-6 md:my-10 p-4 md:p-8 bg-gradient-to-br from-primary/5 via-primary/3 to-transparent border border-primary/10 rounded-xl md:rounded-2xl">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-base md:text-xl">💡</span>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1 md:mb-2 text-sm md:text-base">Wskazówka</p>
                  <p className="text-muted-foreground leading-relaxed text-xs md:text-base">
                    Nie próbuj jeszcze ograniczać palenia. Po prostu obserwuj i notuj. To fundament
                    dla kolejnych kroków.
                  </p>
                </div>
              </div>
            </div>

            <h2>Podsumowanie</h2>
            <p>
              Ukończenie tego modułu to kolejny krok na drodze do wolności. Pamiętaj: małe kroki,
              konsekwencja, zrozumienie siebie.
            </p>
          </div>
        </article>

        {/* Quiz Section */}
        <section className="mb-8 md:mb-16 p-4 md:p-8 bg-muted/30 border border-border rounded-xl md:rounded-2xl">
          <h2 className="text-lg md:text-2xl font-bold text-foreground mb-4 md:mb-6">Quiz sprawdzający</h2>
          <ModuleQuiz
            moduleId={module.id}
            userId={user.id}
            onQuizComplete={handleQuizComplete}
          />
        </section>

        {/* Navigation */}
        <nav className="flex items-center justify-between pt-6 md:pt-8 border-t border-border gap-2">
          <Button
            variant="ghost"
            onClick={goToPreviousModule}
            disabled={parseInt(moduleNumber!) === 1}
            className="text-muted-foreground hover:text-foreground text-xs md:text-sm px-2 md:px-4"
          >
            <ArrowLeft className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
            <span className="hidden sm:inline">Poprzedni moduł</span>
            <span className="sm:hidden">Wstecz</span>
          </Button>
          <Button
            onClick={goToNextModule}
            disabled={parseInt(moduleNumber!) === 6 || !quizCompleted}
            className="bg-primary hover:bg-primary/90 text-xs md:text-sm px-2 md:px-4"
          >
            <span className="hidden sm:inline">Następny moduł</span>
            <span className="sm:hidden">Dalej</span>
            <ArrowRight className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
          </Button>
        </nav>
        
        {!quizCompleted && parseInt(moduleNumber!) < 6 && (
          <p className="text-center text-xs md:text-sm text-muted-foreground mt-4 md:mt-6">
            Ukończ quiz, aby przejść do kolejnego modułu
          </p>
        )}
      </main>
    </div>
  );
};

export default CourseModule;

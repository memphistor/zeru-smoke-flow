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

interface Lesson {
  id: string;
  lesson_number: number;
  title: string;
  description: string | null;
  content: string | null;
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
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [totalModules, setTotalModules] = useState(0);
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
      // Wszystkie moduły pochodzą z bazy — brak danych zaszytych w kodzie
      const { data: modulesData, error: modulesError } = await supabase
        .from("course_modules")
        .select("id, module_number, title, description")
        .order("module_number", { ascending: true });

      if (modulesError) throw modulesError;

      setTotalModules(modulesData?.length || 0);

      const moduleData = (modulesData || []).find(
        (m) => m.module_number === parseInt(moduleNumber!)
      ) as Module | undefined;

      if (!moduleData) {
        setModule(null);
        return;
      }

      setModule(moduleData);

      const [lessonsRes, progressRes, lessonProgressRes, quizRes] = await Promise.all([
        supabase
          .from("lessons")
          .select("id, lesson_number, title, description, content")
          .eq("module_id", moduleData.id)
          .order("lesson_number", { ascending: true }),
        supabase
          .from("user_progress")
          .select("*")
          .eq("user_id", user.id)
          .eq("module_id", moduleData.id)
          .maybeSingle(),
        supabase
          .from("user_lesson_progress")
          .select("lesson_id, completed")
          .eq("user_id", user.id)
          .eq("completed", true),
        supabase
          .from("user_quiz_attempts")
          .select("completed")
          .eq("user_id", user.id)
          .eq("module_id", moduleData.id)
          .maybeSingle(),
      ]);

      if (lessonsRes.error) throw lessonsRes.error;
      setLessons(lessonsRes.data || []);

      setCompletedLessonIds(
        new Set((lessonProgressRes.data || []).map((l: any) => l.lesson_id))
      );

      if (progressRes.error && progressRes.error.code !== "PGRST116") throw progressRes.error;

      if (!progressRes.data) {
        const { data: newProgress, error: createError } = await supabase
          .from("user_progress")
          .insert([{ user_id: user.id, module_id: moduleData.id, completed: false }])
          .select()
          .single();

        if (createError) throw createError;
        setProgress(newProgress);
      } else {
        setProgress(progressRes.data);
      }

      setQuizCompleted(quizRes.data?.completed || false);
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

  const toggleLesson = async (lessonId: string) => {
    if (!user) return;
    const isCompleted = completedLessonIds.has(lessonId);

    const next = new Set(completedLessonIds);
    if (isCompleted) {
      next.delete(lessonId);
    } else {
      next.add(lessonId);
    }
    setCompletedLessonIds(next);

    const { error } = await supabase
      .from("user_lesson_progress")
      .upsert(
        {
          user_id: user.id,
          lesson_id: lessonId,
          completed: !isCompleted,
          completed_at: !isCompleted ? new Date().toISOString() : null,
        },
        { onConflict: "user_id,lesson_id" }
      );

    if (error) {
      setCompletedLessonIds(completedLessonIds);
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
      return;
    }

    if (!isCompleted) {
      await logDailyActivity(user.id);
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
    if (nextModule <= totalModules) {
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

  const completedInModule = lessons.filter((l) => completedLessonIds.has(l.id)).length;
  const lessonProgressPercent = lessons.length > 0 ? (completedInModule / lessons.length) * 100 : 0;
  const isLastModule = totalModules > 0 && parseInt(moduleNumber!) >= totalModules;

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
                <span className="hidden sm:inline">Moduł </span>
                {module.module_number}
                {totalModules > 0 ? `/${totalModules}` : ""}
              </span>
              <Progress
                value={totalModules > 0 ? (module.module_number / totalModules) * 100 : 0}
                className="w-16 md:w-32"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-16 max-w-3xl">
        {/* Module Header */}
        <header className="mb-8 md:mb-12">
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
          
          {module.description && (
            <p className="text-base md:text-xl text-muted-foreground leading-relaxed mb-6 md:mb-8">
              {module.description}
            </p>
          )}

          {/* Postęp lekcji w module */}
          <div className="mb-6 md:mb-8 p-4 md:p-5 border border-border rounded-xl bg-muted/20">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-sm md:text-base font-medium text-foreground">
                Ukończone lekcje w module
              </span>
              <span className="text-sm md:text-base font-semibold text-primary">
                {completedInModule} z {lessons.length}
              </span>
            </div>
            <Progress value={lessonProgressPercent} className="h-2" />
          </div>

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

        {/* Lekcje z bazy danych — sekwencyjne odblokowywanie */}
        <section className="mb-8 md:mb-16">
          <h2 className="text-lg md:text-2xl font-bold text-foreground mb-4 md:mb-6 pb-3 border-b border-border">
            Lekcje w tym module
          </h2>

          {lessons.length === 0 ? (
            <p className="text-muted-foreground text-sm md:text-base">
              Lekcje dla tego modułu pojawią się wkrótce.
            </p>
          ) : (
            <ul className="space-y-3">
              {lessons.map((lesson, index) => {
                const isDone = completedLessonIds.has(lesson.id);
                const prev = lessons[index - 1];
                const isUnlocked = index === 0 || (prev ? completedLessonIds.has(prev.id) : false);
                const isOpen = openLessonId === lesson.id;

                return (
                  <li key={lesson.id}>
                    <div
                      className={`border rounded-lg overflow-hidden transition-colors ${
                        isDone
                          ? "bg-primary/5 border-primary/30"
                          : isUnlocked
                          ? "border-border/60"
                          : "border-border/40 bg-muted/20"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        aria-expanded={isOpen}
                        onClick={() => setOpenLessonId(isOpen ? null : lesson.id)}
                        className="w-full flex items-center gap-3 p-3 md:p-4 text-left disabled:cursor-not-allowed"
                      >
                        <span className="shrink-0">
                          {isDone ? (
                            <Check className="h-5 w-5 text-primary" />
                          ) : isUnlocked ? (
                            <Circle className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <Lock className="h-5 w-5 text-muted-foreground" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm md:text-base font-medium ${
                              isUnlocked ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {lesson.lesson_number}. {lesson.title}
                          </span>
                          {lesson.description && (
                            <span className="block text-xs md:text-sm text-muted-foreground">
                              {lesson.description}
                            </span>
                          )}
                          {!isUnlocked && (
                            <span className="block text-xs text-muted-foreground mt-1">
                              Zalicz quiz z poprzedniej lekcji, aby odblokować
                            </span>
                          )}
                        </span>
                        {isUnlocked && (
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        )}
                      </button>

                      {isUnlocked && isOpen && (
                        <div className="px-3 md:px-4 pb-4 space-y-5 border-t border-border/60 pt-4">
                          {lesson.content && (
                            <div className="text-sm md:text-base text-muted-foreground whitespace-pre-line leading-relaxed">
                              {lesson.content}
                            </div>
                          )}
                          <LessonQuiz
                            lessonId={lesson.id}
                            completed={isDone}
                            onPassed={() => handleLessonPassed(lesson.id, index)}
                          />
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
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
            disabled={isLastModule || !allLessonsDone}
            className="bg-primary hover:bg-primary/90 text-xs md:text-sm px-2 md:px-4"
          >
            <span className="hidden sm:inline">Następny moduł</span>
            <span className="sm:hidden">Dalej</span>
            <ArrowRight className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
          </Button>
        </nav>

        {!allLessonsDone && !isLastModule && (
          <p className="text-center text-xs md:text-sm text-muted-foreground mt-4 md:mt-6">
            Zalicz quizy ze wszystkich lekcji, aby przejść do kolejnego modułu
          </p>
        )}

      </main>
    </div>
  );
};

export default CourseModule;

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check, Circle, Loader2, Lock, Search } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { modulePath, lessonPath } from "@/courses/paths";
import { useCourseSlug } from "@/courses/CourseApp";

interface LessonRow {
  id: string;
  lesson_number: number;
  title: string;
  description: string | null;
}

type Filter = "all" | "todo" | "done";

const LessonList = () => {
  const { moduleNumber } = useParams<{ moduleNumber: string }>();
  const courseSlug = useCourseSlug();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [moduleTitle, setModuleTitle] = useState("");
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          navigate("/auth");
          return;
        }

        const { data: moduleData, error: moduleError } = await supabase
          .from("course_modules")
          .select("id, title")
          .eq("module_number", parseInt(moduleNumber!))
          .maybeSingle();

        if (moduleError) throw moduleError;
        if (!moduleData) {
          if (active) setLessons([]);
          return;
        }

        const [lessonsRes, progressRes] = await Promise.all([
          supabase
            .from("lessons")
            .select("id, lesson_number, title, description")
            .eq("module_id", moduleData.id)
            .order("lesson_number", { ascending: true }),
          supabase
            .from("user_lesson_progress")
            .select("lesson_id")
            .eq("user_id", session.user.id)
            .eq("completed", true),
        ]);

        if (lessonsRes.error) throw lessonsRes.error;
        if (!active) return;

        setModuleTitle(moduleData.title);
        setLessons(lessonsRes.data || []);
        setCompletedIds(new Set((progressRes.data || []).map((p: any) => p.lesson_id)));
      } catch (error) {
        toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [moduleNumber, navigate, toast]);

  const items = useMemo(
    () =>
      lessons.map((lesson, index) => {
        const isDone = completedIds.has(lesson.id);
        const prev = lessons[index - 1];
        const isUnlocked = index === 0 || isDone || (prev ? completedIds.has(prev.id) : false);
        return { lesson, isDone, isUnlocked };
      }),
    [lessons, completedIds]
  );

  const visible = items.filter(({ lesson, isDone }) => {
    if (filter === "done" && !isDone) return false;
    if (filter === "todo" && isDone) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      lesson.title.toLowerCase().includes(q) ||
      (lesson.description || "").toLowerCase().includes(q) ||
      String(lesson.lesson_number) === q
    );
  });

  const completedCount = items.filter((i) => i.isDone).length;
  const percent = lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0;
  const nextItem = items.find((i) => !i.isDone && i.isUnlocked);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate(modulePath(moduleNumber!, courseSlug))}
            className="text-muted-foreground hover:text-foreground text-xs md:text-sm px-2 md:px-4"
          >
            <ArrowLeft className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
            <span className="hidden sm:inline">Wróć do modułu</span>
            <span className="sm:hidden">Moduł</span>
          </Button>
          <span className="text-xs md:text-sm text-muted-foreground font-medium">
            {completedCount} z {lessons.length} ukończonych
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-12 max-w-3xl">
        <div className="mb-6 md:mb-8">
          <span className="text-[10px] md:text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 md:px-3 py-1 rounded-full">
            Moduł {moduleNumber}
          </span>
          <h1 className="mt-4 text-2xl md:text-4xl font-bold tracking-tight text-foreground">
            Lekcje: {moduleTitle}
          </h1>
          <p className="mt-2 text-sm md:text-base text-muted-foreground">
            Wybierz lekcję z listy. Możesz wrócić do każdej ukończonej lekcji i powtórzyć materiał.
          </p>
          <div className="mt-4">
            <Progress value={percent} className="h-2" />
          </div>
        </div>

        {nextItem && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <CardDescription>Kontynuuj naukę</CardDescription>
              <CardTitle className="text-base md:text-lg">
                {nextItem.lesson.lesson_number}. {nextItem.lesson.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() =>
                  navigate(lessonPath(moduleNumber!, nextItem.lesson.lesson_number, courseSlug))
                }
              >
                Otwórz lekcję
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj lekcji..."
              className="pl-9 text-base"
            />
          </div>
          <div className="flex gap-2">
            {(
              [
                ["all", "Wszystkie"],
                ["todo", "Do zrobienia"],
                ["done", "Ukończone"],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={filter === value ? "default" : "outline"}
                onClick={() => setFilter(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            Brak lekcji spełniających kryteria.
          </p>
        ) : (
          <ul className="space-y-3">
            {visible.map(({ lesson, isDone, isUnlocked }) => (
              <li key={lesson.id}>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() =>
                    navigate(lessonPath(moduleNumber!, lesson.lesson_number, courseSlug))
                  }
                  className={`w-full flex items-center gap-3 p-3 md:p-4 text-left rounded-lg border transition-colors disabled:cursor-not-allowed ${
                    isDone
                      ? "bg-primary/5 border-primary/30"
                      : isUnlocked
                      ? "border-border/60 hover:border-primary/40"
                      : "border-border/40 bg-muted/20"
                  }`}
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
                    <span className="block text-xs text-muted-foreground mt-1">
                      {!isUnlocked
                        ? "Zalicz quiz z poprzedniej lekcji, aby odblokować"
                        : isDone
                        ? "Lekcja zaliczona — możesz ją powtórzyć"
                        : "Otwórz lekcję i zalicz quiz na jej końcu"}
                    </span>
                  </span>
                  {isUnlocked && <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default LessonList;

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Lock } from "lucide-react";
import { LessonContent } from "@/components/course/LessonContent";
import { logDailyActivity } from "@/lib/activity";
import { getErrorMessage } from "@/lib/errors";
import { modulePath, lessonPath, lessonsListPath, lessonQuizPath } from "@/courses/paths";
import { useCourseSlug } from "@/courses/CourseApp";
import { invalidateCourseOverview } from "@/courses/courseData";

interface LessonRow {
  id: string;
  lesson_number: number;
  title: string;
  description: string | null;
  content: string | null;
}

const Lesson = () => {
  const { moduleNumber, lessonNumber } = useParams<{ moduleNumber: string; lessonNumber: string }>();
  const courseSlug = useCourseSlug();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [moduleTitle, setModuleTitle] = useState("");
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUserId(session.user.id);
      }
    });
  }, [navigate]);

  useEffect(() => {
    if (!userId || !moduleNumber || !lessonNumber) return;

    const load = async () => {
      setLoading(true);
      try {
        const { data: moduleData, error: moduleError } = await supabase
          .from("course_modules")
          .select("id, title")
          .eq("module_number", parseInt(moduleNumber))
          .maybeSingle();

        if (moduleError) throw moduleError;
        if (!moduleData) {
          setLessons([]);
          return;
        }

        setModuleTitle(moduleData.title);

        const [lessonsRes, progressRes] = await Promise.all([
          supabase
            .from("lessons")
            .select("id, lesson_number, title, description, content")
            .eq("module_id", moduleData.id)
            .order("lesson_number", { ascending: true }),
          supabase
            .from("user_lesson_progress")
            .select("lesson_id")
            .eq("user_id", userId)
            .eq("completed", true),
        ]);

        if (lessonsRes.error) throw lessonsRes.error;
        setLessons(lessonsRes.data || []);
        setCompletedIds(new Set((progressRes.data || []).map((p: any) => p.lesson_id)));

        const current = (lessonsRes.data || []).find(
          (l) => l.lesson_number === parseInt(lessonNumber)
        );

        if (current) {
          const { data: access } = await supabase.rpc("user_has_lesson_access", {
            user_id_param: userId,
            lesson_id_param: current.id,
          });
          setHasAccess(Boolean(access));
        }
      } catch (error) {
        toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId, moduleNumber, lessonNumber, toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentIndex = lessons.findIndex((l) => l.lesson_number === parseInt(lessonNumber!));
  const lesson = currentIndex >= 0 ? lessons[currentIndex] : null;
  const nextLesson = currentIndex >= 0 ? lessons[currentIndex + 1] : undefined;
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : undefined;
  const isDone = lesson ? completedIds.has(lesson.id) : false;
  const moduleDone = lessons.filter((l) => completedIds.has(l.id)).length;

  const backToModule = () => navigate(modulePath(moduleNumber!, courseSlug));

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-8 space-y-4 text-center">
            <p className="text-muted-foreground">Nie znaleziono tej lekcji.</p>
            <Button onClick={backToModule}>Wróć do modułu</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePassed = async () => {
    setCompletedIds((prev) => new Set(prev).add(lesson.id));
    invalidateCourseOverview();
    await logDailyActivity(userId || undefined);
  };


  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={backToModule} className="text-muted-foreground hover:text-foreground text-xs md:text-sm px-2 md:px-4">
            <ArrowLeft className="mr-1 md:mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Wróć do modułu</span>
            <span className="sm:hidden">Wróć</span>
          </Button>
          <span className="text-xs md:text-sm text-muted-foreground truncate">
            Moduł {moduleNumber}: {moduleTitle}
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-10 max-w-3xl space-y-6 md:space-y-8">
        <div className="space-y-3">
          <p className="text-xs md:text-sm text-muted-foreground">
            Lekcja {lesson.lesson_number} z {lessons.length}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">{lesson.title}</h1>
          {lesson.description && (
            <p className="text-sm md:text-base text-muted-foreground">{lesson.description}</p>
          )}
          <Progress value={lessons.length ? (moduleDone / lessons.length) * 100 : 0} className="h-2" />
        </div>

        {!hasAccess && !isDone ? (
          <Card className="border-border/60">
            <CardContent className="py-8 space-y-4 text-center">
              <Lock className="h-8 w-8 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground text-sm md:text-base">
                Ta lekcja jest jeszcze zablokowana. Zalicz quiz z poprzedniej lekcji, aby ją otworzyć.
              </p>
              <Button onClick={backToModule}>Wróć do listy lekcji</Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardContent className="py-6 md:py-8">
                <LessonContent content={lesson.content} title={lesson.title} />
              </CardContent>
            </Card>

            {isDone && (
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-5 w-5" />
                Lekcja zaliczona
              </div>
            )}

            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="py-6 md:py-8 space-y-3 text-center">
                <h2 className="text-lg md:text-xl font-semibold text-foreground">
                  {isDone ? "Powtórz quiz tej lekcji" : "Gotowy na quiz?"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {isDone
                    ? "Lekcja jest już zaliczona — możesz rozwiązać quiz ponownie dla utrwalenia."
                    : "Quiz (3 pytania) otworzy się na osobnej stronie. Zalicz go, aby odblokować kolejną lekcję."}
                </p>
                <Button
                  size="lg"
                  onClick={() =>
                    navigate(lessonQuizPath(moduleNumber!, lesson.lesson_number, courseSlug))
                  }
                >
                  {isDone ? "Powtórz quiz" : "Przejdź do quizu"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <nav className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                {prevLesson && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigate(lessonPath(moduleNumber!, prevLesson.lesson_number, courseSlug))
                    }
                    className="text-xs md:text-sm"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Poprzednia
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => navigate(lessonsListPath(moduleNumber!, courseSlug))}
                  className="text-muted-foreground text-xs md:text-sm"
                >
                  Lista lekcji
                </Button>
              </div>
              {nextLesson ? (
                <Button
                  onClick={() => navigate(lessonPath(moduleNumber!, nextLesson.lesson_number, courseSlug))}
                  disabled={!isDone}
                  className="text-xs md:text-sm"
                >
                  Następna lekcja
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={backToModule} disabled={!isDone} className="text-xs md:text-sm">
                  Przejdź do quizu modułu
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </nav>


            {!isDone && (
              <p className="text-center text-xs md:text-sm text-muted-foreground">
                Zalicz quiz, aby oznaczyć lekcję jako ukończoną i odblokować kolejną.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Lesson;

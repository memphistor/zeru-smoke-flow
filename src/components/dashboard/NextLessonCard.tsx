import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, BookOpen, ChevronRight, AlertCircle, RefreshCw } from "lucide-react";
import { BuyCourseCTA } from "@/components/dashboard/BuyCourseCTA";
import { lessonPath } from "@/courses/paths";
import { useCourseOverview } from "@/courses/courseData";
import { computeModuleStates, findNextLesson } from "@/courses/progress";

interface NextLessonCardProps {
  userId: string;
}

export const NextLessonCard = ({ userId }: NextLessonCardProps) => {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useCourseOverview(userId);

  const next = useMemo(() => {
    if (!data) return null;
    const states = computeModuleStates(
      data.modules,
      data.lessons,
      data.completedLessonIds,
      data.passedQuizModuleIds,
      data.hasPurchase
    );
    return findNextLesson(states, data.lessons, data.completedLessonIds);
  }, [data]);

  if (loading) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg animate-pulse">
        <CardContent className="p-6">
          <div className="h-24" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="p-4 md:p-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
          <p className="flex-1 text-sm text-muted-foreground">
            Nie udało się wczytać kolejnej lekcji.
          </p>
          <Button variant="outline" size="sm" onClick={reload} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Spróbuj ponownie
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!data?.hasPurchase) {
    return (
      <Card className="border-border/50 bg-gradient-to-br from-muted/30 to-muted/50 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-muted-foreground mb-2">Kup kurs, aby rozpocząć naukę</p>
              <BuyCourseCTA size="sm" inline />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!next) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-black text-primary mb-1">🎉 Gratulacje!</h3>
              <p className="text-muted-foreground">
                Ukończyłeś wszystkie dostępne lekcje — zalicz quiz modułowy, aby ruszyć dalej.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
            <PlayCircle className="w-6 h-6 md:w-7 md:h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs md:text-sm text-muted-foreground mb-1">
              Moduł {next.module.module_number}: {next.module.title}
            </p>
            <h3 className="text-lg md:text-xl font-black truncate">
              Lekcja {next.lesson.lesson_number}: {next.lesson.title}
            </h3>
            {next.lesson.description && (
              <p className="text-sm text-muted-foreground line-clamp-1 hidden md:block">
                {next.lesson.description}
              </p>
            )}
          </div>
          <Button
            onClick={() =>
              navigate(lessonPath(next.module.module_number, next.lesson.lesson_number))
            }
            className="w-full md:w-auto gap-2"
          >
            Kontynuuj naukę
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

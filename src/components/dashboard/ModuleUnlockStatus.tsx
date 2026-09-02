import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Lock,
  CheckCircle,
  Clock,
  BookOpen,
  Check,
  Circle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BuyCourseCTA } from "@/components/dashboard/BuyCourseCTA";
import { modulePath, lessonPath } from "@/courses/paths";
import { useCourseOverview } from "@/courses/courseData";
import { buildLessonItems, computeModuleStates } from "@/courses/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ModuleUnlockStatusProps {
  userId?: string;
}

export const ModuleUnlockStatus = ({ userId }: ModuleUnlockStatusProps) => {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useCourseOverview(userId);

  const moduleStates = useMemo(() => {
    if (!data) return [];
    return computeModuleStates(
      data.modules,
      data.lessons,
      data.completedLessonIds,
      data.passedQuizModuleIds,
      data.hasPurchase
    );
  }, [data]);

  if (loading) {
    return (
      <Card className="p-4 md:p-6">
        <p className="text-muted-foreground">Ładowanie modułów...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4 md:p-6 flex flex-col sm:flex-row sm:items-center gap-3 border-destructive/40">
        <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
        <p className="flex-1 text-sm text-muted-foreground">
          Nie udało się wczytać modułów kursu.
        </p>
        <Button variant="outline" size="sm" onClick={reload} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Spróbuj ponownie
        </Button>
      </Card>
    );
  }

  if (!data?.hasPurchase) {
    return (
      <Card className="p-6 md:p-8 text-center">
        <Lock className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl md:text-2xl font-bold mb-2">Brak dostępu do kursu</h3>
        <p className="text-muted-foreground mb-6">Kup kurs, aby odblokować wszystkie moduły</p>
        <BuyCourseCTA className="max-w-xs mx-auto" />
      </Card>
    );
  }

  const totalModules = moduleStates.length;
  const unlockedCount = moduleStates.filter((m) => m.isUnlocked).length;

  return (
    <div className="space-y-6">
      <div className="bg-primary/10 border-2 border-primary rounded-lg p-4 md:p-6 mb-6 md:mb-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl md:text-2xl font-bold mb-1 md:mb-2">Twój postęp w kursie</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              Odblokowane: {unlockedCount} z {totalModules} modułów
            </p>
          </div>
          <Clock className="w-10 h-10 md:w-12 md:h-12 text-primary shrink-0" />
        </div>
        <div className="mt-4">
          <div className="flex gap-1.5 md:gap-2">
            {moduleStates.map((state) => (
              <div
                key={state.module.id}
                className={`h-2 flex-1 rounded-full ${
                  state.isUnlocked ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {moduleStates.map((state) => {
          const { module, isUnlocked, isCompleted, quizPassed, done, total } = state;
          return (
            <Card
              key={module.id}
              className={`p-4 md:p-6 transition-all ${
                isUnlocked ? "hover:border-primary cursor-pointer" : "opacity-60"
              }`}
              role={isUnlocked ? "button" : undefined}
              tabIndex={isUnlocked ? 0 : undefined}
              aria-label={
                isUnlocked
                  ? `Otwórz moduł ${module.module_number}: ${module.title}`
                  : `Moduł ${module.module_number} zablokowany`
              }
              onKeyDown={(e) => {
                if (isUnlocked && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  navigate(modulePath(module.module_number));
                }
              }}
              onClick={() => {
                if (isUnlocked) navigate(modulePath(module.module_number));
              }}
            >
              <div className="flex items-start justify-between gap-3 md:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                    <h3 className="text-base md:text-xl font-bold">
                      Moduł {module.module_number}: {module.title}
                    </h3>
                    {!isUnlocked ? (
                      <Badge variant="secondary">
                        <Lock className="w-3 h-3 mr-1" />
                        Zablokowany
                      </Badge>
                    ) : isCompleted && quizPassed ? (
                      <Badge className="bg-primary">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Ukończony
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <Circle className="w-3 h-3 mr-1" />
                        W trakcie
                      </Badge>
                    )}
                  </div>
                  {module.description && (
                    <p className="text-sm md:text-base text-muted-foreground">
                      {module.description}
                    </p>
                  )}
                  {total > 0 && (
                    <p className="mt-2 text-xs md:text-sm text-muted-foreground">
                      Ukończone lekcje w module:{" "}
                      <span className="font-semibold text-foreground">
                        {done} z {total}
                      </span>
                    </p>
                  )}
                  {!isUnlocked && (
                    <p className="mt-2 text-xs md:text-sm text-muted-foreground">
                      Zalicz wszystkie lekcje i quiz poprzedniego modułu, aby go odblokować.
                    </p>
                  )}
                  {isUnlocked && isCompleted && !quizPassed && (
                    <p className="mt-2 text-xs md:text-sm text-amber-600">
                      Wszystkie lekcje zaliczone — rozwiąż quiz modułowy, aby odblokować kolejny
                      moduł.
                    </p>
                  )}
                </div>

                {isUnlocked ? (
                  <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-primary flex-shrink-0" />
                ) : (
                  <Lock className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground flex-shrink-0" />
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-4 md:p-6 bg-accent">
        <h4 className="font-bold mb-2">Jak to działa?</h4>
        <p className="text-sm text-muted-foreground">
          Kolejny moduł odblokowuje się, gdy ukończysz poprzedni i zdasz jego quiz. Uczysz się we
          własnym tempie, krok po kroku — bez czekania.
        </p>
      </Card>

      {/* Pełny program kursu */}
      <Card className="p-4 md:p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5 text-primary" />
          <h4 className="font-bold">Pełny program kursu</h4>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {moduleStates.map((state) => {
            const moduleLessons = data.lessons.filter((l) => l.module_id === state.module.id);
            const items = buildLessonItems(moduleLessons, data.completedLessonIds);
            return (
              <AccordionItem
                key={state.module.id}
                value={`module-${state.module.module_number}`}
              >
                <AccordionTrigger className="text-left hover:no-underline py-3">
                  <div className="flex flex-col items-start gap-1">
                    <span className="font-semibold text-sm md:text-base">
                      Moduł {state.module.module_number}: {state.module.title}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {items.length} lekcji · ukończono {state.done}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 pl-2">
                    {items.map(({ lesson, isDone, isUnlocked }) => {
                      const accessible = state.isUnlocked && isUnlocked;
                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            disabled={!accessible}
                            onClick={() =>
                              navigate(
                                lessonPath(state.module.module_number, lesson.lesson_number)
                              )
                            }
                            className="flex items-center gap-2 w-full text-left text-sm py-2 px-2 rounded-md hover:bg-muted transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isDone ? (
                              <Check className="h-4 w-4 text-primary shrink-0" />
                            ) : accessible ? (
                              <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                            ) : (
                              <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                            <span className={isDone ? "text-muted-foreground line-through" : ""}>
                              {lesson.lesson_number}. {lesson.title}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </Card>
    </div>
  );
};

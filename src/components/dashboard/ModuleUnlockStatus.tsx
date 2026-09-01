import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, Clock, ChevronDown, BookOpen, Check, Circle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BuyCourseCTA } from "@/components/dashboard/BuyCourseCTA";
import { modulePath, lessonPath } from "@/courses/paths";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Module {
  id: string;
  module_number: number;
  title: string;
  description: string | null;
}

interface Lesson {
  id: string;
  module_id: string;
  lesson_number: number;
  title: string;
}

export const ModuleUnlockStatus = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonStats, setLessonStats] = useState<Record<string, { total: number; done: number }>>({});
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [hasPurchase, setHasPurchase] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        const [purchaseRes, modulesRes, lessonsRes, lessonProgressRes] = await Promise.all([
          user
            ? supabase
                .from("purchases")
                .select("id")
                .eq("user_id", user.id)
                .eq("status", "completed")
                .limit(1)
            : Promise.resolve({ data: [] as any[] }),
          supabase
            .from("course_modules")
            .select("*")
            .order("module_number", { ascending: true }),
          supabase.from("lessons").select("id, module_id, lesson_number, title"),
          user
            ? supabase
                .from("user_lesson_progress")
                .select("lesson_id")
                .eq("user_id", user.id)
                .eq("completed", true)
            : Promise.resolve({ data: [] as any[] }),
        ]);

        const completedIds = new Set((lessonProgressRes.data || []).map((l: any) => l.lesson_id));
        const lessonsData = (lessonsRes.data || []) as Lesson[];
        const stats: Record<string, { total: number; done: number }> = {};
        for (const lesson of lessonsData) {
          const entry = stats[lesson.module_id] || { total: 0, done: 0 };
          entry.total += 1;
          if (completedIds.has(lesson.id)) entry.done += 1;
          stats[lesson.module_id] = entry;
        }

        setCompletedLessonIds(completedIds);
        setLessons(lessonsData);
        setLessonStats(stats);
        setHasPurchase(!!purchaseRes.data?.length);
        setModules(modulesRes.data || []);
      } catch (error) {
        console.error("Error fetching module data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Card className="p-4 md:p-6">
        <p className="text-muted-foreground">Ładowanie modułów...</p>
      </Card>
    );
  }

  if (!hasPurchase) {
    return (
      <Card className="p-6 md:p-8 text-center">
        <Lock className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl md:text-2xl font-bold mb-2">Brak dostępu do kursu</h3>
        <p className="text-muted-foreground mb-6">
          Kup kurs, aby odblokować wszystkie moduły
        </p>
        <BuyCourseCTA className="max-w-xs mx-auto" />
      </Card>
    );
  }

  // Wszystkie moduły pochodzą z bazy danych
  const totalModules = modules.length;
  const allModules = modules.map((module) => ({
    module_number: module.module_number,
    title: module.title,
    description: module.description,
    id: module.id,
    isUnlocked: true,
  }));

  const unlockedCount = allModules.filter((m) => m.isUnlocked).length;

  return (
    <div className="space-y-6">
      <div className="bg-primary/10 border-2 border-primary rounded-lg p-4 md:p-6 mb-6 md:mb-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl md:text-2xl font-bold mb-1 md:mb-2">
              Twój postęp w kursie
            </h3>
            <p className="text-sm md:text-base text-muted-foreground">
              Odblokowane: {unlockedCount} z {totalModules} modułów
            </p>
          </div>
          <Clock className="w-10 h-10 md:w-12 md:h-12 text-primary shrink-0" />
        </div>
        <div className="mt-4">
          <div className="flex gap-1.5 md:gap-2">
            {allModules.map((m) => (
              <div
                key={m.module_number}
                className={`h-2 flex-1 rounded-full ${
                  m.isUnlocked ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </div>


      <div className="grid gap-4">
        {allModules.map((module) => (
          <Card
            key={module.module_number}
            className={`p-4 md:p-6 transition-all ${
              module.isUnlocked
                ? "hover:border-primary cursor-pointer"
                : "opacity-60"
            }`}
            role={module.isUnlocked ? "button" : undefined}
            tabIndex={module.isUnlocked ? 0 : undefined}
            aria-label={
              module.isUnlocked
                ? `Otwórz moduł ${module.module_number}: ${module.title}`
                : `Moduł ${module.module_number} zablokowany`
            }
            onKeyDown={(e) => {
              if (module.isUnlocked && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                navigate(modulePath(module.module_number));
              }
            }}
            onClick={() => {
              if (module.isUnlocked) {
                navigate(modulePath(module.module_number));
              }
            }}
          >
            <div className="flex items-start justify-between gap-3 md:gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                  <h3 className="text-base md:text-xl font-bold">
                    Moduł {module.module_number}: {module.title}
                  </h3>
                  {module.isUnlocked ? (
                    <Badge className="bg-primary">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Odblokowany
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Lock className="w-3 h-3 mr-1" />
                      Zablokowany
                    </Badge>
                  )}
                </div>
                {module.description && (
                  <p className="text-sm md:text-base text-muted-foreground">{module.description}</p>
                )}
                {lessonStats[module.id!]?.total > 0 && (
                  <p className="mt-2 text-xs md:text-sm text-muted-foreground">
                    Ukończone lekcje w module:{" "}
                    <span className="font-semibold text-foreground">
                      {lessonStats[module.id!].done} z {lessonStats[module.id!].total}
                    </span>
                  </p>
                )}
              </div>

              {module.isUnlocked ? (
                <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-primary flex-shrink-0" />
              ) : (
                <Lock className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground flex-shrink-0" />
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 md:p-6 bg-accent">
        <h4 className="font-bold mb-2">Jak to działa?</h4>
        <p className="text-sm text-muted-foreground">
          Kolejny moduł odblokowuje się, gdy ukończysz poprzedni i zdasz jego quiz.
          Uczysz się we własnym tempie, krok po kroku — bez czekania.
        </p>
      </Card>

      {/* Pełny program kursu */}
      <Card className="p-4 md:p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5 text-primary" />
          <h4 className="font-bold">Pełny program kursu</h4>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {modules.map((module) => {
            const moduleLessons = lessons
              .filter((l) => l.module_id === module.id)
              .sort((a, b) => a.lesson_number - b.lesson_number);
            const done = moduleLessons.filter((l) => completedLessonIds.has(l.id)).length;
            return (
              <AccordionItem key={module.id} value={`module-${module.module_number}`}>
                <AccordionTrigger className="text-left hover:no-underline py-3">
                  <div className="flex flex-col items-start gap-1">
                    <span className="font-semibold text-sm md:text-base">
                      Moduł {module.module_number}: {module.title}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {moduleLessons.length} lekcji · ukończono {done}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 pl-2">
                    {moduleLessons.map((lesson) => {
                      const isDone = completedLessonIds.has(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(lessonPath(module.module_number, lesson.lesson_number))
                            }
                            className="flex items-center gap-2 w-full text-left text-sm py-1.5 px-2 rounded-md hover:bg-muted transition-colors"
                          >
                            {isDone ? (
                              <Check className="h-4 w-4 text-primary shrink-0" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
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

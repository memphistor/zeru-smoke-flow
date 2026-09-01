import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, BookOpen, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BuyCourseCTA } from "@/components/dashboard/BuyCourseCTA";
import { lessonPath } from "@/courses/paths";

interface NextLessonCardProps {
  userId: string;
}

interface NextLesson {
  id: string;
  title: string;
  description: string | null;
  lesson_number: number;
  module_id: string;
  module_number: number;
  module_title: string;
}

export const NextLessonCard = ({ userId }: NextLessonCardProps) => {
  const [nextLesson, setNextLesson] = useState<NextLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasPurchase, setHasPurchase] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (userId) {
      fetchNextLesson();
    }
  }, [userId]);

  const fetchNextLesson = async () => {
    try {
      // Check if user has purchase
      const { data: purchaseData } = await supabase
        .from("purchases")
        .select("id")
        .eq("user_id", userId)
        .eq("status", "completed")
        .limit(1)
        .maybeSingle();

      setHasPurchase(!!purchaseData);

      if (!purchaseData) {
        setLoading(false);
        return;
      }

      // Get all lessons with module info
      const { data: lessons, error: lessonsError } = await supabase
        .from("lessons")
        .select(`
          id,
          title,
          description,
          lesson_number,
          module_id,
          course_modules!inner(module_number, title)
        `)
        .order("lesson_number", { ascending: true });

      if (lessonsError) throw lessonsError;

      // Get user's completed lessons
      const { data: completedLessons } = await supabase
        .from("user_lesson_progress")
        .select("lesson_id")
        .eq("user_id", userId)
        .eq("completed", true);

      const completedIds = new Set(completedLessons?.map((l) => l.lesson_id) || []);

      // Sort lessons by module_number then lesson_number
      const sortedLessons = (lessons || []).sort((a: any, b: any) => {
        const moduleA = a.course_modules?.module_number || 0;
        const moduleB = b.course_modules?.module_number || 0;
        if (moduleA !== moduleB) return moduleA - moduleB;
        return a.lesson_number - b.lesson_number;
      });

      // Find first uncompleted lesson
      const next = sortedLessons.find((l: any) => !completedIds.has(l.id));

      if (next) {
        const moduleInfo = (next as any).course_modules;
        setNextLesson({
          id: next.id,
          title: next.title,
          description: next.description,
          lesson_number: next.lesson_number,
          module_id: next.module_id,
          module_number: moduleInfo?.module_number || 1,
          module_title: moduleInfo?.title || "",
        });
      }
    } catch (error) {
      console.error("Error fetching next lesson:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg animate-pulse">
        <CardContent className="p-6">
          <div className="h-24" />
        </CardContent>
      </Card>
    );
  }

  if (!hasPurchase) {
    return (
      <Card className="border-border/50 bg-gradient-to-br from-muted/30 to-muted/50 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <p className="text-muted-foreground mb-2">
                Kup kurs, aby rozpocząć naukę
              </p>
              <BuyCourseCTA size="sm" inline />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!nextLesson) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-black text-primary mb-1">
                🎉 Gratulacje!
              </h3>
              <p className="text-muted-foreground">
                Ukończyłeś wszystkie lekcje kursu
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
              Moduł {nextLesson.module_number}: {nextLesson.module_title}
            </p>
            <h3 className="text-lg md:text-xl font-black truncate">
              Lekcja {nextLesson.lesson_number}: {nextLesson.title}
            </h3>
            {nextLesson.description && (
              <p className="text-sm text-muted-foreground line-clamp-1 hidden md:block">
                {nextLesson.description}
              </p>
            )}
          </div>
          <Button
            onClick={() => navigate(lessonPath(nextLesson.module_number, nextLesson.lesson_number))}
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

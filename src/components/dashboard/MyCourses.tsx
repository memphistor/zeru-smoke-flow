import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Lock, ArrowRight, Cigarette, Heart, Dumbbell, Apple, AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/hooks/use-toast";
import { BuyCourseCTA } from "@/components/dashboard/BuyCourseCTA";
import { useCourseAccess } from "@/hooks/useCourseAccess";
import { modulePath } from "@/courses/paths";

interface Course {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  image_url: string | null;
  total_modules: number;
}

interface UserCourse {
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
}

interface MyCourseProps {
  userId: string;
}

// Zapamiętane próby auto-zapisu (per sesja przeglądarki), chronią przed duplikatami
const autoEnrollAttempts = new Set<string>();

// Icons for different course types
const courseIcons: Record<string, typeof BookOpen> = {
  zerodymu: Cigarette,
  zdrowie: Heart,
  trening: Dumbbell,
  dieta: Apple,
};

// Upcoming courses data
const upcomingCourses = [
  { title: "Siła Woli", description: "Budowanie nawyków i silnej woli", icon: Heart, coming: "Wkrótce" },
  { title: "Zdrowy Tryb Życia", description: "Kompleksowy przewodnik po zdrowym życiu", icon: Apple, coming: "2025" },
  { title: "Trening", description: "Programy treningowe dla każdego", icon: Dumbbell, coming: "2025" },
];

export function MyCourses({ userId }: MyCourseProps) {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const { hasAccess } = useCourseAccess();
  const [userCourses, setUserCourses] = useState<UserCourse[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses();
  }, [userId]);

  const fetchCourses = async () => {
    try {
      // Trzy niezależne zapytania równolegle
      const [coursesRes, userCoursesRes, purchasesRes] = await Promise.all([
        supabase.from("courses").select("*").eq("is_active", true),
        supabase.from("user_courses").select("*").eq("user_id", userId),
        supabase.from("purchases").select("id").eq("user_id", userId).eq("status", "completed"),
      ]);

      const firstError = coursesRes.error || userCoursesRes.error || purchasesRes.error;
      if (firstError) throw firstError;

      const coursesData = coursesRes.data;
      const userCoursesData = userCoursesRes.data;
      const purchases = purchasesRes.data;

      // Postęp liczony hurtowo (bez zapytań per kurs)
      const progressMap: Record<string, number> = {};

      if (coursesData && coursesData.length > 0) {
        const courseIds = coursesData.map((c) => c.id);

        const { data: modules } = await supabase
          .from("course_modules")
          .select("id, course_id")
          .in("course_id", courseIds);

        const moduleIds = (modules || []).map((m) => m.id);

        const [lessonsRes, completedLessonsRes, completedModulesRes] = await Promise.all([
          moduleIds.length
            ? supabase.from("lessons").select("id, module_id").in("module_id", moduleIds)
            : Promise.resolve({ data: [] as any[] }),
          supabase
            .from("user_lesson_progress")
            .select("lesson_id")
            .eq("user_id", userId)
            .eq("completed", true),
          moduleIds.length
            ? supabase
                .from("user_progress")
                .select("module_id")
                .eq("user_id", userId)
                .eq("completed", true)
                .in("module_id", moduleIds)
            : Promise.resolve({ data: [] as any[] }),
        ]);

        const lessons = lessonsRes.data || [];
        const completedLessonIds = new Set((completedLessonsRes.data || []).map((l: any) => l.lesson_id));
        const completedModuleIds = new Set((completedModulesRes.data || []).map((m: any) => m.module_id));
        const moduleToCourse = new Map((modules || []).map((m: any) => [m.id, m.course_id]));

        for (const course of coursesData) {
          const courseModuleIds = (modules || [])
            .filter((m: any) => m.course_id === course.id)
            .map((m: any) => m.id);
          if (courseModuleIds.length === 0) continue;

          const courseLessons = lessons.filter((l: any) => moduleToCourse.get(l.module_id) === course.id);

          if (courseLessons.length > 0) {
            const done = courseLessons.filter((l: any) => completedLessonIds.has(l.id)).length;
            progressMap[course.id] = Math.round((done / courseLessons.length) * 100);
          } else {
            const done = courseModuleIds.filter((id) => completedModuleIds.has(id)).length;
            progressMap[course.id] = Math.round((done / courseModuleIds.length) * 100);
          }
        }
      }


      setCourses(coursesData || []);
      setUserCourses(userCoursesData || []);
      setCourseProgress(progressMap);

      // Auto-enroll user in ZeroDymu if they have a completed purchase
      if (purchases && purchases.length > 0 && coursesData) {
        const zeroDymuCourse = coursesData.find(c => c.slug === "zerodymu");
        const enrollKey = `${userId}:${zeroDymuCourse?.id}`;
        if (zeroDymuCourse && !autoEnrollAttempts.has(enrollKey)) {
          const isEnrolled = userCoursesData?.some(uc => uc.course_id === zeroDymuCourse.id);
          if (!isEnrolled) {
            // Guard: jednorazowa próba na sesję + ponowna weryfikacja w bazie,
            // żeby nie tworzyć duplikatów przy równoległych renderach
            autoEnrollAttempts.add(enrollKey);

            const { data: existing } = await supabase
              .from("user_courses")
              .select("course_id")
              .eq("user_id", userId)
              .eq("course_id", zeroDymuCourse.id)
              .maybeSingle();

            if (!existing) {
              await supabase.from("user_courses").insert({
                user_id: userId,
                course_id: zeroDymuCourse.id,
              });
            }

            setUserCourses([...(userCoursesData || []), {
              course_id: zeroDymuCourse.id,
              enrolled_at: new Date().toISOString(),
              completed_at: null
            }]);
          }
        }
      }

      setLoadError(null);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const isEnrolled = (courseId: string) => {
    return userCourses.some(uc => uc.course_id === courseId);
  };

  const handleCourseClick = (course: Course) => {
    if (isEnrolled(course.id)) {
      // Navigate to course - for now, just go to first module
      navigate(modulePath(1, course.slug));
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center"
      >
        <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
        <p className="text-sm text-muted-foreground max-w-sm">{loadError}</p>
        <Button size="sm" variant="outline" onClick={() => { setLoading(true); fetchCourses(); }}>
          Spróbuj ponownie
        </Button>
      </div>
    );
  }


  return (
    <section className="space-y-6">


      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Active enrolled courses */}
        {courses.filter(c => isEnrolled(c.id)).map(course => {
          const Icon = courseIcons[course.slug] || BookOpen;
          const progress = courseProgress[course.id] || 0;
          
          return (
            <Card 
              key={course.id}
              className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card to-muted/20 hover:border-primary/30 transition-all cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Otwórz kurs ${course.title}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCourseClick(course);
                }
              }}
              onClick={() => handleCourseClick(course)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  {progress === 100 && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-1 rounded-full">
                      Ukończony
                    </span>
                  )}
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {course.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Postęp</span>
                    <span className="font-medium text-foreground">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="mt-4 flex items-center text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Kontynuuj naukę
                  <ArrowRight className="ml-1 w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Available courses not enrolled - ukryte dla osób, które mają już kurs */}
        {(hasAccess ? [] : courses.filter(c => !isEnrolled(c.id))).map(course => {
          const Icon = courseIcons[course.slug] || BookOpen;
          
          return (
            <Card 
              key={course.id}
              className="relative overflow-hidden border-border/50 bg-muted/20"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                    <Icon className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    Dostępny
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {course.description}
                </p>
                
                <BuyCourseCTA />
              </CardContent>
            </Card>
          );
        })}

        {/* Upcoming courses */}
        {upcomingCourses.map((course, index) => (
          <Card 
            key={index}
            className="relative overflow-hidden border-border/30 bg-muted/10 opacity-60"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center">
                  <course.icon className="w-6 h-6 text-muted-foreground/50" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 bg-muted/50 px-2 py-1 rounded-full flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {course.coming}
                </span>
              </div>
              
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                {course.title}
              </h3>
              <p className="text-sm text-muted-foreground/70 mb-4">
                {course.description}
              </p>
              
              <Button variant="ghost" className="w-full" disabled>
                Wkrótce dostępny
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
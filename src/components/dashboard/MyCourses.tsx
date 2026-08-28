import { useEffect, useState } from "react";
import { useNavigate, NavigateFunction } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Lock, ArrowRight, Cigarette, Heart, Dumbbell, Apple } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Separate component for purchase buttons with loading state
function PurchaseButtons({ navigate }: { navigate: NavigateFunction }) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handlePurchase = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.functions.invoke("create-payment");
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Błąd płatności",
        description: "Nie udało się utworzyć sesji płatności. Spróbuj ponownie.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button 
        className="w-full"
        onClick={handlePurchase}
        disabled={isLoading}
      >
        {isLoading ? "Przekierowuję..." : "🔥 Kup kurs"}
      </Button>
      <Button 
        variant="outline" 
        className="w-full"
        onClick={() => navigate("/")}
      >
        Dowiedz się więcej
      </Button>
    </div>
  );
}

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
  const [userCourses, setUserCourses] = useState<UserCourse[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, [userId]);

  const fetchCourses = async () => {
    try {
      // Fetch all active courses
      const { data: coursesData } = await supabase
        .from("courses")
        .select("*")
        .eq("is_active", true);

      // Fetch user's enrolled courses
      const { data: userCoursesData } = await supabase
        .from("user_courses")
        .select("*")
        .eq("user_id", userId);

      // Check purchases for ZeroDymu course access
      const { data: purchases } = await supabase
        .from("purchases")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "completed");

      // Calculate progress for each course (based on completed lessons)
      const progressMap: Record<string, number> = {};
      
      if (coursesData) {
        await Promise.all(
          coursesData.map(async (course) => {
            const { data: modules } = await supabase
              .from("course_modules")
              .select("id")
              .eq("course_id", course.id);

            if (!modules || modules.length === 0) return;

            const moduleIds = modules.map((m) => m.id);

            const { data: lessons } = await supabase
              .from("lessons")
              .select("id")
              .in("module_id", moduleIds);

            if (lessons && lessons.length > 0) {
              const lessonIds = lessons.map((l) => l.id);
              const { data: completedLessons } = await supabase
                .from("user_lesson_progress")
                .select("id")
                .eq("user_id", userId)
                .eq("completed", true)
                .in("lesson_id", lessonIds);

              progressMap[course.id] = Math.round(
                ((completedLessons?.length || 0) / lessons.length) * 100
              );
              return;
            }

            // Fallback: modules when the course has no lessons yet
            const { data: completedProgress } = await supabase
              .from("user_progress")
              .select("id")
              .eq("user_id", userId)
              .eq("completed", true)
              .in("module_id", moduleIds);

            progressMap[course.id] = Math.round(
              ((completedProgress?.length || 0) / modules.length) * 100
            );
          })
        );
      }

      setCourses(coursesData || []);
      setUserCourses(userCoursesData || []);
      setCourseProgress(progressMap);

      // Auto-enroll user in ZeroDymu if they have a completed purchase
      if (purchases && purchases.length > 0 && coursesData) {
        const zeroDymuCourse = coursesData.find(c => c.slug === "zerodymu");
        if (zeroDymuCourse) {
          const isEnrolled = userCoursesData?.some(uc => uc.course_id === zeroDymuCourse.id);
          if (!isEnrolled) {
            await supabase.from("user_courses").insert({
              user_id: userId,
              course_id: zeroDymuCourse.id,
            });
            setUserCourses([...(userCoursesData || []), { 
              course_id: zeroDymuCourse.id, 
              enrolled_at: new Date().toISOString(),
              completed_at: null 
            }]);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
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
      navigate("/course/module/1");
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

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Moje kursy</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Active enrolled courses */}
        {courses.filter(c => isEnrolled(c.id)).map(course => {
          const Icon = courseIcons[course.slug] || BookOpen;
          const progress = courseProgress[course.id] || 0;
          
          return (
            <Card 
              key={course.id}
              className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card to-muted/20 hover:border-primary/30 transition-all cursor-pointer"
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

        {/* Available courses not enrolled */}
        {courses.filter(c => !isEnrolled(c.id)).map(course => {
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
                
                <PurchaseButtons navigate={navigate} />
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
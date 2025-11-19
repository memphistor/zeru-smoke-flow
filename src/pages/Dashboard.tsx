import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  LogOut, 
  BookOpen, 
  CheckCircle2, 
  Circle, 
  TrendingUp,
  Calendar,
  Award,
  Target,
  PlayCircle
} from "lucide-react";
import { User } from "@supabase/supabase-js";

interface Module {
  id: string;
  module_number: number;
  title: string;
  description: string;
}

interface UserProgress {
  module_id: string;
  completed: boolean;
  completed_at: string | null;
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        navigate("/auth");
      }
      setUser(session?.user ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch modules
      const { data: modulesData, error: modulesError } = await supabase
        .from("course_modules")
        .select("*")
        .order("module_number");

      if (modulesError) throw modulesError;

      // Fetch user progress
      const { data: progressData, error: progressError } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", user?.id);

      if (progressError) throw progressError;

      setModules(modulesData || []);
      setProgress(progressData || []);
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleModuleCompletion = async (moduleId: string, currentStatus: boolean) => {
    try {
      const existingProgress = progress.find((p) => p.module_id === moduleId);

      if (existingProgress) {
        const { error } = await supabase
          .from("user_progress")
          .update({
            completed: !currentStatus,
            completed_at: !currentStatus ? new Date().toISOString() : null,
          })
          .eq("user_id", user?.id)
          .eq("module_id", moduleId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_progress")
          .insert({
            user_id: user?.id,
            module_id: moduleId,
            completed: true,
            completed_at: new Date().toISOString(),
          });

        if (error) throw error;
      }

      await fetchData();
      
      toast({
        title: !currentStatus ? "Ukończono moduł!" : "Cofnięto ukończenie",
        description: !currentStatus ? "Świetna robota!" : "",
      });
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const completedCount = progress.filter((p) => p.completed).length;
  const totalModules = modules.length;
  const progressPercentage = totalModules > 0 ? (completedCount / totalModules) * 100 : 0;

  const daysActive = user?.created_at 
    ? Math.floor((new Date().getTime() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-xl text-muted-foreground">Ładowanie...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-black">ZeroDymu Dashboard</h1>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Wyloguj
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-4xl font-black mb-2">
            Witaj z powrotem! 👋
          </h2>
          <p className="text-muted-foreground text-lg">
            Kontynuuj swoją podróż do życia bez dymu
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                Postęp kursu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Target className="h-8 w-8 text-primary" />
                <div className="text-3xl font-black">{Math.round(progressPercentage)}%</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                Ukończone moduły
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-primary" />
                <div className="text-3xl font-black">
                  {completedCount}/{totalModules}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                Dni aktywności
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-primary" />
                <div className="text-3xl font-black">{daysActive}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                Osiągnięcia
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 text-primary" />
                <div className="text-3xl font-black">{completedCount}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card className="mb-8 border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-black flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" />
              Twój postęp
            </CardTitle>
            <CardDescription>
              Ukończyłeś {completedCount} z {totalModules} modułów
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="h-3" />
          </CardContent>
        </Card>

        {/* Modules List */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-black flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              Moduły kursu
            </CardTitle>
            <CardDescription>
              Rozpocznij naukę lub oznacz moduł jako ukończony
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {modules.map((module) => {
              const moduleProgress = progress.find((p) => p.module_id === module.id);
              const isCompleted = moduleProgress?.completed || false;

              return (
                <div
                  key={module.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-all group"
                >
                  <div 
                    className="flex-shrink-0 cursor-pointer"
                    onClick={() => toggleModuleCompletion(module.id, isCompleted)}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-8 w-8 text-primary" />
                    ) : (
                      <Circle className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Moduł {module.module_number}
                      </span>
                      {isCompleted && (
                        <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                          ✓ Ukończono
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold mb-1">{module.title}</h3>
                    <p className="text-sm text-muted-foreground">{module.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/course/module/${module.module_number}`)}
                    className="gap-2"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Rozpocznij
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

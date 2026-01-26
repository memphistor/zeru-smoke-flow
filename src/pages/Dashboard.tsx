import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAdminRole } from "@/hooks/useAdminRole";
import { 
  LogOut, 
  BookOpen, 
  CheckCircle2, 
  Circle, 
  TrendingUp,
  Calendar,
  Award,
  Target,
  PlayCircle,
  HelpCircle,
  FolderOpen,
  Menu,
  X,
  Home,
  FileText,
  Settings
} from "lucide-react";
import { User } from "@supabase/supabase-js";
import { StreakCounter } from "@/components/dashboard/StreakCounter";
import { CigaretteTracker } from "@/components/dashboard/CigaretteTracker";
import { HabitsTracker } from "@/components/dashboard/HabitsTracker";
import { AchievementsList } from "@/components/dashboard/AchievementsList";
import { HealthTimeline } from "@/components/dashboard/HealthTimeline";
import { ModuleUnlockStatus } from "@/components/dashboard/ModuleUnlockStatus";
import { MyCourses } from "@/components/dashboard/MyCourses";
import { SmokeFreeTracker } from "@/components/dashboard/SmokeFreeTracker";
import InstallPWAInstructions from "@/components/InstallPWAInstructions";
import ThemeToggle from "@/components/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [habits, setHabits] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [hasPurchase, setHasPurchase] = useState(false);
  const [daysSincePurchase, setDaysSincePurchase] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAdmin } = useAdminRole();

  useEffect(() => {
    // IMPORTANT: Set up auth listener BEFORE checking session to avoid race conditions
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
        if (!session) {
          navigate("/auth");
        } else {
          setUser(session.user);
        }
      }
      if (event === "SIGNED_IN") {
        setUser(session?.user ?? null);
      }
    });

    // Then check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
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
      // Check for purchase
      const { data: purchaseData } = await supabase
        .from("purchases")
        .select("purchased_at")
        .eq("user_id", user?.id)
        .eq("status", "completed")
        .order("purchased_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (purchaseData?.purchased_at) {
        setHasPurchase(true);
        const purchaseDate = new Date(purchaseData.purchased_at);
        const today = new Date();
        const daysDiff = Math.floor((today.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        setDaysSincePurchase(daysDiff);
      } else {
        setHasPurchase(false);
        setDaysSincePurchase(0);
      }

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

      // Fetch streak data
      const { data: activitiesData } = await supabase
        .from("daily_activities")
        .select("*")
        .eq("user_id", user?.id)
        .order("activity_date", { ascending: false });

      calculateStreak(activitiesData || []);

      // Fetch today's cigarette log
      const today = new Date().toISOString().split('T')[0];
      const { data: todayLogData } = await supabase
        .from("cigarette_logs")
        .select("*")
        .eq("user_id", user?.id)
        .eq("log_date", today)
        .maybeSingle();

      setTodayLog(todayLogData);

      // Fetch habits
      const { data: habitsData } = await supabase
        .from("user_habits")
        .select("*")
        .eq("user_id", user?.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      setHabits(habitsData || []);

      // Fetch achievements
      const { data: achievementsData } = await supabase
        .from("user_achievements")
        .select("*")
        .eq("user_id", user?.id)
        .order("earned_at", { ascending: false });

      setAchievements(achievementsData || []);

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

  const calculateStreak = (activities: any[]) => {
    if (activities.length === 0) {
      setCurrentStreak(0);
      setLongestStreak(0);
      return;
    }

    let current = 1;
    let longest = 1;
    let temp = 1;

    // Sort by date descending
    const sorted = [...activities].sort((a, b) => 
      new Date(b.activity_date).getTime() - new Date(a.activity_date).getTime()
    );

    // Check if today has activity
    const today = new Date().toISOString().split('T')[0];
    const hasToday = sorted[0]?.activity_date === today;

    if (!hasToday) {
      current = 0;
    } else {
      // Calculate current streak
      for (let i = 0; i < sorted.length - 1; i++) {
        const currentDate = new Date(sorted[i].activity_date);
        const nextDate = new Date(sorted[i + 1].activity_date);
        const diffDays = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          current++;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    for (let i = 0; i < sorted.length - 1; i++) {
      const currentDate = new Date(sorted[i].activity_date);
      const nextDate = new Date(sorted[i + 1].activity_date);
      const diffDays = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        temp++;
        longest = Math.max(longest, temp);
      } else {
        temp = 1;
      }
    }

    setCurrentStreak(current);
    setLongestStreak(Math.max(longest, current));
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

      // Update daily activity for streak tracking
      if (!currentStatus) {
        const today = new Date().toISOString().split('T')[0];
        await supabase
          .from("daily_activities")
          .upsert({
            user_id: user?.id,
            activity_date: today,
            modules_completed: 1,
          }, {
            onConflict: 'user_id,activity_date',
            ignoreDuplicates: false,
          });
      }

      await fetchData();
      
      toast({
        title: !currentStatus ? "Ukończono moduł!" : "Cofnięto ukończenie",
        description: !currentStatus ? "Świetna robota! Twoja seria trwa." : "",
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
        <div className="container mx-auto px-4 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <h1 className="text-lg md:text-xl font-black">ZeroDymu</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 md:h-10 md:w-10">
                  <Menu className="h-5 w-5 md:h-6 md:w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => navigate("/dashboard")} className="cursor-pointer">
                  <Home className="mr-2 h-4 w-4" />
                  <span>Panel główny</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/materialy")} className="cursor-pointer">
                  <FolderOpen className="mr-2 h-4 w-4" />
                  <span>Dodatkowe materiały</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/blog")} className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  <span>Blog</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/pomoc")} className="cursor-pointer">
                  <HelpCircle className="mr-2 h-4 w-4" />
                  <span>Pomoc</span>
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/sys-m3tr1cs-7x9k2")} className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Ustawienia systemu</span>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Wyloguj</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 md:py-8 max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-6 md:mb-8">
          <h2 className="text-2xl md:text-4xl font-black mb-1 md:mb-2">
            Witaj z powrotem! 👋
          </h2>
          <p className="text-muted-foreground text-sm md:text-lg">
            Kontynuuj swoją podróż do życia bez dymu
          </p>
        </div>

        {/* My Courses Section */}
        <div className="mb-6 md:mb-10">
          <MyCourses userId={user?.id!} />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
              <CardDescription className="text-[10px] md:text-xs uppercase tracking-wide font-semibold">
                Postęp kursu
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 md:p-6 pt-0">
              <div className="flex items-center gap-2 md:gap-3">
                <Target className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                <div className="text-xl md:text-3xl font-black">{Math.round(progressPercentage)}%</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
              <CardDescription className="text-[10px] md:text-xs uppercase tracking-wide font-semibold">
                Ukończone moduły
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 md:p-6 pt-0">
              <div className="flex items-center gap-2 md:gap-3">
                <CheckCircle2 className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                <div className="text-xl md:text-3xl font-black">
                  {completedCount}/{totalModules}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
              <CardDescription className="text-[10px] md:text-xs uppercase tracking-wide font-semibold">
                Dni w kursie
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 md:p-6 pt-0">
              <div className="flex items-center gap-2 md:gap-3">
                <Calendar className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                <div className="text-xl md:text-3xl font-black">{daysActive}</div>
              </div>
            </CardContent>
          </Card>

          <StreakCounter currentStreak={currentStreak} longestStreak={longestStreak} />
        </div>

        {/* Overall Progress */}
        <Card className="mb-6 md:mb-8 border-border/50 shadow-lg">
          <CardHeader className="p-4 md:p-6">
            <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
              <TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              Twój postęp w kursie
            </CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Ukończyłeś {completedCount} z {totalModules} modułów
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0">
            <Progress value={progressPercentage} className="h-2 md:h-3" />
          </CardContent>
        </Card>

        {/* Smoke Free Tracker - Full Width */}
        <div className="mb-6 md:mb-8">
          <SmokeFreeTracker 
            userId={user?.id!} 
            onUpdate={fetchData}
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 mb-6 md:mb-8">
          <CigaretteTracker 
            userId={user?.id!} 
            todayLog={todayLog}
            onUpdate={fetchData}
          />
          <HabitsTracker 
            userId={user?.id!} 
            habits={habits}
            onUpdate={fetchData}
          />
        </div>

        {/* Achievements */}
        <div className="mb-6 md:mb-8">
          <AchievementsList 
            achievements={achievements}
            completedModules={completedCount}
            currentStreak={currentStreak}
          />
        </div>

        {/* Health Timeline */}
        <div className="mb-6 md:mb-8">
          <HealthTimeline daysQuit={daysSincePurchase} hasPurchase={hasPurchase} />
        </div>

        {/* Modules List with Unlock Status */}
        <Card className="border-border/50 shadow-lg mb-6 md:mb-8">
          <CardHeader className="p-4 md:p-6">
            <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
              <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              Moduły kursu
            </CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Każdy moduł odblokowuje się dzień po dniu od daty zakupu
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0">
            <ModuleUnlockStatus />
          </CardContent>
        </Card>

        {/* PWA Install Instructions */}
        <InstallPWAInstructions className="mb-6 md:mb-8" />
      </main>
    </div>
  );
}

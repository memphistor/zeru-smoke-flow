import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { modulePath } from "@/courses/paths";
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
  TrendingUp,
  Calendar,
  Award,
  Target,
  HelpCircle,
  FolderOpen,
  Menu,
  Home,
  FileText,
  Settings,
  Heart,
  PlayCircle

} from "lucide-react";
import { User } from "@supabase/supabase-js";
import { StreakCounter } from "@/components/dashboard/StreakCounter";
import { CigaretteTracker } from "@/components/dashboard/CigaretteTracker";
import { CigaretteChart } from "@/components/dashboard/CigaretteChart";
import { RewardsDiscount } from "@/components/dashboard/RewardsDiscount";
import { Gift } from "lucide-react";
import { HabitsTracker } from "@/components/dashboard/HabitsTracker";
import { AchievementsList } from "@/components/dashboard/AchievementsList";
import { HealthTimeline } from "@/components/dashboard/HealthTimeline";
import { ModuleUnlockStatus } from "@/components/dashboard/ModuleUnlockStatus";
import { MyCourses } from "@/components/dashboard/MyCourses";
import { SmokeFreeTracker } from "@/components/dashboard/SmokeFreeTracker";
import { NextLessonCard } from "@/components/dashboard/NextLessonCard";
import { DashboardSidebar, DashboardMobileNav } from "@/components/dashboard/DashboardSidebar";
import { CollapsibleSection } from "@/components/dashboard/CollapsibleSection";
import { getErrorMessage } from "@/lib/errors";
import { AlertCircle } from "lucide-react";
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

interface Lesson {
  id: string;
  module_id: string;
  lesson_number: number;
  title: string;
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
  const [chartRefresh, setChartRefresh] = useState(0);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [currentModuleDone, setCurrentModuleDone] = useState(0);
  const [currentModuleTotal, setCurrentModuleTotal] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { isAdmin } = useAdminRole();

  useEffect(() => {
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
      const uid = user?.id;
      const today = new Date().toISOString().split("T")[0];

      // Moduły najpierw — dzięki temu pobieramy tylko lekcje z tego kursu
      const modulesRes = await supabase.from("course_modules").select("*").order("module_number");
      if (modulesRes.error) throw modulesRes.error;

      const modulesData = (modulesRes.data || []) as Module[];
      const moduleIds = modulesData.map((m) => m.id);

      const [
        purchaseRes,
        progressRes,
        lessonsRes,
        completedLessonsRes,
        activitiesRes,
        todayLogRes,
        habitsRes,
        achievementsRes,
      ] = await Promise.all([
        supabase
          .from("purchases")
          .select("purchased_at")
          .eq("user_id", uid)
          .eq("status", "completed")
          .order("purchased_at", { ascending: true })
          .limit(1)
          .maybeSingle(),
        supabase.from("user_progress").select("*").eq("user_id", uid),
        moduleIds.length
          ? supabase
              .from("lessons")
              .select("id, module_id, lesson_number, title")
              .in("module_id", moduleIds)
          : Promise.resolve({ data: [] as any[], error: null }),
        supabase
          .from("user_lesson_progress")
          .select("lesson_id, completed")
          .eq("user_id", uid)
          .eq("completed", true),
        supabase
          .from("daily_activities")
          .select("activity_date")
          .eq("user_id", uid)
          .order("activity_date", { ascending: false }),
        supabase
          .from("cigarette_logs")
          .select("*")
          .eq("user_id", uid)
          .eq("log_date", today)
          .maybeSingle(),
        supabase
          .from("user_habits")
          .select("*")
          .eq("user_id", uid)
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase
          .from("user_achievements")
          .select("*")
          .eq("user_id", uid)
          .order("earned_at", { ascending: false }),
      ]);

      if (progressRes.error) throw progressRes.error;

      const purchasedAt = purchaseRes.data?.purchased_at;
      if (purchasedAt) {
        setHasPurchase(true);
        const purchaseDate = new Date(purchasedAt);
        const daysDiff =
          Math.floor((new Date().getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        setDaysSincePurchase(daysDiff);
      } else {
        setHasPurchase(false);
        setDaysSincePurchase(0);
      }

      const lessonsData = (lessonsRes.data || []) as Lesson[];
      const completedLessonIds = new Set(
        (completedLessonsRes.data || []).map((l: any) => l.lesson_id)
      );

      // Aktualny moduł = pierwszy moduł z nieukończonymi lekcjami (lub ostatni, gdy wszystko gotowe)
      let activeModule: Module | null = null;
      let activeDone = 0;
      let activeTotal = 0;

      for (const mod of modulesData) {
        const moduleLessons = lessonsData
          .filter((l) => l.module_id === mod.id)
          .sort((a, b) => a.lesson_number - b.lesson_number);
        const done = moduleLessons.filter((l) => completedLessonIds.has(l.id)).length;
        if (done < moduleLessons.length) {
          activeModule = mod;
          activeDone = done;
          activeTotal = moduleLessons.length;
          break;
        }
      }

      if (!activeModule && modulesData.length > 0) {
        const last = modulesData[modulesData.length - 1];
        const lastLessons = lessonsData.filter((l) => l.module_id === last.id);
        activeModule = last;
        activeDone = lastLessons.filter((l) => completedLessonIds.has(l.id)).length;
        activeTotal = lastLessons.length;
      }

      setCurrentModule(activeModule);
      setCurrentModuleDone(activeDone);
      setCurrentModuleTotal(activeTotal);

      calculateStreak(activitiesRes.data || []);
      setTodayLog(todayLogRes.data);
      setHabits(habitsRes.data || []);
      setAchievements(achievementsRes.data || []);
      setModules(modulesData);
      setProgress(progressRes.data || []);

      setLoadError(null);
    } catch (error: any) {
      setLoadError(getErrorMessage(error));
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Lekkie odświeżenie po interakcji z trackerami — pobiera tylko dane dnia,
   * nawyki i aktywności zamiast całego zestawu zapytań panelu.
   */
  const refreshTrackers = async () => {
    const uid = user?.id;
    if (!uid) return;
    setRefreshing(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const [todayLogRes, activitiesRes, habitsRes] = await Promise.all([
        supabase
          .from("cigarette_logs")
          .select("*")
          .eq("user_id", uid)
          .eq("log_date", today)
          .maybeSingle(),
        supabase
          .from("daily_activities")
          .select("activity_date")
          .eq("user_id", uid)
          .order("activity_date", { ascending: false }),
        supabase
          .from("user_habits")
          .select("*")
          .eq("user_id", uid)
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);

      setTodayLog(todayLogRes.data);
      calculateStreak(activitiesRes.data || []);
      setHabits(habitsRes.data || []);
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };


  const calculateStreak = (activities: any[]) => {
    if (activities.length === 0) {
      setCurrentStreak(0);
      setLongestStreak(0);
      return;
    }

    const sorted = [...activities].sort(
      (a, b) => new Date(b.activity_date).getTime() - new Date(a.activity_date).getTime()
    );

    const today = new Date().toISOString().split("T")[0];
    const hasToday = sorted[0]?.activity_date === today;

    let temp = 1;
    let longest = 1;
    let current = hasToday ? 1 : 0;
    let streakBroken = !hasToday;

    // Jeden przebieg liczy jednocześnie serię bieżącą i najdłuższą
    for (let i = 0; i < sorted.length - 1; i++) {
      const currentDate = new Date(sorted[i].activity_date);
      const nextDate = new Date(sorted[i + 1].activity_date);
      const diffDays = Math.floor(
        (currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) {
        temp++;
        longest = Math.max(longest, temp);
        if (!streakBroken) current++;
      } else {
        temp = 1;
        streakBroken = true;
      }
    }

    setCurrentStreak(current);
    setLongestStreak(Math.max(longest, current));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handleCigaretteUpdate = () => {
    void refreshTrackers();
    setChartRefresh((prev) => prev + 1);
  };


  const completedModulesCount = progress.filter((p) => p.completed).length;
  const totalModules = modules.length;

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
          <button
            type="button"
            aria-label="Przewiń na górę panelu"
            onClick={() => {
              navigate("/dashboard");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 md:gap-3 rounded-md"
          >
            <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <h1 className="text-lg md:text-xl font-black">ZeroDymu</h1>
          </button>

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
                  <span>Panel użytkownika</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/materialy")} className="cursor-pointer">
                  <FolderOpen className="mr-2 h-4 w-4" />
                  <span>Materiały dodatkowe</span>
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

      {/* Main Content with Sidebar */}
      <div className="container mx-auto px-4 py-4 md:py-8 max-w-7xl">
        <div className="flex gap-8">
          {/* Sidebar - Desktop only */}
          <DashboardSidebar />

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Welcome Section */}
            <div className="mb-4 md:mb-6">
              <h2 className="text-2xl md:text-4xl font-black mb-1 md:mb-2">
                Witaj z powrotem! 👋
              </h2>
              <p className="text-muted-foreground text-sm md:text-lg">
                Kontynuuj swoją podróż do życia bez dymu
              </p>
              {refreshing && (
                <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
                  Aktualizuję dane...
                </p>
              )}
            </div>

            <DashboardMobileNav />


            {loadError && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4"
              >
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">Nie udało się załadować wszystkich danych</p>
                  <p className="text-xs md:text-sm text-muted-foreground">{loadError}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => fetchData()}>
                  Odśwież
                </Button>
              </div>
            )}

            {/* Kontynuuj naukę - TOP PRIORITY */}
            <div id="next-lesson" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Kontynuuj naukę"
                icon={<PlayCircle className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="next-lesson"
              >
                <NextLessonCard userId={user?.id!} />
              </CollapsibleSection>
            </div>

            {/* Stats Grid */}
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8"
              aria-live="polite"
              aria-label="Twoje statystyki"
            >
              <Card className="border-border/50 shadow-lg">
                <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
                  <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                    Ukończone moduły
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0">
                  <div className="flex items-center gap-2 md:gap-3">
                    <Target className="h-6 w-6 md:h-8 md:w-8 text-primary" aria-hidden="true" />
                    <div className="text-xl md:text-3xl font-black">
                      {completedModulesCount}/{totalModules}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-lg">
                <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
                  <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                    Postęp w module
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0">
                  <div className="flex items-center gap-2 md:gap-3">
                    <CheckCircle2 className="h-6 w-6 md:h-8 md:w-8 text-primary" aria-hidden="true" />
                    <div className="text-xl md:text-3xl font-black">
                      {currentModuleTotal > 0 ? (
                        <span className="text-base md:text-lg font-semibold">
                          {currentModuleDone}/{currentModuleTotal}
                        </span>
                      ) : (
                        <span className="text-base md:text-lg font-semibold">0/0</span>
                      )}
                    </div>
                  </div>
                  {currentModule && (
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-1 truncate">
                      Moduł {currentModule.module_number}: {currentModule.title}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-lg">
                <CardHeader className="pb-2 md:pb-3 p-3 md:p-6">
                  <CardDescription className="text-xs uppercase tracking-wide font-semibold">
                    Dni w kursie
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0">
                  <div className="flex items-center gap-2 md:gap-3">
                    <Calendar className="h-6 w-6 md:h-8 md:w-8 text-primary" aria-hidden="true" />
                    <div className="text-xl md:text-3xl font-black">{daysActive}</div>
                  </div>
                </CardContent>
              </Card>

              <StreakCounter currentStreak={currentStreak} longestStreak={longestStreak} />
            </div>

            {/* Overall Progress */}
            <div id="overall-progress" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Twój postęp w kursie"
                icon={<TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="overall-progress"
              >
                <Card className="border-border/50 shadow-lg">
                  <CardContent className="p-4 md:p-6">
                    {currentModule ? (
                      <>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div>
                            <p className="text-sm md:text-base font-semibold text-foreground">
                              Aktualny moduł: {currentModule.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Ukończone lekcje w module: {currentModuleDone} z {currentModuleTotal}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(modulePath(currentModule.module_number))}
                          >
                            Przejdź do modułu
                          </Button>
                        </div>
                        <Progress
                          value={currentModuleTotal > 0 ? (currentModuleDone / currentModuleTotal) * 100 : 0}
                          className="h-2 md:h-3"
                        />
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-muted-foreground mb-4">
                          Ukończyłeś {completedModulesCount} z {totalModules} modułów
                        </p>
                        <Progress value={totalModules > 0 ? (completedModulesCount / totalModules) * 100 : 0} className="h-2 md:h-3" />
                      </>
                    )}
                  </CardContent>
                </Card>
              </CollapsibleSection>
            </div>

            {/* Modules List - Collapsible */}
            <div id="modules" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Moduły kursu"
                icon={<BookOpen className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="modules"
                badge={`${completedModulesCount}/${totalModules}`}
              >
                <p className="text-xs md:text-sm text-muted-foreground mb-4">
                  Każdy moduł odblokowuje się po ukończeniu quizu z poprzedniego modułu
                </p>
                <ModuleUnlockStatus userId={user?.id} />
              </CollapsibleSection>
            </div>

            {/* Cigarette Tracker */}
            <div id="cigarettes" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Tracker papierosów"
                icon={<TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="cigarettes"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
                  <CigaretteTracker
                    userId={user?.id!}
                    todayLog={todayLog}
                    onUpdate={handleCigaretteUpdate}
                  />
                  <CigaretteChart
                    userId={user?.id!}
                    refreshTrigger={chartRefresh}
                  />
                </div>
              </CollapsibleSection>
            </div>

            {/* Habits Tracker */}
            <div id="habits" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Moje nawyki"
                icon={<Target className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="habits"
              >
                <HabitsTracker
                  userId={user?.id!}
                  habits={habits}
                  onUpdate={refreshTrackers}
                />
              </CollapsibleSection>
            </div>

            {/* Health Timeline - Collapsible */}
            <div id="health" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Twoja regeneracja zdrowia"
                icon={<Heart className="h-5 w-5 md:h-6 md:w-6 text-red-500" />}
                storageKey="health"
              >
                <HealthTimeline daysQuit={daysSincePurchase} hasPurchase={hasPurchase} />
              </CollapsibleSection>
            </div>

            {/* Smoke Free Tracker */}
            <div id="smoke-free" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Życie bez dymu"
                icon={<Heart className="h-5 w-5 md:h-6 md:w-6 text-red-500" />}
                storageKey="smoke-free"
              >
                <SmokeFreeTracker
                  userId={user?.id!}
                  onUpdate={refreshTrackers}
                  refreshTrigger={chartRefresh}
                />
              </CollapsibleSection>
            </div>

            {/* Achievements - Collapsible */}
            <div id="achievements" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Osiągnięcia i nagrody"
                icon={<Award className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="achievements"
                badge={achievements.length}
              >
                <AchievementsList
                  achievements={achievements}
                  completedModules={completedModulesCount}
                  currentStreak={currentStreak}
                />
                <div className="mt-4">
                  <RewardsDiscount
                    userId={user?.id!}
                    completedModules={completedModulesCount}
                    totalModules={totalModules}
                    refreshTrigger={chartRefresh}
                  />
                </div>
              </CollapsibleSection>
            </div>

            {/* My Courses Section */}
            <div id="courses" className="mb-6 md:mb-8">
              <CollapsibleSection
                userId={user?.id}
                title="Moje kursy"
                icon={<BookOpen className="h-5 w-5 md:h-6 md:w-6 text-primary" />}
                storageKey="courses"
              >
                <MyCourses userId={user?.id!} />
              </CollapsibleSection>
            </div>

            {/* PWA Install Instructions */}
            <div id="pwa">
              <InstallPWAInstructions className="mb-6 md:mb-8" />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

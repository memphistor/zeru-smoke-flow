import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  Calendar, 
  Trophy, 
  RefreshCw, 
  Clock, 
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lock
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Tables } from "@/integrations/supabase/types";

interface SmokeFreeTrackerProps {
  userId: string;
  onUpdate: () => void;
  refreshTrigger?: number;
}

type SmokeFreeRow = Tables<"smoke_free_tracker">;

interface SmokeFreeData extends SmokeFreeRow {
  id: string;
  start_date: string;
  current_streak_days: number;
  longest_streak_days: number;
  total_resets: number;
  last_reset_date: string | null;
}

const MILESTONES = [
  { days: 1, label: "1 dzień", icon: "🌱", description: "Pierwszy krok!" },
  { days: 3, label: "3 dni", icon: "💪", description: "Siła woli rośnie" },
  { days: 7, label: "1 tydzień", icon: "⭐", description: "Tydzień bez dymu!" },
  { days: 14, label: "2 tygodnie", icon: "🔥", description: "Połowa miesiąca!" },
  { days: 30, label: "1 miesiąc", icon: "🏆", description: "Miesiąc wolności!" },
  { days: 60, label: "2 miesiące", icon: "💎", description: "Niezwykła wytrwałość!" },
  { days: 90, label: "3 miesiące", icon: "👑", description: "Jesteś mistrzem!" },
  { days: 180, label: "6 miesięcy", icon: "🎖️", description: "Pół roku!" },
  { days: 365, label: "1 rok", icon: "🎉", description: "ROK BEZ DYMU!" },
];

export const SmokeFreeTracker = ({ userId, onUpdate, refreshTrigger = 0 }: SmokeFreeTrackerProps) => {
  const [data, setData] = useState<SmokeFreeData | null>(null);
  const [startDateStr, setStartDateStr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [todayCigarettes, setTodayCigarettes] = useState<number | null>(null);
  const [relapseDate, setRelapseDate] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, [userId, refreshTrigger]);


  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Get (or create) the tracker row first — start_date defines the window
      let { data: existingData, error } = await supabase
        .from("smoke_free_tracker")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      if (!existingData) {
        const { data: newData, error: insertError } = await supabase
          .from("smoke_free_tracker")
          .insert({
            user_id: userId,
            start_date: today,
            current_streak_days: 0,
            longest_streak_days: 0,
            total_resets: 0,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        existingData = newData;
      }

      // Wszystkie wpisy od daty startu. Brak wpisu jest NEUTRALNY — nie zeruje
      // serii. Serię przerywa tylko dzień z wpisaną liczbą papierosów > 0.
      const { data: logs, error: logsError } = await supabase
        .from("cigarette_logs")
        .select("log_date, cigarettes_smoked")
        .eq("user_id", userId)
        .gte("log_date", existingData.start_date)
        .order("log_date", { ascending: false });

      if (logsError) throw logsError;

      const allLogs = logs || [];
      // Ostatni dzień z papierosami (dane z kalkulatora, także uzupełnione wstecz)
      const lastRelapse = allLogs.find((l) => l.cigarettes_smoked > 0) || null;
      const todayLog = allLogs.find((l) => l.log_date === today) || null;

      setTodayCigarettes(todayLog?.cigarettes_smoked ?? null);
      setRelapseDate(lastRelapse?.log_date ?? null);

      // Seria startuje dzień po ostatnim papierosie (albo od daty startu trackera)
      let effectiveStart = existingData.start_date;
      if (lastRelapse) {
        const next = new Date(lastRelapse.log_date + "T00:00:00");
        next.setDate(next.getDate() + 1);
        effectiveStart = next.toISOString().split("T")[0];
      }

      // Aktywny, gdy po ostatnim papierosie istnieje dzień z wpisanym 0
      const zeroAfterRelapse = allLogs.some(
        (l) => l.cigarettes_smoked === 0 && l.log_date >= effectiveStart
      );
      const trackerActive = zeroAfterRelapse && effectiveStart <= today;
      setIsActive(trackerActive);

      const startDate = new Date(effectiveStart + "T00:00:00");
      const diffDays = Math.floor(
        (new Date(today + "T00:00:00").getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      setStartDateStr(effectiveStart);
      setData({
        ...existingData,
        start_date: effectiveStart,
        current_streak_days: trackerActive ? Math.max(0, diffDays) + 1 : 0,
      } as SmokeFreeData);

      setLoadError(null);
    } catch (error: any) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleStartTracker = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // First, make sure today's log shows 0 cigarettes
      const { error: logError } = await supabase
        .from("cigarette_logs")
        .upsert({
          user_id: userId,
          log_date: today,
          cigarettes_smoked: 0,
          daily_goal: 0,
        }, {
          onConflict: 'user_id,log_date'
        });

      if (logError) throw logError;

      // Update tracker start date
      if (data) {
        const { error } = await supabase
          .from("smoke_free_tracker")
          .update({
            start_date: today,
          })
          .eq("id", data.id);

        if (error) throw error;
      }

      toast({
        title: "Tracker aktywowany!",
        description: "Rozpoczynasz swoją podróż do życia bez dymu!",
      });

      fetchData();
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleReset = async () => {
    if (!data) return;
    
    setResetting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const newLongest = Math.max(data.longest_streak_days, data.current_streak_days);
      
      const { error } = await supabase
        .from("smoke_free_tracker")
        .update({
          start_date: today,
          longest_streak_days: newLongest,
          total_resets: data.total_resets + 1,
          last_reset_date: today,
        })
        .eq("id", data.id);

      if (error) throw error;

      toast({
        title: "Nie poddawaj się!",
        description: "Każda próba przybliża Cię do sukcesu. Zaczynamy od nowa!",
      });

      fetchData();
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setResetting(false);
    }
  };

  const getCurrentMilestone = () => {
    if (!data || !isActive) return null;
    const days = data.current_streak_days;
    
    for (let i = MILESTONES.length - 1; i >= 0; i--) {
      if (days >= MILESTONES[i].days) {
        return MILESTONES[i];
      }
    }
    return null;
  };

  const getNextMilestone = () => {
    if (!data) return MILESTONES[0];
    const days = isActive ? data.current_streak_days : 0;
    
    for (const milestone of MILESTONES) {
      if (days < milestone.days) {
        return milestone;
      }
    }
    return null;
  };

  const getProgressToNextMilestone = () => {
    if (!data || !isActive) return 0;
    const days = data.current_streak_days;
    const next = getNextMilestone();
    const current = getCurrentMilestone();
    
    if (!next) return 100;
    
    const startDays = current ? current.days : 0;
    const endDays = next.days;
    const progress = ((days - startDays) / (endDays - startDays)) * 100;
    
    return Math.min(100, Math.max(0, progress));
  };

  const formatDays = (days: number) => {
    if (days === 0) return "0 dni";
    if (days === 1) return "1 dzień";
    if (days < 5) return `${days} dni`;
    return `${days} dni`;
  };

  const formatHours = () => {
    if (!startDateStr || !isActive) return "0h";
    const startDate = new Date(startDateStr);
    const now = new Date();
    const diffMs = now.getTime() - startDate.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    return `${hours}h`;
  };

  if (loading) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardContent className="p-6 flex flex-col items-center gap-3 text-center" role="alert">
          <AlertTriangle className="h-8 w-8 text-destructive" aria-hidden="true" />
          <p className="text-sm text-muted-foreground max-w-xs">{loadError}</p>
          <Button size="sm" variant="outline" onClick={() => fetchData()}>
            Spróbuj ponownie
          </Button>
        </CardContent>
      </Card>
    );
  }



  const currentMilestone = getCurrentMilestone();
  const nextMilestone = getNextMilestone();
  const progressToNext = getProgressToNextMilestone();
  const displayDays = isActive ? (data?.current_streak_days || 0) : 0;

  return (
    <Card className="border-border/50 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <CardHeader className="p-4 md:p-6">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
                <Flame className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                Tracker Niepalenia
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Seria dni bez papierosa (na podstawie wpisów z kalkulatora)
              </CardDescription>
            </div>
            {currentMilestone && isActive && (
              <Badge variant="secondary" className="text-lg md:text-xl px-2 md:px-3 py-1">
                {currentMilestone.icon}
              </Badge>
            )}
            {!isActive && (
              <Badge variant="outline" className="text-xs">
                <Lock className="h-3 w-3 mr-1" />
                Nieaktywny
              </Badge>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6 pt-0 space-y-4 md:space-y-6">
          {/* Inactive State */}
          {!isActive && (
            <div className="bg-secondary/50 rounded-lg p-4 md:p-6 text-center">
              <Lock className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm md:text-base font-medium mb-2">
                Tracker nieaktywny
              </p>
              <p className="text-xs md:text-sm text-muted-foreground mb-4">
                {relapseDate
                  ? `Ostatni dzień z papierosami: ${new Date(relapseDate).toLocaleDateString("pl-PL")}. Zapisz w kalkulatorze kolejny dzień z wynikiem 0, a licznik ruszy automatycznie.`
                  : "Aby aktywować tracker, zapisz w kalkulatorze dzień z wynikiem 0 papierosów."}
              </p>
              <p className="text-xs text-muted-foreground">
                Brak wpisu nie zeruje serii — liczy się tylko dzień z wpisanymi papierosami.
              </p>

              {!relapseDate && (
                <Button onClick={handleStartTracker} className="mt-3">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Rozpocznij tracking (dziś 0 papierosów)
                </Button>
              )}

            </div>
          )}

          {/* Active State - Main Counter */}
          {isActive && (
            <>
              <div className="text-center py-4 md:py-6">
                <div className="text-4xl md:text-6xl font-black text-primary mb-1 md:mb-2">
                  {displayDays}
                </div>
                <div className="text-sm md:text-lg text-muted-foreground font-medium">
                  {formatDays(displayDays)} bez papierosa
                </div>
                <div className="text-xs md:text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatHours()} od ostatniego papierosa
                </div>
              </div>

              {/* Progress to Next Milestone */}
              {nextMilestone && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-muted-foreground">Do kolejnego kamienia milowego:</span>
                    <span className="font-semibold flex items-center gap-1">
                      {nextMilestone.icon} {nextMilestone.label}
                    </span>
                  </div>
                  <Progress value={progressToNext} className="h-2 md:h-3" />
                  <div className="text-xs text-muted-foreground text-center">
                    Zostało {nextMilestone.days - displayDays} dni
                  </div>
                </div>
              )}

              {/* Current Achievement */}
              {currentMilestone && (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="text-2xl md:text-3xl">{currentMilestone.icon}</div>
                    <div>
                      <div className="font-bold text-sm md:text-base flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 md:h-4 md:w-4 text-primary" />
                        {currentMilestone.label} osiągnięte!
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground">
                        {currentMilestone.description}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            <div className="bg-background/50 rounded-lg p-2 md:p-3 text-center">
              <Trophy className="h-4 w-4 md:h-5 md:w-5 text-yellow-500 mx-auto mb-1" />
              <div className="text-sm md:text-lg font-bold">{data?.longest_streak_days || 0}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground">Rekord</div>
            </div>
            <div className="bg-background/50 rounded-lg p-2 md:p-3 text-center">
              <Calendar className="h-4 w-4 md:h-5 md:w-5 text-primary mx-auto mb-1" />
              <div className="text-sm md:text-lg font-bold">
                {startDateStr && isActive ? new Date(startDateStr).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' }) : '-'}
              </div>
              <div className="text-[10px] md:text-xs text-muted-foreground">Start</div>
            </div>
            <div className="bg-background/50 rounded-lg p-2 md:p-3 text-center">
              <RefreshCw className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground mx-auto mb-1" />
              <div className="text-sm md:text-lg font-bold">{data?.total_resets || 0}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground">Restartów</div>
            </div>
          </div>

          {/* Reset Button - only show when active */}
          {isActive && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="outline" 
                  className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                  disabled={resetting}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Zapaliłem - zaczynam od nowa
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Czy na pewno chcesz zresetować licznik?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Nie martw się - to normalne! Każda próba przybliża Cię do sukcesu. 
                    Twój rekord ({data?.longest_streak_days || 0} dni) zostanie zachowany.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Anuluj</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset}>
                    Zaczynam od nowa
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardContent>
      </div>
    </Card>
  );
};

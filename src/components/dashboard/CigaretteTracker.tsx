import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Cigarette, TrendingDown, DollarSign, Heart, PiggyBank, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { logDailyActivity } from "@/lib/activity";
import { getErrorMessage } from "@/lib/errors";

interface CigaretteTrackerProps {
  userId: string;
  todayLog?: {
    cigarettes_smoked: number;
    daily_goal: number | null;
  };
  onUpdate: () => void;
}

export const CigaretteTracker = ({ userId, todayLog, onUpdate }: CigaretteTrackerProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [cigarettesSmoked, setCigarettesSmoked] = useState(todayLog?.cigarettes_smoked || 0);
  const [dailyGoal, setDailyGoal] = useState(todayLog?.daily_goal || 20);
  const [totalSavings, setTotalSavings] = useState(0);
  const [totalCigarettesNotSmoked, setTotalCigarettesNotSmoked] = useState(0);
  const [loading, setLoading] = useState(true);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const { toast } = useToast();
  
  const isToday = selectedDate.toDateString() === new Date().toDateString();

  const cigaretteCost = 1.1; // ~1.1 PLN per cigarette (22 PLN / 20)

  useEffect(() => {
    if (userId) {
      calculateTotalSavings();
    }
  }, [userId]);

  useEffect(() => {
    // Load data for selected date
    if (userId && selectedDate) {
      loadDateData();
    }
  }, [userId, selectedDate]);

  const loadDateData = async () => {
    try {
      const dateStr = selectedDate.toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("cigarette_logs")
        .select("cigarettes_smoked, daily_goal")
        .eq("user_id", userId)
        .eq("log_date", dateStr)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setCigarettesSmoked(data.cigarettes_smoked);
        setDailyGoal(data.daily_goal || 20);
      } else {
        setCigarettesSmoked(0);
        // Keep the daily goal from previous entries
      }
    } catch (error) {
      console.error("Error loading date data:", error);
    }
  };

  const calculateTotalSavings = async () => {
    try {
      // Get all cigarette logs for the user (newest first)
      const { data: logs, error } = await supabase
        .from("cigarette_logs")
        .select("cigarettes_smoked, daily_goal, log_date")
        .eq("user_id", userId)
        .order("log_date", { ascending: false });

      if (error) throw error;

      if (logs && logs.length > 0) {
        // Single baseline for the whole history (from the most recent entry)
        // so editing an old day's goal cannot inflate total savings.
        const baseline = logs.find((l) => l.daily_goal && l.daily_goal > 0)?.daily_goal || 20;

        const totalNotSmoked = logs.reduce(
          (sum, log) => sum + Math.max(0, baseline - log.cigarettes_smoked),
          0
        );

        setTotalCigarettesNotSmoked(totalNotSmoked);
        setTotalSavings(totalNotSmoked * cigaretteCost);
      }
    } catch (error) {
      console.error("Error calculating savings:", error);
    } finally {
      setLoading(false);
    }
  };


  const savingsToday = Math.max(0, dailyGoal - cigarettesSmoked) * cigaretteCost;

  const handleSave = async () => {
    if (!userId) {
      toast({
        title: "Błąd",
        description: "Musisz być zalogowany, aby zapisać dane.",
        variant: "destructive",
      });
      return;
    }

    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      
      const { error } = await supabase
        .from("cigarette_logs")
        .upsert({
          user_id: userId,
          log_date: dateStr,
          cigarettes_smoked: cigarettesSmoked,
          daily_goal: dailyGoal,
        }, {
          onConflict: 'user_id,log_date'
        });

      if (error) throw error;

      await logDailyActivity(userId);

      toast({
        title: "Zapisano!",
        description: isToday 
          ? "Twoje dzisiejsze dane zostały zaktualizowane." 
          : `Dane z ${format(selectedDate, "d MMMM", { locale: pl })} zostały zapisane.`,
      });
      
      // Recalculate totals
      await calculateTotalSavings();
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const getHealthMessage = () => {
    const reduction = dailyGoal - cigarettesSmoked;
    if (cigarettesSmoked === 0) {
      return "Gratulacje! Dzisiaj nie zapaliłeś żadnego papierosa! 🎉";
    } else if (reduction > 0) {
      return `Świetnie! Dzisiaj zapaliłeś ${reduction} papierosów mniej niż zwykle.`;
    } else if (reduction === 0) {
      return "Trzymaj się planu! Każdy krok ma znaczenie.";
    } else {
      return "Nie poddawaj się! Jutro będzie lepszy dzień.";
    }
  };

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
          <Cigarette className="h-5 w-5 md:h-6 md:w-6 text-primary" aria-hidden="true" />
          Kalkulator papierosów
        </CardTitle>
        <CardDescription>
          Codzienny wpis papierosów, oszczędności i redukcja (edycja do 7 dni wstecz)
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-4 md:space-y-6">
        <div className="grid gap-4">
          {/* Date Selector */}
          <div className="space-y-2">
            <Label>Wybierz datę</Label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {isToday 
                    ? "Dzisiaj" 
                    : format(selectedDate, "d MMMM yyyy", { locale: pl })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedDate(date);
                      setDatePickerOpen(false);
                    }
                  }}
                  disabled={(date) => {
                    const limit = new Date();
                    limit.setHours(0, 0, 0, 0);
                    limit.setDate(limit.getDate() - 7);
                    return date > new Date() || date < limit;
                  }}
                  locale={pl}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="daily-goal">Ile papierosów paliłeś dziennie przed kursem? (bazowy poziom dla wszystkich obliczeń)</Label>
            <Input
              id="daily-goal"
              type="number"
              min="0"
              value={dailyGoal === 0 ? "" : dailyGoal}
              placeholder="0"
              onChange={(e) => {
                const value = e.target.value;
                if (value === "") {
                  setDailyGoal(0);
                } else {
                  const parsed = parseInt(value, 10);
                  if (!isNaN(parsed) && parsed >= 0) {
                    setDailyGoal(parsed);
                  }
                }
              }}
              onBlur={(e) => {
                if (e.target.value === "") {
                  setDailyGoal(0);
                }
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="smoked-today">
              {isToday ? "Dzisiaj wypaliłeś (papierosów)" : `${format(selectedDate, "d MMMM", { locale: pl })} wypaliłeś`}
            </Label>
            <Input
              id="smoked-today"
              type="number"
              min="0"
              value={cigarettesSmoked === 0 ? "" : cigarettesSmoked}
              placeholder="0"
              onChange={(e) => {
                const value = e.target.value;
                if (value === "") {
                  setCigarettesSmoked(0);
                } else {
                  const parsed = parseInt(value, 10);
                  if (!isNaN(parsed) && parsed >= 0) {
                    setCigarettesSmoked(parsed);
                  }
                }
              }}
              onBlur={(e) => {
                if (e.target.value === "") {
                  setCigarettesSmoked(0);
                }
              }}
            />
          </div>
          <Button onClick={handleSave} className="w-full">
            {isToday ? "Zapisz dzisiejsze dane" : "Zapisz dane"}
          </Button>
        </div>

        <div className="space-y-3 pt-4 border-t border-border/50">
          {/* Total Savings - Primary */}
          <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2">
              <PiggyBank className="h-6 w-6 text-primary" />
              <div>
                <span className="text-sm font-semibold block">Oszczędności od początku</span>
                <span className="text-xs text-muted-foreground">
                  {totalCigarettesNotSmoked} papierosów mniej
                </span>
              </div>
            </div>
            <span className="text-xl md:text-2xl font-black text-primary">
              {loading ? "..." : `${totalSavings.toFixed(0)} PLN`}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Redukcja dzisiaj</span>
            </div>
            <span className="text-lg font-bold">
              {Math.max(0, dailyGoal - cigarettesSmoked)} szt.
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">Oszczędności dzisiaj</span>
            </div>
            <span className="text-lg font-bold">
              {savingsToday.toFixed(2)} PLN
            </span>
          </div>

          <div className="p-4 bg-secondary/20 rounded-lg border border-border/50">
            <div className="flex items-start gap-3">
              <Heart className="h-5 w-5 text-red-500 mt-0.5" />
              <div>
                <p className="font-semibold text-sm mb-1">Status zdrowia</p>
                <p className="text-sm text-muted-foreground">{getHealthMessage()}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

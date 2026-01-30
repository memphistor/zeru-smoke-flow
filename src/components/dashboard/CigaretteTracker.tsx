import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Cigarette, TrendingDown, DollarSign, Heart, PiggyBank } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CigaretteTrackerProps {
  userId: string;
  todayLog?: {
    cigarettes_smoked: number;
    daily_goal: number | null;
  };
  onUpdate: () => void;
}

export const CigaretteTracker = ({ userId, todayLog, onUpdate }: CigaretteTrackerProps) => {
  const [cigarettesSmoked, setCigarettesSmoked] = useState(todayLog?.cigarettes_smoked || 0);
  const [dailyGoal, setDailyGoal] = useState(todayLog?.daily_goal || 20);
  const [totalSavings, setTotalSavings] = useState(0);
  const [totalCigarettesNotSmoked, setTotalCigarettesNotSmoked] = useState(0);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const cigaretteCost = 1.1; // ~1.1 PLN per cigarette (22 PLN / 20)

  useEffect(() => {
    if (userId) {
      calculateTotalSavings();
    }
  }, [userId]);

  const calculateTotalSavings = async () => {
    try {
      // Get all cigarette logs for the user
      const { data: logs, error } = await supabase
        .from("cigarette_logs")
        .select("cigarettes_smoked, daily_goal")
        .eq("user_id", userId);

      if (error) throw error;

      if (logs && logs.length > 0) {
        let totalNotSmoked = 0;
        
        logs.forEach(log => {
          const goal = log.daily_goal || 20; // Default to 20 if no goal set
          const notSmoked = Math.max(0, goal - log.cigarettes_smoked);
          totalNotSmoked += notSmoked;
        });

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
      const today = new Date().toISOString().split('T')[0];
      
      const { error } = await supabase
        .from("cigarette_logs")
        .upsert({
          user_id: userId,
          log_date: today,
          cigarettes_smoked: cigarettesSmoked,
          daily_goal: dailyGoal,
        }, {
          onConflict: 'user_id,log_date'
        });

      if (error) throw error;

      toast({
        title: "Zapisano!",
        description: "Twoje dzisiejsze dane zostały zaktualizowane.",
      });
      
      // Recalculate totals
      await calculateTotalSavings();
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: error.message,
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
      <CardHeader>
        <CardTitle className="text-2xl font-black flex items-center gap-2">
          <Cigarette className="h-6 w-6 text-primary" />
          Kalkulator papierosów
        </CardTitle>
        <CardDescription>
          Śledź swój postęp i oszczędności
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="daily-goal">Ile papierosów paliłeś dziennie przed kursem?</Label>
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
            <Label htmlFor="smoked-today">Dzisiaj wypaliłeś (papierosów)</Label>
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
            Zapisz dzisiejsze dane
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

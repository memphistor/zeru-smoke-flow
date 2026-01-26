import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Cigarette, TrendingDown, DollarSign, Heart } from "lucide-react";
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
  const { toast } = useToast();

  const cigaretteCost = 0.5; // 0.5 PLN per cigarette (approximate)
  const savingsToday = Math.max(0, dailyGoal - cigarettesSmoked) * cigaretteCost;
  const savingsMonthly = savingsToday * 30;

  const handleSave = async () => {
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
    if (reduction >= dailyGoal) {
      return "Gratulacje! Dzisiaj nie zapaliłeś żadnego papierosa!";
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
            <Label htmlFor="daily-goal">Twój cel dzienny (papierosów)</Label>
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

          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Oszczędności miesięczne (est.)</span>
            </div>
            <span className="text-lg font-bold">
              {savingsMonthly.toFixed(2)} PLN
            </span>
          </div>

          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-start gap-3">
              <Heart className="h-5 w-5 text-primary mt-0.5" />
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

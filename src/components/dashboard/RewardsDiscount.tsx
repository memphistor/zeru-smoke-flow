import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Gift, Copy, Check, Trophy, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  calculateDiscount,
  MAX_DISCOUNT,
  MODULE_DISCOUNT,
  MILESTONE_DISCOUNT,
  PENDING_CODE_LABEL,
} from "@/lib/rewards";

interface RewardsDiscountProps {
  userId: string;
  completedModules: number;
  totalModules: number;
  refreshTrigger?: number;
}

export const RewardsDiscount = ({
  userId,
  completedModules,
  totalModules,
  refreshTrigger = 0,
}: RewardsDiscountProps) => {
  const [streakDays, setStreakDays] = useState(0);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [savedPercent, setSavedPercent] = useState<number | null>(null);
  const [redeemedAt, setRedeemedAt] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!userId) return;

    const loadStreak = async () => {
      try {
        const { data, error } = await supabase
          .from("cigarette_logs")
          .select("log_date, cigarettes_smoked")
          .eq("user_id", userId)
          .order("log_date", { ascending: false });

        if (error) throw error;

        const logs = data || [];
        if (logs.length === 0) {
          setStreakDays(0);
          return;
        }

        const lastRelapse = logs.find((l) => l.cigarettes_smoked > 0) || null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let start: Date;
        if (lastRelapse) {
          start = new Date(lastRelapse.log_date + "T00:00:00");
          start.setDate(start.getDate() + 1);
        } else {
          const oldestZero = [...logs].reverse().find((l) => l.cigarettes_smoked === 0);
          if (!oldestZero) {
            setStreakDays(0);
            return;
          }
          start = new Date(oldestZero.log_date + "T00:00:00");
        }

        const hasZeroAfterStart = logs.some(
          (l) => l.cigarettes_smoked === 0 && new Date(l.log_date + "T00:00:00") >= start
        );

        if (!hasZeroAfterStart || start > today) {
          setStreakDays(0);
          return;
        }

        const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        setStreakDays(Math.max(0, diff));
      } catch (error) {
        console.error("Error loading streak for rewards:", error);
      }
    };

    loadStreak();
  }, [userId, refreshTrigger]);

  const breakdown = calculateDiscount(completedModules, totalModules, streakDays);

  // Zapisz/aktualizuj indywidualny kod rabatowy w bazie po każdej zmianie osiągnięć
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const sync = async () => {
      const { data, error } = await supabase.rpc("sync_discount_code", {
        _completed_modules: breakdown.completedModules,
        _achieved_milestones: breakdown.achievedMilestones,
      });
      if (cancelled) return;
      if (error) {
        console.error("Error syncing discount code:", error);
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (row) {
        setCode(row.code ?? null);
        setSavedPercent(row.discount_percent ?? null);
        setRedeemedAt(row.redeemed_at ?? null);
      }
    };

    sync();
    return () => {
      cancelled = true;
    };
  }, [userId, breakdown.completedModules, breakdown.achievedMilestones]);

  const displayPercent = savedPercent ?? breakdown.total;

  const handleCopy = async () => {
    try {
      if (!code) return;
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Skopiowano kod", description: `Kod ${code} jest w schowku.` });
    } catch {
      toast({
        title: "Nie udało się skopiować",
        description: `Twój kod: ${code}`,
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-border/50 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <CardHeader className="p-4 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
                <Gift className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                Twoja zniżka za osiągnięcia
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Każdy ukończony moduł to +{MODULE_DISCOUNT}%, każdy kamień milowy bez dymu +
                {MILESTONE_DISCOUNT}% — maksymalnie {MAX_DISCOUNT}% na kolejne produkty.
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-base md:text-xl px-3 py-1 font-black shrink-0">
              -{displayPercent}%
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-4 md:p-6 pt-0 space-y-4">
          <div className="space-y-2">
            <Progress value={(displayPercent / MAX_DISCOUNT) * 100} className="h-2 md:h-3" />
            <p className="text-xs text-muted-foreground text-center">
              {breakdown.nextStep ?? "Maksymalna zniżka odblokowana! 🎉"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 md:gap-3">
            <div className="bg-background/60 rounded-lg p-3 text-center">
              <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-primary mx-auto mb-1" />
              <div className="text-sm md:text-lg font-bold">+{breakdown.fromModules}%</div>
              <div className="text-[10px] md:text-xs text-muted-foreground">
                Moduły: {breakdown.completedModules}/{totalModules || 0}
              </div>
            </div>
            <div className="bg-background/60 rounded-lg p-3 text-center">
              <Trophy className="h-4 w-4 md:h-5 md:w-5 text-yellow-500 mx-auto mb-1" />
              <div className="text-sm md:text-lg font-bold">+{breakdown.fromMilestones}%</div>
              <div className="text-[10px] md:text-xs text-muted-foreground">
                Kamienie milowe: {breakdown.achievedMilestones}
              </div>
            </div>
          </div>

          {displayPercent > 0 ? (
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-primary/20 bg-primary/10">
              <div>
                <p className="text-xs text-muted-foreground">Twój kod rabatowy</p>
                <p className="font-black tracking-wider text-primary">
                  {code ?? PENDING_CODE_LABEL}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {redeemedAt
                    ? `Kod został już wykorzystany (${new Date(redeemedAt).toLocaleDateString("pl-PL")})`
                    : `Kod przypisany do Twojego konta — nalicza się automatycznie przy płatności (-${displayPercent}%)`}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleCopy} disabled={!code || !!redeemedAt}>
                {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                Kopiuj
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center">
              Ukończ pierwszy moduł lub zapisz pierwszy dzień bez dymu, aby odblokować zniżkę.
            </p>
          )}
        </CardContent>
      </div>
    </Card>
  );
};

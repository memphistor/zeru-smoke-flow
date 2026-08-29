import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Cigarette, TrendingDown, DollarSign, Heart, PiggyBank, Calendar, RotateCcw, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { logDailyActivity } from "@/lib/activity";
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

interface CigaretteTrackerProps {
  userId: string;
  todayLog?: {
    cigarettes_smoked: number;
    daily_goal: number | null;
  };
  onUpdate: () => void;
}

const toDateStr = (date: Date) => format(date, "yyyy-MM-dd");

export const CigaretteTracker = ({ userId, onUpdate }: CigaretteTrackerProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [smokedInput, setSmokedInput] = useState<string>("");
  const [hasEntryForDate, setHasEntryForDate] = useState(false);
  const [baseline, setBaseline] = useState<number | null>(null);
  const [baselineInput, setBaselineInput] = useState<string>("");
  const [editingBaseline, setEditingBaseline] = useState(false);
  const [totalSavings, setTotalSavings] = useState(0);
  const [totalCigarettesNotSmoked, setTotalCigarettesNotSmoked] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const { toast } = useToast();

  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const cigaretteCost = 1.1; // ~1.1 PLN za papierosa (22 PLN / 20)

  useEffect(() => {
    if (userId) {
      loadSummary();
    }
  }, [userId]);

  useEffect(() => {
    if (userId && selectedDate) {
      loadDateData();
    }
  }, [userId, selectedDate]);

  const loadDateData = async () => {
    try {
      const { data, error } = await supabase
        .from("cigarette_logs")
        .select("cigarettes_smoked")
        .eq("user_id", userId)
        .eq("log_date", toDateStr(selectedDate))
        .maybeSingle();

      if (error) throw error;

      setHasEntryForDate(!!data);
      setSmokedInput(data ? String(data.cigarettes_smoked) : "");
    } catch (error) {
      console.error("Error loading date data:", error);
    }
  };

  const loadSummary = async () => {
    try {
      const { data: logs, error } = await supabase
        .from("cigarette_logs")
        .select("cigarettes_smoked, daily_goal, log_date")
        .eq("user_id", userId)
        .order("log_date", { ascending: false });

      if (error) throw error;

      // Baza (średnia sprzed kursu) wpisywana raz — bierzemy ją z historii wpisów
      const storedBaseline = logs?.find((l) => l.daily_goal && l.daily_goal > 0)?.daily_goal ?? null;
      setBaseline(storedBaseline);
      setBaselineInput(storedBaseline ? String(storedBaseline) : "");

      if (logs && logs.length > 0 && storedBaseline) {
        const totalNotSmoked = logs.reduce(
          (sum, log) => sum + Math.max(0, storedBaseline - log.cigarettes_smoked),
          0
        );
        setTotalCigarettesNotSmoked(totalNotSmoked);
        setTotalSavings(totalNotSmoked * cigaretteCost);
      } else {
        setTotalCigarettesNotSmoked(0);
        setTotalSavings(0);
      }
    } catch (error) {
      console.error("Error calculating savings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBaseline = async () => {
    const parsed = parseInt(baselineInput, 10);
    if (isNaN(parsed) || parsed <= 0) {
      toast({
        title: "Podaj poprawną liczbę",
        description: "Średnia liczba papierosów musi być większa od zera.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      // Baza obowiązuje dla całej historii wpisów
      const { error } = await supabase
        .from("cigarette_logs")
        .update({ daily_goal: parsed })
        .eq("user_id", userId);

      if (error) throw error;

      setBaseline(parsed);
      setEditingBaseline(false);
      await loadSummary();
      onUpdate();

      toast({
        title: "Zapisano bazę",
        description: `Twoja średnia sprzed kursu to ${parsed} papierosów dziennie.`,
      });
    } catch (error: any) {
      toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!userId) return;

    if (!baseline) {
      toast({
        title: "Najpierw ustaw bazę",
        description: "Wpisz średnią liczbę papierosów sprzed kursu.",
        variant: "destructive",
      });
      return;
    }

    if (smokedInput.trim() === "") {
      toast({
        title: "Wpisz liczbę papierosów",
        description: 'Jeśli nie paliłeś tego dnia, wpisz "0".',
        variant: "destructive",
      });
      return;
    }

    const smoked = parseInt(smokedInput, 10);
    if (isNaN(smoked) || smoked < 0) {
      toast({ title: "Błąd", description: "Podaj poprawną liczbę papierosów.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("cigarette_logs")
        .upsert(
          {
            user_id: userId,
            log_date: toDateStr(selectedDate),
            cigarettes_smoked: smoked,
            daily_goal: baseline,
          },
          { onConflict: "user_id,log_date" }
        );

      if (error) throw error;

      await logDailyActivity(userId);

      toast({
        title: smoked === 0 ? "Brawo! Dzień bez papierosa 🎉" : "Zapisano!",
        description: isToday
          ? "Twoje dzisiejsze dane zostały zaktualizowane."
          : `Dane z ${format(selectedDate, "d MMMM", { locale: pl })} zostały zapisane.`,
      });

      setHasEntryForDate(true);
      await loadSummary();
      onUpdate();
    } catch (error: any) {
      toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.from("cigarette_logs").delete().eq("user_id", userId);
      if (error) throw error;

      const today = toDateStr(new Date());
      await supabase
        .from("smoke_free_tracker")
        .update({ start_date: today, current_streak_days: 0 })
        .eq("user_id", userId);

      setBaseline(null);
      setBaselineInput("");
      setSmokedInput("");
      setHasEntryForDate(false);
      setSelectedDate(new Date());
      setTotalSavings(0);
      setTotalCigarettesNotSmoked(0);
      setEditingBaseline(false);

      toast({
        title: "Kalkulator zresetowany",
        description: "Wszystkie wpisy zostały usunięte. Zaczynasz od nowa.",
      });

      onUpdate();
    } catch (error: any) {
      toast({ title: "Błąd", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const smokedValue = smokedInput.trim() === "" ? null : parseInt(smokedInput, 10);
  const savedSmoked = smokedValue !== null && !isNaN(smokedValue) ? smokedValue : null;
  const reductionToday = baseline !== null && savedSmoked !== null ? Math.max(0, baseline - savedSmoked) : 0;
  const savingsToday = reductionToday * cigaretteCost;

  const getHealthMessage = () => {
    if (baseline === null) {
      return "Ustaw swoją średnią sprzed kursu, aby zobaczyć postępy.";
    }
    if (savedSmoked === null) {
      return "Uzupełnij wpis, aby zobaczyć swój wynik na ten dzień.";
    }
    const dayLabel = isToday ? "Dzisiaj" : format(selectedDate, "d MMMM", { locale: pl });
    if (savedSmoked === 0) {
      return `Gratulacje! ${dayLabel} nie zapaliłeś ani jednego papierosa. 🎉 Twoje ciało już się regeneruje!`;
    }
    const reduction = baseline - savedSmoked;
    if (reduction > 0) {
      return `Świetnie! To o ${reduction} papierosów mniej niż zwykle. Trzymaj tempo!`;
    }
    if (reduction === 0) {
      return "Jesteś na poziomie swojej bazy. Spróbuj jutro ograniczyć choć jednego papierosa.";
    }
    return "To był trudniejszy dzień — to normalne. Jutro zaczynasz z czystą kartą.";
  };

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
          <Cigarette className="h-5 w-5 md:h-6 md:w-6 text-primary" aria-hidden="true" />
          Kalkulator papierosów
        </CardTitle>
        <CardDescription>
          Bazę wpisujesz raz, potem uzupełniasz tylko dane dzienne (możesz też uzupełniać wpisy wstecz)
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-4 md:space-y-6">
        {/* Baza sprzed kursu */}
        {baseline === null || editingBaseline ? (
          <div className="space-y-2 p-4 rounded-lg bg-secondary/20 border border-border/50">
            <Label htmlFor="baseline">Ile papierosów paliłeś średnio dziennie przed kursem?</Label>
            <p className="text-xs text-muted-foreground">
              Wpisujesz to tylko raz — na tej podstawie liczymy redukcję i oszczędności.
            </p>
            <div className="flex gap-2">
              <Input
                id="baseline"
                type="number"
                inputMode="numeric"
                min="1"
                value={baselineInput}
                placeholder="np. 20"
                onChange={(e) => setBaselineInput(e.target.value)}
              />
              <Button onClick={handleSaveBaseline} disabled={saving}>
                Zapisz
              </Button>
              {editingBaseline && (
                <Button variant="ghost" onClick={() => setEditingBaseline(false)}>
                  Anuluj
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/50">
            <div>
              <p className="text-sm font-semibold">Twoja baza sprzed kursu</p>
              <p className="text-xs text-muted-foreground">{baseline} papierosów dziennie</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setEditingBaseline(true)}>
              <Pencil className="h-4 w-4 mr-1" />
              Zmień
            </Button>
          </div>
        )}

        <div className="grid gap-4">
          {/* Wybór daty */}
          <div className="space-y-2">
            <Label>Wybierz dzień</Label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  <Calendar className="mr-2 h-4 w-4" />
                  {isToday ? "Dzisiaj" : format(selectedDate, "d MMMM yyyy", { locale: pl })}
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
                    limit.setDate(limit.getDate() - 30);
                    return date > new Date() || date < limit;
                  }}
                  locale={pl}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              Możesz uzupełnić brakujące dni do 30 dni wstecz.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="smoked-today">
              {isToday
                ? "Ile papierosów wypaliłeś dzisiaj?"
                : `Ile papierosów wypaliłeś ${format(selectedDate, "d MMMM", { locale: pl })}?`}
            </Label>
            <Input
              id="smoked-today"
              type="number"
              inputMode="numeric"
              min="0"
              value={smokedInput}
              placeholder="np. 0"
              onChange={(e) => {
                const value = e.target.value;
                if (value === "" || /^\d+$/.test(value)) {
                  setSmokedInput(value);
                }
              }}
            />
            <p className="text-xs text-muted-foreground">
              Nie paliłeś? Wpisz <strong>0</strong> — to aktywuje tracker dni bez dymu.
            </p>
          </div>

          <Button onClick={handleSave} className="w-full" disabled={saving}>
            {hasEntryForDate ? "Zaktualizuj wpis" : isToday ? "Zapisz dzisiejsze dane" : "Zapisz wpis"}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground" disabled={saving}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Zresetuj kalkulator
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Zresetować kalkulator?</AlertDialogTitle>
                <AlertDialogDescription>
                  Usuniemy wszystkie Twoje wpisy dzienne oraz bazę sprzed kursu, a licznik dni bez dymu
                  zacznie liczyć od dziś. Tej operacji nie można cofnąć.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Anuluj</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetAll}>Resetuj</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="space-y-3 pt-4 border-t border-border/50">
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
              <span className="text-sm font-medium">
                Redukcja {isToday ? "dzisiaj" : format(selectedDate, "d MMM", { locale: pl })}
              </span>
            </div>
            <span className="text-lg font-bold">{reductionToday} szt.</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">
                Oszczędności {isToday ? "dzisiaj" : format(selectedDate, "d MMM", { locale: pl })}
              </span>
            </div>
            <span className="text-lg font-bold">{savingsToday.toFixed(2)} PLN</span>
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

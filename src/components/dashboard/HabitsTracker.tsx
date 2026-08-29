import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Target, Plus, X, CheckCircle2, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logDailyActivity } from "@/lib/activity";
import { getErrorMessage } from "@/lib/errors";

interface Habit {
  id: string;
  habit_name: string;
  description: string | null;
  is_active: boolean;
}

interface HabitsTrackerProps {
  userId: string;
  habits: Habit[];
  onUpdate: () => void;
}

export const HabitsTracker = ({ userId, habits, onUpdate }: HabitsTrackerProps) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitDescription, setNewHabitDescription] = useState("");
  const [todayCompletions, setTodayCompletions] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchTodayCompletions();
  }, [userId, habits]);

  const fetchTodayCompletions = async () => {
    if (!userId || habits.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("habit_completions")
        .select("habit_id")
        .eq("user_id", userId)
        .eq("completion_date", today);

      if (error) throw error;

      const completedIds = new Set(data?.map(c => c.habit_id) || []);
      setTodayCompletions(completedIds);
    } catch (error) {
      console.error("Error fetching habit completions:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleHabitCompletion = async (habitId: string) => {
    if (!userId) {
      toast({
        title: "Błąd",
        description: "Musisz być zalogowany.",
        variant: "destructive",
      });
      return;
    }

    const isCompleted = todayCompletions.has(habitId);
    
    try {
      if (isCompleted) {
        // Remove completion
        const { error } = await supabase
          .from("habit_completions")
          .delete()
          .eq("habit_id", habitId)
          .eq("completion_date", today)
          .eq("user_id", userId);

        if (error) throw error;

        setTodayCompletions(prev => {
          const next = new Set(prev);
          next.delete(habitId);
          return next;
        });
      } else {
        // Add completion
        const { error } = await supabase
          .from("habit_completions")
          .insert({
            user_id: userId,
            habit_id: habitId,
            completion_date: today,
          });

        if (error) throw error;

        setTodayCompletions(prev => {
          const next = new Set(prev);
          next.add(habitId);
          return next;
        });

        await logDailyActivity(userId);

        toast({
          title: "Świetna robota! 🎉",
          description: "Nawyk oznaczony jako ukończony na dziś.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleAddHabit = async () => {
    if (!userId) {
      toast({
        title: "Błąd",
        description: "Musisz być zalogowany, aby dodać nawyk.",
        variant: "destructive",
      });
      return;
    }

    if (!newHabitName.trim()) {
      toast({
        title: "Błąd",
        description: "Nazwa nawyku nie może być pusta",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from("user_habits")
        .insert({
          user_id: userId,
          habit_name: newHabitName,
          description: newHabitDescription || null,
        });

      if (error) throw error;

      toast({
        title: "Sukces!",
        description: "Nowy nawyk został dodany.",
      });

      setNewHabitName("");
      setNewHabitDescription("");
      setShowAddForm(false);
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const handleRemoveHabit = async (habitId: string) => {
    try {
      const { error } = await supabase
        .from("user_habits")
        .delete()
        .eq("id", habitId);

      if (error) throw error;

      toast({
        title: "Usunięto",
        description: "Nawyk został usunięty.",
      });

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  const completedCount = habits.filter(h => todayCompletions.has(h.id)).length;
  const totalCount = habits.length;

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader className="p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              Moje nawyki
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-3 w-3" />
              Zaznacz nawyki ukończone dziś
            </CardDescription>
          </div>
          {!showAddForm && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddForm(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Dodaj
            </Button>
          )}
        </div>
        
        {/* Progress indicator */}
        {totalCount > 0 && (
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 bg-secondary rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              {completedCount}/{totalCount}
            </span>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showAddForm && (
          <div className="p-4 border border-border/50 rounded-lg space-y-3 bg-secondary/20">
            <label htmlFor="habit-name" className="sr-only">Nazwa nawyku</label>
            <Input
              id="habit-name"
              placeholder="Nazwa nawyku (np. 'Medytacja poranna')"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
            />
            <label htmlFor="habit-desc" className="sr-only">Opis nawyku (opcjonalnie)</label>
            <Textarea
              id="habit-desc"
              placeholder="Opis (opcjonalnie)"
              value={newHabitDescription}
              onChange={(e) => setNewHabitDescription(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <Button onClick={handleAddHabit} size="sm">
                Zapisz
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setNewHabitName("");
                  setNewHabitDescription("");
                }}
              >
                Anuluj
              </Button>
            </div>
          </div>
        )}

        {habits.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Nie masz jeszcze żadnych nawyków.</p>
            <p className="text-sm">Kliknij "Dodaj", aby rozpocząć!</p>
          </div>
        ) : loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {habits.map((habit) => {
              const isCompleted = todayCompletions.has(habit.id);
              
              return (
                <div
                  key={habit.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isCompleted}
                  aria-label={`${habit.habit_name} — ${isCompleted ? "wykonane dzisiaj" : "oznacz jako wykonane"}`}
                  className={`flex flex-row items-center gap-3 p-3 border rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isCompleted 
                      ? "bg-primary/10 border-primary/30" 
                      : "border-border/50 hover:border-primary/50"
                  }`}
                  onClick={() => toggleHabitCompletion(habit.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleHabitCompletion(habit.id);
                    }
                  }}
                >
                  <Checkbox 
                    checked={isCompleted}
                    onCheckedChange={() => toggleHabitCompletion(habit.id)}
                    className="h-5 w-5 shrink-0 self-center"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={(e) => e.stopPropagation()}
                  />


                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-semibold ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                        {habit.habit_name}
                      </h4>
                      {isCompleted && (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </div>
                    {habit.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{habit.description}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Usuń nawyk ${habit.habit_name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveHabit(habit.id);
                    }}
                    className="shrink-0 h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>

                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

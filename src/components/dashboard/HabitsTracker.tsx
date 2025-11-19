import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();

  const handleAddHabit = async () => {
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
        description: error.message,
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
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-black flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              Moje nawyki
            </CardTitle>
            <CardDescription>
              Nawyki, nad którymi aktualnie pracujesz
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
      </CardHeader>
      <CardContent className="space-y-4">
        {showAddForm && (
          <div className="p-4 border border-border/50 rounded-lg space-y-3">
            <Input
              placeholder="Nazwa nawyku (np. 'Medytacja poranna')"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
            />
            <Textarea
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
        ) : (
          <div className="space-y-2">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-start justify-between p-3 border border-border/50 rounded-lg hover:border-primary/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{habit.habit_name}</h4>
                    {habit.is_active && (
                      <Badge variant="secondary" className="text-xs">
                        Aktywny
                      </Badge>
                    )}
                  </div>
                  {habit.description && (
                    <p className="text-sm text-muted-foreground">{habit.description}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveHabit(habit.id)}
                  className="shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

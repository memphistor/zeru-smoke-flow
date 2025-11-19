import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Trophy } from "lucide-react";

interface StreakCounterProps {
  currentStreak: number;
  longestStreak: number;
}

export const StreakCounter = ({ currentStreak, longestStreak }: StreakCounterProps) => {
  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader className="pb-3">
        <CardDescription className="text-xs uppercase tracking-wide font-semibold">
          Seria dni aktywności
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Flame className={`h-8 w-8 ${currentStreak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
            <div>
              <div className="text-3xl font-black">{currentStreak}</div>
              <div className="text-xs text-muted-foreground">Aktualna seria</div>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-border/50">
            <Trophy className="h-6 w-6 text-primary" />
            <div>
              <div className="text-lg font-bold">{longestStreak}</div>
              <div className="text-xs text-muted-foreground">Najdłuższa seria</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

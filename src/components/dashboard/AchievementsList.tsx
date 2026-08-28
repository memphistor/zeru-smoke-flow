import { Badge } from "@/components/ui/badge";
import { Star, Zap, Crown, Medal } from "lucide-react";

interface Achievement {
  id: string;
  achievement_type: string;
  achievement_name: string;
  description: string | null;
  earned_at: string;
  icon: string | null;
}

interface AchievementsListProps {
  achievements: Achievement[];
  completedModules: number;
  currentStreak: number;
}

const getIconForType = (type: string) => {
  switch (type) {
    case "streak":
      return <Zap className="h-5 w-5 md:h-6 md:w-6 text-orange-500" aria-hidden="true" />;
    case "module":
      return <Star className="h-5 w-5 md:h-6 md:w-6 text-yellow-500" aria-hidden="true" />;
    case "milestone":
      return <Crown className="h-5 w-5 md:h-6 md:w-6 text-purple-500" aria-hidden="true" />;
    default:
      return <Medal className="h-5 w-5 md:h-6 md:w-6 text-primary" aria-hidden="true" />;
  }
};

export const AchievementsList = ({ achievements, completedModules, currentStreak }: AchievementsListProps) => {
  const upcomingAchievements = [
    {
      name: "Pierwszy krok",
      description: "Ukończ 1 moduł",
      progress: completedModules,
      target: 1,
      unlocked: completedModules >= 1,
    },
    {
      name: "Trzy to kompania",
      description: "Ukończ 3 moduły",
      progress: completedModules,
      target: 3,
      unlocked: completedModules >= 3,
    },
    {
      name: "Mistrz kursu",
      description: "Ukończ wszystkie 6 modułów",
      progress: completedModules,
      target: 6,
      unlocked: completedModules >= 6,
    },
    {
      name: "Tydzień mocy",
      description: "Zachowaj 7-dniową serię",
      progress: currentStreak,
      target: 7,
      unlocked: currentStreak >= 7,
    },
    {
      name: "Miesiąc determinacji",
      description: "Zachowaj 30-dniową serię",
      progress: currentStreak,
      target: 30,
      unlocked: currentStreak >= 30,
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Earned Achievements */}
      {achievements.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
            Zdobyte ({achievements.length})
          </h4>
          <div className="space-y-2">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex items-center gap-2 md:gap-3 p-2.5 md:p-3 bg-primary/10 border border-primary/20 rounded-lg"
              >
                {getIconForType(achievement.achievement_type)}
                <div className="flex-1">
                  <h5 className="font-semibold text-sm md:text-base">{achievement.achievement_name}</h5>
                  {achievement.description && (
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs">
                  ✓
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Achievements */}
      <div>
        <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
          Do zdobycia
        </h4>
        <div className="space-y-2">
          {upcomingAchievements.map((achievement, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 md:gap-3 p-2.5 md:p-3 border rounded-lg ${
                achievement.unlocked
                  ? "bg-primary/10 border-primary/20"
                  : "border-border/50"
              }`}
            >
              <div className={achievement.unlocked ? "opacity-100" : "opacity-30"}>
                <Medal className="h-5 w-5 md:h-6 md:w-6 text-primary" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-sm md:text-base">{achievement.name}</h5>
                <p className="text-xs text-muted-foreground mb-1">{achievement.description}</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{
                        width: `${Math.min((achievement.progress / achievement.target) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold">
                    {achievement.progress}/{achievement.target}
                  </span>
                </div>
              </div>
              {achievement.unlocked && (
                <Badge variant="secondary" className="text-xs">
                  ✓
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface HealthTimelineProps {
  daysQuit: number;
  hasPurchase: boolean;
}

const getHealthMilestones = (days: number) => {
  const milestones = [
    {
      days: 0,
      title: "Dzień pierwszy",
      description: "Serce zaczyna bić wolniej, ciśnienie krwi się normalizuje.",
      achieved: days >= 0,
    },
    {
      days: 1,
      title: "Po 24 godzinach",
      description: "Poziom tlenku węgla we krwi wraca do normy. Ryzyko zawału serca zaczyna spadać.",
      achieved: days >= 1,
    },
    {
      days: 3,
      title: "Po 3 dniach",
      description: "Nikotyna jest usuwana z organizmu. Smak i węch zaczynają się poprawiać.",
      achieved: days >= 3,
    },
    {
      days: 7,
      title: "Po tygodniu",
      description: "Krążenie poprawia się, oddychanie staje się łatwiejsze.",
      achieved: days >= 7,
    },
    {
      days: 14,
      title: "Po 2 tygodniach",
      description: "Krążenie krwi znacznie się poprawia. Funkcje płuc zaczynają się regenerować.",
      achieved: days >= 14,
    },
    {
      days: 30,
      title: "Po miesiącu",
      description: "Kaszel i duszności zmniejszają się. Energia wzrasta.",
      achieved: days >= 30,
    },
    {
      days: 90,
      title: "Po 3 miesiącach",
      description: "Funkcje płuc poprawiają się o 30%. Odporność organizmu rośnie.",
      achieved: days >= 90,
    },
    {
      days: 180,
      title: "Po 6 miesiącach",
      description: "Zmniejsza się kaszel i problemy z zatokami. Energia jest na wysokim poziomie.",
      achieved: days >= 180,
    },
    {
      days: 365,
      title: "Po roku",
      description: "Ryzyko choroby wieńcowej spada o połowę w porównaniu do palacza.",
      achieved: days >= 365,
    },
  ];

  return milestones;
};

export const HealthTimeline = ({ daysQuit, hasPurchase }: HealthTimelineProps) => {
  const navigate = useNavigate();
  const milestones = getHealthMilestones(daysQuit);
  const nextMilestone = milestones.find((m) => !m.achieved);

  // If no purchase, show locked state
  if (!hasPurchase) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-black flex items-center gap-2">
            <Heart className="h-6 w-6 text-red-500" />
            Twoja regeneracja zdrowia
          </CardTitle>
          <CardDescription>
            Zmiany zachodzące w Twoim organizmie
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">
              Ta sekcja jest dostępna po zakupie kursu
            </p>
            <Button onClick={() => navigate("/")}>
              Kup kurs ZeroDymu
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-black flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500" />
          Twoja regeneracja zdrowia
        </CardTitle>
        <CardDescription>
          Zmiany zachodzące w Twoim organizmie
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Status */}
        <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="h-5 w-5 text-primary" />
            <span className="font-semibold">Twój aktualny status</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Minęło <span className="font-bold text-primary">{daysQuit} dni</span> od rozpoczęcia kursu
          </p>
          {nextMilestone && (
            <p className="text-sm text-muted-foreground mt-2">
              Następny kamień milowy za{" "}
              <span className="font-bold">{nextMilestone.days - daysQuit} dni</span>
            </p>
          )}
        </div>

        {/* Timeline */}
        <div className="space-y-4">
          <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
            Kamienie milowe
          </h4>
          <div className="relative space-y-4">
            {/* Timeline line */}
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />
            
            {milestones.map((milestone, index) => (
              <div key={index} className="relative pl-8">
                <div
                  className={`absolute left-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    milestone.achieved
                      ? "bg-primary border-primary"
                      : "bg-background border-border"
                  }`}
                >
                  {milestone.achieved && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div
                  className={`p-3 rounded-lg border ${
                    milestone.achieved
                      ? "bg-secondary/20 border-primary/20"
                      : "border-border/50"
                  }`}
                >
                  <h5 className="font-semibold text-sm mb-1">{milestone.title}</h5>
                  <p className="text-xs text-muted-foreground">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

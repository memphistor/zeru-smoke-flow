import { Lightbulb, Target, Sparkles, Clock, Hash } from "lucide-react";
import type { LessonStat } from "@/components/course/LessonStatsChart";

/**
 * „Lekcja w pigułce” — infografika z najważniejszymi informacjami:
 * kluczowa myśl, 3 punkty do zapamiętania, liczby i zadanie na dziś.
 */

export interface NutshellData {
  keyTakeaway: string | null;
  points: string[];
  task: string | null;
  stats: LessonStat[];
  readingMinutes: number;
}

interface Props extends NutshellData {
  title: string;
}

export const LessonInANutshell = ({
  title,
  keyTakeaway,
  points,
  task,
  stats,
  readingMinutes,
}: Props) => {
  if (!keyTakeaway && points.length === 0 && !task) return null;

  return (
    <section
      aria-label="Lekcja w pigułce"
      className="rounded-2xl border border-primary/25 bg-primary/5 p-4 md:p-6 space-y-4 md:space-y-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base md:text-lg font-bold text-foreground">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15"
            aria-hidden="true"
          >
            <Sparkles className="h-4 w-4 text-primary" />
          </span>
          Lekcja w pigułce
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {readingMinutes} min pełnej lekcji
        </span>
      </header>

      <p className="sr-only">Najważniejsze informacje z lekcji {title}.</p>

      {keyTakeaway && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Kluczowa myśl
              </span>
              <p className="text-sm md:text-base font-medium leading-relaxed text-foreground">
                {keyTakeaway}
              </p>
            </div>
          </div>
        </div>
      )}

      {points.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {points.map((point, index) => (
            <li
              key={index}
              className="rounded-xl border border-border bg-background p-3 md:p-4 space-y-2"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-foreground/90">{point}</p>
            </li>
          ))}
        </ul>
      )}

      {stats.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {stats.slice(0, 4).map((stat, index) => (
            <li
              key={index}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-background px-3 py-1.5 text-xs md:text-sm font-semibold text-foreground"
            >
              <Hash className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {stat.label}
            </li>
          ))}
        </ul>
      )}

      {task && (
        <div className="rounded-xl border border-primary/30 bg-background p-4">
          <div className="flex items-start gap-3">
            <Target className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Zrób to dziś
              </span>
              <p className="text-sm md:text-base leading-relaxed text-foreground/90">{task}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Sparkles } from "lucide-react";

export interface LessonStat {
  /** Pełne wyrażenie z treści, np. „3-5 dni”. */
  label: string;
  /** Wartość liczbowa użyta do długości słupka. */
  value: number;
  /** Jednostka, np. „dni”. */
  unit: string;
  /** Zdanie z lekcji, z którego pochodzi liczba (tooltip). */
  context: string;
  /** Znormalizowana długość słupka (0-100) w obrębie tej samej jednostki. */
  scale: number;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const stat = payload[0].payload as LessonStat;
  return (
    <div className="max-w-[16rem] rounded-lg border border-border bg-background p-3 shadow-md">
      <p className="text-sm font-semibold text-foreground">{stat.label}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stat.context}</p>
    </div>
  );
};

export const LessonStatsChart = ({ stats }: { stats: LessonStat[] }) => {
  if (stats.length < 2) return null;

  return (
    <section
      aria-label="Ta lekcja w liczbach — wykres interaktywny"
      className="rounded-xl border border-primary/20 bg-primary/5 p-4"
    >
      <div className="flex items-center gap-2 text-xs md:text-sm font-medium text-muted-foreground mb-1">
        <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
        Ta lekcja w liczbach
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Najedź na słupek (lub dotknij go), aby zobaczyć kontekst danej liczby.
      </p>

      <div className="h-[180px] w-full" role="img" aria-label="Wykres słupkowy kluczowych liczb z lekcji">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 8 }}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              type="category"
              dataKey="label"
              width={96}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip cursor={{ fill: "hsl(var(--muted) / 0.4)" }} content={<CustomTooltip />} />
            <Bar dataKey="scale" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
              {stats.map((stat) => (
                <Cell key={stat.label} fill="hsl(var(--primary))" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Dostępna alternatywa tekstowa dla czytników ekranu */}
      <ul className="sr-only">
        {stats.map((stat) => (
          <li key={`sr-${stat.label}`}>
            {stat.label}: {stat.context}
          </li>
        ))}
      </ul>
    </section>
  );
};

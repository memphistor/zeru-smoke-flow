import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface CigaretteChartProps {
  userId: string;
  refreshTrigger?: number;
}

interface ChartDataPoint {
  date: string;
  displayDate: string;
  cigarettes: number;
}

export const CigaretteChart = ({ userId, refreshTrigger }: CigaretteChartProps) => {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      fetchChartData();
    }
  }, [userId, refreshTrigger]);

  const fetchChartData = async () => {
    setLoading(true);
    try {
      // Get last 30 days of data
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const dateStr = thirtyDaysAgo.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("cigarette_logs")
        .select("log_date, cigarettes_smoked")
        .eq("user_id", userId)
        .gte("log_date", dateStr)
        .order("log_date", { ascending: true });

      if (error) throw error;

      const formattedData: ChartDataPoint[] = (data || []).map((log) => ({
        date: log.log_date,
        displayDate: new Date(log.log_date).toLocaleDateString("pl-PL", {
          day: "numeric",
          month: "short",
        }),
        cigarettes: log.cigarettes_smoked,
      }));

      setChartData(formattedData);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
            <TrendingDown className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            Historia palenia
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0">
          <div className="h-64 flex items-center justify-center">
            <span className="text-muted-foreground">Ładowanie...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
            <TrendingDown className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            Historia palenia
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0">
          <div className="h-64 flex flex-col items-center justify-center gap-3 text-center" role="alert">
            <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
            <p className="text-sm text-muted-foreground max-w-xs">{error}</p>
            <Button size="sm" variant="outline" onClick={fetchChartData}>
              Spróbuj ponownie
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }


  if (chartData.length === 0) {
    return (
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
            <TrendingDown className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            Historia palenia
          </CardTitle>
          <CardDescription>Wykres Twoich postępów</CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0">
          <div className="h-64 flex flex-col items-center justify-center text-center">
            <TrendingDown className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">Brak danych do wyświetlenia</p>
            <p className="text-sm text-muted-foreground/70">
              Zacznij rejestrować liczbę papierosów, aby zobaczyć wykres
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 shadow-lg">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
          <TrendingDown className="h-5 w-5 md:h-6 md:w-6 text-primary" />
          Historia palenia
        </CardTitle>
        <CardDescription>Wykres z ostatnich 30 dni</CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
                formatter={(value: number) => [`${value} szt.`, "Papierosy"]}
              />
              <Line
                type="monotone"
                dataKey="cigarettes"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface Module {
  id: string;
  module_number: number;
  title: string;
  description: string | null;
}

export const ModuleUnlockStatus = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [daysSincePurchase, setDaysSincePurchase] = useState<number>(-1);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get days since purchase
        const { data: purchaseData } = await supabase
          .from("purchases")
          .select("purchased_at")
          .eq("status", "completed")
          .order("purchased_at", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (purchaseData) {
          const purchaseDate = new Date(purchaseData.purchased_at);
          const now = new Date();
          const diffTime = Math.abs(now.getTime() - purchaseDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setDaysSincePurchase(diffDays);
        }

        // Fetch all modules (only accessible ones will be returned due to RLS)
        const { data: modulesData, error } = await supabase
          .from("course_modules")
          .select("*")
          .order("module_number", { ascending: true });

        if (error) throw error;
        setModules(modulesData || []);
      } catch (error) {
        console.error("Error fetching module data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground">Ładowanie modułów...</p>
      </Card>
    );
  }

  if (daysSincePurchase === -1) {
    return (
      <Card className="p-8 text-center">
        <Lock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-2xl font-bold mb-2">Brak dostępu do kursu</h3>
        <p className="text-muted-foreground mb-6">
          Musisz kupić kurs, aby uzyskać dostęp do modułów
        </p>
        <Button onClick={() => navigate("/")}>Kup kurs za 97 zł</Button>
      </Card>
    );
  }

  // Total modules expected (6 modules in the course)
  const totalModules = 6;
  const allModules = Array.from({ length: totalModules }, (_, i) => {
    const moduleNum = i + 1;
    const module = modules.find(m => m.module_number === moduleNum);
    return {
      module_number: moduleNum,
      title: module?.title || `Moduł ${moduleNum}`,
      description: module?.description || null,
      id: module?.id || null,
      isUnlocked: daysSincePurchase >= moduleNum,
      isAccessible: !!module,
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-primary/10 border-2 border-primary rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">
              Dzień {daysSincePurchase} kursu
            </h3>
            <p className="text-muted-foreground">
              Odblokowane: {modules.length} z {totalModules} modułów
            </p>
          </div>
          <Clock className="w-12 h-12 text-primary" />
        </div>
        <div className="mt-4">
          <div className="flex gap-2">
            {allModules.map((m) => (
              <div
                key={m.module_number}
                className={`h-2 flex-1 rounded-full ${
                  m.isUnlocked ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {allModules.map((module) => (
          <Card
            key={module.module_number}
            className={`p-6 transition-all ${
              module.isAccessible
                ? "hover:border-primary cursor-pointer"
                : "opacity-60"
            }`}
            onClick={() => {
              if (module.isAccessible && module.id) {
                navigate(`/course/module/${module.module_number}`);
              }
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold">
                    Moduł {module.module_number}: {module.title}
                  </h3>
                  {module.isUnlocked && module.isAccessible ? (
                    <Badge className="bg-primary">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Odblokowany
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Lock className="w-3 h-3 mr-1" />
                      {module.isUnlocked
                        ? `Za ${module.module_number - daysSincePurchase} dni`
                        : "Zablokowany"}
                    </Badge>
                  )}
                </div>
                {module.description && (
                  <p className="text-muted-foreground">{module.description}</p>
                )}
              </div>
              {module.isAccessible ? (
                <CheckCircle className="w-8 h-8 text-primary flex-shrink-0" />
              ) : (
                <Lock className="w-8 h-8 text-muted-foreground flex-shrink-0" />
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6 bg-accent">
        <h4 className="font-bold mb-2">Jak to działa?</h4>
        <p className="text-sm text-muted-foreground">
          Każdy moduł jest automatycznie odblokowywany dzień po dniu od momentu
          zakupu kursu. To pozwala Ci na stopniowe przyswajanie wiedzy i
          wdrażanie metody małych kroków w praktyce.
        </p>
      </Card>
    </div>
  );
};

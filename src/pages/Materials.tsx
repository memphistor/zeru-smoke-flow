import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  BookOpen, 
  Video, 
  Headphones,
  FileSpreadsheet,
  ExternalLink,
  Lock
} from "lucide-react";

interface Material {
  id: string;
  title: string;
  description: string;
  type: "pdf" | "video" | "audio" | "worksheet" | "link";
  url?: string;
  isLocked: boolean;
  category: string;
}

const Materials = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [hasPurchase, setHasPurchase] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      // Check if user has completed purchase
      const { data: purchases } = await supabase
        .from("purchases")
        .select("id")
        .eq("user_id", session.user.id)
        .eq("status", "completed")
        .limit(1);

      setHasPurchase(purchases && purchases.length > 0);
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  const materials: Material[] = [
    {
      id: "1",
      title: "Dziennik rzucającego palenie",
      description: "Codzienny tracker do zapisywania postępów, emocji i wyzwań. Wydrukuj i używaj przez cały kurs.",
      type: "pdf",
      category: "Worksheety",
      isLocked: false
    },
    {
      id: "2",
      title: "Arkusz Ikigai",
      description: "Interaktywny arkusz do odkrywania swojego Ikigai - głębszego celu życiowego, który pomoże Ci w rzucaniu palenia.",
      type: "worksheet",
      category: "Worksheety",
      isLocked: false
    },
    {
      id: "3",
      title: "Plan awaryjny na głód nikotynowy",
      description: "Lista 20 sprawdzonych technik na momenty silnego głodu nikotynowego. Trzymaj przy sobie!",
      type: "pdf",
      category: "Materiały pomocnicze",
      isLocked: false
    },
    {
      id: "4",
      title: "Medytacja oddechowa (10 min)",
      description: "Prowadzona medytacja skupiona na oddechu, idealna na momenty stresu i głodu nikotynowego.",
      type: "audio",
      category: "Audio",
      isLocked: !hasPurchase
    },
    {
      id: "5",
      title: "Wizualizacja sukcesu (15 min)",
      description: "Prowadzona wizualizacja Twojego życia bez papierosów. Słuchaj codziennie rano.",
      type: "audio",
      category: "Audio",
      isLocked: !hasPurchase
    },
    {
      id: "6",
      title: "Kalkulator oszczędności",
      description: "Arkusz Excel do obliczania ile pieniędzy oszczędzasz nie paląc. Motywacja finansowa!",
      type: "worksheet",
      category: "Narzędzia",
      isLocked: false
    },
    {
      id: "7",
      title: "Lista zdrowych nawyków zastępczych",
      description: "50 zdrowych nawyków, które możesz wprowadzić zamiast sięgania po papierosa.",
      type: "pdf",
      category: "Materiały pomocnicze",
      isLocked: false
    },
    {
      id: "8",
      title: "Webinar: Q&A z ekspertem",
      description: "Nagranie webinaru z psychologiem specjalizującym się w uzależnieniach.",
      type: "video",
      category: "Video",
      isLocked: !hasPurchase
    },
    {
      id: "9",
      title: "Poradnik dla bliskich",
      description: "Materiał do przekazania rodzinie i znajomym - jak wspierać osobę rzucającą palenie.",
      type: "pdf",
      category: "Materiały pomocnicze",
      isLocked: false
    },
    {
      id: "10",
      title: "Rekomendowane aplikacje",
      description: "Lista sprawdzonych aplikacji mobilnych wspierających proces rzucania palenia.",
      type: "link",
      category: "Zasoby zewnętrzne",
      isLocked: false
    }
  ];

  const getTypeIcon = (type: Material["type"]) => {
    switch (type) {
      case "pdf":
        return FileText;
      case "video":
        return Video;
      case "audio":
        return Headphones;
      case "worksheet":
        return FileSpreadsheet;
      case "link":
        return ExternalLink;
      default:
        return FileText;
    }
  };

  const getTypeLabel = (type: Material["type"]) => {
    switch (type) {
      case "pdf":
        return "PDF";
      case "video":
        return "Video";
      case "audio":
        return "Audio";
      case "worksheet":
        return "Arkusz";
      case "link":
        return "Link";
      default:
        return type;
    }
  };

  const categories = [...new Set(materials.map(m => m.category))];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-lg md:text-xl font-semibold text-foreground">Dodatkowe materiały</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-5xl">
        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 mb-3 md:mb-4">
            <BookOpen className="h-6 w-6 md:h-8 md:w-8 text-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 md:mb-4">Materiały dodatkowe</h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            Pobierz worksheety, słuchaj medytacji i korzystaj z dodatkowych zasobów wspierających Twoją drogę do wolności od nałogu.
          </p>
        </div>

        {!hasPurchase && (
          <Card className="mb-6 md:mb-8 border-primary/20 bg-primary/5">
            <CardContent className="py-3 md:py-4 px-4">
              <div className="flex items-center gap-3">
                <Lock className="h-4 w-4 md:h-5 md:w-5 text-primary flex-shrink-0" />
                <p className="text-xs md:text-sm text-foreground">
                  Niektóre materiały są dostępne tylko dla kursantów. 
                  <Button variant="link" className="px-1 h-auto text-xs md:text-sm" onClick={() => navigate("/")}>
                    Kup kurs
                  </Button>
                  aby odblokować wszystkie zasoby.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Materials by Category */}
        {categories.map((category) => (
          <section key={category} className="mb-8 md:mb-10">
            <h3 className="text-base md:text-lg font-semibold text-foreground mb-3 md:mb-4">{category}</h3>
            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
              {materials
                .filter((m) => m.category === category)
                .map((material) => {
                  const TypeIcon = getTypeIcon(material.type);
                  return (
                    <Card 
                      key={material.id} 
                      className={`bg-card border-border/50 transition-all ${
                        material.isLocked ? "opacity-60" : "hover:border-primary/30 hover:shadow-md"
                      }`}
                    >
                      <CardHeader className="pb-2 md:pb-3 p-4 md:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className={`p-1.5 md:p-2 rounded-lg ${material.isLocked ? "bg-muted" : "bg-primary/10"}`}>
                              {material.isLocked ? (
                                <Lock className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                              ) : (
                                <TypeIcon className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                              )}
                            </div>
                            <div>
                              <CardTitle className="text-sm md:text-base">{material.title}</CardTitle>
                              <Badge variant="secondary" className="mt-1 text-xs">
                                {getTypeLabel(material.type)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 md:p-6 pt-0">
                        <CardDescription className="mb-3 md:mb-4 text-xs md:text-sm">{material.description}</CardDescription>
                        <Button 
                          variant={material.isLocked ? "secondary" : "outline"} 
                          size="sm" 
                          className="w-full gap-2 text-xs md:text-sm h-9 md:h-10"
                          disabled={material.isLocked}
                        >
                          {material.isLocked ? (
                            <>
                              <Lock className="h-3.5 w-3.5 md:h-4 md:w-4" />
                              Tylko dla kursantów
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5 md:h-4 md:w-4" />
                              Pobierz
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
};

export default Materials;

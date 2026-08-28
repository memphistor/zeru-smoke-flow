import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Download, CheckCircle2, ArrowRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ebookCover from "@/assets/ebook-cover.jpg";

const EbookDownload = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Track download page view in Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'ebook_download_page_view', {
        'event_category': 'engagement',
        'event_label': 'Ebook Download Page'
      });
    }
  }, []);

  const handleDownload = () => {
    // Track actual download in Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'file_download', {
        'event_category': 'conversion',
        'event_label': 'Ebook PDF',
        'value': 1
      });
    }
    
    // TODO: Replace with actual file URL from storage bucket
    // For now, just show a toast
    alert("Link do pobrania zostanie wysłany na Twój email. Aby dodać plik PDF do storage, wgraj go w Cloud → Storage → ebooks bucket.");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors">
            ZeroDymu
          </button>
          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => navigate("/blog")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </button>
            <Button onClick={() => navigate("/dashboard")} variant="ghost" size="sm" className="gap-2">
              <User className="h-4 w-4" />
              Panel użytkownika
            </Button>
            <Button onClick={() => navigate("/")} size="sm">Kurs główny</Button>
          </nav>
        </div>
      </header>

      <section className="py-24">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">Gratulacje!</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Twój darmowy ebook jest gotowy do pobrania. To pierwszy krok w Twojej drodze do wolności od dymu.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div>
              <img 
                src={ebookCover} 
                alt="Okładka ebooka" 
                className="w-full rounded-lg shadow-premium-lg"
              />
            </div>
            
            <div>
              <h2 className="text-3xl font-bold mb-6">
                5 Kluczowych Kroków do Rzucenia Palenia
              </h2>
              <ul className="space-y-4 mb-8">
                {[
                  "32 strony praktycznej wiedzy",
                  "Sprawdzone metody bez siły woli",
                  "Plan na pierwsze 30 dni",
                  "Format PDF - czytaj na dowolnym urządzeniu",
                  "Bez limitu czasowego - Twój na zawsze"
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button 
                onClick={handleDownload}
                size="lg" 
                className="w-full h-14 font-bold gap-2 shadow-premium-lg"
              >
                <Download className="w-5 h-5" />
                Pobierz ebooka (PDF)
              </Button>
              
              <p className="text-sm text-muted-foreground text-center mt-4">
                Link do pobrania został również wysłany na Twój email
              </p>
            </div>
          </div>

          <Card className="p-12 bg-primary/5 border-primary/20">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">
                Gotowy na pełną transformację?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Ten ebook to dopiero początek. Kurs ZeroDymu to kompletny 90-dniowy program z:
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-10">
              {[
                "6 modułów wideo z pełną wiedzą",
                "Quizy sprawdzające postępy",
                "Tracking palonych papierosów",
                "Kalkulator oszczędności",
                "Monitorowanie zdrowia",
                "Wsparcie społeczności",
                "Lifetime dostęp do materiałów",
                "30-dniowa gwarancja zwrotu"
              ].map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                onClick={() => navigate("/")}
                size="lg" 
                className="h-14 px-10 font-bold shadow-premium-lg gap-2"
              >
                Zobacz pełny kurs (97 zł)
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button 
                onClick={() => navigate("/blog")}
                variant="outline"
                size="lg" 
                className="h-14 px-10 font-bold"
              >
                Przeczytaj więcej na blogu
              </Button>
            </div>
          </Card>

          <div className="mt-16 text-center">
            <h3 className="text-2xl font-bold mb-6">Masz pytania?</h3>
            <p className="text-muted-foreground mb-6">
              Jeśli potrzebujesz pomocy lub chcesz dowiedzieć się więcej o naszym kursie, skontaktuj się z nami:
            </p>
            <Button 
              variant="outline" 
              onClick={() => window.location.href = 'mailto:kontakt@zerodymu.pl'}
            >
              kontakt@zerodymu.pl
            </Button>
          </div>
        </div>
      </section>

      <footer className="py-16 border-t border-border bg-gray-50">
        <div className="container mx-auto px-6 text-center">
          <div className="text-2xl font-bold mb-6">ZeroDymu</div>
          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground mb-4">
            <button onClick={() => navigate("/")} className="hover:text-foreground transition-colors">
              Strona główna
            </button>
            <button onClick={() => navigate("/darmowy-ebook")} className="hover:text-foreground transition-colors">
              Darmowy ebook
            </button>
            <button onClick={() => navigate("/blog")} className="hover:text-foreground transition-colors">
              Blog
            </button>
          </div>
          <p className="text-sm text-muted-foreground mt-6">© 2024 ZeroDymu. Wszystkie prawa zastrzeżone.</p>
        </div>
      </footer>
    </div>
  );
};

export default EbookDownload;
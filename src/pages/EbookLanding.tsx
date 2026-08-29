import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Download, Lock, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import ebookCover from "@/assets/ebook-cover.jpg";

import { prefersReducedMotion, isMobileViewport } from "@/lib/motion";
import { trackFormSubmit } from "@/lib/analytics";
import { useCourseAccess } from "@/hooks/useCourseAccess";

gsap.registerPlugin(ScrollTrigger);

const formSchema = z.object({
  full_name: z.string().trim().min(2, "Imię musi mieć co najmniej 2 znaki").max(100, "Imię nie może przekraczać 100 znaków"),
  email: z.string().trim().email("Nieprawidłowy adres email").max(255, "Email nie może przekraczać 255 znaków"),
});

const EbookLanding = () => {
  const gradientRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { hasAccess } = useCourseAccess();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mobile = isMobileViewport();

    const ctx = gsap.context(() => {
      if (gradientRef.current && !mobile) {
        gsap.to(gradientRef.current, { backgroundPosition: "200% 50%", duration: 20, repeat: -1, ease: "none" });
      }
      document.querySelectorAll(".reveal-section").forEach((section) => {
        gsap.fromTo(section, { opacity: 0, y: mobile ? 12 : 30 }, { opacity: 1, y: 0, duration: mobile ? 0.4 : 0.8, ease: "power2.out", force3D: true, scrollTrigger: { trigger: section, start: "top 85%", once: true } });
      });
      document.querySelectorAll(".card-reveal").forEach((card, i) => {
        gsap.fromTo(card, { opacity: 0, y: mobile ? 8 : 20 }, { opacity: 1, y: 0, duration: mobile ? 0.35 : 0.6, delay: mobile ? 0 : i * 0.1, ease: "power2.out", force3D: true, scrollTrigger: { trigger: card, start: "top 90%", once: true } });
      });
    });
    
    // Cleanup to prevent memory leaks
    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validated = formSchema.parse({ full_name: fullName, email });
      setIsSubmitting(true);

      const { error } = await supabase.from("ebook_downloads").insert({
        email: validated.email,
        full_name: validated.full_name,
      });

      if (error) throw error;

      trackFormSubmit("ebook_lead", "success");

      toast.success("Świetnie! Przekierowuję Cię do ebooka...");
      setTimeout(() => navigate("/ebook/pobierz"), 1500);
    } catch (err) {
      trackFormSubmit("ebook_lead", "error");
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      } else {
        toast.error("Wystąpił błąd. Spróbuj ponownie.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-xl md:text-2xl font-bold cursor-pointer hover:text-primary transition-colors">
            ZeroDymu
          </button>
          <nav className="flex items-center gap-2 md:gap-8">
            <button onClick={() => navigate("/blog")} className="hidden md:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </button>
            <Button onClick={() => navigate("/dashboard")} variant="ghost" size="sm" className="gap-2 p-2 md:px-4">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Panel użytkownika</span>
            </Button>
            <Button onClick={() => navigate("/")} size="sm" className="text-xs md:text-sm px-3 md:px-4">
              <span className="hidden sm:inline">Kurs główny</span>
              <span className="sm:hidden">Kurs</span>
            </Button>
          </nav>
        </div>
      </header>

      <section className="relative min-h-[70vh] md:min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div ref={gradientRef} className="absolute inset-0 bg-gradient-subtle opacity-50" style={{ backgroundSize: "200% 200%", backgroundPosition: "0% 50%" }} />
        <div className="container mx-auto px-4 relative z-10 max-w-6xl py-10 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="text-center md:text-left">
              <div className="inline-block px-3 md:px-4 py-1.5 md:py-2 bg-primary/10 text-primary rounded-full text-xs md:text-sm font-bold mb-4 md:mb-6 uppercase tracking-wider">
                Darmowy ebook
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-black mb-4 md:mb-6 tracking-tight leading-[0.95]">
                5 Kluczowych Kroków do Rzucenia Palenia
              </h1>
              <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-8 font-medium px-2 md:px-0">
                Odkryj sprawdzone metody, które pomogły tysiącom osób uwolnić się od nałogu. Bez gum, plastrów i siły woli.
              </p>
              <div className="space-y-3 md:space-y-4 mb-6 md:mb-8 text-left max-w-md mx-auto md:mx-0">
                {[
                  "Zrozum psychologię nałogu nikotynowego",
                  "Poznaj metodę małych kroków (Kaizen)",
                  "Odkryj swoje głębokie \"dlaczego\"",
                  "Naucz się radzić z głodem nikotynowym",
                  "Strategia na pierwsze 30 dni bez papierosów"
                ].map((benefit) => (
                  <div key={benefit} className="flex items-start gap-3">
                    <Check className="w-5 h-5 md:w-6 md:h-6 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm md:text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
              {!hasAccess && (
                <Button onClick={() => navigate("/#purchase")} size="lg" className="h-12 md:h-14 px-6 md:px-10 font-bold shadow-premium-lg text-sm md:text-base mb-8 md:mb-10">
                  Zobacz kurs główny
                </Button>
              )}
            </div>
            
            <div className="card-reveal">
              <Card className="p-5 md:p-8 bg-card shadow-premium-lg">
                <div className="mb-6 md:mb-8">
                  <img 
                    src={ebookCover} 
                    alt="Okładka ebooka - Przewodnik po rzucaniu palenia" 
                    className="w-full rounded-lg shadow-premium-lg"
                  />
                </div>
                
                <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-center">Pobierz za darmo</h3>
                <p className="text-sm md:text-base text-muted-foreground text-center mb-4 md:mb-6">
                  Podaj swój email, a ebook trafi do Ciebie natychmiast.
                </p>
                
                <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-xs md:text-sm font-medium mb-1.5 md:mb-2">
                      Imię
                    </label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Jan Kowalski"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      maxLength={100}
                      className="h-10 md:h-12"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-xs md:text-sm font-medium mb-1.5 md:mb-2">
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="jan@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      maxLength={255}
                      className="h-10 md:h-12"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full h-10 md:h-12 font-bold gap-2 text-sm md:text-base" 
                    disabled={isSubmitting}
                  >
                    <Download className="w-4 h-4 md:w-5 md:h-5" />
                    {isSubmitting ? "Wysyłanie..." : "Pobierz darmowego ebooka"}
                  </Button>
                  
                  <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-muted-foreground pt-2">
                    <Lock className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    <span>Twoje dane są bezpieczne. Nie spamujemy.</span>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-24 bg-gray-50 reveal-section">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 md:mb-8 tracking-tight">Co znajdziesz w ebooku?</h2>
          <p className="text-base md:text-xl text-muted-foreground mb-8 md:mb-16">32 strony konkretnej wiedzy, bez wody.</p>
          
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
            {[
              {
                title: "Rozdział 1",
                subtitle: "Psychologia nałogu",
                description: "Dlaczego plastry i gumy nie działają? Poznaj prawdziwe źródło uzależnienia."
              },
              {
                title: "Rozdział 2",
                subtitle: "Metoda Kaizen",
                description: "Jak małe kroki prowadzą do wielkich zmian. System zamiast siły woli."
              },
              {
                title: "Rozdział 3",
                subtitle: "Pierwsze 30 dni",
                description: "Kompletny plan działania na pierwszy miesiąc. Dzień po dniu."
              }
            ].map((chapter, i) => (
              <Card key={i} className="card-reveal p-5 md:p-8 text-left bg-background hover:border-primary hover:shadow-premium-lg transition-all">
                <div className="text-primary font-black text-xl md:text-3xl mb-2">{chapter.title}</div>
                <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3">{chapter.subtitle}</h3>
                <p className="text-sm md:text-base text-muted-foreground">{chapter.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {!hasAccess && (
        <section className="py-12 md:py-24 reveal-section">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="bg-primary/5 rounded-xl md:rounded-2xl p-6 md:p-12 text-center border border-primary/20">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 md:mb-6 tracking-tight">
                Chcesz pełen program?
              </h2>
              <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto px-2">
                Ten ebook to dopiero początek. Kurs ZeroDymu to kompletny, 90-dniowy program z quizami, śledzeniem postępów i wsparciem społeczności.
              </p>
              <Button onClick={() => navigate("/#purchase")} size="lg" className="h-12 md:h-14 px-6 md:px-10 font-bold shadow-premium-lg text-sm md:text-base">
                Zobacz kurs główny
              </Button>
            </div>
          </div>
        </section>
      )}


      <section className="py-12 md:py-24 bg-gray-50 reveal-section">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-8 md:mb-16 text-center tracking-tight">Zaufali nam</h2>
          
          <div className="space-y-4 md:space-y-8">
            {[
              {
                name: "Katarzyna M.",
                result: "3 miesiące bez dymu",
                quote: "Ten ebook otworzył mi oczy. Nigdy nie rozumiałam, dlaczego ciągle wracam do papierosów. Teraz wiem.",
                img: 47
              },
              {
                name: "Piotr K.",
                result: "6 miesięcy wolności",
                quote: "Przeczytałem ebook w weekend, zapisałem się na kurs w poniedziałek. Najlepsza decyzja w życiu.",
                img: 52
              }
            ].map((testimonial, i) => (
              <Card key={i} className="card-reveal p-4 md:p-8 bg-background">
                <div className="flex items-start gap-4 md:gap-6">
                  <img 
                    src={`https://i.pravatar.cc/80?img=${testimonial.img}`} 
                    alt={testimonial.name}
                    loading="lazy"
                    decoding="async"
                    width={64}
                    height={64}
                    className="w-12 h-12 md:w-16 md:h-16 rounded-full flex-shrink-0"
                  />
                  <div>
                    <div className="font-bold text-base md:text-lg mb-1">{testimonial.name}</div>
                    <div className="text-primary text-xs md:text-sm font-semibold mb-2 md:mb-3">{testimonial.result}</div>
                    <blockquote className="text-sm md:text-base text-muted-foreground italic">"{testimonial.quote}"</blockquote>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-10 md:py-16 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <div className="text-xl md:text-2xl font-bold mb-4 md:mb-6">ZeroDymu</div>
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-xs md:text-sm text-muted-foreground mb-4">
            <button onClick={() => navigate("/")} className="hover:text-foreground transition-colors">
              Strona główna
            </button>
            <button onClick={() => navigate("/blog")} className="hover:text-foreground transition-colors">
              Blog
            </button>
            <button onClick={() => navigate("/dashboard")} className="hover:text-foreground transition-colors">
              Panel użytkownika
            </button>
          </div>
          <div className="flex items-center justify-center gap-2 md:gap-4 text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span className="text-xs md:text-sm">Płatność przez Stripe • 14-dniowa gwarancja zwrotu pieniędzy</span>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground mt-4 md:mt-6">© 2024 ZeroDymu. Wszystkie prawa zastrzeżone.</p>
        </div>
      </footer>
    </div>
  );
};

export default EbookLanding;
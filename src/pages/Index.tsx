import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ZapOff, RefreshCw, AlertTriangle, TrendingUp, Compass, Workflow, Check, X, Play, ShieldCheck, Instagram, Facebook, User, Menu, X as CloseIcon, ArrowRight, Frown, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ExitIntentPopup from "@/components/ExitIntentPopup";
import CountdownTimer from "@/components/CountdownTimer";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import TrustBadges from "@/components/TrustBadges";
import ThemeToggle from "@/components/ThemeToggle";
import SalesSection from "@/components/SalesSection";
import SecurityCertificates from "@/components/SecurityCertificates";
import heroVideoAsset from "@/assets/hero-video.mp4.asset.json";
const heroVideo = (heroVideoAsset as { url: string }).url;
import { trackCtaClick, trackNavClick } from "@/lib/analytics";
import { useScrollDepth } from "@/hooks/useScrollDepth";
import { scrollToId, scrollBehavior } from "@/lib/motion";


const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      setTimeout(() => scrollToId(id), 100);
    }
  }, []);


  const handleCheckout = async (source = "unknown") => {
    trackCtaClick(source, "kup_kurs");
    try {
      setIsLoading(true);

      
      // Guest checkout - no login required
      const { data, error } = await supabase.functions.invoke("create-payment");
      
      if (error) throw error;

      if (!data?.url) {
        throw new Error("Brak adresu płatności. Spróbuj ponownie.");
      }

      // Use assign() to ensure navigation happens (better compatibility)
      window.location.assign(data.url);
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Błąd płatności",
        description: "Nie udało się utworzyć sesji płatności. Spróbuj ponownie.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useScrollDepth();

  const scrollTo = (id: string, source = "cta") => {
    trackNavClick(id, source);
    scrollToId(id);
  };


  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto px-3 xs:px-4 md:px-6 py-2 md:py-3 flex items-center justify-between">
          <button onClick={()=>window.scrollTo({top:0,behavior:scrollBehavior()})} className="text-lg xs:text-xl md:text-2xl font-bold cursor-pointer hover:text-primary transition-colors" aria-label="ZeroDymu - przewiń na górę">ZeroDymu</button>
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
            {[['for-you','Metoda'],['modules','Moduły'],['testimonials','Opinie'],['faq','FAQ']].map(([id,name])=><button key={id} onClick={()=>scrollTo(id,"header_nav")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{name}</button>)}
            <button onClick={()=>navigate("/blog")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Blog</button>
            <button onClick={()=>navigate("/darmowy-ebook")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Darmowy ebook</button>
            <ThemeToggle />
            <Button onClick={()=>navigate("/dashboard")} variant="ghost" size="sm" className="gap-2">
              <User className="h-4 w-4" />
              Panel użytkownika
            </Button>
            <Button onClick={()=>handleCheckout("header_desktop")} disabled={isLoading} size="sm" className="bg-primary hover:bg-primary/90 shadow-md">
              {isLoading ? "Ładowanie..." : "🔥 Kup teraz"}
            </Button>
          </nav>
          <div className="flex lg:hidden items-center gap-1.5 xs:gap-2">
            <ThemeToggle />
            <Button onClick={()=>handleCheckout("header_mobile")} disabled={isLoading} size="sm" className="bg-primary hover:bg-primary/90 text-[11px] xs:text-xs px-2.5 xs:px-3 h-8 shadow-md active:scale-[0.98] transition-transform">
              {isLoading ? "..." : "🔥 Kup"}
            </Button>
            <Button onClick={()=>navigate("/dashboard")} variant="ghost" size="sm" className="p-2 h-10 w-10">
              <User className="h-5 w-5" />
            </Button>
            <Button onClick={()=>setMobileMenuOpen(!mobileMenuOpen)} variant="ghost" size="sm" className="p-2 h-10 w-10">
              {mobileMenuOpen ? <CloseIcon className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-lg">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {[['for-you','Metoda'],['modules','Moduły'],['testimonials','Opinie'],['faq','FAQ']].map(([id,name])=>
                <button 
                  key={id} 
                  onClick={()=>{scrollTo(id,"mobile_menu");setMobileMenuOpen(false);}} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 text-left"
                >
                  {name}
                </button>
              )}
              <button onClick={()=>{navigate("/blog");setMobileMenuOpen(false);}} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 text-left">Blog</button>
              <button onClick={()=>{navigate("/darmowy-ebook");setMobileMenuOpen(false);}} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2 text-left">Darmowy ebook</button>
                <Button onClick={()=>{handleCheckout("mobile_menu");setMobileMenuOpen(false);}} disabled={isLoading} size="sm" className="w-full mt-2">
                  {isLoading ? "Ładowanie..." : "🔥 Kup teraz"}
               </Button>
            </nav>
          </div>
        )}
      </header>

      <section className="relative min-h-[85vh] xs:min-h-[80vh] md:min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-subtle opacity-50" style={{backgroundSize:"200% 200%",backgroundPosition:"0% 50%"}}/>
        <div className="container mx-auto px-4 md:px-6 text-center relative z-10 max-w-5xl py-10 xs:py-12 md:py-20">
          <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black mb-4 md:mb-8 tracking-tight leading-[0.95] text-balance">System, nie siła woli.</h1>
          <p className="text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground mb-6 xs:mb-8 md:mb-12 max-w-3xl mx-auto font-medium px-1">Opanuj metodę kaizen i ikigai, by rzucić palenie metodą małych kroków. Bez wstrząsów, bez powrotu do nałogu.</p>
          <Button onClick={()=>handleCheckout("hero")} disabled={isLoading} size="lg" className="h-11 xs:h-12 md:h-14 px-5 xs:px-6 md:px-10 font-bold shadow-premium-lg text-sm md:text-base active:scale-[0.98] transition-transform">
            {isLoading ? "Przygotowywanie płatności..." : "Kup teraz"}
          </Button>
          <div className="mt-10 xs:mt-12 md:mt-20 max-w-4xl mx-auto">
            <div className="relative aspect-video bg-accent border rounded-xl md:rounded-2xl overflow-hidden shadow-premium-lg">
              <video
                src={heroVideo}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="absolute inset-0 w-full h-full object-cover"
                aria-label="Wideo prezentujące wolność od palenia"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="for-you" className="py-12 md:py-28 bg-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <p className="text-center text-xs md:text-sm font-semibold text-primary mb-3 md:mb-4 uppercase tracking-wider">Rozpoznajesz się?</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-center mb-8 md:mb-16 tracking-tight">ZeroDymu jest dla Ciebie, jeśli...</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
            {[
              { emoji: "😤", text: "Próbowałeś rzucić wiele razy, ale zawsze wracasz do nałogu" },
              { emoji: "💪", text: "Jesteś zmęczony poleganiem na 'silnej woli', która zawsze się kończy" },
              { emoji: "💸", text: "Wydajesz fortunę na papierosy i wiesz, że to bez sensu" },
              { emoji: "😰", text: "Boisz się o swoje zdrowie, ale nie wiesz jak zacząć" },
              { emoji: "🔄", text: "Wypróbowałeś plastry, gumy, e-papierosy – nic nie działa na stałe" },
              { emoji: "🎯", text: "Szukasz systemu, a nie kolejnego 'cudownego rozwiązania'" }
            ].map(({ emoji, text }) => (
              <div key={text} className="flex items-start gap-3 p-4 bg-background rounded-lg md:rounded-xl md:border md:hover:border-primary md:hover:shadow-lg transition-colors">
                <span className="text-2xl md:text-3xl flex-shrink-0">{emoji}</span>
                <p className="text-sm md:text-base font-medium text-foreground">{text}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm md:text-lg text-muted-foreground mt-6 md:mt-12 max-w-2xl mx-auto">
            Jeśli zaznaczyłeś choćby jeden punkt – <span className="font-bold text-foreground">jesteś we właściwym miejscu.</span>
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 md:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <p className="text-center text-xs md:text-sm font-semibold text-primary mb-3 md:mb-4 uppercase tracking-wider">Prosty proces</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-center mb-4 md:mb-6 tracking-tight">Jak to działa?</h2>
          <p className="text-center text-sm md:text-lg text-muted-foreground mb-8 md:mb-16 max-w-2xl mx-auto">Cztery proste kroki do życia bez dymu.</p>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {[
              { step: "1", title: "Kup kurs", desc: "Jednorazowa płatność 97 zł.", icon: "💳" },
              { step: "2", title: "Zacznij od modułu 1", desc: "10-15 minut dziennie.", icon: "📚" },
              { step: "3", title: "Stosuj system", desc: "Małe kroki, bez stresu.", icon: "⚙️" },
              { step: "4", title: "Wolność", desc: "Po 60-90 dniach jesteś niepalącym.", icon: "🎉" }
            ].map(({ step, title, desc, icon }) => (
              <div key={step} className="relative">
                <div className="bg-card md:border rounded-lg md:rounded-xl p-4 md:p-8 h-full md:hover:border-primary transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3 mb-2 md:mb-4">
                    <span className="text-2xl md:text-4xl">{icon}</span>
                    <span className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-wider">Krok {step}</span>
                  </div>
                  <h3 className="text-sm md:text-xl font-bold mb-1 md:mb-3">{title}</h3>
                  <p className="text-xs md:text-base text-muted-foreground">{desc}</p>
                </div>
                {parseInt(step) < 4 && (
                  <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 text-primary z-10" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before vs After Section */}
      <section className="py-12 md:py-28 bg-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <p className="text-center text-xs md:text-sm font-semibold text-primary mb-3 md:mb-4 uppercase tracking-wider">Transformacja</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-center mb-8 md:mb-16 tracking-tight">Przed vs Po</h2>
          
          <div className="grid md:grid-cols-2 gap-4 md:gap-8">
            {/* Before */}
            <div className="bg-background rounded-lg md:rounded-2xl p-5 md:p-10 border border-destructive/20 relative">
              <div className="absolute top-3 right-3 md:top-6 md:right-6 bg-destructive/10 text-destructive text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase">Przed</div>
              <div className="flex items-center gap-3 mb-4 md:mb-8">
                <div className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <Frown className="w-5 h-5 md:w-8 md:h-8 text-destructive" />
                </div>
                <h3 className="text-lg md:text-2xl font-bold text-destructive">Życie z nałogiem</h3>
              </div>
              <ul className="space-y-2 md:space-y-4">
                {[
                  "Ciągły kaszel i duszność",
                  "450+ zł miesięcznie w dymie",
                  "Smród papierosów w ubraniach",
                  "Strach o zdrowie",
                  "Uzależnienie od przerw",
                  "Wstyd przed rodziną"
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <X className="w-4 h-4 md:w-5 md:h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-xs md:text-base text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* After */}
            <div className="bg-background rounded-lg md:rounded-2xl p-5 md:p-10 border border-primary/30 relative">
              <div className="absolute top-3 right-3 md:top-6 md:right-6 bg-primary/10 text-primary text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase">Po</div>
              <div className="flex items-center gap-3 mb-4 md:mb-8">
                <div className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Smile className="w-5 h-5 md:w-8 md:h-8 text-primary" />
                </div>
                <h3 className="text-lg md:text-2xl font-bold text-primary">Życie bez dymu</h3>
              </div>
              <ul className="space-y-2 md:space-y-4">
                {[
                  "Pełne płuca i energia",
                  "5 400+ zł oszczędności rocznie",
                  "Świeży oddech",
                  "Spokój ducha",
                  "Wolność od nałogu 24/7",
                  "Duma i szacunek najbliższych"
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 md:w-5 md:h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-xs md:text-base text-foreground font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 md:mt-12 text-center">
            <p className="text-sm md:text-lg text-muted-foreground mb-3">
              <span className="font-bold text-foreground">Która wersja siebie</span> chcesz być za 90 dni?
            </p>
            <Button onClick={()=>scrollTo("purchase","which_version_section")} size="lg" className="h-11 md:h-14 px-6 md:px-10 font-bold text-sm md:text-base">
              Wybieram wolność
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-7xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-8 md:mb-20 tracking-tight">Liczby nie kłamią.</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-8">{[{I:TrendingUp,n:"12 847",d:"Osób uwolnionych"},{I:ShieldCheck,n:"94%",d:"Wskaźnik sukcesu"},{I:TrendingUp,n:"€4 380",d:"Oszczędność rocznie"},{I:Compass,n:"30 dni",d:"Do efektów"}].map(({I,n,d})=><Card key={d} className="p-4 md:p-10 text-center bg-card md:hover:border-primary md:hover:shadow-lg transition-colors"><I className="w-6 h-6 md:w-12 md:h-12 text-primary mx-auto mb-2 md:mb-6"/><div className="text-xl sm:text-2xl md:text-5xl font-black mb-1 md:mb-3">{n}</div><p className="text-muted-foreground text-[10px] sm:text-xs md:text-lg">{d}</p></Card>)}</div></div></section>

      <section className="py-12 md:py-32 bg-secondary"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Ile kosztuje Cię palenie?</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-8 md:mb-20 max-w-3xl mx-auto">Nie tylko pieniądze. To inwestycja w Twoje zdrowie.</p><div className="grid md:grid-cols-2 gap-4 md:gap-12"><Card className="p-5 md:p-12 bg-background"><h3 className="text-lg md:text-3xl font-bold mb-4 md:mb-8">Koszt finansowy</h3><div className="space-y-3 md:space-y-6">{[["1 miesiąc","365 zł","Paczka dziennie"],["1 rok","4 380 zł","52 kartony"],["5 lat","21 900 zł","Nowy samochód"],["10 lat","43 800 zł","Wkład własny"]].map(([t,c,d])=><div key={t} className="flex items-center justify-between border-b pb-2 md:pb-4"><div><div className="font-bold text-xs md:text-lg">{t}</div><div className="text-[10px] md:text-sm text-muted-foreground">{d}</div></div><div className="text-base md:text-2xl font-black text-primary">{c}</div></div>)}</div></Card><Card className="p-5 md:p-12 bg-background"><h3 className="text-lg md:text-3xl font-bold mb-4 md:mb-8">Koszt zdrowotny</h3><div className="space-y-3 md:space-y-6">{[["Ryzyko raka płuc","20x wyższe","Palaczy vs. niepalących"],["Choroby serca","+50%","Ryzyko zawału"],["Długość życia","-10 lat","Statystyczna strata"],["Jakość życia","Spadek","Duszność, zmęczenie"]].map(([t,c,d])=><div key={t} className="border-b pb-2 md:pb-4"><div className="font-bold text-xs md:text-lg mb-1">{t}</div><div className="text-base md:text-2xl font-black text-primary mb-0.5">{c}</div><div className="text-[10px] md:text-sm text-muted-foreground">{d}</div></div>)}</div></Card></div><div className="mt-8 md:mt-16 text-center"><p className="text-sm md:text-2xl font-bold mb-3 md:mb-6">ZeroDymu kosztuje mniej niż <span className="text-primary">3 paczki</span>.</p></div></div></section>

      <section id="method" className="py-12 md:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-6 md:mb-20 tracking-tight">Dlaczego 'silna wola' zawodzi?</h2>
          <div className="grid grid-cols-3 gap-2 md:gap-8">
            {[{I:ZapOff,t:"Plastry i gumy",d:"Objaw, nie przyczyna."},{I:RefreshCw,t:"E-papierosy",d:"Zamiana nałogu."},{I:AlertTriangle,t:"'Z dnia na dzień'",d:"Zasób, który się kończy."}].map(({I,t,d})=><Card key={t} className="p-3 md:p-10 md:hover:border-primary transition-colors"><I className="w-6 h-6 md:w-12 md:h-12 text-primary mb-2 md:mb-6"/><h3 className="text-xs md:text-2xl font-bold mb-1 md:mb-4">{t}</h3><p className="text-muted-foreground text-[10px] md:text-lg">{d}</p></Card>)}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-32 bg-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">ZeroDymu to system.</h2>
          <p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20 max-w-3xl mx-auto">Trzy filary zmiany podejścia.</p>
          <div className="grid grid-cols-3 gap-2 md:gap-8">
            {[{I:TrendingUp,t:"Kaizen",s:"Małe kroki",d:"Dekonstrukcja nałogu."},{I:Compass,t:"Ikigai",s:"Twój cel",d:"Powód do życia bez dymu."},{I:Workflow,t:"Nawyki",s:"System",d:"Środowisko wspierające."}].map(({I,t,s,d})=><Card key={t} className="p-3 md:p-12 md:hover:border-primary transition-colors bg-background"><I className="w-6 h-6 md:w-14 md:h-14 text-primary mb-2 md:mb-8"/><h3 className="text-xs md:text-3xl font-bold mb-1 md:mb-6">{t}</h3><p className="text-[10px] md:text-lg font-semibold mb-0.5 md:mb-4 text-primary">{s}</p><p className="text-muted-foreground text-[10px] md:text-lg hidden md:block">{d}</p></Card>)}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-6 md:mb-20 tracking-tight">Czym różni się ZeroDymu?</h2><div className="overflow-x-auto -mx-4 px-4"><table className="w-full border-collapse min-w-[500px]"><thead><tr className="border-b-2 border-primary"><th className="p-2 md:p-6 text-left font-bold text-[10px] md:text-lg">Aspekt</th><th className="p-2 md:p-6 text-center font-bold text-[10px] md:text-lg bg-primary/5">ZeroDymu</th><th className="p-2 md:p-6 text-center font-bold text-[10px] md:text-lg text-muted-foreground">Plastry</th><th className="p-2 md:p-6 text-center font-bold text-[10px] md:text-lg text-muted-foreground">E-pap</th><th className="p-2 md:p-6 text-center font-bold text-[10px] md:text-lg text-muted-foreground">Wola</th></tr></thead><tbody>{[["Przyczyna","✓","✗","✗","✗"],["Trwałość","∞","~","~","✗"],["Nowy nałóg","Nie","Tak","Tak","Nie"],["Skuteczność","94%","23%","18%","5%"]].map(([asp,...vals],i)=><tr key={i} className="border-b"><td className="p-2 md:p-6 font-semibold text-[10px] md:text-base">{asp}</td><td className="p-2 md:p-6 text-center bg-primary/5"><span className="font-bold text-[10px] md:text-base text-primary">{vals[0]}</span></td>{vals.slice(1).map((v,j)=><td key={j} className="p-2 md:p-6 text-center text-muted-foreground text-[10px] md:text-base">{v}</td>)}</tr>)}</tbody></table></div></div></section>

      <section id="modules" className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-4xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Co znajdziesz w środku?</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20">Kompletny program krok po kroku.</p><Accordion type="single" collapsible className="space-y-2 md:space-y-4">{[["De-konstrukcja nałogu","Poznasz mechanizmy uzależnienia."],["Fundamenty Kaizen","Dziel wielką zmianę na mikro-kroki."],["Odkrywanie Ikigai","Zdefiniuj swoje \"dlaczego\"."],["Inżynieria Nawyków","Stwórz środowisko i rutyny."],["Radzenie sobie z głodem","Techniki na chwile kryzysu."],["Życie po ZeroDymu","Strategia długoterminowa."]].map(([t,d],i)=><AccordionItem key={i} value={`m${i}`} className="border rounded-lg px-3 md:px-8 bg-card"><AccordionTrigger className="text-sm md:text-xl font-bold hover:no-underline py-3 md:py-6 text-left">Moduł {i+1}: {t}</AccordionTrigger><AccordionContent className="text-xs md:text-lg text-muted-foreground pb-3 md:pb-6">{d}</AccordionContent></AccordionItem>)}</Accordion></div></section>

      <section className="py-12 md:py-32 bg-secondary"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Twoja transformacja</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20 max-w-3xl mx-auto">Każdy etap jest zaplanowany.</p><div className="relative"><div className="absolute left-3 md:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary to-transparent hidden md:block"/><div className="space-y-3 md:space-y-12">{[["Dzień 1-7","Fundament","Zrozumiesz mechanizmy nałogu."],["Dzień 8-14","Pierwsze kroki","Wprowadzisz mały krok Kaizen."],["Dzień 15-30","Momentum","Budujesz nowe nawyki."],["Dzień 31-60","Ikigai","Wypełniasz pustkę celem."],["Dzień 61-90","Wolność","Ciało i umysł są wolne."],["Po 90 dniach","Nowe życie","Jesteś niepalącym."]].map(([time,title,desc],i)=><div key={i} className="flex gap-3 md:gap-8 items-start"><div className="hidden md:flex w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary flex-shrink-0 items-center justify-center text-white font-black text-lg md:text-xl relative z-10">{i+1}</div><Card className="flex-1 p-4 md:p-10 bg-background"><div className="text-[10px] md:text-sm font-bold text-primary mb-0.5 md:mb-2 uppercase tracking-wider">{time}</div><h3 className="text-sm md:text-2xl font-bold mb-1 md:mb-4">{title}</h3><p className="text-muted-foreground text-xs md:text-lg">{desc}</p></Card></div>)}</div></div></div></section>

      <section className="py-12 md:py-32 bg-secondary"><div className="container mx-auto px-4 md:px-6 text-center max-w-3xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black mb-4 md:mb-6 tracking-tight">Gotowy na życie bez dymu?</h2><p className="text-sm md:text-xl text-muted-foreground mb-5 md:mb-10">30 dni na przetestowanie kursu bez ryzyka.</p><Button onClick={()=>scrollTo("purchase","ready_section")} size="lg" className="h-11 md:h-14 px-6 md:px-10 font-bold text-sm md:text-base">Dołącz za 97 zł</Button></div></section>

      <section className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Historie sukcesu</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20">Osoby, które przeszły transformację.</p><div className="space-y-4 md:space-y-16">{[[45,"Anna K., 34 lata","15 lat palenia","5 mies. bez dymu","Próbowałam WSZYSTKIEGO. ZeroDymu był inny od pierwszego dnia. Metoda małych kroków to jedyna rzecz, która zadziałała.","2 190 zł oszczędzone"],[12,"Tomasz W., 41 lat","20 lat palenia","Rok bez dymu","Myślałem, że już zawsze będę palić. ZeroDymu to był game changer. Dziś minął rok. ROK.","6 570 zł oszczędzone"],[33,"Marek J., 29 lat","8 lat palenia","8 mies. bez dymu","Nie muszę być gotowy – muszę mieć SYSTEM. To działa. Wolność.","4 800 zł oszczędzone"]].map(([img,name,background,result,story,benefits],i)=><Card key={i} className="p-4 md:p-12 bg-card"><div className="flex flex-col md:flex-row gap-3 md:gap-8"><img src={`https://i.pravatar.cc/200?img=${img}`} alt={name as string} className="w-16 h-16 md:w-32 md:h-32 rounded-full mx-auto md:mx-0 flex-shrink-0"/><div className="flex-1 text-center md:text-left"><div className="mb-2 md:mb-4"><div className="text-base md:text-2xl font-bold mb-0.5">{name}</div><div className="text-primary font-semibold text-xs md:text-base">{result}</div><div className="text-[10px] md:text-sm text-muted-foreground">{background}</div></div><blockquote className="text-sm md:text-xl leading-relaxed mb-3 md:mb-6 border-l-2 md:border-l-4 border-primary pl-3 md:pl-6 italic text-left">"{story}"</blockquote><div className="bg-secondary p-2 md:p-6 rounded-lg text-xs md:text-sm text-muted-foreground">{benefits}</div></div></div></Card>)}</div></div></section>

      <section id="testimonials" className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-7xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Nie wierz nam na słowo.</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20">Co mówią absolwenci.</p><div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">{[[12,"Marek J.","8 mies.","Jedyna metoda, która zadziałała."],[45,"Anna K.","5 mies.","Małe kroki zmieniły wszystko."],[33,"Tomasz W.","rok","Najlepsza inwestycja w siebie."]].map(([img,n,t,q])=><Card key={n} className="p-4 md:p-10 bg-card"><div className="flex items-center gap-3 mb-3 md:mb-6"><img src={`https://i.pravatar.cc/150?img=${img}`} alt={n as string} className="w-10 h-10 md:w-16 md:h-16 rounded-full"/><div><div className="font-bold text-sm md:text-lg">{n}</div><div className="text-[10px] md:text-sm text-primary font-semibold">Nie palę od {t}</div></div></div><p className="text-sm md:text-2xl font-medium">"{q}"</p></Card>)}</div></div></section>

      <section className="py-12 md:py-32 bg-secondary"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Poparte nauką</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20 max-w-3xl mx-auto">Metodologia oparta na badaniach.</p><div className="grid md:grid-cols-2 gap-4 md:gap-12">{[["Kaizen","Stanford University","Małe zmiany mają 300% wyższą skuteczność."],["Ikigai","Okinawa Research","Cel życiowy zmniejsza siłę nałogu."],["Nawyki","MIT, Charles Duhigg","System zamiast siły woli."],["Neuroplastyczność","Dr. Dispenza","Mózg zmienia się w 60-90 dni."]].map(([title,sources,desc])=><Card key={title} className="p-4 md:p-10 bg-background"><h3 className="text-sm md:text-2xl font-bold mb-1 md:mb-3">{title}</h3><p className="text-[10px] md:text-sm text-primary font-semibold mb-2 md:mb-4">{sources}</p><p className="text-muted-foreground text-xs md:text-base">{desc}</p></Card>)}</div></div></section>

      <section className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-5xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Co otrzymujesz?</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20">Kompletny ekosystem transformacji.</p><div className="space-y-2 md:space-y-6">{[["6 modułów wideo","4+ godziny szczegółowego programu"],["Arkusze ćwiczeń PDF","Interaktywne materiały"],["Tracker 90 dni","System śledzenia postępów"],["Społeczność","Wsparcie i motywacja"],["Gwarancja 30 dni","Zwrot bez pytań"]].map(([title,desc])=><Card key={title} className="p-3 md:p-8 bg-card"><div className="flex items-start gap-3 md:gap-6"><Check className="w-5 h-5 md:w-8 md:h-8 text-primary flex-shrink-0"/><div><h3 className="text-sm md:text-xl font-bold">{title}</h3><p className="text-muted-foreground text-xs md:text-base">{desc}</p></div></div></Card>)}</div><div className="mt-8 md:mt-16 text-center"><p className="text-sm md:text-2xl font-bold mb-1 md:mb-4">Wartość: <span className="line-through text-muted-foreground">997 zł</span></p><p className="text-xl md:text-4xl font-black text-primary">Twoja cena: 97 zł</p></div></div></section>

      <section className="py-12 md:py-32 bg-secondary"><div className="container mx-auto px-4 md:px-6 max-w-6xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Dlaczego teraz?</h2><p className="text-center text-sm md:text-xl text-muted-foreground mb-6 md:mb-20 max-w-3xl mx-auto">Każdy dzień palenia to 15-20 zł wyrzucone.</p><div className="grid grid-cols-3 gap-2 md:gap-8">{[["Limitowana oferta","97 zł zamiast 197 zł"],["Dziś, nie jutro","78% wyższy sukces"],["Zero ryzyka","30-dniowa gwarancja"]].map(([title,desc])=><Card key={title} className="p-3 md:p-10 bg-background"><h3 className="text-xs md:text-2xl font-bold mb-1 md:mb-4">{title}</h3><p className="text-muted-foreground text-[10px] md:text-lg">{desc}</p></Card>)}</div></div></section>

      <section id="faq" className="py-12 md:py-32"><div className="container mx-auto px-4 md:px-6 max-w-4xl"><h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-4 md:mb-8 tracking-tight">Pytania i odpowiedzi</h2><Accordion type="single" collapsible className="space-y-2 md:space-y-4">{[["Co jeśli nie mam czasu?","10-15 minut dziennie wystarczy."],["Skąd mam wiedzieć, że zadziała?","30-dniowa gwarancja. 94% sukcesu."],["Czy płatność jest bezpieczna?","Stripe – jak Apple, Amazon."],["Na jak długo dostęp?","Dożywotni, plus aktualizacje."],["Czy to działa dla każdego?","Wymaga 10-15 min dziennie konsekwentnie."]].map(([q,a],i)=><AccordionItem key={i} value={`f${i}`} className="border rounded-lg px-3 md:px-8 bg-card"><AccordionTrigger className="text-sm md:text-xl font-bold hover:no-underline py-3 md:py-6 text-left">{q}</AccordionTrigger><AccordionContent className="text-xs md:text-lg text-muted-foreground pb-3 md:pb-6">{a}</AccordionContent></AccordionItem>)}</Accordion></div></section>

      {/* Guarantee Section */}
      <section className="py-16 md:py-28 bg-primary/5 reveal-section">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 md:w-28 md:h-28 rounded-full bg-primary/10 mb-6 md:mb-10">
            <ShieldCheck className="w-10 h-10 md:w-14 md:h-14 text-primary" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 md:mb-6 tracking-tight">
            30-dniowa gwarancja satysfakcji
          </h2>
          <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-10 max-w-2xl mx-auto">
            Przetestuj ZeroDymu przez pełne 30 dni. Jeśli z <span className="font-bold text-foreground">jakiegokolwiek powodu</span> uznasz, że to nie dla Ciebie – wystarczy jeden email. Zwracamy 100% pieniędzy, bez zadawania pytań.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 md:gap-6 max-w-3xl mx-auto">
            {[
              { icon: "✅", title: "Zero ryzyka", desc: "Nie ryzykujesz niczego" },
              { icon: "💸", title: "Pełny zwrot", desc: "100% kwoty w ciągu 24h" },
              { icon: "🤝", title: "Bez pytań", desc: "Jeden email wystarczy" }
            ].map(({ icon, title, desc }) => (
              <div key={title} className="p-4 md:p-6 bg-background rounded-xl border">
                <span className="text-2xl md:text-3xl mb-2 block">{icon}</span>
                <h3 className="font-bold text-sm md:text-lg mb-1">{title}</h3>
                <p className="text-xs md:text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Urgency Section with Countdown */}
      <section className="py-12 md:py-20 bg-destructive/5 border-y-2 border-destructive/20 reveal-section">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <div className="inline-block px-4 py-2 bg-destructive/10 rounded-full mb-4 md:mb-6">
            <span className="text-destructive font-bold text-sm md:text-base">⏰ Oferta limitowana czasowo</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 md:mb-6 tracking-tight">
            Cena 97 zł tylko do końca tego miesiąca
          </h2>
          <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto">
            Potem wracamy do standardowej ceny <span className="font-bold line-through">197 zł</span>. Oszczędź 100 zł i zacznij swoją transformację już dziś.
          </p>
          
          {/* Countdown Timer */}
          <div className="mb-8 md:mb-10">
            <p className="text-sm md:text-base text-muted-foreground mb-4">Promocja kończy się za:</p>
            <CountdownTimer />
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              onClick={()=>scrollTo("purchase","promo_section")} 
              size="lg" 
              className="h-12 md:h-14 px-8 md:px-12 font-bold shadow-premium-lg text-sm md:text-base w-full sm:w-auto"
            >
              🔥 Skorzystaj z promocji teraz
            </Button>
            <p className="text-xs md:text-sm text-muted-foreground">
              Już <span className="font-bold text-foreground">847 osób</span> dołączyło w tym miesiącu
            </p>
          </div>
          
          {/* Trust Badges */}
          <div className="mt-6 md:mt-8">
            <TrustBadges />
          </div>
        </div>
      </section>

      {/* Additional Sales Sections */}
      <SalesSection onCheckout={()=>handleCheckout("sales_section")} isLoading={isLoading} />

      {/* Security Certificates Section */}
      <section className="py-12 md:py-28 bg-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <SecurityCertificates />
        </div>
      </section>

      <section id="purchase" className="py-12 md:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-center mb-6 md:mb-20 tracking-tight">Odzyskaj wolność.</h2>
          <Card className="p-5 md:p-12 bg-card">
            <div className="grid md:grid-cols-2 gap-6 md:gap-12">
              <div>
                <h3 className="text-lg md:text-3xl font-bold mb-3 md:mb-8">Co otrzymujesz:</h3>
                <ul className="space-y-2 md:space-y-6">
                  {["Dożywotni dostęp","Przyszłe aktualizacje","Społeczność","Arkusze PDF","30-dniowa gwarancja"].map(t=>
                    <li key={t} className="flex items-start gap-2 md:gap-4">
                      <Check className="w-4 h-4 md:w-6 md:h-6 text-primary flex-shrink-0 mt-0.5"/>
                      <span className="text-sm md:text-lg">{t}</span>
                    </li>
                  )}
                </ul>
              </div>
              <div>
                <div className="mb-4 md:mb-8">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-2xl md:text-5xl font-black">97 zł</span>
                    <span className="text-base md:text-2xl text-muted-foreground line-through">197 zł</span>
                  </div>
                  <p className="text-[10px] md:text-sm text-primary font-semibold">Oszczędzasz 100 zł</p>
                </div>
                <div className="space-y-3 md:space-y-6">
                  <Button 
                    onClick={()=>handleCheckout("purchase_section")} 
                    disabled={isLoading}
                    size="lg" 
                    className="w-full h-11 md:h-14 font-bold text-sm md:text-base"
                  >
                    {isLoading ? "Ładowanie..." : "Kupuję (97 zł)"}
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-[10px] md:text-sm text-muted-foreground">
                    <ShieldCheck className="w-3 h-3 md:w-5 md:h-5 text-primary"/>
                    <span>Bezpieczna płatność. 30-dniowa gwarancja.</span>
                  </div>
                  <TrustBadges className="mb-2" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <footer className="py-10 md:py-16 border-t"><div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6"><div className="text-xs md:text-sm text-muted-foreground text-center md:text-left">© 2024 ZeroDymu. Wszystkie prawa zastrzeżone.</div><div className="flex gap-4 md:gap-6"><a href="#" className="text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors">Regulamin</a><a href="#" className="text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors">Polityka Prywatności</a></div><div className="flex gap-4"><Instagram className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/><Facebook className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/></div></div></footer>

      {/* Spacer so the sticky mobile CTA never covers footer content */}
      <div className="h-24 lg:hidden" aria-hidden="true" />

      <StickyMobileCTA onClick={()=>handleCheckout("sticky_mobile")} isLoading={isLoading} />
      <ExitIntentPopup onCheckout={()=>handleCheckout("exit_intent_popup")} />

    </div>
  );
};

export default Index;

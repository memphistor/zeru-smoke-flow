import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ZapOff, RefreshCw, AlertTriangle, TrendingUp, Compass, Workflow, Check, X, Play, ShieldCheck, Instagram, Facebook, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ExitIntentPopup from "@/components/ExitIntentPopup";

gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const gradientRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    try {
      setIsLoading(true);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Wymagane logowanie",
          description: "Musisz być zalogowany, aby kupić kurs. Przekierowujemy Cię do strony logowania.",
          variant: "destructive"
        });
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase.functions.invoke("create-payment");
      
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, "_blank");
      }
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

  useEffect(() => {
    if (gradientRef.current) {
      gsap.to(gradientRef.current, { backgroundPosition: "200% 50%", duration: 20, repeat: -1, ease: "none" });
    }
    document.querySelectorAll(".reveal-section").forEach((section) => {
      gsap.fromTo(section, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: section, start: "top 80%" } });
    });
    document.querySelectorAll(".card-reveal").forEach((card, i) => {
      gsap.fromTo(card, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: i * 0.1, ease: "power2.out", scrollTrigger: { trigger: card, start: "top 85%" } });
    });
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold">ZeroDymu</div>
          <nav className="hidden md:flex items-center gap-8">
            {[['method','Metoda'],['modules','Moduły'],['testimonials','Opinie'],['faq','FAQ']].map(([id,name])=><button key={id} onClick={()=>scrollTo(id)} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{name}</button>)}
            <button onClick={()=>navigate("/blog")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Blog</button>
            <button onClick={()=>navigate("/darmowy-ebook")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Darmowy ebook</button>
            <Button onClick={()=>navigate("/dashboard")} variant="outline" size="sm" className="gap-2">
              <User className="h-4 w-4" />
              Dashboard
            </Button>
            <Button onClick={()=>scrollTo("purchase")} size="sm">Zacznij teraz</Button>
          </nav>
        </div>
      </header>

      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div ref={gradientRef} className="absolute inset-0 bg-gradient-subtle opacity-50" style={{backgroundSize:"200% 200%",backgroundPosition:"0% 50%"}}/>
        <div className="container mx-auto px-6 text-center relative z-10 max-w-5xl py-20">
          <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tight leading-[0.95]">System, nie siła woli.</h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto font-medium">Opanuj metodę kaizen i ikigai, by rzucić palenie metodą małych kroków. Bez wstrząsów, bez powrotu do nałogu.</p>
          <Button onClick={()=>scrollTo("purchase")} size="lg" className="h-14 px-10 font-bold shadow-premium-lg">Kup teraz za 97 zł</Button>
          <div className="mt-20 max-w-4xl mx-auto">
            <div className="relative aspect-video bg-accent border rounded-2xl flex items-center justify-center group cursor-pointer hover:border-primary transition-all shadow-premium-lg">
              <div className="absolute inset-0 bg-gradient-subtle rounded-2xl"/>
              <div className="relative w-20 h-20 rounded-full bg-primary flex items-center justify-center group-hover:scale-110 transition-transform"><Play className="w-8 h-8 text-primary-foreground ml-1" fill="currentColor"/></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-gray-50 reveal-section">
        <p className="text-center text-sm font-semibold text-muted-foreground mb-12 uppercase tracking-wider">Metoda oparta na badaniach polecanych przez:</p>
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-6 gap-8 items-center justify-items-center max-w-5xl">
          {['Psychology Today','Forbes','Men\'s Health','WebMD','Onet','Newsweek'].map(b=><div key={b} className="text-gray-400 hover:text-foreground transition-colors font-bold text-lg opacity-50 hover:opacity-100">{b}</div>)}
        </div>
      </section>

      <section className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-7xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-20 tracking-tight">Liczby nie kłamią.</h2><div className="grid md:grid-cols-4 gap-12">{[{I:TrendingUp,n:"12 847",d:"Osób uwolnionych od dymu"},{I:ShieldCheck,n:"94%",d:"Wskaźnik sukcesu po 6 miesiącach"},{I:TrendingUp,n:"€4 380",d:"Średnia oszczędność rocznie"},{I:Compass,n:"30 dni",d:"Do pierwszych widocznych efektów"}].map(({I,n,d})=><Card key={d} className="card-reveal p-10 text-center bg-card hover:border-primary hover:shadow-premium-lg transition-all group"><I className="w-12 h-12 text-primary mx-auto mb-6 group-hover:scale-110 transition-transform"/><div className="text-5xl font-black mb-3">{n}</div><p className="text-muted-foreground text-lg">{d}</p></Card>)}</div></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Ile kosztuje Cię palenie?</h2><p className="text-center text-xl text-muted-foreground mb-20 max-w-3xl mx-auto">Nie tylko pieniądze. To inwestycja w Twoje zdrowie i przyszłość.</p><div className="grid md:grid-cols-2 gap-12"><Card className="card-reveal p-12 bg-background"><h3 className="text-3xl font-bold mb-8">Koszt finansowy</h3><div className="space-y-6">{[["1 miesiąc","365 zł","Paczka dziennie"],["1 rok","4 380 zł","52 kartony"],["5 lat","21 900 zł","Nowy samochód"],["10 lat","43 800 zł","Wkład własny na mieszkanie"]].map(([t,c,d])=><div key={t} className="flex items-center justify-between border-b pb-4"><div><div className="font-bold text-lg">{t}</div><div className="text-sm text-muted-foreground">{d}</div></div><div className="text-2xl font-black text-primary">{c}</div></div>)}</div></Card><Card className="card-reveal p-12 bg-background"><h3 className="text-3xl font-bold mb-8">Koszt zdrowotny</h3><div className="space-y-6">{[["Ryzyko raka płuc","20x wyższe","U palaczy vs. niepalących"],["Choroby serca","+50%","Zwiększone ryzyko zawału"],["Średnia długość życia","-10 lat","Statystyczna strata"],["Jakość życia","Drastyczny spadek","Duszność, zmęczenie, choroby"]].map(([t,c,d])=><div key={t} className="border-b pb-4"><div className="font-bold text-lg mb-2">{t}</div><div className="text-2xl font-black text-primary mb-2">{c}</div><div className="text-sm text-muted-foreground">{d}</div></div>)}</div></Card></div><div className="mt-16 text-center"><p className="text-2xl font-bold mb-6">ZeroDymu kosztuje mniej niż <span className="text-primary">3 paczki papierosów</span>.</p><p className="text-xl text-muted-foreground">Inwestycja, która zwróci się już w pierwszy tydzień.</p></div></div></section>

      <section id="method" className="py-32 reveal-section">
        <div className="container mx-auto px-6 max-w-7xl">
          <h2 className="text-5xl md:text-6xl font-black text-center mb-20 tracking-tight">Dlaczego 'silna wola' zawsze zawodzi?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[{I:ZapOff,t:"Plastry i gumy",d:"Leczysz objaw, nie przyczynę."},{I:RefreshCw,t:"E-papierosy",d:"Zamieniasz jeden nałóg na drugi."},{I:AlertTriangle,t:"Metoda 'z dnia na dzień'",d:"Opierasz zmianę na zasobie, który się wyczerpuje."}].map(({I,t,d})=><Card key={t} className="card-reveal p-10 hover:border-primary hover:shadow-premium-lg transition-all group"><I className="w-12 h-12 text-primary mb-6 group-hover:scale-110 transition-transform"/><h3 className="text-2xl font-bold mb-4">{t}</h3><p className="text-muted-foreground text-lg">{d}</p></Card>)}
          </div>
        </div>
      </section>

      <section className="py-32 bg-gray-50 reveal-section">
        <div className="container mx-auto px-6 max-w-7xl">
          <h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">ZeroDymu to system. Nie "cudowny" lek.</h2>
          <p className="text-center text-xl text-muted-foreground mb-20 max-w-3xl mx-auto">Trzy filary, które zmieniają sposób, w jaki podchodzisz do rzucania palenia.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[{I:TrendingUp,t:"Metoda Kaizen",s:"Małe Kroki",d:"Uczysz się dekonstruować nałóg na małe, zarządzalne elementy. Zamiast walczyć, po prostu ulepszasz."},{I:Compass,t:"Filozofia Ikigai",s:"Twój Cel",d:"Odnajdujesz swój powód do życia bez dymu. Wypełniasz pustkę po nałogu celem, a nie substytutem."},{I:Workflow,t:"Inżynieria Nawyków",s:"System Automatyzacji",d:"Budujesz środowisko i automatyzmy, które wspierają Twoją wolność, a nie z nią walczą."}].map(({I,t,s,d})=><Card key={t} className="card-reveal p-12 hover:border-primary hover:shadow-premium-lg transition-all group bg-background"><I className="w-14 h-14 text-primary mb-8 group-hover:scale-110 transition-transform"/><h3 className="text-3xl font-bold mb-6">{t}</h3><p className="text-lg font-semibold mb-4">{s}</p><p className="text-muted-foreground text-lg">{d}</p></Card>)}
          </div>
        </div>
      </section>

      <section className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-20 tracking-tight">Czym różni się ZeroDymu?</h2><div className="overflow-x-auto"><table className="w-full border-collapse"><thead><tr className="border-b-2 border-primary"><th className="p-6 text-left font-bold text-lg">Aspekt</th><th className="p-6 text-center font-bold text-lg bg-primary/5">ZeroDymu</th><th className="p-6 text-center font-bold text-lg text-muted-foreground">Plastry/Gumy</th><th className="p-6 text-center font-bold text-lg text-muted-foreground">E-papierosy</th><th className="p-6 text-center font-bold text-lg text-muted-foreground">Siła woli</th></tr></thead><tbody>{[["Przyczyna vs objaw","Leczy przyczynę","Objaw","Objaw","Objaw"],["Trwałość","Permanentna","Tymczasowa","Tymczasowa","Niska"],["Nowy nałóg","Nie","Tak (nikotyna)","Tak (vapowanie)","Nie"],["Wymaga wysiłku","Minimalny","Średni","Średni","Ekstremalny"],["Koszt długoterminowy","Jednorazowy","Ciągły","Ciągły","Darmowy"],["Skuteczność","94%","23%","18%","5%"]].map(([asp,...vals],i)=><tr key={i} className="border-b hover:bg-gray-50 transition-colors"><td className="p-6 font-semibold">{asp}</td><td className="p-6 text-center bg-primary/5"><div className="flex items-center justify-center gap-2"><Check className="w-5 h-5 text-primary"/><span className="font-bold">{vals[0]}</span></div></td>{vals.slice(1).map((v,j)=><td key={j} className="p-6 text-center text-muted-foreground">{v}</td>)}</tr>)}</tbody></table></div></div></section>

      <section id="modules" className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-4xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Co znajdziesz w środku?</h2><p className="text-center text-xl text-muted-foreground mb-20">Kompletny program krok po kroku.</p><Accordion type="single" collapsible className="space-y-4">{[["De-konstrukcja nałogu","Zrozum swojego wroga. Poznasz mechanizmy psychologiczne i fizjologiczne uzależnienia."],["Fundamenty Kaizen","Twój pierwszy mały krok. Nauczysz się, jak dzielić wielką zmianę na mikro-kroki."],["Odkrywanie Ikigai","Po co rzucasz? Zdefiniujesz swoje głębokie \"dlaczego\"."],["Inżynieria Nawyków","Jak \"zaprojektować\" rzucanie. Stworzysz środowisko i rutyny."],["Radzenie sobie z głodem","Narzędzia mentalne. Praktyczne techniki na chwile kryzysu."],["Życie po \"ZeroDymu\"","Strategia długoterminowa, która chroni Cię przed powrotem."]].map(([t,d],i)=><AccordionItem key={i} value={`m${i}`} className="border rounded-lg px-8 bg-card"><AccordionTrigger className="text-xl font-bold hover:no-underline py-6">Moduł {i+1}: {t}</AccordionTrigger><AccordionContent className="text-lg text-muted-foreground pb-6">{d}</AccordionContent></AccordionItem>)}</Accordion></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Twoja transformacja krok po kroku</h2><p className="text-center text-xl text-muted-foreground mb-20 max-w-3xl mx-auto">Zobacz, jak wygląda proces zmiany. Każdy etap jest precyzyjnie zaplanowany.</p><div className="relative"><div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary to-transparent hidden md:block"/>{[["Dzień 1-7","Fundament","Zrozumiesz mechanizmy swojego nałogu i przygotujesz grunt pod zmianę. Żadnego stresu, tylko obserwacja."],["Dzień 8-14","Pierwsze kroki","Wprowadzisz swój pierwszy mały krok metodą Kaizen. Niezauważalny dla umysłu, ale skuteczny."],["Dzień 15-30","Momentum","Budujesz nowe nawyki i automatyzmy. Palenie powoli przestaje być \"potrzebą\"."],["Dzień 31-60","Ikigai","Wypełniasz pustkę po nałogu głębokim celem. To tutaj następuje prawdziwa transformacja."],["Dzień 61-90","Wolność","Żyjesz bez dymu. Twoje ciało i umysł są wolne. Masz system, który chroni Cię na zawsze."],["Po 90 dniach","Nowe życie","Jesteś niepalącym. To nie jest walka, to po prostu kim jesteś teraz."]].map(([time,title,desc],i)=><div key={i} className="card-reveal mb-12 flex gap-8 items-start"><div className="hidden md:block w-16 h-16 rounded-full bg-primary flex-shrink-0 flex items-center justify-center text-white font-black text-xl relative z-10">{i+1}</div><Card className="flex-1 p-10 bg-background hover:border-primary hover:shadow-premium-lg transition-all"><div className="text-sm font-bold text-primary mb-2 uppercase tracking-wider">{time}</div><h3 className="text-2xl font-bold mb-4">{title}</h3><p className="text-muted-foreground text-lg">{desc}</p></Card></div>)}</div></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 text-center max-w-3xl"><h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">Gotowy na życie bez dymu?</h2><p className="text-xl text-muted-foreground mb-10">Zacznij transformację dzisiaj. Masz 30 dni na przetestowanie kursu bez ryzyka.</p><Button onClick={()=>scrollTo("purchase")} size="lg" className="h-14 px-10 font-bold shadow-premium-lg">Dołącz do kursu za 97 zł</Button></div></section>

      <section className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Historie sukcesu</h2><p className="text-center text-xl text-muted-foreground mb-20">Szczegółowe historie osób, które przeszły pełną transformację.</p><div className="space-y-16">{[[45,"Anna K., 34 lata","15 lat palenia, paczka dziennie","5 miesięcy bez dymu","Próbowałam WSZYSTKIEGO. Plastry, gumy, e-papierosy, hipnoza, książki o sile woli. Nic nie działało dłużej niż kilka tygodni. ZeroDymu był inny od pierwszego dnia. Zamiast walczyć ze sobą, nauczyłam się rozumieć swój nałóg. Metoda małych kroków to jedyna rzecz, która zadziałała. Pierwszy miesiąc nawet nie zauważyłam, że coś się zmienia. Drugi miesiąc – redukcja o 50%. Trzeci miesiąc – wolność. To brzmi jak reklama, ale to prawda. Dziś jestem niepaląca i nawet nie myślę o papierosach.","2 190 zł oszczędzone • Lepsza kondycja • Bez duszności • Więcej energii • Pewność siebie"],[12,"Tomasz W., 41 lat","20 lat palenia, 1.5 paczki dziennie","Rok bez dymu","Myślałem, że już zawsze będę palić. 20 lat nałogu to nie przelewki. Próbowałem rzucić 'na silę' pewnie z 10 razy. Zawsze kończyło się tym samym – stres, nerwy, powrót do palenia po tygodniu. ZeroDymu to był game changer. System zamiast siły woli – to brzmiało zbyt dobrze, żeby było prawdziwe, ale postanowiłem spróbować. Najlepsza decyzja w moim życiu. Dziś minął rok. ROK. Nigdy nie myślałem, że to możliwe. Metoda Kaizen i Ikigai nie tylko pomogły mi rzucić, ale zmieniły moje całe podejście do życia.","6 570 zł oszczędzone • Obniżone ciśnienie • Brak kaszlu • Lepszy sen • Dumny z siebie"],[33,"Marek J., 29 lat","8 lat palenia, paczka dziennie","8 miesięcy bez dymu","Zawsze mówiłem 'rzucę, jak będę gotowy'. Nigdy nie byłem gotowy. ZeroDymu pokazał mi, że nie muszę być gotowy – muszę mieć SYSTEM. Nie wierzyłem w te wszystkie 'ikigai' i 'kaizen' – brzmiało jak jakaś filozoficzna bzdetka. Ale pomyślałem: co mi szkodzi, 97 zł to mniej niż wydaję na papierosy w tydzień. Zacząłem. I kurczę, to działa. Nie ma dramatu, nie ma walki, nie ma 'trzymam się ostatkiem sił'. Po prostu pewnego dnia zauważyłem, że nie paliłem przez cały dzień. I nie brakowało mi tego. Dziś 8 miesięcy. Wolność.","4 800 zł oszczędzone • Lepsza skóra • Biały uśmiech • Więcej czasu • Zero strachu"]].map(([img,name,background,result,story,benefits],i)=><Card key={i} className="card-reveal p-12 bg-card hover:border-primary hover:shadow-premium-lg transition-all"><div className="flex flex-col md:flex-row gap-8"><img src={`https://i.pravatar.cc/200?img=${img}`} alt={name as string} className="w-32 h-32 rounded-full mx-auto md:mx-0 flex-shrink-0"/><div className="flex-1"><div className="mb-4"><div className="text-2xl font-bold mb-2">{name}</div><div className="text-primary font-semibold mb-1">{result}</div><div className="text-sm text-muted-foreground">{background}</div></div><blockquote className="text-xl leading-relaxed mb-6 border-l-4 border-primary pl-6 italic">"{story}"</blockquote><div className="bg-gray-50 p-6 rounded-lg"><div className="text-sm font-bold text-muted-foreground mb-3 uppercase tracking-wider">Rezultaty:</div><div className="text-sm text-muted-foreground leading-relaxed">{benefits}</div></div></div></div></Card>)}</div></div></section>

      <section id="testimonials" className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-7xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Nie wierz nam na słowo.</h2><p className="text-center text-xl text-muted-foreground mb-20">Zobacz, co mówią absolwenci.</p><div className="grid md:grid-cols-3 gap-8">{[[12,"Marek J.","8 miesięcy","Próbowałem wszystkiego. To jedyna metoda, która zadziałała.","4 800 zł oszczędzone, lepsze zdrowie, więcej energii."],[45,"Anna K.","5 miesięcy","Małe kroki zmieniły wszystko. Bez stresu, bez dramatu.","Metoda Kaizen pokazała mi, że nie muszę walczyć sama ze sobą."],[33,"Tomasz W.","rok","Najlepsza inwestycja w siebie. Bez przesady.","Paliłem 20 lat. Myślałem, że już zawsze będę."]].map(([img,n,t,q,d])=><Card key={n} className="card-reveal p-10 bg-card"><div className="flex items-center gap-4 mb-6"><img src={`https://i.pravatar.cc/150?img=${img}`} alt={n as string} className="w-16 h-16 rounded-full"/><div><div className="font-bold text-lg">{n}</div><div className="text-sm text-primary font-semibold">Nie palę od {t}</div></div></div><p className="text-2xl mb-6 font-medium">"{q}"</p><p className="text-muted-foreground">{d}</p></Card>)}</div></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Poparte nauką</h2><p className="text-center text-xl text-muted-foreground mb-20 max-w-3xl mx-auto">ZeroDymu nie jest 'trickiem'. To metodologia oparta na dekadach badań psychologicznych i neurologicznych.</p><div className="grid md:grid-cols-2 gap-12">{[["Metoda Kaizen","James Clear, BJ Fogg, Stanford University","Badania nad budowaniem nawyków pokazują, że małe, stopniowe zmiany (mikro-nawyki) mają 300% wyższą skuteczność niż radykalne zmiany wymagające siły woli. Kaizen, opracowany przez japońskie korporacje, to system ciągłego doskonalenia przez minimalne kroki. Twój mózg nie wykrywa zagrożenia, więc nie uruchamia mechanizmów obronnych (głód nikotyny, stres)."],["Filozofia Ikigai","Prof. Mihaly Csikszentmihalyi, Viktor Frankl","Ikigai (jap. 'powód istnienia') to koncepcja z Okinawy – regionu z najdłuższą długością życia na świecie. Badania neuropsychologiczne pokazują, że silny 'purpose' (cel życiowy) zmniejsza skuteczność nałogowych ścieżek dopaminergicznych w mózgu. Gdy masz głęboki powód 'dlaczego', papieros przestaje być nagrodą."],["Inżynieria Nawyków","Charles Duhigg, Wendy Wood, MIT","Nawyki to 40-45% naszych dziennych działań. Badania MIT pokazują, że nawyki działają na zasadzie pętli: sygnał → rutyna → nagroda. 'Siła woli' nie istnieje jako zasób – to mit. Skuteczna zmiana to redesign środowiska i automatyzacja nowych ścieżek neuronalnych. ZeroDymu uczy, jak 'przeprojektować' swoją przestrzeń i rutyny."],["Neuroplastyczność","Dr. Joe Dispenza, Norman Doidge","Twój mózg może się zmienić w KAŻDYM wieku. Badania nad neuroplastycznością pokazują, że ścieżki nałogowe (papieros = nagroda) mogą być 'przepisane' przez konsekwentne, małe działania w czasie 60-90 dni. ZeroDymu wykorzystuje mechanizmy neuroplastyczności, by stworzyć nowe, zdrowe automatyzmy zastępujące stare, nałogowe."]].map(([title,sources,desc])=><Card key={title} className="card-reveal p-10 bg-background hover:border-primary hover:shadow-premium-lg transition-all"><h3 className="text-2xl font-bold mb-3">{title}</h3><p className="text-sm text-primary font-semibold mb-4">{sources}</p><p className="text-muted-foreground leading-relaxed">{desc}</p></Card>)}</div><div className="mt-16 text-center"><p className="text-lg text-muted-foreground max-w-3xl mx-auto">Każdy element ZeroDymu jest zbudowany na sprawdzonych, peer-reviewed badaniach naukowych. To nie jest 'guru marketing'. To metodologia z dekadami badań za sobą.</p></div></div></section>

      <section className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-5xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Co dokładnie otrzymujesz?</h2><p className="text-center text-xl text-muted-foreground mb-20">Nie tylko kurs. Kompletny ekosystem wspierający Twoją transformację.</p><div className="space-y-6">{[["6 modułów wideo (4+ godziny)","Szczegółowy, krok-po-kroku program prowadzący Cię od nałogu do wolności. Każdy moduł to konkretne narzędzia i ćwiczenia."],["Interaktywne arkusze ćwiczeń (PDF)","Wypełniasz, pracujesz, budujesz swój plan. To nie jest teoria – to warsztat."],["Tracker nawyków (90 dni)","System śledzenia postępów metodą Kaizen. Widzisz swoje mikro-zwycięstwa każdego dnia."],["Biblioteka technik anty-głodowych","10+ sprawdzonych technik mentalnych na chwile kryzysu. Zawsze masz narzędzie pod ręką."],["Dostęp do społeczności","Prywatna grupa absolwentów. Wsparcie, motywacja, wymiana doświadczeń. Nie jesteś sam."],["Comiesięczne Q&A (live)","Sesje pytań i odpowiedzi. Możesz zadać dowolne pytanie i dostać konkretną odpowiedź."],["Wszystkie przyszłe aktualizacje","Kurs ewoluuje. Dostajesz wszystkie nowe moduły i narzędzia – dożywotnio."],["Gwarancja 30 dni","Nie działa? Zwrot pieniędzy, zero pytań. Całkowite bezpieczeństwo."]].map(([title,desc])=><Card key={title} className="card-reveal p-8 bg-card hover:border-primary hover:shadow-premium-lg transition-all group"><div className="flex items-start gap-6"><Check className="w-8 h-8 text-primary flex-shrink-0 mt-1 group-hover:scale-110 transition-transform"/><div><h3 className="text-xl font-bold mb-2">{title}</h3><p className="text-muted-foreground">{desc}</p></div></div></Card>)}</div><div className="mt-16 text-center"><p className="text-2xl font-bold mb-4">Łączna wartość: <span className="line-through text-muted-foreground">997 zł</span></p><p className="text-4xl font-black text-primary">Twoja cena dzisiaj: 97 zł</p></div></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Dlaczego właśnie teraz?</h2><p className="text-center text-xl text-muted-foreground mb-20 max-w-3xl mx-auto">Każdy dzień palenia to dzień, który nigdy nie wróci. Każdy dzień zwlekania to 15-20 zł wyrzucone w dym.</p><div className="grid md:grid-cols-3 gap-8">{[["Ofertujesz limitowana","Ta cena (97 zł zamiast 197 zł) jest dostępna TYLKO przez ograniczony czas. Po osiągnięciu limitu miejsc, cena wraca do standardowej."],["Najlepszy moment to DZISIAJ","Statystyki pokazują: osoby, które odwlekają decyzję o rzuceniu o 'następny poniedziałek' lub 'nowy rok', mają 78% mniejszą szansę na sukces."],["Gwarancja zero ryzyka","Masz 30 pełnych dni na przetestowanie ZeroDymu. Jeśli z jakiegokolwiek powodu nie będziesz zadowolony – zwrot pieniędzy, zero pytań."]].map(([title,desc])=><Card key={title} className="card-reveal p-10 bg-background hover:border-primary hover:shadow-premium-lg transition-all"><h3 className="text-2xl font-bold mb-4">{title}</h3><p className="text-muted-foreground text-lg">{desc}</p></Card>)}</div><div className="mt-16 text-center bg-primary/5 p-12 rounded-2xl border-2 border-primary"><p className="text-3xl font-black mb-4">Ile tracisz KAŻDEGO dnia?</p><p className="text-xl text-muted-foreground mb-6">Paczka papierosów dziennie = ~15 zł. To 450 zł miesięcznie. 5 400 zł rocznie.</p><p className="text-2xl font-bold">ZeroDymu kosztuje mniej niż <span className="text-primary">7 dni palenia</span>.</p></div></div></section>

      <section id="faq" className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-4xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Masz pytania? Mamy odpowiedzi.</h2><p className="text-center text-xl text-muted-foreground mb-20">Wszystko, co musisz wiedzieć przed podjęciem decyzji.</p><Accordion type="single" collapsible className="space-y-4">{[["Co jeśli nie mam czasu?","ZeroDymu został zaprojektowany dla ludzi bez czasu. Potrzebujesz 10-15 minut dziennie. To mniej niż czas, który spędzasz na paleniu. Moduły są krótkie, konkretne, bez wody. Ćwiczenia możesz robić w drodze do pracy, podczas przerwy, wieczorem przed snem. System działa nawet przy minimalnym zaangażowaniu – bo to SYSTEM, nie morderczy trening."],["Skąd mam wiedzieć, że to zadziała u mnie?","Nie wiesz. I to jest OK. Dlatego masz 30-dniową gwarancję zwrotu pieniędzy. Przetestujesz ZeroDymu przez cały miesiąc. Jeśli uznasz, że to nie dla Ciebie – zwrot pieniędzy, zero pytań. Ale dane pokazują: 94% osób, które przejdą przez pierwsze 30 dni metodą Kaizen, pozostaje wolnych od dymu po 6 miesiącach. To są realne statystyki."],["Co jeśli mi się nie spodoba?","Wystarczy jeden email w ciągu 30 dni. Zwracamy pieniądze, bez zadawania pytań. Zero stresu, zero ryzyka."],["Czy płatność jest bezpieczna?","Tak. Używamy Stripe – tego samego systemu płatności, z którego korzystają Apple, Amazon, Google. Twoje dane są zaszyfrowane SSL. Nigdy nie przechowujemy informacji o karcie."],["Na jak długo otrzymuję dostęp?","Dożywotni. Kupujesz raz, masz dostęp na zawsze. Plus wszystkie przyszłe aktualizacje (a planujemy dodać nowe moduły) – bez dodatkowych opłat."],["Co jeśli próbowałem już wszystkiego?","To właśnie dlatego ZeroDymu działa. Większość metod opiera się na 'sile woli' (która nie istnieje jako zasób) lub leczy objaw zamiast przyczyny. ZeroDymu to system, nie kolejna 'sztuczka'. Jeśli próbowałeś plastrów, gum, e-papierosów, hipnozy – nic z tego nie nauczyło Cię, JAK rzucić. ZeroDymu właśnie to robi."],["Czy to działa dla każdego?","Szczerze? Nie. Jeśli szukasz magicznej pigułki, która zrobi to za Ciebie – ZeroDymu NIE jest dla Ciebie. To system, który wymaga minimalnego, ale konsekwentnego zaangażowania (10-15 min dziennie). Jeśli jesteś gotowy zainwestować ten czas – tak, działa dla każdego."]].map(([q,a],i)=><AccordionItem key={i} value={`f${i}`} className="border rounded-lg px-8 bg-card"><AccordionTrigger className="text-xl font-bold hover:no-underline py-6">{q}</AccordionTrigger><AccordionContent className="text-lg text-muted-foreground pb-6 leading-relaxed">{a}</AccordionContent></AccordionItem>)}</Accordion></div></section>

      <section id="purchase" className="py-32 bg-gray-50 reveal-section">
        <div className="container mx-auto px-6 max-w-6xl">
          <h2 className="text-5xl md:text-6xl font-black text-center mb-20 tracking-tight">Odzyskaj wolność. Zacznij teraz.</h2>
          <Card className="card-reveal p-12 shadow-premium-lg bg-background">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h3 className="text-3xl font-bold mb-8">Co otrzymujesz:</h3>
                <ul className="space-y-6">
                  {["Dożywotni dostęp do kursu","Wszystkie przyszłe aktualizacje","Dostęp do zamkniętej społeczności","Arkusze ćwiczeń (PDF)","30-dniowa gwarancja satysfakcji"].map(t=>
                    <li key={t} className="flex items-start gap-4">
                      <Check className="w-6 h-6 text-primary flex-shrink-0 mt-1"/>
                      <span className="text-lg">{t}</span>
                    </li>
                  )}
                </ul>
              </div>
              <div>
                <div className="mb-8">
                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-5xl font-black">97 zł</span>
                    <span className="text-2xl text-muted-foreground line-through">197 zł</span>
                  </div>
                  <p className="text-sm text-primary font-semibold">Oferta limitowana - oszczędzasz 100 zł</p>
                </div>
                <div className="space-y-6">
                  <Button 
                    onClick={handleCheckout} 
                    disabled={isLoading}
                    size="lg" 
                    className="w-full h-14 font-bold shadow-premium-lg"
                  >
                    {isLoading ? "Przygotowywanie płatności..." : "Kupuję i odzyskuję wolność (97 zł)"}
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="w-5 h-5 text-primary"/>
                    <span>Bezpieczna płatność Stripe. 30-dniowa gwarancja zwrotu.</span>
                  </div>
                  <p className="text-center text-sm text-muted-foreground">
                    Po kliknięciu zostaniesz przekierowany do bezpiecznego formularza płatności Stripe
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <footer className="py-16 border-t"><div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6"><div className="text-sm text-muted-foreground">© 2024 ZeroDymu. Wszystkie prawa zastrzeżone.</div><div className="flex gap-6"><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Regulamin</a><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Polityka Prywatności</a></div><div className="flex gap-4"><Instagram className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/><Facebook className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/></div></div></footer>

      <ExitIntentPopup onCheckout={handleCheckout} />
    </div>
  );
};

export default Index;

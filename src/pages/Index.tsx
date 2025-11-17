import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ZapOff, RefreshCw, AlertTriangle, TrendingUp, Compass, Workflow, Check, X, Play, ShieldCheck, Instagram, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const gradientRef = useRef<HTMLDivElement>(null);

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

      <section id="modules" className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-4xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Co znajdziesz w środku?</h2><p className="text-center text-xl text-muted-foreground mb-20">Kompletny program krok po kroku.</p><Accordion type="single" collapsible className="space-y-4">{[["De-konstrukcja nałogu","Zrozum swojego wroga. Poznasz mechanizmy psychologiczne i fizjologiczne uzależnienia."],["Fundamenty Kaizen","Twój pierwszy mały krok. Nauczysz się, jak dzielić wielką zmianę na mikro-kroki."],["Odkrywanie Ikigai","Po co rzucasz? Zdefiniujesz swoje głębokie \"dlaczego\"."],["Inżynieria Nawyków","Jak \"zaprojektować\" rzucanie. Stworzysz środowisko i rutyny."],["Radzenie sobie z głodem","Narzędzia mentalne. Praktyczne techniki na chwile kryzysu."],["Życie po \"ZeroDymu\"","Strategia długoterminowa, która chroni Cię przed powrotem."]].map(([t,d],i)=><AccordionItem key={i} value={`m${i}`} className="border rounded-lg px-8 bg-card"><AccordionTrigger className="text-xl font-bold hover:no-underline py-6">Moduł {i+1}: {t}</AccordionTrigger><AccordionContent className="text-lg text-muted-foreground pb-6">{d}</AccordionContent></AccordionItem>)}</Accordion></div></section>

      <section className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 text-center max-w-3xl"><h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">Gotowy na życie bez dymu?</h2><p className="text-xl text-muted-foreground mb-10">Zacznij transformację dzisiaj. Masz 30 dni na przetestowanie kursu bez ryzyka.</p><Button onClick={()=>scrollTo("purchase")} size="lg" className="h-14 px-10 font-bold shadow-premium-lg">Dołącz do kursu za 97 zł</Button></div></section>

      <section id="testimonials" className="py-32 reveal-section"><div className="container mx-auto px-6 max-w-7xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-8 tracking-tight">Nie wierz nam na słowo.</h2><p className="text-center text-xl text-muted-foreground mb-20">Zobacz, co mówią absolwenci.</p><div className="grid md:grid-cols-3 gap-8">{[[12,"Marek J.","8 miesięcy","Próbowałem wszystkiego. To jedyna metoda, która zadziałała.","4 800 zł oszczędzone, lepsze zdrowie, więcej energii."],[45,"Anna K.","5 miesięcy","Małe kroki zmieniły wszystko. Bez stresu, bez dramatu.","Metoda Kaizen pokazała mi, że nie muszę walczyć sama ze sobą."],[33,"Tomasz W.","rok","Najlepsza inwestycja w siebie. Bez przesady.","Paliłem 20 lat. Myślałem, że już zawsze będę."]].map(([img,n,t,q,d])=><Card key={n} className="card-reveal p-10 bg-card"><div className="flex items-center gap-4 mb-6"><img src={`https://i.pravatar.cc/150?img=${img}`} alt={n as string} className="w-16 h-16 rounded-full"/><div><div className="font-bold text-lg">{n}</div><div className="text-sm text-primary font-semibold">Nie palę od {t}</div></div></div><p className="text-2xl mb-6 font-medium">"{q}"</p><p className="text-muted-foreground">{d}</p></Card>)}</div></div></section>

      <section id="purchase" className="py-32 bg-gray-50 reveal-section"><div className="container mx-auto px-6 max-w-6xl"><h2 className="text-5xl md:text-6xl font-black text-center mb-20 tracking-tight">Odzyskaj wolność. Zacznij teraz.</h2><Card className="card-reveal p-12 shadow-premium-lg bg-background"><div className="grid md:grid-cols-2 gap-12"><div><h3 className="text-3xl font-bold mb-8">Co otrzymujesz:</h3><ul className="space-y-6">{["Dożywotni dostęp do kursu","Wszystkie przyszłe aktualizacje","Dostęp do zamkniętej społeczności","Arkusze ćwiczeń (PDF)","30-dniowa gwarancja satysfakcji"].map(t=><li key={t} className="flex items-start gap-4"><Check className="w-6 h-6 text-primary flex-shrink-0 mt-1"/><span className="text-lg">{t}</span></li>)}</ul></div><div><div className="mb-8"><div className="flex items-baseline gap-3 mb-2"><span className="text-5xl font-black">97 zł</span><span className="text-2xl text-muted-foreground line-through">197 zł</span></div><p className="text-sm text-primary font-semibold">Oferta limitowana - oszczędzasz 100 zł</p></div><form className="space-y-6"><div><label className="block text-sm font-semibold mb-2">Imię</label><Input type="text" placeholder="Jan Kowalski" className="h-12"/></div><div><label className="block text-sm font-semibold mb-2">Adres e-mail</label><Input type="email" placeholder="jan@example.com" className="h-12"/></div><div className="border-2 border-dashed rounded-lg p-8 text-center bg-accent"><p className="text-sm font-semibold text-muted-foreground">Tutaj znajdzie się Stripe Payment Element</p></div><Button type="submit" size="lg" className="w-full h-14 font-bold shadow-premium-lg">Kupuję i odzyskuję wolność (97 zł)</Button><div className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="w-5 h-5 text-primary"/><span>Bezpieczna płatność SSL. 30-dniowa gwarancja zwrotu.</span></div></form></div></div></Card></div></section>

      <footer className="py-16 border-t"><div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6"><div className="text-sm text-muted-foreground">© 2024 ZeroDymu. Wszystkie prawa zastrzeżone.</div><div className="flex gap-6"><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Regulamin</a><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Polityka Prywatności</a></div><div className="flex gap-4"><Instagram className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/><Facebook className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"/></div></div></footer>
    </div>
  );
};

export default Index;

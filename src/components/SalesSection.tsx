import { Check, Star, Users, Zap, Clock, Heart, Gift, Trophy, Target, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SalesSectionProps {
  onCheckout: () => void;
  isLoading: boolean;
}

const SalesSection = ({ onCheckout, isLoading }: SalesSectionProps) => {
  return (
    <div className="space-y-16 md:space-y-28">
      {/* Social Proof Section */}
      <section className="py-12 md:py-20 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="text-center mb-10 md:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Społeczność ZeroDymu</span>
            </div>
            <h2 className="text-2xl md:text-5xl font-black mb-4">Dołącz do 12 847 wolnych ludzi</h2>
            <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
              Każdego dnia kolejne osoby podejmują decyzję o wolności. Dzisiaj może być Twój dzień.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { number: "12 847", label: "Osób w programie", icon: Users },
              { number: "4.9/5", label: "Średnia ocena", icon: Star },
              { number: "94%", label: "Wskaźnik sukcesu", icon: Trophy },
              { number: "847", label: "Dołączyło w tym miesiącu", icon: Zap }
            ].map(({ number, label, icon: Icon }) => (
              <div key={label} className="text-center p-4 md:p-6 bg-background rounded-xl border">
                <Icon className="w-6 h-6 md:w-8 md:h-8 text-primary mx-auto mb-2" />
                <div className="text-2xl md:text-4xl font-black text-foreground">{number}</div>
                <div className="text-xs md:text-sm text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Stack Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl md:text-5xl font-black mb-4">Zobacz, ile naprawdę oszczędzasz</h2>
            <p className="text-muted-foreground text-sm md:text-lg">
              To nie tylko kurs. To kompletny system transformacji.
            </p>
          </div>
          
          <Card className="p-6 md:p-10 shadow-premium-lg">
            <div className="space-y-4 md:space-y-6">
              {[
                { item: "Kompletny kurs wideo (6 modułów)", value: "497 zł" },
                { item: "Arkusze ćwiczeń i planery (PDF)", value: "97 zł" },
                { item: "Tracker nawyków (90 dni)", value: "47 zł" },
                { item: "Biblioteka technik anty-głodowych", value: "97 zł" },
                { item: "Dostęp do społeczności", value: "197 zł (rocznie)" },
                { item: "Comiesięczne sesje Q&A", value: "97 zł" },
                { item: "Wszystkie przyszłe aktualizacje", value: "Bezcenne" }
              ].map(({ item, value }) => (
                <div key={item} className="flex items-center justify-between border-b border-border/50 pb-3 md:pb-4">
                  <div className="flex items-center gap-2 md:gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm md:text-base">{item}</span>
                  </div>
                  <span className="text-sm md:text-base font-semibold text-muted-foreground">{value}</span>
                </div>
              ))}
              
              <div className="pt-4 md:pt-6 border-t-2 border-primary">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg md:text-xl font-bold">Łączna wartość:</span>
                  <span className="text-lg md:text-xl font-bold line-through text-muted-foreground">997+ zł</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xl md:text-2xl font-black text-primary">Twoja cena dzisiaj:</span>
                  <span className="text-2xl md:text-4xl font-black text-primary">97 zł</span>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={onCheckout}
              disabled={isLoading}
              size="lg"
              className="w-full mt-6 md:mt-8 h-12 md:h-14 font-bold shadow-premium-lg"
            >
              {isLoading ? "Przygotowywanie..." : "🔥 Tak! Chcę to za 97 zł"}
            </Button>
            
            <p className="text-center text-xs md:text-sm text-muted-foreground mt-4">
              30-dniowa gwarancja zwrotu pieniędzy • Bezpieczna płatność Stripe
            </p>
          </Card>
        </div>
      </section>

      {/* Emotional Appeal Section */}
      <section className="py-12 md:py-20 bg-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <Heart className="w-12 h-12 md:w-16 md:h-16 text-primary mx-auto mb-6" />
          <h2 className="text-2xl md:text-5xl font-black mb-6">
            Wyobraź sobie życie za 90 dni...
          </h2>
          <div className="space-y-4 md:space-y-6 text-left max-w-2xl mx-auto">
            {[
              "Budzisz się rano i oddychasz pełną piersią. Bez kaszlu, bez duszności.",
              "Patrzysz na swoje dzieci z dumą - bo jesteś wzorem, a nie nałogowcem.",
              "Masz dodatkowe 5 400 zł rocznie na wakacje, hobby, marzenia.",
              "Nie musisz szukać miejsca do palenia. Jesteś wolny - zawsze i wszędzie.",
              "Czujesz się silny. Bo pokonałeś coś, co wydawało się niemożliwe."
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-3 md:gap-4">
                <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                <p className="text-sm md:text-lg">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 md:mt-12">
            <p className="text-base md:text-xl font-bold mb-4">To możliwe. Udowodnili to inni.</p>
            <p className="text-muted-foreground text-sm md:text-base">Teraz Twoja kolej.</p>
          </div>
        </div>
      </section>

      {/* Scarcity Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <Card className="p-6 md:p-10 border-2 border-primary/30 bg-primary/5">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full mb-4">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-bold">Limitowana oferta</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-black mb-4">
                Tylko do końca tego miesiąca
              </h2>
              <p className="text-muted-foreground text-sm md:text-lg mb-6 max-w-xl mx-auto">
                Po przekroczeniu limitu miejsc lub końcu miesiąca, cena wraca do <span className="font-bold line-through">197 zł</span>.
              </p>
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
                <div className="bg-background p-3 md:p-4 rounded-lg border">
                  <div className="text-2xl md:text-3xl font-black text-primary">100</div>
                  <div className="text-xs md:text-sm text-muted-foreground">zł oszczędności</div>
                </div>
                <div className="bg-background p-3 md:p-4 rounded-lg border">
                  <div className="text-2xl md:text-3xl font-black text-primary">30</div>
                  <div className="text-xs md:text-sm text-muted-foreground">dni gwarancji</div>
                </div>
                <div className="bg-background p-3 md:p-4 rounded-lg border">
                  <div className="text-2xl md:text-3xl font-black text-primary">∞</div>
                  <div className="text-xs md:text-sm text-muted-foreground">dostęp</div>
                </div>
              </div>
              <Button 
                onClick={onCheckout}
                disabled={isLoading}
                size="lg"
                className="h-12 md:h-14 px-8 md:px-12 font-bold shadow-premium-lg"
              >
                {isLoading ? "Przygotowywanie..." : "Skorzystaj z promocji teraz →"}
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Final Push CTA */}
      <section className="py-12 md:py-20 bg-gradient-to-b from-background to-secondary">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl text-center">
          <Gift className="w-12 h-12 md:w-16 md:h-16 text-primary mx-auto mb-6" />
          <h2 className="text-2xl md:text-5xl font-black mb-4">
            Ostatni krok do wolności
          </h2>
          <p className="text-muted-foreground text-sm md:text-lg mb-8 max-w-xl mx-auto">
            Jesteś jeden krok od rozpoczęcia podróży, która zmieni Twoje życie. 
            Nie odkładaj na jutro. Jutro to tylko dzisiaj, ale z większym ciężarem.
          </p>
          <Button 
            onClick={onCheckout}
            disabled={isLoading}
            size="lg"
            className="h-14 md:h-16 px-10 md:px-16 font-bold shadow-premium-lg text-base md:text-lg"
          >
            {isLoading ? "Przygotowywanie..." : "🎯 Zaczynam teraz za 97 zł"}
          </Button>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs md:text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-primary" /> 30-dniowa gwarancja</span>
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-primary" /> Bezpieczna płatność</span>
            <span className="flex items-center gap-1"><Check className="w-4 h-4 text-primary" /> Natychmiastowy dostęp</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SalesSection;

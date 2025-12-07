import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ArrowLeft, BookOpen, Calendar, Trophy, MessageCircle, Mail, HelpCircle } from "lucide-react";

const Help = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const faqItems = [
    {
      question: "Jak działa system odblokowywania lekcji?",
      answer: "Każda lekcja odblokowuje się automatycznie po upływie jednego dnia od poprzedniej. Ten system pomaga w budowaniu nawyku codziennej pracy nad rzuceniem palenia metodą małych kroków (Kaizen)."
    },
    {
      question: "Co to jest streak i jak go utrzymać?",
      answer: "Streak to liczba kolejnych dni, w których aktywnie korzystałeś z platformy. Aby utrzymać streak, wystarczy codziennie zalogować się i wykonać jakąkolwiek aktywność - np. ukończyć lekcję, zalogować liczbę papierosów lub odznaczyć nawyk."
    },
    {
      question: "Jak korzystać z trackera papierosów?",
      answer: "Tracker papierosów pozwala codziennie zapisywać liczbę wypalonych papierosów. Możesz również ustawić dzienny cel redukcji. Regularne logowanie pomoże Ci śledzić postępy i zobaczyć, jak zmniejsza się Twoje dzienne spożycie."
    },
    {
      question: "Do czego służy tracker nawyków?",
      answer: "Tracker nawyków pozwala tworzyć i śledzić zdrowe nawyki, które zastępują palenie. Możesz dodawać własne nawyki (np. 'spacer zamiast papierosa', 'głębokie oddychanie') i codziennie odznaczać ich wykonanie."
    },
    {
      question: "Jak działają quizy na końcu lekcji?",
      answer: "Każda lekcja kończy się krótkim quizem składającym się z 3 pytań wielokrotnego wyboru. Musisz odpowiedzieć poprawnie na wszystkie pytania, aby odblokować możliwość przejścia do następnej lekcji. Quizy możesz powtarzać nieograniczoną liczbę razy."
    },
    {
      question: "Co oznaczają osiągnięcia (achievements)?",
      answer: "Osiągnięcia to nagrody za Twoje postępy. Możesz je zdobywać za: ukończenie lekcji, utrzymanie streaka, redukcję liczby papierosów i inne aktywności. Każde osiągnięcie jest dowodem Twojego zaangażowania w proces zmiany."
    },
    {
      question: "Jak interpretować oś czasu zdrowia?",
      answer: "Oś czasu zdrowia pokazuje, jakie korzyści zdrowotne osiągnąłeś od rozpoczęcia kursu. Bazuje na danych medycznych o regeneracji organizmu po zaprzestaniu palenia - od poprawy ciśnienia krwi po 20 minutach, przez lepsze krążenie po kilku tygodniach, aż po znaczące zmniejszenie ryzyka chorób serca i płuc."
    },
    {
      question: "Czy mogę cofnąć się do poprzednich lekcji?",
      answer: "Tak, wszystkie odblokowane lekcje pozostają dostępne. Możesz do nich wracać w dowolnym momencie, aby odświeżyć wiedzę lub ponownie przerobić materiał."
    }
  ];

  const features = [
    {
      icon: BookOpen,
      title: "Lekcje kursu",
      description: "Codzienny dostęp do nowych materiałów opartych na metodzie Kaizen i Ikigai."
    },
    {
      icon: Calendar,
      title: "Tracker postępów",
      description: "Śledź liczbę papierosów i buduj zdrowe nawyki każdego dnia."
    },
    {
      icon: Trophy,
      title: "System osiągnięć",
      description: "Zdobywaj odznaki i nagrody za swoje postępy w rzucaniu palenia."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-lg md:text-xl font-semibold text-foreground">Pomoc</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 mb-3 md:mb-4">
            <HelpCircle className="h-6 w-6 md:h-8 md:w-8 text-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 md:mb-4">Jak korzystać z platformy ZeroDymu?</h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            Znajdziesz tutaj odpowiedzi na najczęściej zadawane pytania oraz informacje o wszystkich funkcjach platformy.
          </p>
        </div>

        {/* Features Overview */}
        <section className="mb-8 md:mb-12">
          <h3 className="text-lg md:text-xl font-semibold text-foreground mb-4 md:mb-6">Główne funkcje platformy</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {features.map((feature, index) => (
              <Card key={index} className="bg-card border-border/50">
                <CardContent className="pt-4 md:pt-6 p-4 md:p-6">
                  <div className="flex items-center gap-3 mb-2 md:mb-3">
                    <div className="p-1.5 md:p-2 rounded-lg bg-primary/10">
                      <feature.icon className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                    </div>
                    <h4 className="font-medium text-sm md:text-base text-foreground">{feature.title}</h4>
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mb-8 md:mb-12">
          <h3 className="text-lg md:text-xl font-semibold text-foreground mb-4 md:mb-6">Najczęściej zadawane pytania</h3>
          <Card className="bg-card border-border/50">
            <CardContent className="pt-4 md:pt-6 p-4 md:p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left text-sm md:text-base text-foreground hover:text-primary py-3 md:py-4">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs md:text-sm text-muted-foreground pb-3 md:pb-4">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Contact Section */}
        <section>
          <h3 className="text-lg md:text-xl font-semibold text-foreground mb-4 md:mb-6">Potrzebujesz więcej pomocy?</h3>
          <Card className="bg-card border-border/50">
            <CardContent className="pt-4 md:pt-6 p-4 md:p-6">
              <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
                <div className="flex-1 flex items-start gap-3 md:gap-4">
                  <div className="p-1.5 md:p-2 rounded-lg bg-primary/10">
                    <Mail className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm md:text-base text-foreground mb-1">Napisz do nas</h4>
                    <p className="text-xs md:text-sm text-muted-foreground mb-2">
                      Masz pytanie lub problem? Skontaktuj się z nami mailowo.
                    </p>
                    <a 
                      href="mailto:pomoc@zerodymu.pl" 
                      className="text-xs md:text-sm text-primary hover:underline"
                    >
                      pomoc@zerodymu.pl
                    </a>
                  </div>
                </div>
                <div className="flex-1 flex items-start gap-3 md:gap-4">
                  <div className="p-1.5 md:p-2 rounded-lg bg-primary/10">
                    <MessageCircle className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm md:text-base text-foreground mb-1">Społeczność</h4>
                    <p className="text-xs md:text-sm text-muted-foreground">
                      Dołącz do naszej społeczności osób rzucających palenie i wymieniaj się doświadczeniami.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default Help;

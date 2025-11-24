import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // Check if user is authenticated and save purchase
    const checkAuthAndSavePurchase = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      const sessionId = searchParams.get("session_id");
      
      if (sessionId) {
        try {
          // Check if purchase already exists
          const { data: existingPurchase } = await supabase
            .from("purchases")
            .select("id")
            .eq("stripe_checkout_session_id", sessionId)
            .maybeSingle();

          if (!existingPurchase) {
            // Save purchase record
            await supabase.from("purchases").insert({
              user_id: session.user.id,
              stripe_checkout_session_id: sessionId,
              amount: 9700,
              currency: "pln",
              status: "completed",
              product_name: "ZeroDymu: Kurs rzucania palenia",
              purchased_at: new Date().toISOString(),
            });
          }
        } catch (error) {
          console.error("Error saving purchase:", error);
        }
      }
      
      setLoading(false);
    };

    checkAuthAndSavePurchase();
  }, [navigate, searchParams]);

  useEffect(() => {
    if (!loading && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      navigate("/dashboard");
    }
  }, [countdown, loading, navigate]);

  const handleGoToDashboard = () => {
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-12 text-center">
        <div className="mb-8 flex justify-center">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>
        </div>

        <h1 className="text-4xl font-black mb-4">
          Płatność potwierdzona!
        </h1>

        <p className="text-xl text-muted-foreground mb-8">
          Gratulacje! Właśnie rozpocząłeś swoją podróż do wolności od palenia.
        </p>

        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">Co otrzymujesz:</h2>
          <ul className="text-left space-y-3 max-w-md mx-auto">
            {[
              "Dostęp do wszystkich 6 modułów kursu ZeroDymu",
              "Materiały do pobrania (PDF, arkusze pracy)",
              "Narzędzia do śledzenia postępów",
              "Dożywotni dostęp do wszystkich aktualizacji",
              "30-dniowa gwarancja zwrotu pieniędzy"
            ].map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <Button 
            size="lg" 
            className="w-full h-14 text-lg font-bold"
            onClick={handleGoToDashboard}
          >
            Przejdź do panelu użytkownika
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          <p className="text-sm text-muted-foreground">
            Automatyczne przekierowanie za {countdown} {countdown === 1 ? "sekundę" : "sekund"}...
          </p>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">
            Potwierdzenie płatności zostało wysłane na Twój adres email.
          </p>
          <p className="text-sm text-muted-foreground">
            Potrzebujesz pomocy? Skontaktuj się z nami:{" "}
            <a 
              href="mailto:support@zerodymu.pl" 
              className="text-primary hover:underline font-medium"
            >
              support@zerodymu.pl
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default PaymentSuccess;

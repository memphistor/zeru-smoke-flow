import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(5);
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = searchParams.get("session_id");
      
      if (!sessionId) {
        setError("Brak identyfikatora sesji płatności");
        setLoading(false);
        return;
      }

      try {
        console.log("[PaymentSuccess] Verifying payment:", sessionId);
        
        const { data, error: fnError } = await supabase.functions.invoke("verify-payment", {
          body: { session_id: sessionId },
        });

        if (fnError) {
          console.error("[PaymentSuccess] Function error:", fnError);
          throw new Error(fnError.message);
        }

        if (data.error) {
          console.error("[PaymentSuccess] Verification error:", data.error);
          throw new Error(data.error);
        }

        if (!data.verified) {
          console.error("[PaymentSuccess] Payment not verified:", data.message);
          throw new Error(data.message || "Płatność nie została zweryfikowana");
        }

        console.log("[PaymentSuccess] Payment verified successfully");
        setIsNewUser(data.is_new_user || false);
        setLoading(false);

      } catch (err) {
        console.error("[PaymentSuccess] Error:", err);
        setError(err instanceof Error ? err.message : "Wystąpił błąd podczas weryfikacji płatności");
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  useEffect(() => {
    if (!loading && !error && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (countdown === 0 && !error) {
      navigate("/dashboard");
    }
  }, [countdown, loading, error, navigate]);

  const handleGoToDashboard = () => {
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Weryfikacja płatności...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full p-6 sm:p-8 text-center">
          <div className="mb-6 flex justify-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-3">Wystąpił problem</h1>
          <p className="text-muted-foreground mb-6">{error}</p>

          <Button onClick={() => navigate("/")} className="w-full">
            Wróć do strony głównej
          </Button>

          <p className="text-sm text-muted-foreground mt-6">
            Potrzebujesz pomocy?{" "}
            <a 
              href="mailto:support@zerodymu.pl" 
              className="text-primary hover:underline font-medium"
            >
              support@zerodymu.pl
            </a>
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-6 sm:p-8 md:p-12 text-center">
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 sm:w-12 sm:h-12 text-primary" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 sm:mb-4">
          Płatność potwierdzona!
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 sm:mb-8">
          Gratulacje! Właśnie rozpocząłeś swoją podróż do wolności od palenia.
        </p>

        {isNewUser && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6 sm:mb-8 text-left">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Nowe konto zostało utworzone!</strong><br />
              Na Twój adres email wysłaliśmy link do ustawienia hasła. 
              Sprawdź swoją skrzynkę pocztową.
            </p>
          </div>
        )}

        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-lg p-4 sm:p-6 md:p-8 mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4">Co otrzymujesz:</h2>
          <ul className="text-left space-y-2 sm:space-y-3 max-w-md mx-auto">
            {[
              "Dostęp do wszystkich 6 modułów kursu ZeroDymu",
              "Materiały do pobrania (PDF, arkusze pracy)",
              "Narzędzia do śledzenia postępów",
              "Dożywotni dostęp do wszystkich aktualizacji",
              "14-dniowa gwarancja zwrotu pieniędzy"
            ].map((item, index) => (
              <li key={index} className="flex items-start gap-2 sm:gap-3">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm sm:text-base text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <Button 
            size="lg" 
            className="w-full h-12 sm:h-14 text-base sm:text-lg font-bold"
            onClick={handleGoToDashboard}
          >
            Przejdź do panelu użytkownika
            <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
          </Button>

          <p className="text-xs sm:text-sm text-muted-foreground">
            Automatyczne przekierowanie za {countdown} {countdown === 1 ? "sekundę" : "sekund"}...
          </p>
        </div>

        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-border">
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
            Potwierdzenie płatności zostało wysłane na Twój adres email.
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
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

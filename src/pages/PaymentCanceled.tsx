import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft, RefreshCw, HelpCircle, CreditCard, Shield } from "lucide-react";

const PaymentCanceled = () => {
  const navigate = useNavigate();

  const commonIssues = [
    {
      icon: CreditCard,
      title: "Karta została odrzucona",
      description: "Sprawdź limit karty lub użyj innej metody płatności."
    },
    {
      icon: Shield,
      title: "Weryfikacja 3D Secure",
      description: "Upewnij się, że autoryzowałeś transakcję w aplikacji banku."
    },
    {
      icon: RefreshCw,
      title: "Sesja wygasła",
      description: "Spróbuj ponownie - sesja płatności mogła wygasnąć."
    }
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-6 sm:p-8 md:p-12 text-center">
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-destructive/10 flex items-center justify-center">
            <XCircle className="w-8 h-8 sm:w-12 sm:h-12 text-destructive" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 sm:mb-4">
          Płatność nie powiodła się
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 sm:mb-8">
          Nie martw się - nie zostały pobrane żadne środki. Możesz spróbować ponownie.
        </p>

        <div className="bg-muted/50 border border-border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center justify-center gap-2">
            <HelpCircle className="w-5 h-5 text-muted-foreground" />
            Możliwe przyczyny
          </h2>
          <div className="grid gap-4">
            {commonIssues.map((issue, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 text-left bg-background/50 rounded-lg p-3"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <issue.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm sm:text-base">{issue.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{issue.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <Button 
            size="lg" 
            className="w-full h-12 sm:h-14 text-base sm:text-lg font-bold"
            onClick={() => navigate("/#kup-teraz")}
          >
            <RefreshCw className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
            Spróbuj ponownie
          </Button>

          <Button 
            variant="outline" 
            size="lg" 
            className="w-full h-12 sm:h-14 text-base sm:text-lg"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
            Wróć do strony głównej
          </Button>
        </div>

        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-border">
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
            Problem się powtarza? Skontaktuj się z nami - pomożemy!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a 
              href="mailto:support@zerodymu.pl" 
              className="text-primary hover:underline font-medium text-sm"
            >
              support@zerodymu.pl
            </a>
            <span className="hidden sm:inline text-muted-foreground">•</span>
            <Link 
              to="/pomoc" 
              className="text-primary hover:underline font-medium text-sm"
            >
              Centrum pomocy
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PaymentCanceled;
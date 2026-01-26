import { Lock, ShieldCheck, CreditCard, CheckCircle, Award, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";

interface SecurityCertificatesProps {
  className?: string;
  variant?: "full" | "compact";
}

const SecurityCertificates = ({ className = "", variant = "full" }: SecurityCertificatesProps) => {
  const certificates = [
    {
      icon: Lock,
      title: "SSL 256-bit",
      description: "Wszystkie dane są szyfrowane zaawansowanym protokołem SSL. Twoje informacje są w pełni bezpieczne.",
      badge: "Aktywny"
    },
    {
      icon: ShieldCheck,
      title: "RODO (GDPR)",
      description: "Przestrzegamy europejskich standardów ochrony danych osobowych. Twoja prywatność jest dla nas priorytetem.",
      badge: "Zgodny"
    },
    {
      icon: CreditCard,
      title: "Stripe Payments",
      description: "Płatności obsługiwane przez Stripe - ten sam system, któremu ufają Apple, Amazon i Google.",
      badge: "Certyfikowany"
    },
    {
      icon: Award,
      title: "PCI DSS Level 1",
      description: "Najwyższy poziom bezpieczeństwa płatności kartami. Twoje dane karty nigdy nie trafiają na nasz serwer.",
      badge: "Certyfikowany"
    },
    {
      icon: CheckCircle,
      title: "30-dniowa gwarancja",
      description: "Pełny zwrot pieniędzy bez pytań w ciągu 30 dni. Zero ryzyka dla Ciebie.",
      badge: "Aktywna"
    },
    {
      icon: Globe,
      title: "HTTPS Everywhere",
      description: "Każda strona w naszym serwisie jest chroniona protokołem HTTPS. Bezpieczne połączenie gwarantowane.",
      badge: "Aktywny"
    }
  ];

  if (variant === "compact") {
    return (
      <div className={`grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-4 ${className}`}>
        {certificates.map(({ icon: Icon, title, badge }) => (
          <div 
            key={title} 
            className="flex flex-col items-center justify-center p-3 md:p-4 bg-secondary rounded-lg border text-center"
          >
            <Icon className="w-6 h-6 md:w-8 md:h-8 text-primary mb-2" />
            <span className="text-[10px] md:text-xs font-medium text-foreground line-clamp-2">{title}</span>
            <span className="text-[9px] md:text-[10px] text-primary font-semibold mt-1">{badge}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="text-center mb-8 md:mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/10 mb-4 md:mb-6">
          <ShieldCheck className="w-8 h-8 md:w-10 md:h-10 text-primary" />
        </div>
        <h2 className="text-2xl md:text-4xl font-black mb-2 md:mb-4">Twoje bezpieczeństwo to nasz priorytet</h2>
        <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
          Korzystamy z najnowocześniejszych technologii zabezpieczeń, aby chronić Twoje dane i transakcje.
        </p>
      </div>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {certificates.map(({ icon: Icon, title, description, badge }) => (
          <Card 
            key={title} 
            className="p-4 md:p-6 hover:border-primary hover:shadow-premium-lg transition-all group"
          >
            <div className="flex items-start gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 md:mb-2">
                  <h3 className="font-bold text-sm md:text-base">{title}</h3>
                  <span className="text-[10px] md:text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                    {badge}
                  </span>
                </div>
                <p className="text-xs md:text-sm text-muted-foreground">{description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Trust Footer */}
      <div className="mt-8 md:mt-12 text-center p-4 md:p-6 bg-secondary rounded-xl">
        <p className="text-xs md:text-sm text-muted-foreground">
          🔒 Wszystkie transakcje są szyfrowane i bezpieczne. Nigdy nie przechowujemy pełnych danych Twojej karty.
        </p>
      </div>
    </div>
  );
};

export default SecurityCertificates;

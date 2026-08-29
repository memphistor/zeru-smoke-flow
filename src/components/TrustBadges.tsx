import { ShieldCheck, CreditCard, Wallet } from "lucide-react";

interface TrustBadgesProps {
  className?: string;
  variant?: "horizontal" | "vertical";
}

const TrustBadges = ({ className = "", variant = "horizontal" }: TrustBadgesProps) => {
  const badges = [
    { icon: ShieldCheck, label: "14 dni gwarancji" },
    { icon: CreditCard, label: "Stripe" },
    { icon: Wallet, label: "Apple Pay • Google Pay • Amazon Pay" },
  ];

  if (variant === "vertical") {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        {badges.map(({ icon: Icon, label }) => (
          <div 
            key={label} 
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <Icon className="w-4 h-4 text-primary" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center gap-3 md:gap-6 flex-wrap ${className}`}>
      {badges.map(({ icon: Icon, label }) => (
        <div 
          key={label} 
          className="flex items-center gap-1.5 md:gap-2 px-3 py-1.5 bg-secondary rounded-full border"
        >
          <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
          <span className="text-xs md:text-sm font-medium text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
};

export default TrustBadges;

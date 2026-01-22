import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Lock } from "lucide-react";

interface StickyMobileCTAProps {
  onClick: () => void;
  isLoading?: boolean;
}

const StickyMobileCTA = ({ onClick, isLoading = false }: StickyMobileCTAProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling 500px
      setIsVisible(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-background/95 backdrop-blur-lg border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.1)] p-3 safe-area-inset-bottom">
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black">97 zł</span>
            <span className="text-sm text-muted-foreground line-through">197 zł</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="w-3 h-3 text-primary" />
            <span>Bezpieczna płatność</span>
          </div>
        </div>
        <Button 
          onClick={onClick}
          disabled={isLoading}
          size="lg"
          className="h-12 px-6 font-bold shadow-lg text-sm whitespace-nowrap"
        >
          {isLoading ? "Ładowanie..." : "🔥 Kup teraz"}
        </Button>
      </div>
    </div>
  );
};

export default StickyMobileCTA;

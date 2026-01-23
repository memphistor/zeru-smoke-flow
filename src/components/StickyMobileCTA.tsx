import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

interface StickyMobileCTAProps {
  onClick: () => void;
  isLoading?: boolean;
}

const StickyMobileCTA = ({ onClick, isLoading = false }: StickyMobileCTAProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // Show after scrolling 400px (earlier on mobile)
          setIsVisible(window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    };

    // Use passive listener for better scroll performance
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed left-0 right-0 z-50 lg:hidden bg-background/98 border-t border-border"
      style={{
        bottom: 0,
        paddingBottom: `max(12px, env(safe-area-inset-bottom, 12px))`,
        WebkitBackdropFilter: 'blur(24px)',
        backdropFilter: 'blur(24px)',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
        WebkitTransform: 'translateZ(0)',
        transform: 'translateZ(0)',
      }}
    >
      <div className="flex items-center justify-between gap-2 px-3 pt-3 sm:px-4 sm:gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-lg sm:text-xl font-black whitespace-nowrap">97 zł</span>
            <span className="text-xs sm:text-sm text-muted-foreground line-through">197 zł</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
            <Lock className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">Bezpieczna płatność</span>
          </div>
        </div>
        <Button 
          onClick={onClick}
          disabled={isLoading}
          size="lg"
          className="h-11 sm:h-12 px-4 sm:px-6 font-bold shadow-lg text-xs sm:text-sm whitespace-nowrap flex-shrink-0 active:scale-[0.98] transition-transform"
        >
          {isLoading ? "..." : "🔥 Kup teraz"}
        </Button>
      </div>
    </div>
  );
};

export default StickyMobileCTA;

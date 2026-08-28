import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { trackCtaClick } from "@/lib/analytics";

interface StickyMobileCTAProps {
  onClick: () => void;
  isLoading?: boolean;
}

const StickyMobileCTA = ({ onClick, isLoading = false }: StickyMobileCTAProps) => {
  // Always visible - no loading delay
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
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
            <Lock className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">Bezpieczna płatność · 30 dni gwarancji</span>
          </div>
        </div>
        <Button 
          onClick={() => {
            trackCtaClick("sticky_mobile_cta", "kup_teraz");
            onClick();
          }}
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

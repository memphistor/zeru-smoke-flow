import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Gift, Clock } from "lucide-react";
import { trackPopupView } from "@/lib/analytics";

interface ExitIntentPopupProps {
  onCheckout: () => void;
}

const ExitIntentPopup = ({ onCheckout }: ExitIntentPopupProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Popup only makes sense on desktop (real mouse-leave exit intent).
    // On touch devices it fired on fast scroll-up and rendered in a broken,
    // unclosable position — disable it entirely there.
    const isTouchDevice =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;
    if (isTouchDevice) return;

    // Check if popup was already shown in this session
    if (sessionStorage.getItem("exitPopupShown")) {
      setHasShown(true);
      return;
    }

    let cleanedUp = false;

    const showOnce = (trigger: string) => {
      if (cleanedUp) return;
      trackPopupView("exit_intent", trigger);
      setIsOpen(true);
      setHasShown(true);
      sessionStorage.setItem("exitPopupShown", "true");
      cleanup();
    };

    // Desktop: mouse leaves viewport through the top edge
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) showOnce("mouse_leave");
    };

    // Mobile: no mouseleave exists. Use exit-like signals instead:
    // 1) fast upward scroll (user heading back to the address bar / back button)
    // 2) tab hidden after meaningful engagement
    const isTouch =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;

    let lastY = window.scrollY;
    let engaged = false;
    const engageTimer = window.setTimeout(() => {
      engaged = true;
    }, 20000);

    let maxY = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      const delta = lastY - y;
      lastY = y;
      if (y > maxY) maxY = y;
      // user must have explored the page (or spent 20s) before we treat a
      // fast upward flick near the top as exit intent
      const scrolledEnough = engaged || maxY > window.innerHeight;
      if (scrolledEnough && delta > 80 && y < 400) showOnce("scroll_up");
    };


    const handleVisibility = () => {
      if (document.visibilityState === "hidden" && engaged) showOnce("tab_hidden");
    };

    if (isTouch) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      document.addEventListener("visibilitychange", handleVisibility);
    } else {
      document.addEventListener("mouseleave", handleMouseLeave);
    }

    function cleanup() {
      cleanedUp = true;
      window.clearTimeout(engageTimer);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("mouseleave", handleMouseLeave);
    }

    return cleanup;
  }, []);


  const handleCheckout = () => {
    setIsOpen(false);
    onCheckout();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[85vh] overflow-y-auto rounded-2xl border-primary/20 bg-background p-4 sm:p-6">

        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Gift className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold text-foreground">
            Poczekaj! Mamy dla Ciebie specjalną ofertę
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-base mt-2">
            Nie przegap okazji na rozpoczęcie nowego życia bez papierosów
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-primary" />
              <span className="font-semibold text-foreground">Oferta ograniczona czasowo</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Kurs "ZeroDymu" za jedyne <span className="font-bold text-primary">97 zł</span> zamiast 
              <span className="line-through ml-1">197 zł</span>
            </p>
          </div>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center text-primary text-xs">✓</span>
              Dożywotni dostęp do wszystkich modułów
            </li>
            <li className="flex items-center gap-2">
              <span className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center text-primary text-xs">✓</span>
              30-dniowa gwarancja zwrotu pieniędzy
            </li>
            <li className="flex items-center gap-2">
              <span className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center text-primary text-xs">✓</span>
              Dodatkowe materiały i ćwiczenia PDF
            </li>
          </ul>

          <div className="flex flex-col gap-2 pt-2">
            <Button 
              onClick={handleCheckout}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6"
            >
              Kup teraz
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setIsOpen(false)}
              className="w-full text-muted-foreground hover:text-foreground"
            >
              Nie, dziękuję
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExitIntentPopup;

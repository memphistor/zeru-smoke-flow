import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";

interface BuyCourseCTAProps {
  /** Pokaż dodatkowy przycisk "Dowiedz się więcej" */
  showSecondary?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
  /** Ustawienie w rzędzie zamiast kolumny */
  inline?: boolean;
  label?: string;
}

/**
 * Jeden wspólny przycisk zakupu kursu dla całego panelu użytkownika.
 * Zawsze prowadzi bezpośrednio do płatności (Stripe Checkout).
 */
export const BuyCourseCTA = ({
  showSecondary = true,
  size = "default",
  className = "",
  inline = false,
  label = "Kup kurs ZeroDymu",
}: BuyCourseCTAProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [discount, setDiscount] = useState<{ code: string; percent: number } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Pobierz aktywny (niewykorzystany) kod rabatowy użytkownika
  useEffect(() => {
    let cancelled = false;
    const loadDiscount = async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase
        .from("discount_codes")
        .select("code, discount_percent, redeemed_at")
        .eq("user_id", auth.user.id)
        .maybeSingle();
      if (cancelled) return;
      if (data && !data.redeemed_at && data.discount_percent > 0) {
        setDiscount({ code: data.code, percent: data.discount_percent });
      } else {
        setDiscount(null);
      }
    };
    loadDiscount();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePurchase = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: discount ? { discount_code: discount.code } : {},
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error("Brak adresu płatności");
    } catch (error: any) {
      toast({
        title: "Błąd płatności",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`flex ${inline ? "flex-row flex-wrap items-center" : "flex-col"} gap-2 ${className}`}
    >
      <Button size={size} onClick={handlePurchase} disabled={isLoading} className={inline ? "" : "w-full"}>
        {isLoading ? "Przekierowuję..." : label}
      </Button>
      {discount && (
        <p className="text-xs text-muted-foreground w-full">
          Zniżka -{discount.percent}% (kod {discount.code}) zostanie naliczona automatycznie przy
          płatności.
        </p>
      )}
      {showSecondary && (
        <Button
          size={size}
          variant="outline"
          onClick={() => navigate("/")}
          className={inline ? "" : "w-full"}
        >
          Dowiedz się więcej
        </Button>
      )}
    </div>
  );
};

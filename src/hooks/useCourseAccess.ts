import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Sprawdza, czy zalogowany użytkownik posiada już kurs (opłacony zakup).
 * Używane do ukrywania reklam i przycisków sprzedażowych.
 */
export const useCourseAccess = () => {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const check = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          if (active) {
            setHasAccess(false);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from("purchases")
          .select("id")
          .eq("user_id", session.user.id)
          .eq("status", "completed")
          .limit(1);

        if (error) throw error;
        if (active) setHasAccess((data?.length ?? 0) > 0);
      } catch (error) {
        console.error("Error checking course access:", error);
        if (active) setHasAccess(false);
      } finally {
        if (active) setLoading(false);
      }
    };

    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return { hasAccess, loading };
};

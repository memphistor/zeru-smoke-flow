import { supabase } from "@/integrations/supabase/client";

/**
 * Rejestruje dzisiejszą aktywność użytkownika (dla licznika serii dni).
 * Bezpieczne do wywołania wielokrotnie — jeden wpis na dzień.
 */
export async function logDailyActivity(userId?: string | null) {
  if (!userId) return;

  const today = new Date().toISOString().split("T")[0];

  const { error } = await supabase
    .from("daily_activities")
    .upsert(
      { user_id: userId, activity_date: today },
      { onConflict: "user_id,activity_date", ignoreDuplicates: true }
    );

  if (error) {
    console.error("Nie udało się zapisać aktywności dnia:", error.message);
  }
}

/**
 * Tłumaczy techniczne błędy (Supabase/sieć) na czytelne komunikaty po polsku.
 */
export function getErrorMessage(error: any): string {
  const message = (error?.message || "").toLowerCase();

  if (!message) return "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.";

  if (message.includes("invalid login credentials")) {
    return "Nieprawidłowy email lub hasło";
  }
  if (message.includes("user already registered") || message.includes("already registered")) {
    return "Ten email jest już zarejestrowany. Spróbuj się zalogować.";
  }
  if (message.includes("email not confirmed")) {
    return "Email nie został potwierdzony. Sprawdź swoją skrzynkę.";
  }
  if (message.includes("jwt") || message.includes("session") || error?.status === 401) {
    return "Twoja sesja wygasła. Zaloguj się ponownie.";
  }
  if (
    message.includes("row-level security") ||
    message.includes("permission denied") ||
    message.includes("violates row-level") ||
    error?.code === "42501"
  ) {
    return "Nie masz dostępu do tych danych.";
  }
  if (message.includes("duplicate key") || error?.code === "23505") {
    return "Ten wpis już istnieje.";
  }
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Zbyt wiele prób. Spróbuj ponownie za chwilę.";
  }
  if (message.includes("network") || message.includes("fetch") || message.includes("failed to fetch")) {
    return "Błąd połączenia. Sprawdź internet i spróbuj ponownie.";
  }

  return "Coś poszło nie tak. Spróbuj ponownie za chwilę.";
}

# Migracja backendu z Lovable Cloud na własny Supabase

Wykonaj **przed** anulowaniem subskrypcji Lovable.

## 1. Eksport z Lovable

1. Otwórz projekt [Breathe Free Landing](https://lovable.dev/projects/1491c125-a9d7-4dba-bd3b-10accd9d7675).
2. Wyeksportuj bazę według dokumentacji Lovable: [Export your database](https://docs.lovable.dev/).
3. Zapisz dump (schema + dane użytkowników, kursy, zakupy).

## 2. Nowy projekt Supabase

1. https://supabase.com → New project.
2. Zainstaluj CLI: `brew install supabase/tap/supabase` (lub npm i `@supabase/cli`).
3. W katalogu tego repo:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy create-payment
supabase functions deploy verify-payment
```

## 3. Sekrety funkcji (Dashboard → Edge Functions → Secrets)

Ustaw zmienne wymagane w `supabase/functions/create-payment` i `verify-payment` (np. klucze Stripe — te same co w Lovable / Stripe Dashboard).

## 4. Import danych

Zaimportuj wyeksportowany dump do nowego projektu (Supabase SQL Editor lub `psql`).

## 5. Stripe

W [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks) ustaw endpointy:

- `https://YOUR_PROJECT.supabase.co/functions/v1/create-payment` (według logiki w funkcjach)
- `https://YOUR_PROJECT.supabase.co/functions/v1/verify-payment`

Dopasuj do ścieżek zdefiniowanych w kodzie funkcji.

## 6. Frontend

1. Ustaw `VITE_SUPABASE_URL` i `VITE_SUPABASE_PUBLISHABLE_KEY` w GitHub Secrets.
2. Uruchom workflow Deploy GitHub Pages lub push na `main`.

## Stan na 2026-12-05

Schemat jest w `supabase/migrations`. Funkcje `create-payment` i `verify-payment` czytają sekrety tylko ze środowiska Supabase (`STRIPE_SECRET_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Tych wartości nie ma w repozytorium i nie da się ich skopiować z Lovable Cloud bez panelu.

Nowy projekt Supabase nie został założony: na tym komputerze nie ma CLI ani `SUPABASE_ACCESS_TOKEN`.

Liczby wierszy w Lovable Cloud: kurs 1, moduły 6, lekcje 96, pytania 331, wpisy na blogu 6, konta auth 6, zakup 1 (status completed, 9700 groszy). Treść kursu (lekcje i quiz) jest zapisana lokalnie w `~/FP-DEV/zerodymu-backup/`. Bucket `ebooks` istnieje i jest publiczny; lista obiektów wróciła pusta.

Aplikacja mobilna `memphistor/ZeroDymu` nie zawiera w drzewie `main` plików Supabase. Nie przekierowuj jej na nowy projekt, dopóki nie sprawdzisz konfiguracji EAS poza repo.

Anulowanie Lovable przed nowym projektem, importem i podmianą sekretów CI wyłączy logowanie i płatności.

## 7. Weryfikacja

- Rejestracja / logowanie
- Panel użytkownika i postęp kursu
- Testowa płatność (tryb Stripe test)
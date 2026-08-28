# Audyt panelu użytkownika (po zalogowaniu)

Zakres: `/dashboard`, `/course/module/:n`, `/materialy`, `/pomoc`, `/auth`, strony płatności oraz wszystkie komponenty dashboardu.

Podsumowanie: panel działa i ma poprawne zabezpieczenia po stronie bazy (RLS na modułach i lekcjach realnie sprawdza zakup i harmonogram odblokowania — potwierdzone w migracjach). Problemy są głównie funkcjonalne i UX-owe: jedna funkcja jest całkowicie martwa, jeden główny przycisk prowadzi donikąd, a postęp kursu liczony jest na dwa różne sposoby.

## 1. Błędy krytyczne (do naprawy w pierwszej kolejności)

1. **Seria dni („streak”) nigdy nie działa.** Dashboard czyta tabelę `daily_activities`, ale nic w aplikacji nigdy do niej nie zapisuje. Licznik serii zawsze pokazuje 0, a osiągnięcia „Tydzień mocy” i „Miesiąc determinacji” są nieosiągalne. Dodatkowo FAQ w `/pomoc` opisuje tę mechanikę jako działającą.
  Naprawa: zapisywać aktywność przy logowaniu papierosów / odznaczeniu nawyku / ukończeniu lekcji, albo usunąć licznik i te osiągnięcia.
2. **Przycisk „Kontynuuj naukę” prowadzi donikąd.** `NextLessonCard` kieruje na `/course/module/X/lesson/Y`, a taka trasa nie istnieje w routerze — użytkownik trafia na 404. To najważniejszy przycisk panelu.
  Naprawa: dodać trasę lekcji albo kierować na `/course/module/X`.
3. **Przycisk „Pobierz” w Materiałach nic nie robi.** Lista materiałów jest zahardkodowana, a przycisk nie ma żadnej akcji ani pliku.
  Naprawa: podpiąć realne pliki (storage) albo oznaczyć pozycje jako „wkrótce”.
4. **Dwa różne mierniki postępu.** Dashboard liczy procent z lekcji, a „Moje kursy” z modułów — te same dane mogą pokazywać sprzeczne wartości (np. 100% modułów i 60% lekcji).
  Naprawa: jedno źródło prawdy (rekomendacja: lekcje) wszędzie.

## 2. Logika trackerów

5. **Tracker niepalenia zeruje się przy braku wpisu.** Uznaje dzień za „palony”, jeśli nie ma wpisu — brak wpisu to nie to samo co zapalenie. Użytkownik traci serię za zapomnienie.
  Naprawa: brak wpisu = dzień neutralny/oczekujący, seria zerowana tylko przy wpisie > 0 lub jawnym resecie.
6. **Oszczędności można sztucznie zawyżyć.** Można edytować dowolny dzień wstecz i zmienić w nim „cel dzienny”, co przelicza sumę oszczędności. Brak walidacji i oznaczenia wpisów uzupełnianych wstecznie.
  Naprawa: cel dzienny jako ustawienie profilu (a nie pole per-dzień), ograniczenie edycji wstecz np. do 7 dni.
7. **Dwa nakładające się trackery.** `CigaretteTracker` i `SmokeFreeTracker` bazują na tych samych danych, ale mają osobne UI i osobną definicję „sukcesu” — mylące.
  Naprawa: scalić w jedną kartę z dwiema zakładkami albo jasno rozdzielić role.
8. **Rozjazd „ukończenie modułu” vs „quiz”.** Można przejść do następnego modułu po quizie, nie mając modułu oznaczonego jako ukończony — dwa niezsynchronizowane systemy.

## 3. Dostęp i komunikaty błędów

9. Blokada modułów po stronie bazy działa poprawnie, ale gdy użytkownik wejdzie na zablokowany moduł, widzi surowy techniczny komunikat błędu zamiast ekranu „Ten moduł odblokuje się za X dni”. Lepiej by było jakbyś wprowadzić, że do kolejnego modułu można przejść jak się ukończy poprzedni moduł i/lub quiz bo to odblokowywanie modułów po dniach będzie za trudne i frustrujące dla użytkownika. 
10. `ModuleUnlockStatus` pobiera zakupy bez filtra po użytkowniku (polega tylko na RLS) — do poprawy dla bezpieczeństwa na przyszłość.
11. Wszystkie trackery pokazują nieprzetłumaczone błędy techniczne z bazy. W `/auth` istnieje gotowa funkcja tłumacząca błędy — do reużycia w całym panelu.

## 4. Spójność i UX

12. **Pięć różnych przycisków „Kup kurs”** w panelu (karta lekcji, moje kursy, zdrowie, moduły, materiały) — różny wygląd i różne zachowanie: część otwiera płatność, część tylko przenosi na stronę główną.
  Naprawa: jeden wspólny komponent CTA.
13. Niespójne nazewnictwo: „Panel użytkownika” / „Panel główny”; „Dodatkowe materiały” w menu vs „Materiały dodatkowe” w nagłówku strony.
14. Gdy dane się nie załadują, panel i tak renderuje same zera bez informacji o błędzie.
15. Stan zwinięcia sekcji zapisywany w przeglądarce bez rozróżnienia konta — przenosi się między użytkownikami na wspólnym urządzeniu.

## 5. Mobile

16. `CigaretteTracker`, `HabitsTracker`, `AchievementsList` i `ModuleUnlockStatus` nie mają wariantów mobilnych rozmiarów (stałe duże czcionki i paddingi), w odróżnieniu od reszty panelu — karty wyglądają nieproporcjonalnie na telefonie.

## 6. Wydajność

17. Dashboard wykonuje 8 zapytań jeden po drugim zamiast równolegle.
18. „Moje kursy” robi 2 dodatkowe zapytania na każdy kurs w pętli (N+1).
19. Każdy zapis (papierosy, nawyk) przeładowuje cały dashboard (wszystkie 8 zapytań).
20. Brak cache (react-query) — powrót z lekcji do panelu pobiera wszystko od nowa.
21. Oszczędności liczone przez pobranie wszystkich historycznych wpisów do przeglądarki zamiast agregacji w bazie.

## 7. Dostępność

22. Klikalne karty i divy (nawyki, moduły, kursy) bez obsługi klawiatury i roli przycisku.
23. Brak `aria-hidden` na ikonach dekoracyjnych, brak `aria-live` na dynamicznych licznikach.
24. Etykiety `text-[10px]` w kafelkach statystyk — zbyt małe wg WCAG.
25. Formularz dodawania nawyku bez etykiet pól.

## Proponowana kolejność wdrożenia

- **Etap 1 (krytyczne, szybkie):** punkty 1–4 + 9 — martwa seria dni, martwy przycisk lekcji, przycisk pobierania, jeden miernik postępu, czytelny ekran zablokowanego modułu.
- **Etap 2 (logika trackerów):** punkty 5–8.
- **Etap 3 (spójność i mobile):** punkty 11–16.
- **Etap 4 (wydajność i dostępność):** punkty 17–25.

## Szczegóły techniczne

- `src/pages/Dashboard.tsx:169-175, 220-269` — odczyt `daily_activities` bez żadnego zapisu w repo; `fetchData` (116-205) sekwencyjny.
- `src/components/dashboard/NextLessonCard.tsx:181` — nawigacja do nieistniejącej trasy (`src/App.tsx:61` ma tylko `/course/module/:moduleNumber`).
- `src/components/dashboard/MyCourses.tsx:124-144` — pętla `for ... await` (N+1); postęp z `user_progress` (moduły).
- `src/components/dashboard/SmokeFreeTracker.tsx:86-88` — `isActive` tylko przy dzisiejszym logu = 0.
- `src/components/dashboard/CigaretteTracker.tsx:74-101, 105-148` — sumowanie oszczędności po stronie klienta, edycja `daily_goal` wstecz; brak klas `md:`.
- `src/components/dashboard/ModuleUnlockStatus.tsx:26-32` — `purchases` bez `.eq("user_id", ...)`.
- `src/pages/CourseModule.tsx:64-70, 83-95, 117-146, 335` — brak obsługi braku dostępu, insert `user_progress` dla zablokowanych modułów, rozjazd quiz/ukończenie.
- `src/pages/Materials.tsx:56-137, 262-279` — dane zahardkodowane, przycisk bez akcji.
- `src/pages/Auth.tsx:85-108` — `getErrorMessage` do reużycia.
- Pozytywy: `ModuleQuiz` waliduje odpowiedzi przez RPC po stronie serwera; RLS na `course_modules` i `lessons` sprawdza zakup i harmonogram.
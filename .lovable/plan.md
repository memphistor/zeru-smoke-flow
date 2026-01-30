
# Plan poprawek dashboardu ZeroDymu

## Podsumowanie

Ten plan obejmuje 15 głównych poprawek i ulepszeń dashboardu, które dotyczą zarówno problemów funkcjonalnych (błędy RLS, niepoprawne obliczanie postępu), jak i architektury (dodanie struktury lekcji do kursu, system quizów po lekcjach) oraz UX (boczne menu, rozwijane sekcje, wykresy).

---

## Faza 1: Poprawki krytyczne (błędy blokujące)

### 1.1 Naprawa błędów RLS dla `cigarette_logs` i `user_habits`

**Problem:** Użytkownik otrzymuje błędy "new row violates row-level security policy" przy próbie dodania papierosów lub nawyku.

**Rozwiązanie:**
- Zbadanie, czy `userId` jest poprawnie przekazywane do komponentów
- Dodanie walidacji że użytkownik jest zalogowany przed wykonaniem operacji INSERT
- Upewnienie się, że sesja Supabase jest aktywna przed zapisem

**Pliki do edycji:**
- `src/components/dashboard/CigaretteTracker.tsx`
- `src/components/dashboard/HabitsTracker.tsx`
- `src/pages/Dashboard.tsx`

---

## Faza 2: Architektura lekcji i quizów

### 2.1 Utworzenie tabeli `lessons` w bazie danych

**Problem:** Kurs składa się tylko z modułów, ale nie ma lekcji. Użytkownik chce, żeby moduły zawierały lekcje.

**Rozwiązanie - nowa tabela:**
```text
lessons:
  - id (uuid, PK)
  - module_id (uuid, FK -> course_modules)
  - lesson_number (integer)
  - title (text)
  - description (text)
  - content (text) - placeholder na treść
  - created_at (timestamp)
```

**Polityki RLS:**
- SELECT: użytkownik ma dostęp jeśli ukończył poprzednią lekcję lub to pierwsza lekcja modułu

### 2.2 Utworzenie tabeli `user_lesson_progress`

```text
user_lesson_progress:
  - id (uuid, PK)
  - user_id (uuid, FK -> auth.users)
  - lesson_id (uuid, FK -> lessons)
  - completed (boolean)
  - completed_at (timestamp)
```

### 2.3 System quizów po lekcjach i modułach

**Problem:** Szybki quiz powinien być po każdej lekcji, większy quiz po module.

**Rozwiązanie:**
- Modyfikacja tabeli `quiz_questions` - dodanie kolumny `lesson_id` (nullable)
- Quizy z `lesson_id` = quiz po lekcji (1-2 pytania)
- Quizy z tylko `module_id` = quiz utrwalający po module (3 pytania - już istnieje)

### 2.4 Wyłączenie odblokowywania po dniach

**Problem:** Moduły/lekcje odblokowują się po dniach od zakupu - należy to zmienić na odblokowywanie po ukończeniu poprzednich.

**Rozwiązanie:**
- Utworzenie nowej funkcji bazy danych `user_has_lesson_access(user_id, module_id, lesson_number)` sprawdzającej czy poprzednia lekcja jest ukończona
- Modyfikacja funkcji `user_has_module_access` - moduł dostępny gdy ukończono quiz utrwalający poprzedniego modułu
- Aktualizacja komponentu `ModuleUnlockStatus.tsx`

---

## Faza 3: Poprawki wyświetlania postępu

### 3.1 Poprawne obliczanie postępu kursu

**Problem:** Kurs pokazuje 100% ukończenia mimo że nie jest ukończony.

**Rozwiązanie:**
- Postęp kursu = (ukończone lekcje / wszystkie lekcje) * 100%
- Dodanie informacji: "X/Y lekcji ukończonych"
- Dodanie: "Pozostało Z lekcji w aktualnym module"

**Pliki do edycji:**
- `src/pages/Dashboard.tsx`
- `src/components/dashboard/MyCourses.tsx`

### 3.2 Wyświetlanie kolejnej lekcji na górze dashboardu

**Problem:** Na górze dashboardu powinna być wyświetlona kolejna lekcja do zrobienia.

**Rozwiązanie:**
- Nowy komponent `NextLessonCard.tsx`
- Umieszczenie go zaraz po sekcji "Witaj z powrotem"
- Przyciski: "Kontynuuj naukę" i "Zobacz plan lekcji"

---

## Faza 4: Reorganizacja layoutu dashboardu

### 4.1 Boczne menu nawigacyjne

**Problem:** Brak bocznego menu do nawigacji po dashboardzie.

**Rozwiązanie:**
- Dodanie sticky sidebar na desktop (>1024px)
- Na mobile: pozostawienie obecnego dropdown menu
- Sekcje w menu: Postęp kursu, Moje lekcje, Tracker palenia, Nawyki, Osiągnięcia, Zdrowie

**Pliki do edycji:**
- `src/pages/Dashboard.tsx`
- Nowy komponent: `src/components/dashboard/DashboardSidebar.tsx`

### 4.2 Zmiana kolejności sekcji

**Problem:** Tracker niepalenia powinien być niżej niż kalkulator papierosów.

**Nowa kolejność:**
1. Kolejna lekcja (nowe)
2. Moje kursy
3. Statystyki (grid 4 kolumn)
4. Postęp kursu (progress bar)
5. **Kalkulator papierosów** (przeniesiony wyżej)
6. **Tracker niepalenia** (przeniesiony niżej)
7. Wykres papierosów (nowe)
8. Moje nawyki
9. Osiągnięcia (rozwijane)
10. Regeneracja zdrowia (rozwijane)
11. Moduły kursu (rozwijane)
12. Instalacja PWA

---

## Faza 5: Nowe funkcjonalności

### 5.1 Wykres liczby wypalonych papierosów

**Problem:** Brak wykresu pokazującego historię palenia.

**Rozwiązanie:**
- Nowy komponent `CigaretteChart.tsx`
- Wykres liniowy z punktami (recharts)
- Oś X: daty, Oś Y: liczba papierosów
- Aktualizacja po zapisaniu nowych danych

### 5.2 Wsteczne wpisywanie papierosów

**Problem:** Kalkulator umożliwia tylko wpis na dzisiaj.

**Rozwiązanie:**
- Dodanie selektora daty w `CigaretteTracker.tsx`
- Możliwość wyboru dowolnej daty wstecz
- Walidacja: nie można wpisywać w przyszłość

### 5.3 Statystyka dni przerabiania kursu z rzędu

**Problem:** Brak widocznej statystyki dni aktywności w kursie.

**Rozwiązanie:**
- Wykorzystanie istniejącej tabeli `daily_activities`
- Dodanie widocznej karty "Seria nauki" obok "Seria niepalenia"
- Modyfikacja `StreakCounter.tsx`

### 5.4 Rozwijane sekcje

**Problem:** Sekcje statystyczne powinny być zwijane/rozwijane.

**Rozwiązanie:**
- Użycie komponentu `Collapsible` z Radix UI
- Domyślnie rozwinięte: Osiągnięcia, Zdrowie, Moduły kursu
- Zapisywanie stanu w localStorage

**Pliki do edycji:**
- `src/components/dashboard/AchievementsList.tsx`
- `src/components/dashboard/HealthTimeline.tsx`
- Sekcja Moduły w `Dashboard.tsx`

---

## Faza 6: Poprawka instrukcji PWA

### 6.1 Podział instrukcji według przeglądarki

**Problem:** Instrukcje PWA dzielą się na Apple/Android, ale powinny dzielić się na Safari/Chrome.

**Rozwiązanie:**
- Safari (iOS i macOS)
- Chrome (Android i iOS)
- Firefox (opcjonalnie)

**Plik do edycji:**
- `src/components/InstallPWAInstructions.tsx`

---

## Szczegóły techniczne

### Migracje bazy danych:

```text
1. Utworzenie tabeli `lessons`
2. Utworzenie tabeli `user_lesson_progress`
3. Dodanie kolumny `lesson_id` do `quiz_questions`
4. Utworzenie funkcji `user_has_lesson_access`
5. Modyfikacja funkcji `user_has_module_access`
6. Dodanie przykładowych lekcji (placeholdery)
```

### Nowe komponenty React:

```text
- src/components/dashboard/NextLessonCard.tsx
- src/components/dashboard/DashboardSidebar.tsx
- src/components/dashboard/CigaretteChart.tsx
- src/components/dashboard/CollapsibleSection.tsx
- src/components/course/LessonQuiz.tsx
```

### Komponenty do modyfikacji:

```text
- src/pages/Dashboard.tsx (layout, kolejność, sidebar)
- src/pages/CourseModule.tsx (lekcje wewnątrz modułu)
- src/components/dashboard/CigaretteTracker.tsx (data wsteczna, walidacja)
- src/components/dashboard/HabitsTracker.tsx (walidacja userId)
- src/components/dashboard/MyCourses.tsx (postęp na bazie lekcji)
- src/components/dashboard/ModuleUnlockStatus.tsx (unlocking po ukończeniu)
- src/components/dashboard/StreakCounter.tsx (seria nauki)
- src/components/dashboard/AchievementsList.tsx (collapsible)
- src/components/dashboard/HealthTimeline.tsx (collapsible)
- src/components/InstallPWAInstructions.tsx (Safari/Chrome)
```

---

## Kolejność implementacji

1. **Najpierw** - naprawić błędy RLS (faza 1) - aby użytkownik mógł korzystać z podstawowych funkcji
2. **Następnie** - migracje bazy danych dla lekcji (faza 2) - architektura
3. **Potem** - poprawki postępu i UI (fazy 3-4) - widoczne zmiany
4. **Na końcu** - nowe funkcjonalności (fazy 5-6) - dodatkowe feature'y

---

## Pytania do wyjaśnienia

Zanim rozpocznę implementację, potrzebuję odpowiedzi:

1. **Ile lekcji ma być w każdym module?** (np. 3-5 lekcji per moduł, czy różna liczba?)
2. **Czy mam utworzyć placeholder treści dla lekcji** czy zostawić puste do późniejszego uzupełnienia?
3. **Czy sidebar na desktop ma być zawsze widoczny** czy też zwijany?

Po zatwierdzeniu planu rozpocznę implementację od fazy 1.

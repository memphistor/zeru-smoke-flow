# Audyt strony sprzedażowej ZeroDymu — co poprawić

Przetestowałem stronę główną na desktopie (1280px) i mobile (390px): brak błędów w konsoli, brak poziomego scrolla, jeden `<h1>`, wszystkie obrazy mają `alt`. Technicznie jest OK — problemy dotyczą **konwersji, wiarygodności i wymogów prawnych**.

## 1. Wymogi prawne (priorytet — ryzyko przy sprzedaży)

- Stopka ma linki „Regulamin" i „Polityka Prywatności" jako `href="#"` — prowadzą donikąd. Przy sprzedaży online w PL to obowiązek (i wymóg Stripe).
  Plan: utworzyć strony `/regulamin` i `/polityka-prywatnosci` z pełną treścią (dane sprzedawcy, prawo odstąpienia 14 dni, reklamacje, RODO, cookies) i podlinkować w stopce oraz w checkoutcie.
- Brak danych sprzedawcy i kontaktu (email, forma prawna) — dodać sekcję kontaktową w stopce.
- Rok w stopce: „© 2024" — zaktualizować dynamicznie.

## 2. Wiarygodność / zgodność treści

- Opinie używają zdjęć z `i.pravatar.cc` (generyczne awatary stockowe) i te same osoby powtarzają się w dwóch sekcjach z **różnymi** danymi: Marek J. „8 mies." vs „rok", Tomasz W. „rok" vs „20 lat palenia / rok". To rzuca się w oczy.
  Plan: scalić do jednej sekcji opinii, ujednolicić dane osób, dodać dopisek „wizualizacja / imiona zmienione" lub zastąpić realnymi opiniami.
- Niespójne liczby: „12 847 osób uwolnionych" vs „847 osób dołączyło w tym miesiącu"; „€4 380 oszczędność" (euro!) vs „4 380 zł"; cena regularna raz 197 zł, raz „wartość 997 zł".
  Plan: jeden zestaw spójnych liczb w całej stronie (waluta zawsze zł, jedna cena odniesienia).
- „94% skuteczności" i porównanie z plastrami (23%/18%/5%) bez źródła — dodać przypis o pochodzeniu danych albo złagodzić sformułowanie.
- Countdown „tylko do końca tego miesiąca" resetuje się co miesiąc — sprawdzić i albo zrobić uczciwą, realnie kończącą się ofertę, albo zmienić komunikat.

## 3. Struktura i długość

Strona ma ~24 000 px wysokości (20 sekcji) — to bardzo dużo, a treści się powielają:
- „Co otrzymujesz?" występuje 2× (osobna sekcja + karta zakupowa),
- 3 osobne sekcje CTA-przypominajki („Gotowy na życie bez dymu?", „Wybieram wolność", „Dlaczego teraz?"),
- 2 sekcje opinii, 2 sekcje o gwarancji.

Plan: skrócić do ~12–13 sekcji w kolejności Hero → Dla kogo → Jak działa → Przed/Po → Koszt palenia → Metoda (3 filary) → Moduły → Opinie (scalone) → Co otrzymujesz → Gwarancja → FAQ → Zakup. Usunąć duplikaty, zachować 3 CTA rozłożone równomiernie.

## 4. Spójność CTA

Etykiety przycisków są różne: „🔥 Kup teraz", „Kup teraz", „Kupuję (97 zł)", „Dołącz za 97 zł", „Wybieram wolność", „Skorzystaj z promocji teraz". Wcześniej ustaliliśmy, że przyciski nie pokazują ceny — dwa nadal ją pokazują.
Plan: jedna główna etykieta („Kup teraz" / „Zaczynam") dla wszystkich przycisków płatności; cena wyłącznie w karcie zakupowej.

## 5. SEO i social

- `og:image` wskazuje na domyślny obrazek Lovable — zastąpić własną grafiką 1200×630.
- `canonical` = `https://zerodymu.pl`, a opublikowana domena to `zeru-smoke-flow.lovable.app` — ujednolicić.
- Brak JSON-LD: dodać `Product` (z ceną i ofertą), `FAQPage` (FAQ jest już na stronie) i `Organization`.
- `public/sitemap.xml` nie istnieje — dodać z listą tras (`/`, `/blog`, `/darmowy-ebook`, wpisy bloga).

## 6. Drobne UX

- Ikony Instagram/Facebook w stopce nie są linkami ani przyciskami (kursor „pointer", ale brak akcji) — podlinkować lub usunąć.
- Sekcja porównawcza (tabela) wymaga poziomego przewijania na mobile — dodać czytelną wskazówkę „przesuń w bok" lub przerobić na karty.
- Nawigacja nie ma linku do sekcji zakupowej; przydałby się skrót „Cena".
- Wideo hero: dodać `poster`, żeby przed załadowaniem nie było szarego prostokąta.

## Kolejność wdrożenia

1. Strony prawne + stopka (regulamin, polityka, kontakt, rok).
2. Ujednolicenie liczb, cen i etykiet CTA.
3. Skrócenie strony i usunięcie duplikatów sekcji.
4. Scalenie i uspójnienie opinii.
5. SEO: og:image, canonical, JSON-LD, sitemap.
6. Drobne UX (stopka social, tabela mobile, poster wideo).

Powiedz, które punkty wdrażam — mogę zrobić całość albo zacząć od 1–2.

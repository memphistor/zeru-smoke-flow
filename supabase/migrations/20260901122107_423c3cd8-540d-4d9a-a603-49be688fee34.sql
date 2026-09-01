UPDATE public.lessons l
SET content =
  'Dlaczego to ważne' || E'\n' ||
  COALESCE(l.description, l.title) || ' To element systemu Zero Dymu — pracujesz małymi krokami, bez polegania na sile woli.' || E'\n\n' ||
  'Co robisz w tej lekcji' || E'\n' ||
  '1. Zatrzymaj się na chwilę i nazwij sytuację, w której temat lekcji „' || l.title || '” dotyczy Ciebie najbardziej.' || E'\n' ||
  '2. Wypisz jedną rzecz, którą możesz zmienić dziś — ma być tak mała, żeby nie dało się jej nie zrobić.' || E'\n' ||
  '3. Zaplanuj konkretny moment dnia (godzina, miejsce), w którym tę zmianę wykonasz.' || E'\n\n' ||
  'Zadanie na dziś' || E'\n' ||
  'Wykonaj krok 2 jeszcze dziś i zapisz w panelu liczbę wypalonych papierosów. Konsekwencja jest ważniejsza od tempa.' || E'\n\n' ||
  'Zapamiętaj' || E'\n' ||
  'Nie rzucasz palenia jednym postanowieniem — budujesz system, w którym palenie przestaje mieć miejsce w Twoim dniu.'
WHERE l.content IS NULL OR length(trim(l.content)) = 0;
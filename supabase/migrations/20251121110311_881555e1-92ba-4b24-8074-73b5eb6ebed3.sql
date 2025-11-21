-- Create blog_posts table
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Zespół ZeroDymu',
  published_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reading_time INTEGER NOT NULL DEFAULT 5,
  category TEXT NOT NULL DEFAULT 'Zdrowie',
  featured_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- RLS Policy - everyone can read blog posts
CREATE POLICY "Anyone can view published blog posts"
ON public.blog_posts
FOR SELECT
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_blog_posts_updated_at
BEFORE UPDATE ON public.blog_posts
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Insert first blog article
INSERT INTO public.blog_posts (
  title, 
  slug, 
  excerpt, 
  content, 
  author_name, 
  reading_time, 
  category
) VALUES (
  'Jak metoda małych kroków pomaga w rzucaniu palenia',
  'metoda-malych-krokow-w-rzucaniu-palenia',
  'Odkryj, dlaczego tradycyjne metody rzucania palenia zawodzą i jak filozofia Kaizen może pomóc Ci osiągnąć trwałą wolność od nałogu.',
  E'# Wprowadzenie\n\nRzucanie palenia to jedno z najtrudniejszych wyzwań, przed którymi stają palacze. Większość prób kończy się niepowodzeniem - statystyki mówią, że tylko 3-5% osób próbujących rzucić palenie "z dnia na dzień" odnosi sukces. Dlaczego tak się dzieje? I co możemy z tym zrobić?\n\n## Problem z tradycyjnymi metodami\n\nTradycyjne podejście do rzucania palenia opiera się na sile woli i radykalnej zmianie. "Od jutra nie palę" - to zdanie słyszeli wszyscy. Problem w tym, że:**\n\n- **Siła woli jest ograniczonym zasobem** - Im więcej wysiłku wkładamy w opieranie się pokusie, tym szybciej się wyczerpujemy\n- **Radykalna zmiana wywołuje opór** - Nasz mózg jest zaprogramowany, by bronić się przed gwałtownymi zmianami\n- **Brak systemu prowadzi do nawrotów** - Bez konkretnego planu i struktury łatwo wrócić do starego nawyku\n\n## Filozofia Kaizen w praktyce\n\nKaizen to japońska filozofia ciągłego doskonalenia poprzez małe kroki. W kontekście rzucania palenia oznacza to:**\n\n### 1. Zacznij od obserwacji\n\nZanim zaczniesz ograniczać palenie, po prostu obserwuj swoje nawyki:**\n- Kiedy najczęściej sięgasz po papierosa?\n- Co się wtedy dzieje?\n- Jakie emocje temu towarzyszą?\n\nTa świadomość jest fundamentem zmiany.\n\n### 2. Wprowadzaj mikromiany\n\nZamiast od razu rzucać palenie, wprowadzaj małe zmiany:**\n- Poczekaj 5 minut przed zapaleniem następnego papierosa\n- Wypal jednego papierosa mniej dzisiaj\n- Zmień miejsce, w którym palisz\n\nKażda z tych zmian wydaje się banalna, ale razem tworzą potężną siłę.\n\n### 3. Buduj system, nie polegaj na sile woli\n\nStwórz otoczenie i nawyki, które wspierają Twoją zmianę:**\n- Unikaj miejsc i sytuacji silnie związanych z paleniem\n- Znajdź alternatywne sposoby radzenia sobie ze stresem\n- Śledź swoje postępy i celebruj małe zwycięstwa\n\n## Ikigai - znajdź swoje "dlaczego"\n\nDruga kluczowa koncepcja to Ikigai - japońskie pojęcie oznaczające "powód, dla którego wstajesz rano". W kontekście rzucania palenia chodzi o znalezienie głębszej motywacji:**\n\n- **To nie tylko o zdrowie** - choć zdrowie jest ważne, prawdziwa motywacja musi być głębsza\n- **Co chcesz zyskać?** - może więcej energii do zabawy z dziećmi? Może dumę z siebie?\n- **Kim chcesz być?** - rzucanie palenia to szansa na przemianę, na stanie się lepszą wersją siebie\n\n## Praktyczne kroki na start\n\nJeśli chcesz spróbować metody małych kroków, zacznij od:**\n\n1. **Tydzień obserwacji** - Notuj każdego papierosa: kiedy, gdzie, dlaczego\n2. **Znajdź swoje Ikigai** - Zastanów się, co naprawdę chcesz osiągnąć\n3. **Pierwszy mały krok** - Wybierz JEDNĄ małą zmianę na najbliższy tydzień\n4. **Śledź postępy** - Zapisuj swoje obserwacje i sukcesy\n\n## Podsumowanie\n\nRzucanie palenia nie musi być walką opartą na sile woli. Metoda małych kroków, zakorzeniona w filozofii Kaizen i Ikigai, oferuje łagodniejszą, ale skuteczniejszą ścieżkę do wolności od nałogu.**\n\nPamiętaj: to nie sprint, to maraton. Każdy mały krok przybliża Cię do celu.\n\n---\n\n*Chcesz dowiedzieć się więcej o metodzie małych kroków? Sprawdź nasz kurs ZeroDymu, który przeprowadzi Cię krok po kroku przez cały proces.*',
  'Zespół ZeroDymu',
  8,
  'Metoda'
);
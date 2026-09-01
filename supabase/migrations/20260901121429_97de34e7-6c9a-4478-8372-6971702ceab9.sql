-- 1. Widok publiczny z lesson_id
DROP VIEW IF EXISTS public.quiz_questions_public;
CREATE VIEW public.quiz_questions_public AS
SELECT id, module_id, lesson_id, question_text, option_a, option_b, option_c, option_d, question_order, created_at
FROM public.quiz_questions;

GRANT SELECT ON public.quiz_questions_public TO authenticated, anon;

-- 2. Zasiew pytań do lekcji (3 na lekcję)
DO $$
DECLARE
  l RECORD;
  pool_q TEXT[] := ARRAY[
    'Na czym opiera się metoda Zero Dymu?',
    'Co robisz, gdy zdarzy Ci się zapalić w trakcie kursu?',
    'Jaką rolę pełnią wyzwalacze (triggery) w paleniu?',
    'Dlaczego codzienne zapisywanie liczby papierosów jest ważne?',
    'Co oznacza zasada małych kroków (Kaizen) w rzucaniu palenia?',
    'Jak najlepiej postąpić w wyjątkowo trudnym dniu?'
  ];
  pool_a TEXT[] := ARRAY[
    'Na sile woli i zaciskaniu zębów',
    'Rezygnujesz z kursu',
    'Nie mają żadnego znaczenia',
    'Bo daje realny obraz postępu i wzmacnia nawyk',
    'Nagłą, radykalną zmianę w jeden dzień',
    'Odłożyć naukę na później'
  ];
  pool_b TEXT[] := ARRAY[
    'Na systemie małych, powtarzalnych kroków',
    'Zaczynasz wszystko od zera i karzesz się',
    'Uruchamiają automatyczny nawyk sięgnięcia po papierosa',
    'Bo zwiększa ochotę na palenie',
    'Stałą poprawę małymi krokami',
    'Wykonać choć jeden mały krok z systemu'
  ];
  pool_c TEXT[] := ARRAY[
    'Na zastąpieniu papierosów e-papierosami',
    'Zapisujesz to w trackerze i spokojnie wracasz do systemu',
    'Występują wyłącznie rano',
    'Bo jest to wymagane przepisami',
    'Całkowity zakaz myślenia o paleniu',
    'Przestać notować papierosy'
  ];
  pool_d TEXT[] := ARRAY[
    'Na jednorazowym zrywie motywacji',
    'Ukrywasz to przed samym sobą',
    'Dotyczą tylko osób palących ponad 20 dziennie',
    'Bo całkowicie zastępuje nikotynę',
    'Nagradzanie się papierosem',
    'Zwiększyć liczbę papierosów'
  ];
  pool_correct TEXT[] := ARRAY['B','C','B','A','B','B'];
  d1 TEXT; d2 TEXT; d3 TEXT;
  opts TEXT[];
  pos INT;
  i1 INT; i2 INT;
BEGIN
  FOR l IN
    SELECT le.id, le.module_id, le.lesson_number, le.title,
           COALESCE(le.description, le.title) AS descr
    FROM public.lessons le
  LOOP
    IF EXISTS (SELECT 1 FROM public.quiz_questions WHERE lesson_id = l.id) THEN
      CONTINUE;
    END IF;

    SELECT array_agg(x) INTO opts FROM (
      SELECT COALESCE(le2.description, le2.title) AS x
      FROM public.lessons le2
      WHERE le2.id <> l.id
        AND COALESCE(le2.description, le2.title) <> l.descr
      ORDER BY random()
      LIMIT 3
    ) s;

    d1 := opts[1]; d2 := opts[2]; d3 := opts[3];
    pos := 1 + floor(random() * 4)::int;

    -- Pytanie 1: o czym jest lekcja
    INSERT INTO public.quiz_questions
      (module_id, lesson_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
    VALUES (
      l.module_id, l.id,
      'Czego przede wszystkim dotyczy lekcja „' || l.title || '”?',
      CASE pos WHEN 1 THEN l.descr ELSE d1 END,
      CASE pos WHEN 2 THEN l.descr WHEN 1 THEN d1 ELSE d2 END,
      CASE pos WHEN 3 THEN l.descr WHEN 4 THEN d2 ELSE d3 END,
      CASE pos WHEN 4 THEN l.descr ELSE d3 END,
      CASE pos WHEN 1 THEN 'A' WHEN 2 THEN 'B' WHEN 3 THEN 'C' ELSE 'D' END,
      1
    );

    i1 := 1 + (l.lesson_number * 2) % 6;
    i2 := 1 + (l.lesson_number * 2 + 1) % 6;

    INSERT INTO public.quiz_questions
      (module_id, lesson_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
    VALUES
      (l.module_id, l.id, pool_q[i1], pool_a[i1], pool_b[i1], pool_c[i1], pool_d[i1], pool_correct[i1], 2),
      (l.module_id, l.id, pool_q[i2], pool_a[i2], pool_b[i2], pool_c[i2], pool_d[i2], pool_correct[i2], 3);
  END LOOP;
END $$;

-- 3. Funkcja sprawdzająca quiz lekcji
CREATE OR REPLACE FUNCTION public.validate_lesson_quiz_answers(_lesson_id uuid, _answers jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSONB := '{}';
  question RECORD;
  user_answer TEXT;
  correct_count INT := 0;
  total_count INT := 0;
  passed BOOLEAN;
  uid UUID := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('error', 'Musisz być zalogowany', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.purchases
    WHERE user_id = uid AND status = 'completed'
  ) THEN
    RETURN jsonb_build_object('error', 'Brak dostępu do kursu', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;

  FOR question IN
    SELECT q.id, q.correct_option
    FROM public.quiz_questions q
    WHERE q.lesson_id = _lesson_id
  LOOP
    total_count := total_count + 1;
    user_answer := _answers->>question.id::text;
    IF UPPER(COALESCE(user_answer, '')) = UPPER(question.correct_option) THEN
      correct_count := correct_count + 1;
      result := result || jsonb_build_object(question.id::text, true);
    ELSE
      result := result || jsonb_build_object(question.id::text, false);
    END IF;
  END LOOP;

  passed := total_count > 0 AND correct_count >= 2;

  IF passed THEN
    INSERT INTO public.user_lesson_progress (user_id, lesson_id, completed, completed_at)
    VALUES (uid, _lesson_id, true, now())
    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET completed = true, completed_at = now();
  END IF;

  RETURN jsonb_build_object(
    'results', result,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_lesson_quiz_answers(uuid, jsonb) TO authenticated;
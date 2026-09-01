-- 1. Flaga egzaminu końcowego
ALTER TABLE public.quiz_questions ADD COLUMN IF NOT EXISTS is_final boolean NOT NULL DEFAULT false;

DROP VIEW IF EXISTS public.quiz_questions_public;
CREATE VIEW public.quiz_questions_public
WITH (security_invoker = on) AS
SELECT id, module_id, lesson_id, is_final, question_text, option_a, option_b, option_c, option_d, question_order, created_at
FROM public.quiz_questions;

GRANT SELECT ON public.quiz_questions_public TO authenticated, anon;

-- 2. Pytania podsumowujące moduł (5 na moduł) + egzamin końcowy (10 pytań)
DO $$
DECLARE
  m RECORD;
  l RECORD;
  last_module_id UUID;
  opts TEXT[];
  pos INT;
  ord INT;
BEGIN
  SELECT id INTO last_module_id FROM public.course_modules ORDER BY module_number DESC LIMIT 1;

  FOR m IN SELECT id, module_number, title FROM public.course_modules ORDER BY module_number LOOP
    IF EXISTS (
      SELECT 1 FROM public.quiz_questions
      WHERE module_id = m.id AND lesson_id IS NULL AND is_final = false
        AND question_text LIKE 'Podsumowanie modułu%'
    ) THEN
      CONTINUE;
    END IF;

    ord := 100;
    FOR l IN
      SELECT le.id, le.title, COALESCE(le.description, le.title) AS descr
      FROM public.lessons le
      WHERE le.module_id = m.id
      ORDER BY random()
      LIMIT 5
    LOOP
      ord := ord + 1;

      SELECT array_agg(x) INTO opts FROM (
        SELECT COALESCE(le2.description, le2.title) AS x
        FROM public.lessons le2
        WHERE le2.id <> l.id AND COALESCE(le2.description, le2.title) <> l.descr
        ORDER BY random() LIMIT 3
      ) s;

      pos := 1 + floor(random() * 4)::int;

      INSERT INTO public.quiz_questions
        (module_id, lesson_id, is_final, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
      VALUES (
        m.id, NULL, false,
        'Podsumowanie modułu ' || m.module_number || ': czego dotyczyła lekcja „' || l.title || '”?',
        CASE pos WHEN 1 THEN l.descr ELSE opts[1] END,
        CASE pos WHEN 2 THEN l.descr WHEN 1 THEN opts[1] ELSE opts[2] END,
        CASE pos WHEN 3 THEN l.descr WHEN 4 THEN opts[2] ELSE opts[3] END,
        CASE pos WHEN 4 THEN l.descr ELSE opts[3] END,
        CASE pos WHEN 1 THEN 'A' WHEN 2 THEN 'B' WHEN 3 THEN 'C' ELSE 'D' END,
        ord
      );
    END LOOP;
  END LOOP;

  -- Egzamin końcowy
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE is_final) THEN
    ord := 0;
    FOR l IN
      SELECT le.id, le.title, COALESCE(le.description, le.title) AS descr
      FROM public.lessons le
      ORDER BY random()
      LIMIT 10
    LOOP
      ord := ord + 1;

      SELECT array_agg(x) INTO opts FROM (
        SELECT COALESCE(le2.description, le2.title) AS x
        FROM public.lessons le2
        WHERE le2.id <> l.id AND COALESCE(le2.description, le2.title) <> l.descr
        ORDER BY random() LIMIT 3
      ) s;

      pos := 1 + floor(random() * 4)::int;

      INSERT INTO public.quiz_questions
        (module_id, lesson_id, is_final, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
      VALUES (
        last_module_id, NULL, true,
        'Egzamin końcowy: czego dotyczyła lekcja „' || l.title || '”?',
        CASE pos WHEN 1 THEN l.descr ELSE opts[1] END,
        CASE pos WHEN 2 THEN l.descr WHEN 1 THEN opts[1] ELSE opts[2] END,
        CASE pos WHEN 3 THEN l.descr WHEN 4 THEN opts[2] ELSE opts[3] END,
        CASE pos WHEN 4 THEN l.descr ELSE opts[3] END,
        CASE pos WHEN 1 THEN 'A' WHEN 2 THEN 'B' WHEN 3 THEN 'C' ELSE 'D' END,
        ord
      );
    END LOOP;
  END IF;
END $$;

-- 3. Podejścia do egzaminu końcowego
CREATE TABLE IF NOT EXISTS public.user_final_exam_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  passed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.user_final_exam_attempts TO authenticated;
GRANT ALL ON public.user_final_exam_attempts TO service_role;

ALTER TABLE public.user_final_exam_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own final exam attempts" ON public.user_final_exam_attempts;
CREATE POLICY "Users can view own final exam attempts"
ON public.user_final_exam_attempts FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- 4. Aktualizacja walidacji quizu modułowego (próg 60%)
CREATE OR REPLACE FUNCTION public.validate_quiz_answers(_module_id uuid, _answers jsonb)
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
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM course_modules cm
    WHERE cm.id = _module_id
      AND user_has_module_access(auth.uid(), cm.module_number)
  ) THEN
    RETURN jsonb_build_object('error', 'Brak dostępu do tego modułu', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;

  FOR question IN
    SELECT q.id, q.correct_option
    FROM quiz_questions q
    WHERE q.module_id = _module_id AND q.lesson_id IS NULL AND q.is_final = false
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

  passed := total_count > 0 AND correct_count::numeric / total_count >= 0.6;

  RETURN jsonb_build_object(
    'results', result,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$$;

-- 5. Walidacja egzaminu końcowego
CREATE OR REPLACE FUNCTION public.validate_final_exam_answers(_answers jsonb)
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
    SELECT 1 FROM purchases WHERE user_id = uid AND status = 'completed'
  ) THEN
    RETURN jsonb_build_object('error', 'Brak dostępu do kursu', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;

  FOR question IN
    SELECT q.id, q.correct_option FROM quiz_questions q WHERE q.is_final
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

  passed := total_count > 0 AND correct_count::numeric / total_count >= 0.6;

  INSERT INTO public.user_final_exam_attempts (user_id, score, total_questions, passed)
  VALUES (uid, correct_count, total_count, passed);

  RETURN jsonb_build_object(
    'results', result,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_final_exam_answers(jsonb) TO authenticated;

-- 6. Dostęp do modułu: wszystkie lekcje + quiz podsumowujący poprzedniego modułu
CREATE OR REPLACE FUNCTION public.user_has_module_access(user_id_param uuid, module_num integer)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  has_purchase BOOLEAN;
  prev_module_id UUID;
  total_prev INT;
  done_prev INT;
  prev_quiz_passed BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM purchases WHERE user_id = user_id_param AND status = 'completed'
  ) INTO has_purchase;

  IF NOT has_purchase THEN
    RETURN FALSE;
  END IF;

  IF module_num <= 1 THEN
    RETURN TRUE;
  END IF;

  SELECT id INTO prev_module_id FROM course_modules WHERE module_number = module_num - 1;
  IF prev_module_id IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT count(*) INTO total_prev FROM lessons WHERE module_id = prev_module_id;

  SELECT count(*) INTO done_prev
  FROM user_lesson_progress ulp
  JOIN lessons l ON l.id = ulp.lesson_id
  WHERE ulp.user_id = user_id_param
    AND l.module_id = prev_module_id
    AND ulp.completed = TRUE;

  IF total_prev > 0 AND done_prev < total_prev THEN
    RETURN FALSE;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM user_quiz_attempts
    WHERE user_id = user_id_param AND module_id = prev_module_id AND completed = TRUE
  ) INTO prev_quiz_passed;

  RETURN prev_quiz_passed;
END;
$$;
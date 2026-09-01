ALTER TABLE public.quiz_questions ADD COLUMN IF NOT EXISTS explanation text;

CREATE OR REPLACE FUNCTION public.validate_lesson_quiz_answers(_lesson_id uuid, _answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result JSONB := '{}';
  correct_map JSONB := '{}';
  explain_map JSONB := '{}';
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
    SELECT 1 FROM public.purchases WHERE user_id = uid AND status = 'completed'
  ) THEN
    RETURN jsonb_build_object('error', 'Brak dostępu do kursu', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;

  FOR question IN
    SELECT q.id, q.correct_option, q.explanation,
           q.option_a, q.option_b, q.option_c, q.option_d
    FROM public.quiz_questions q
    WHERE q.lesson_id = _lesson_id
  LOOP
    total_count := total_count + 1;
    user_answer := _answers->>question.id::text;
    correct_map := correct_map || jsonb_build_object(question.id::text, UPPER(question.correct_option));
    explain_map := explain_map || jsonb_build_object(
      question.id::text,
      COALESCE(
        NULLIF(question.explanation, ''),
        'Poprawna odpowiedź: ' || UPPER(question.correct_option) || ' — ' ||
        CASE UPPER(question.correct_option)
          WHEN 'A' THEN question.option_a
          WHEN 'B' THEN question.option_b
          WHEN 'C' THEN question.option_c
          ELSE question.option_d
        END
      )
    );
    IF UPPER(COALESCE(user_answer, '')) = UPPER(question.correct_option) THEN
      correct_count := correct_count + 1;
      result := result || jsonb_build_object(question.id::text, true);
    ELSE
      result := result || jsonb_build_object(question.id::text, false);
    END IF;
  END LOOP;

  passed := total_count > 0 AND correct_count = total_count;

  IF passed THEN
    INSERT INTO public.user_lesson_progress (user_id, lesson_id, completed, completed_at)
    VALUES (uid, _lesson_id, true, now())
    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET completed = true, completed_at = now();
  END IF;

  RETURN jsonb_build_object(
    'results', result,
    'correct_options', correct_map,
    'explanations', explain_map,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.validate_quiz_answers(_module_id uuid, _answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result JSONB := '{}';
  correct_map JSONB := '{}';
  explain_map JSONB := '{}';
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
    SELECT q.id, q.correct_option, q.explanation,
           q.option_a, q.option_b, q.option_c, q.option_d
    FROM quiz_questions q
    WHERE q.module_id = _module_id AND q.lesson_id IS NULL AND q.is_final = false
  LOOP
    total_count := total_count + 1;
    user_answer := _answers->>question.id::text;
    correct_map := correct_map || jsonb_build_object(question.id::text, UPPER(question.correct_option));
    explain_map := explain_map || jsonb_build_object(
      question.id::text,
      COALESCE(
        NULLIF(question.explanation, ''),
        'Poprawna odpowiedź: ' || UPPER(question.correct_option) || ' — ' ||
        CASE UPPER(question.correct_option)
          WHEN 'A' THEN question.option_a
          WHEN 'B' THEN question.option_b
          WHEN 'C' THEN question.option_c
          ELSE question.option_d
        END
      )
    );
    IF UPPER(COALESCE(user_answer, '')) = UPPER(question.correct_option) THEN
      correct_count := correct_count + 1;
      result := result || jsonb_build_object(question.id::text, true);
    ELSE
      result := result || jsonb_build_object(question.id::text, false);
    END IF;
  END LOOP;

  passed := total_count > 0 AND correct_count = total_count;

  RETURN jsonb_build_object(
    'results', result,
    'correct_options', correct_map,
    'explanations', explain_map,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.validate_final_exam_answers(_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result JSONB := '{}';
  correct_map JSONB := '{}';
  explain_map JSONB := '{}';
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
    SELECT q.id, q.correct_option, q.explanation,
           q.option_a, q.option_b, q.option_c, q.option_d
    FROM quiz_questions q WHERE q.is_final
  LOOP
    total_count := total_count + 1;
    user_answer := _answers->>question.id::text;
    correct_map := correct_map || jsonb_build_object(question.id::text, UPPER(question.correct_option));
    explain_map := explain_map || jsonb_build_object(
      question.id::text,
      COALESCE(
        NULLIF(question.explanation, ''),
        'Poprawna odpowiedź: ' || UPPER(question.correct_option) || ' — ' ||
        CASE UPPER(question.correct_option)
          WHEN 'A' THEN question.option_a
          WHEN 'B' THEN question.option_b
          WHEN 'C' THEN question.option_c
          ELSE question.option_d
        END
      )
    );
    IF UPPER(COALESCE(user_answer, '')) = UPPER(question.correct_option) THEN
      correct_count := correct_count + 1;
      result := result || jsonb_build_object(question.id::text, true);
    ELSE
      result := result || jsonb_build_object(question.id::text, false);
    END IF;
  END LOOP;

  passed := total_count > 0 AND correct_count = total_count;

  INSERT INTO public.user_final_exam_attempts (user_id, score, total_questions, passed)
  VALUES (uid, correct_count, total_count, passed);

  RETURN jsonb_build_object(
    'results', result,
    'correct_options', correct_map,
    'explanations', explain_map,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$function$;
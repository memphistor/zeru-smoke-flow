CREATE OR REPLACE FUNCTION public.validate_quiz_answers(_module_id uuid, _answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result JSONB := '{}';
  correct_map JSONB := '{}';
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
    correct_map := correct_map || jsonb_build_object(question.id::text, UPPER(question.correct_option));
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
    'correct_options', correct_map,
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
    correct_map := correct_map || jsonb_build_object(question.id::text, UPPER(question.correct_option));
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
    'correct_options', correct_map,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', passed
  );
END;
$function$;
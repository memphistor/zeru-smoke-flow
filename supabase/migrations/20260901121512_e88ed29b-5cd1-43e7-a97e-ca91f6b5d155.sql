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

  IF total_prev > 0 AND done_prev >= total_prev THEN
    RETURN TRUE;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM user_quiz_attempts
    WHERE user_id = user_id_param AND module_id = prev_module_id
      AND completed = TRUE AND score >= 2
  ) INTO prev_quiz_passed;

  RETURN prev_quiz_passed;
END;
$$;

CREATE OR REPLACE FUNCTION public.user_has_lesson_access(user_id_param uuid, lesson_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  lesson_rec RECORD;
BEGIN
  SELECT l.*, cm.module_number
  INTO lesson_rec
  FROM lessons l
  JOIN course_modules cm ON cm.id = l.module_id
  WHERE l.id = lesson_id_param;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF NOT user_has_module_access(user_id_param, lesson_rec.module_number) THEN
    RETURN FALSE;
  END IF;

  IF lesson_rec.lesson_number <= 1 THEN
    RETURN TRUE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM user_lesson_progress ulp
    JOIN lessons l2 ON l2.id = ulp.lesson_id
    WHERE ulp.user_id = user_id_param
      AND l2.module_id = lesson_rec.module_id
      AND l2.lesson_number = lesson_rec.lesson_number - 1
      AND ulp.completed = TRUE
  );
END;
$$;
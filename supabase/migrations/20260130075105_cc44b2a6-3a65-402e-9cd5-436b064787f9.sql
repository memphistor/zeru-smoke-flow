-- Fix security issue: Quiz answers visible to students before completion
-- Solution: Create a view that excludes correct_option and an RPC to validate answers server-side

-- 1. Create a view that excludes the correct_option field
CREATE OR REPLACE VIEW public.quiz_questions_public AS
SELECT 
  id, 
  module_id, 
  question_text, 
  option_a, 
  option_b, 
  option_c, 
  option_d, 
  question_order,
  created_at
FROM public.quiz_questions;

-- Grant permissions on the view
GRANT SELECT ON public.quiz_questions_public TO authenticated;
GRANT SELECT ON public.quiz_questions_public TO anon;

-- 2. Create RPC to validate quiz answers server-side
CREATE OR REPLACE FUNCTION public.validate_quiz_answers(
  _module_id UUID,
  _answers JSONB -- Format: {"question_id": "answer_option", ...}
)
RETURNS JSONB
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
BEGIN
  -- Verify module access
  IF NOT EXISTS (
    SELECT 1 FROM course_modules cm
    WHERE cm.id = _module_id
      AND user_has_module_access(auth.uid(), cm.module_number)
  ) THEN
    RETURN jsonb_build_object('error', 'No access to this module', 'correct_count', 0, 'total_count', 0, 'passed', false);
  END IF;
  
  -- Validate each answer
  FOR question IN 
    SELECT q.id, q.correct_option 
    FROM quiz_questions q 
    WHERE q.module_id = _module_id
  LOOP
    total_count := total_count + 1;
    user_answer := _answers->>question.id::text;
    
    IF UPPER(user_answer) = UPPER(question.correct_option) THEN
      correct_count := correct_count + 1;
      result := result || jsonb_build_object(question.id::text, true);
    ELSE
      result := result || jsonb_build_object(question.id::text, false);
    END IF;
  END LOOP;
  
  RETURN jsonb_build_object(
    'results', result,
    'correct_count', correct_count,
    'total_count', total_count,
    'passed', correct_count >= 2 -- Need 2/3 to pass
  );
END;
$$;

-- 3. Fix user_courses table: Add UPDATE and DELETE policies
CREATE POLICY "Users can update own enrollments"
ON public.user_courses
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own enrollments"
ON public.user_courses
FOR DELETE
USING (auth.uid() = user_id);
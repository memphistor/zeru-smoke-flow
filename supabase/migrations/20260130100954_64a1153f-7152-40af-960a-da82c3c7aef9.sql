-- =============================================
-- FAZA 2: Architektura lekcji i quizów
-- =============================================

-- 1. Utworzenie tabeli lessons
CREATE TABLE public.lessons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  module_id UUID NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  lesson_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(module_id, lesson_number)
);

-- 2. Utworzenie tabeli user_lesson_progress
CREATE TABLE public.user_lesson_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- 3. Dodanie kolumny lesson_id do quiz_questions (nullable - dla quizów lekcyjnych)
ALTER TABLE public.quiz_questions 
ADD COLUMN lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE;

-- 4. Funkcja sprawdzająca dostęp do lekcji (sekwencyjne odblokowywanie)
CREATE OR REPLACE FUNCTION public.user_has_lesson_access(
  user_id_param UUID,
  lesson_id_param UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  lesson_rec RECORD;
  module_rec RECORD;
  prev_lesson_completed BOOLEAN;
  prev_module_quiz_passed BOOLEAN;
  has_purchase BOOLEAN;
BEGIN
  -- Get lesson info
  SELECT l.*, cm.module_number 
  INTO lesson_rec
  FROM lessons l
  JOIN course_modules cm ON cm.id = l.module_id
  WHERE l.id = lesson_id_param;
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check if user has purchased the course
  SELECT EXISTS (
    SELECT 1 FROM purchases 
    WHERE user_id = user_id_param 
    AND status = 'completed'
  ) INTO has_purchase;
  
  IF NOT has_purchase THEN
    RETURN FALSE;
  END IF;
  
  -- First lesson of first module is always accessible
  IF lesson_rec.module_number = 1 AND lesson_rec.lesson_number = 1 THEN
    RETURN TRUE;
  END IF;
  
  -- Check if previous lesson in same module is completed
  IF lesson_rec.lesson_number > 1 THEN
    SELECT EXISTS (
      SELECT 1 FROM user_lesson_progress ulp
      JOIN lessons l ON l.id = ulp.lesson_id
      WHERE ulp.user_id = user_id_param
      AND l.module_id = lesson_rec.module_id
      AND l.lesson_number = lesson_rec.lesson_number - 1
      AND ulp.completed = TRUE
    ) INTO prev_lesson_completed;
    
    RETURN prev_lesson_completed;
  END IF;
  
  -- First lesson of a module (not module 1) - check if previous module quiz was passed
  IF lesson_rec.lesson_number = 1 AND lesson_rec.module_number > 1 THEN
    -- Get previous module
    SELECT cm.id INTO module_rec
    FROM course_modules cm
    WHERE cm.module_number = lesson_rec.module_number - 1;
    
    -- Check if user passed the quiz for previous module
    SELECT EXISTS (
      SELECT 1 FROM user_quiz_attempts uqa
      WHERE uqa.user_id = user_id_param
      AND uqa.module_id = module_rec.id
      AND uqa.completed = TRUE
      AND uqa.score >= 2 -- At least 2 out of 3 correct
    ) INTO prev_module_quiz_passed;
    
    RETURN prev_module_quiz_passed;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- 5. Nowa funkcja user_has_module_access oparta na lekcjach (zastępuje starą)
CREATE OR REPLACE FUNCTION public.user_has_module_access(
  user_id_param UUID,
  module_num INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  has_purchase BOOLEAN;
  prev_module_quiz_passed BOOLEAN;
  prev_module_id UUID;
BEGIN
  -- Check if user has purchased the course
  SELECT EXISTS (
    SELECT 1 FROM purchases 
    WHERE user_id = user_id_param 
    AND status = 'completed'
  ) INTO has_purchase;
  
  IF NOT has_purchase THEN
    RETURN FALSE;
  END IF;
  
  -- First module is always accessible after purchase
  IF module_num = 1 THEN
    RETURN TRUE;
  END IF;
  
  -- Get previous module id
  SELECT id INTO prev_module_id
  FROM course_modules
  WHERE module_number = module_num - 1;
  
  IF prev_module_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Check if user passed the quiz for previous module
  SELECT EXISTS (
    SELECT 1 FROM user_quiz_attempts
    WHERE user_id = user_id_param
    AND module_id = prev_module_id
    AND completed = TRUE
    AND score >= 2
  ) INTO prev_module_quiz_passed;
  
  RETURN prev_module_quiz_passed;
END;
$$;

-- 6. Włączenie RLS dla nowych tabel
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;

-- 7. Polityki RLS dla lessons
CREATE POLICY "Users can view lessons they have access to"
ON public.lessons
FOR SELECT
USING (
  public.user_has_lesson_access(auth.uid(), id)
);

-- 8. Polityki RLS dla user_lesson_progress
CREATE POLICY "Users can view own lesson progress"
ON public.user_lesson_progress
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lesson progress"
ON public.user_lesson_progress
FOR INSERT
WITH CHECK (
  auth.uid() = user_id 
  AND public.user_has_lesson_access(auth.uid(), lesson_id)
);

CREATE POLICY "Users can update own lesson progress"
ON public.user_lesson_progress
FOR UPDATE
USING (
  auth.uid() = user_id 
  AND public.user_has_lesson_access(auth.uid(), lesson_id)
);
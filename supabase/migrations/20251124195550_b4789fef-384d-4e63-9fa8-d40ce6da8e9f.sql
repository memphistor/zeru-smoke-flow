-- Function to check if user has purchased course and how many days have passed
CREATE OR REPLACE FUNCTION public.get_days_since_purchase(user_id_param UUID)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  purchase_date TIMESTAMP WITH TIME ZONE;
  days_passed INTEGER;
BEGIN
  -- Get the earliest successful purchase date for the user
  SELECT MIN(purchased_at) INTO purchase_date
  FROM public.purchases
  WHERE user_id = user_id_param
    AND status = 'completed';
  
  -- If no purchase found, return -1
  IF purchase_date IS NULL THEN
    RETURN -1;
  END IF;
  
  -- Calculate days passed (including partial days as full days)
  days_passed := EXTRACT(DAY FROM (NOW() - purchase_date))::INTEGER + 1;
  
  RETURN days_passed;
END;
$$;

-- Function to check if user has access to specific module
CREATE OR REPLACE FUNCTION public.user_has_module_access(user_id_param UUID, module_num INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  days_since_purchase INTEGER;
BEGIN
  -- Get days since purchase
  days_since_purchase := public.get_days_since_purchase(user_id_param);
  
  -- If no purchase (-1), no access
  IF days_since_purchase = -1 THEN
    RETURN FALSE;
  END IF;
  
  -- User has access if enough days have passed
  -- Module 1 available on day 1, module 2 on day 2, etc.
  RETURN days_since_purchase >= module_num;
END;
$$;

-- Update RLS policy for course_modules to check purchase and unlock schedule
DROP POLICY IF EXISTS "Anyone can view modules" ON public.course_modules;

CREATE POLICY "Users can view modules based on purchase and unlock schedule"
ON public.course_modules
FOR SELECT
USING (
  -- Allow access if user has purchased and module is unlocked
  public.user_has_module_access(auth.uid(), module_number)
);

-- Update RLS policy for quiz_questions to respect module access
DROP POLICY IF EXISTS "Anyone can view quiz questions" ON public.quiz_questions;

CREATE POLICY "Users can view quiz questions for unlocked modules"
ON public.quiz_questions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.course_modules cm
    WHERE cm.id = quiz_questions.module_id
      AND public.user_has_module_access(auth.uid(), cm.module_number)
  )
);

-- Update user_progress policies to only allow progress on unlocked modules
DROP POLICY IF EXISTS "Users can insert own progress" ON public.user_progress;

CREATE POLICY "Users can insert own progress for unlocked modules"
ON public.user_progress
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.course_modules cm
    WHERE cm.id = module_id
      AND public.user_has_module_access(auth.uid(), cm.module_number)
  )
);

DROP POLICY IF EXISTS "Users can update own progress" ON public.user_progress;

CREATE POLICY "Users can update own progress for unlocked modules"
ON public.user_progress
FOR UPDATE
USING (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.course_modules cm
    WHERE cm.id = module_id
      AND public.user_has_module_access(auth.uid(), cm.module_number)
  )
);

-- Keep existing select policy
DROP POLICY IF EXISTS "Users can view own progress" ON public.user_progress;

CREATE POLICY "Users can view own progress"
ON public.user_progress
FOR SELECT
USING (auth.uid() = user_id);
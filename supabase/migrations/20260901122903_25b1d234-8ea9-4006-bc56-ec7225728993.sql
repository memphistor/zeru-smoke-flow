ALTER TABLE public.user_quiz_attempts
  ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0;

UPDATE public.user_quiz_attempts SET attempts = 1 WHERE attempts = 0;
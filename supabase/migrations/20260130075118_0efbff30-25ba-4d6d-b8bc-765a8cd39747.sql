-- Fix security linter warning: Make view explicitly SECURITY INVOKER
-- This ensures the view uses the querying user's permissions, not the creator's

DROP VIEW IF EXISTS public.quiz_questions_public;

CREATE VIEW public.quiz_questions_public 
WITH (security_invoker = true)
AS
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
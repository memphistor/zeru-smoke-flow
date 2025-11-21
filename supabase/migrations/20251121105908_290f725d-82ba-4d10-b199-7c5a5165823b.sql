-- Create quiz questions table
CREATE TABLE public.quiz_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  module_id UUID NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  question_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  FOREIGN KEY (module_id) REFERENCES public.course_modules(id) ON DELETE CASCADE
);

-- Create user quiz attempts table
CREATE TABLE public.user_quiz_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  module_id UUID NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 3,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  FOREIGN KEY (module_id) REFERENCES public.course_modules(id) ON DELETE CASCADE,
  UNIQUE(user_id, module_id)
);

-- Enable RLS
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_quiz_attempts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quiz_questions
CREATE POLICY "Anyone can view quiz questions"
ON public.quiz_questions
FOR SELECT
USING (true);

-- RLS Policies for user_quiz_attempts
CREATE POLICY "Users can view own quiz attempts"
ON public.user_quiz_attempts
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quiz attempts"
ON public.user_quiz_attempts
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quiz attempts"
ON public.user_quiz_attempts
FOR UPDATE
USING (auth.uid() = user_id);

-- Insert first quiz questions for module 1
INSERT INTO public.quiz_questions (module_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
SELECT 
  id,
  'Co jest kluczowym elementem metody Kaizen w kontekście rzucania palenia?',
  'Natychmiastowe całkowite zaprzestanie palenia',
  'Stopniowa redukcja poprzez małe kroki',
  'Zastąpienie papierosów e-papierosami',
  'Stosowanie plastrów nikotynowych',
  'B',
  1
FROM public.course_modules WHERE module_number = 1;

INSERT INTO public.quiz_questions (module_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
SELECT 
  id,
  'Dlaczego tradycyjne metody rzucania palenia często zawodzą?',
  'Są zbyt drogie',
  'Wymagają za dużo czasu',
  'Polegają na sile woli zamiast systemowego podejścia',
  'Nie są dostępne w Polsce',
  'C',
  2
FROM public.course_modules WHERE module_number = 1;

INSERT INTO public.quiz_questions (module_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
SELECT 
  id,
  'Co oznacza "system, nie siła woli" w kontekście ZeroDymu?',
  'Używanie aplikacji do śledzenia postępów',
  'Budowanie nawyków i otoczenia wspierającego zmianę',
  'Branie leków na rzucanie palenia',
  'Unikanie wszystkich stresujących sytuacji',
  'B',
  3
FROM public.course_modules WHERE module_number = 1;
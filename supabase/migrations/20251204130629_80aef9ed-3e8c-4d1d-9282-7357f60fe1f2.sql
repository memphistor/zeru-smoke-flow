-- Create courses table
CREATE TABLE public.courses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  slug text NOT NULL UNIQUE,
  image_url text,
  total_modules integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- Everyone can view active courses
CREATE POLICY "Anyone can view active courses"
ON public.courses
FOR SELECT
USING (is_active = true);

-- Add course_id to course_modules
ALTER TABLE public.course_modules 
ADD COLUMN course_id uuid REFERENCES public.courses(id);

-- Create user_courses table to track which courses user has access to
CREATE TABLE public.user_courses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  course_id uuid NOT NULL REFERENCES public.courses(id),
  enrolled_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Enable RLS on user_courses
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;

-- Users can view their own enrollments
CREATE POLICY "Users can view own enrollments"
ON public.user_courses
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own enrollments
CREATE POLICY "Users can insert own enrollments"
ON public.user_courses
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Insert ZeroDymu course
INSERT INTO public.courses (title, description, slug, total_modules)
VALUES (
  'ZeroDymu',
  'Skończ z nałogiem palenia metodą małych kroków. Poznaj metody Kaizen i Ikigai.',
  'zerodymu',
  6
);

-- Update existing modules to reference the new course
UPDATE public.course_modules 
SET course_id = (SELECT id FROM public.courses WHERE slug = 'zerodymu');
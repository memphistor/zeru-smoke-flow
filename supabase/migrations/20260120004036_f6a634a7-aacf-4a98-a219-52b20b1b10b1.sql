-- Create smoke_free_tracker table for tracking non-smoking streaks
CREATE TABLE public.smoke_free_tracker (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_streak_days INTEGER NOT NULL DEFAULT 0,
  longest_streak_days INTEGER NOT NULL DEFAULT 0,
  total_resets INTEGER NOT NULL DEFAULT 0,
  last_reset_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.smoke_free_tracker ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own smoke free tracker"
ON public.smoke_free_tracker
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own smoke free tracker"
ON public.smoke_free_tracker
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own smoke free tracker"
ON public.smoke_free_tracker
FOR UPDATE
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_smoke_free_tracker_updated_at
BEFORE UPDATE ON public.smoke_free_tracker
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();
-- Create table for daily activity tracking (for streak calculation)
CREATE TABLE IF NOT EXISTS public.daily_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date date NOT NULL,
  modules_completed integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, activity_date)
);

-- Create table for cigarette tracking
CREATE TABLE IF NOT EXISTS public.cigarette_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  cigarettes_smoked integer NOT NULL DEFAULT 0,
  daily_goal integer,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, log_date)
);

-- Create table for user habits
CREATE TABLE IF NOT EXISTS public.user_habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_name text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create table for achievements/rewards
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_type text NOT NULL,
  achievement_name text NOT NULL,
  description text,
  earned_at timestamp with time zone DEFAULT now(),
  icon text
);

-- Enable RLS
ALTER TABLE public.daily_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cigarette_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for daily_activities
CREATE POLICY "Users can view own daily activities"
  ON public.daily_activities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily activities"
  ON public.daily_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily activities"
  ON public.daily_activities FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for cigarette_logs
CREATE POLICY "Users can view own cigarette logs"
  ON public.cigarette_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cigarette logs"
  ON public.cigarette_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cigarette logs"
  ON public.cigarette_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cigarette logs"
  ON public.cigarette_logs FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for user_habits
CREATE POLICY "Users can view own habits"
  ON public.user_habits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own habits"
  ON public.user_habits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own habits"
  ON public.user_habits FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own habits"
  ON public.user_habits FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for user_achievements
CREATE POLICY "Users can view own achievements"
  ON public.user_achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON public.user_achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create trigger for cigarette_logs updated_at
CREATE TRIGGER update_cigarette_logs_updated_at
  BEFORE UPDATE ON public.cigarette_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create trigger for user_habits updated_at
CREATE TRIGGER update_user_habits_updated_at
  BEFORE UPDATE ON public.user_habits
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
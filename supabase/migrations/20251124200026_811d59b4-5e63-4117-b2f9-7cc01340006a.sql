-- Fix the get_days_since_purchase function to correctly calculate days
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
  
  -- Calculate days passed correctly using date difference
  days_passed := (CURRENT_DATE - purchase_date::date) + 1;
  
  RETURN days_passed;
END;
$$;
CREATE TABLE public.discount_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  discount_percent integer NOT NULL DEFAULT 0,
  completed_modules integer NOT NULL DEFAULT 0,
  achieved_milestones integer NOT NULL DEFAULT 0,
  redeemed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.discount_codes TO authenticated;
GRANT ALL ON public.discount_codes TO service_role;

ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own discount code"
ON public.discount_codes FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own discount code"
ON public.discount_codes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own discount code"
ON public.discount_codes FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_discount_codes_updated_at
BEFORE UPDATE ON public.discount_codes
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.sync_discount_code(_completed_modules integer, _achieved_milestones integer)
RETURNS TABLE(code text, discount_percent integer, redeemed_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  new_percent integer;
  new_code text;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Musisz być zalogowany';
  END IF;

  new_percent := LEAST(90, GREATEST(0, _completed_modules) * 10 + GREATEST(0, _achieved_milestones) * 5);

  INSERT INTO public.discount_codes (user_id, code, discount_percent, completed_modules, achieved_milestones)
  VALUES (
    uid,
    'ZD-' || upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
    new_percent,
    GREATEST(0, _completed_modules),
    GREATEST(0, _achieved_milestones)
  )
  ON CONFLICT (user_id) DO UPDATE
  SET discount_percent = GREATEST(public.discount_codes.discount_percent, EXCLUDED.discount_percent),
      completed_modules = GREATEST(public.discount_codes.completed_modules, EXCLUDED.completed_modules),
      achieved_milestones = GREATEST(public.discount_codes.achieved_milestones, EXCLUDED.achieved_milestones);

  RETURN QUERY
  SELECT dc.code, dc.discount_percent, dc.redeemed_at
  FROM public.discount_codes dc
  WHERE dc.user_id = uid;
END;
$$;

GRANT EXECUTE ON FUNCTION public.sync_discount_code(integer, integer) TO authenticated;
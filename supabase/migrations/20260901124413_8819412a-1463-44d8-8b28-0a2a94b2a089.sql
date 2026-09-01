ALTER TABLE public.discount_codes
  ADD COLUMN IF NOT EXISTS redeemed_session_id text;

CREATE UNIQUE INDEX IF NOT EXISTS discount_codes_code_key ON public.discount_codes (code);

GRANT SELECT ON public.discount_codes TO authenticated;
GRANT ALL ON public.discount_codes TO service_role;
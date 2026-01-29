-- Fix security issue: Remove client-side INSERT policy on purchases table
-- The verify-payment edge function uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS
-- and is the only authorized way to create purchase records after Stripe verification

DROP POLICY IF EXISTS "Allow insert purchases" ON public.purchases;
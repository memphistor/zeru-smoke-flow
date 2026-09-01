GRANT SELECT ON public.course_modules TO anon, authenticated;
GRANT ALL ON public.course_modules TO service_role;
GRANT SELECT ON public.lessons TO authenticated;
GRANT ALL ON public.lessons TO service_role;
GRANT SELECT ON public.courses TO anon, authenticated;
GRANT ALL ON public.courses TO service_role;

DROP POLICY IF EXISTS "Users can view modules based on purchase and unlock schedule" ON public.course_modules;
CREATE POLICY "Anyone can view course modules"
ON public.course_modules FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Users can view lessons they have access to" ON public.lessons;
CREATE POLICY "Purchasers can view lessons"
ON public.lessons FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.purchases p
  WHERE p.user_id = auth.uid() AND p.status = 'completed'
));
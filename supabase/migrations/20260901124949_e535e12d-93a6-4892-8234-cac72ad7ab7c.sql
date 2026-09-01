REVOKE EXECUTE ON FUNCTION public.recalc_module_progress(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.audit_lesson_progress() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.audit_module_progress() FROM PUBLIC, anon, authenticated;
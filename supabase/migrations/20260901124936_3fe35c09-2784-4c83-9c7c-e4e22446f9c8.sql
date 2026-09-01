CREATE TABLE public.progress_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  module_id uuid,
  lesson_id uuid,
  old_completed boolean,
  new_completed boolean,
  source text NOT NULL DEFAULT 'trigger',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.progress_audit_log TO authenticated;
GRANT ALL ON public.progress_audit_log TO service_role;

ALTER TABLE public.progress_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own progress audit log"
ON public.progress_audit_log
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all progress audit logs"
ON public.progress_audit_log
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_progress_audit_log_user_created
  ON public.progress_audit_log (user_id, created_at DESC);

-- Unikalność postępu modułu (potrzebna do bezpiecznego upsertu)
CREATE UNIQUE INDEX IF NOT EXISTS user_progress_user_module_unique
  ON public.user_progress (user_id, module_id);

-- Przeliczenie statusu modułu na podstawie rzeczywistych lekcji
CREATE OR REPLACE FUNCTION public.recalc_module_progress(_user_id uuid, _module_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_lessons int;
  done_lessons int;
  should_complete boolean;
  current_completed boolean;
BEGIN
  IF _user_id IS NULL OR _module_id IS NULL THEN
    RETURN;
  END IF;

  SELECT count(*) INTO total_lessons FROM lessons WHERE module_id = _module_id;

  SELECT count(*) INTO done_lessons
  FROM user_lesson_progress ulp
  JOIN lessons l ON l.id = ulp.lesson_id
  WHERE ulp.user_id = _user_id
    AND l.module_id = _module_id
    AND ulp.completed = true;

  should_complete := total_lessons > 0 AND done_lessons >= total_lessons;

  SELECT completed INTO current_completed
  FROM user_progress
  WHERE user_id = _user_id AND module_id = _module_id;

  IF current_completed IS NULL THEN
    INSERT INTO user_progress (user_id, module_id, completed, completed_at)
    VALUES (_user_id, _module_id, should_complete, CASE WHEN should_complete THEN now() ELSE NULL END)
    ON CONFLICT (user_id, module_id) DO NOTHING;
  ELSIF current_completed IS DISTINCT FROM should_complete THEN
    UPDATE user_progress
    SET completed = should_complete,
        completed_at = CASE WHEN should_complete THEN now() ELSE NULL END
    WHERE user_id = _user_id AND module_id = _module_id;
  END IF;
END;
$$;

-- Audyt + przeliczenie po zmianie statusu lekcji
CREATE OR REPLACE FUNCTION public.audit_lesson_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec record;
  mod_id uuid;
  old_val boolean;
  new_val boolean;
BEGIN
  rec := COALESCE(NEW, OLD);
  SELECT module_id INTO mod_id FROM lessons WHERE id = rec.lesson_id;

  old_val := CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.completed END;
  new_val := CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE NEW.completed END;

  IF TG_OP <> 'UPDATE' OR old_val IS DISTINCT FROM new_val THEN
    INSERT INTO progress_audit_log (user_id, entity_type, entity_id, module_id, lesson_id, old_completed, new_completed, source)
    VALUES (rec.user_id, 'lesson', rec.lesson_id, mod_id, rec.lesson_id, old_val, new_val, lower(TG_OP));
  END IF;

  PERFORM recalc_module_progress(rec.user_id, mod_id);

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_lesson_progress ON public.user_lesson_progress;
CREATE TRIGGER trg_audit_lesson_progress
AFTER INSERT OR UPDATE OR DELETE ON public.user_lesson_progress
FOR EACH ROW EXECUTE FUNCTION public.audit_lesson_progress();

-- Audyt zmian statusu modułu
CREATE OR REPLACE FUNCTION public.audit_module_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO progress_audit_log (user_id, entity_type, entity_id, module_id, old_completed, new_completed, source)
    VALUES (NEW.user_id, 'module', NEW.module_id, NEW.module_id, NULL, NEW.completed, 'insert');
  ELSIF NEW.completed IS DISTINCT FROM OLD.completed THEN
    INSERT INTO progress_audit_log (user_id, entity_type, entity_id, module_id, old_completed, new_completed, source)
    VALUES (NEW.user_id, 'module', NEW.module_id, NEW.module_id, OLD.completed, NEW.completed, 'update');
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_module_progress ON public.user_progress;
CREATE TRIGGER trg_audit_module_progress
AFTER INSERT OR UPDATE ON public.user_progress
FOR EACH ROW EXECUTE FUNCTION public.audit_module_progress();
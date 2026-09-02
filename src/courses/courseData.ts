import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { LessonLike, ModuleLike } from "@/courses/progress";

export interface CourseModuleRow extends ModuleLike {
  id: string;
  module_number: number;
  title: string;
  description: string | null;
}

export interface CourseLessonRow extends LessonLike {
  id: string;
  module_id: string;
  lesson_number: number;
  title: string;
  description: string | null;
}

export interface CourseOverview {
  modules: CourseModuleRow[];
  lessons: CourseLessonRow[];
  completedLessonIds: Set<string>;
  passedQuizModuleIds: Set<string>;
  hasPurchase: boolean;
}

const TTL_MS = 30_000;

let cache: { userId: string; at: number; promise: Promise<CourseOverview> } | null = null;

const fetchCourseOverview = async (userId: string): Promise<CourseOverview> => {
  const [purchaseRes, modulesRes, lessonsRes, lessonProgressRes, quizRes] = await Promise.all([
    supabase
      .from("purchases")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "completed")
      .limit(1),
    supabase
      .from("course_modules")
      .select("id, module_number, title, description")
      .order("module_number", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, module_id, lesson_number, title, description")
      .order("lesson_number", { ascending: true }),
    supabase
      .from("user_lesson_progress")
      .select("lesson_id")
      .eq("user_id", userId)
      .eq("completed", true),
    supabase
      .from("user_quiz_attempts")
      .select("module_id")
      .eq("user_id", userId)
      .eq("completed", true),
  ]);

  const firstError =
    modulesRes.error ||
    lessonsRes.error ||
    lessonProgressRes.error ||
    quizRes.error ||
    purchaseRes.error;
  if (firstError) throw firstError;

  return {
    modules: (modulesRes.data || []) as CourseModuleRow[],
    lessons: (lessonsRes.data || []) as CourseLessonRow[],
    completedLessonIds: new Set((lessonProgressRes.data || []).map((r: any) => r.lesson_id)),
    passedQuizModuleIds: new Set((quizRes.data || []).map((r: any) => r.module_id)),
    hasPurchase: (purchaseRes.data?.length ?? 0) > 0,
  };
};

/** Współdzielone dane kursu — kilka komponentów panelu korzysta z jednego zapytania. */
export const getCourseOverview = (userId: string, force = false): Promise<CourseOverview> => {
  const fresh = cache && cache.userId === userId && Date.now() - cache.at < TTL_MS;
  if (!force && fresh) return cache!.promise;

  const promise = fetchCourseOverview(userId).catch((error) => {
    if (cache?.promise === promise) cache = null;
    throw error;
  });

  cache = { userId, at: Date.now(), promise };
  return promise;
};

export const invalidateCourseOverview = () => {
  cache = null;
};

export const useCourseOverview = (userId: string | null | undefined) => {
  const [data, setData] = useState<CourseOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (force = false) => {
      if (!userId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        setData(await getCourseOverview(userId, force));
      } catch (err: any) {
        setError(err?.message || "Nie udało się pobrać danych kursu.");
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, reload: () => load(true) };
};

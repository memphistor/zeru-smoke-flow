// Wspólne reguły postępu i odblokowywania w kursie.
// Jedno źródło prawdy dla UI — odzwierciedla funkcje bazy
// user_has_module_access() i user_has_lesson_access().

export interface LessonLike {
  id: string;
  lesson_number: number;
  module_id?: string;
  title?: string;
  description?: string | null;
}

export interface ModuleLike {
  id: string;
  module_number: number;
  title?: string;
  description?: string | null;
}

export interface LessonItem<T extends LessonLike = LessonLike> {
  lesson: T;
  isDone: boolean;
  isUnlocked: boolean;
}

/**
 * Lekcje w module odblokowują się sekwencyjnie: pierwsza zawsze,
 * kolejna po zaliczeniu poprzedniej. Ukończona lekcja pozostaje dostępna.
 */
export const buildLessonItems = <T extends LessonLike>(
  lessons: T[],
  completedIds: Set<string>
): LessonItem<T>[] => {
  const sorted = [...lessons].sort((a, b) => a.lesson_number - b.lesson_number);
  return sorted.map((lesson, index) => {
    const isDone = completedIds.has(lesson.id);
    const prev = sorted[index - 1];
    return {
      lesson,
      isDone,
      isUnlocked: index === 0 || isDone || (prev ? completedIds.has(prev.id) : false),
    };
  });
};

export interface ModuleState<M extends ModuleLike = ModuleLike> {
  module: M;
  total: number;
  done: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  quizPassed: boolean;
}

/**
 * Moduł jest odblokowany, gdy użytkownik ma kurs, a poprzedni moduł
 * ma wszystkie lekcje zaliczone oraz zdany quiz modułowy.
 */
export const computeModuleStates = <M extends ModuleLike>(
  modules: M[],
  lessons: LessonLike[],
  completedLessonIds: Set<string>,
  passedQuizModuleIds: Set<string>,
  hasPurchase: boolean
): ModuleState<M>[] => {
  const sorted = [...modules].sort((a, b) => a.module_number - b.module_number);

  return sorted.map((module, index) => {
    const moduleLessons = lessons.filter((l) => l.module_id === module.id);
    const done = moduleLessons.filter((l) => completedLessonIds.has(l.id)).length;
    const quizPassed = passedQuizModuleIds.has(module.id);
    const isCompleted = moduleLessons.length > 0 && done === moduleLessons.length;

    let isUnlocked = hasPurchase;
    if (hasPurchase && index > 0) {
      const prev = sorted[index - 1];
      const prevLessons = lessons.filter((l) => l.module_id === prev.id);
      const prevDone = prevLessons.filter((l) => completedLessonIds.has(l.id)).length;
      const prevAllDone = prevLessons.length === 0 || prevDone === prevLessons.length;
      isUnlocked = prevAllDone && passedQuizModuleIds.has(prev.id);
    }

    return { module, total: moduleLessons.length, done, isUnlocked, isCompleted, quizPassed };
  });
};

export interface NextLessonRef<M extends ModuleLike, T extends LessonLike> {
  module: M;
  lesson: T;
}

/**
 * Pierwsza dostępna (odblokowana i niezaliczona) lekcja w kursie.
 * Uwzględnia blokady modułów, więc nigdy nie prowadzi do lekcji z kłódką.
 */
export const findNextLesson = <M extends ModuleLike, T extends LessonLike>(
  moduleStates: ModuleState<M>[],
  lessons: T[],
  completedLessonIds: Set<string>
): NextLessonRef<M, T> | null => {
  for (const state of moduleStates) {
    if (!state.isUnlocked) continue;
    const items = buildLessonItems(
      lessons.filter((l) => l.module_id === state.module.id),
      completedLessonIds
    );
    const next = items.find((i) => !i.isDone && i.isUnlocked);
    if (next) return { module: state.module, lesson: next.lesson };
  }
  return null;
};

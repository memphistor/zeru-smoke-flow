import { useCallback, useEffect, useState } from "react";

/**
 * Automatyczny zapis odpowiedzi w quizie (draft) w localStorage,
 * aby odświeżenie strony nie kasowało postępu w trakcie rozwiązywania.
 */
export type QuizAnswers = Record<string, string>;

const PREFIX = "zd-quiz-draft:";

const readDraft = (key: string): QuizAnswers => {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as QuizAnswers) : {};
  } catch {
    return {};
  }
};

export const clearQuizDraft = (key: string) => {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
};

export const useQuizDraft = (key: string) => {
  const [answers, setAnswers] = useState<QuizAnswers>(() => readDraft(key));

  // Przeładuj draft, gdy zmienia się klucz (inna lekcja/moduł)
  useEffect(() => {
    setAnswers(readDraft(key));
  }, [key]);

  // Zapisuj przy każdej zmianie
  useEffect(() => {
    try {
      if (Object.keys(answers).length === 0) {
        localStorage.removeItem(PREFIX + key);
      } else {
        localStorage.setItem(PREFIX + key, JSON.stringify(answers));
      }
    } catch {
      // ignore (np. tryb prywatny)
    }
  }, [key, answers]);

  const reset = useCallback(() => {
    setAnswers({});
    clearQuizDraft(key);
  }, [key]);

  return { answers, setAnswers, reset };
};

/**
 * Zapis ostatniego stanu próby (wynik + odpowiedzi + wyjaśnienia),
 * aby po odświeżeniu strony wrócić do podsumowania quizu.
 */
export interface QuizResultState {
  answers: QuizAnswers;
  results: Record<string, boolean>;
  correctOptions: Record<string, string>;
  explanations: Record<string, string>;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  savedAt: number;
}

const RESULT_PREFIX = "zd-quiz-result:";
const RESULT_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dni

export const loadQuizResult = (key: string): QuizResultState | null => {
  try {
    const raw = localStorage.getItem(RESULT_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuizResultState;
    if (!parsed || typeof parsed !== "object" || typeof parsed.totalCount !== "number") return null;
    if (Date.now() - (parsed.savedAt || 0) > RESULT_TTL_MS) {
      localStorage.removeItem(RESULT_PREFIX + key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const saveQuizResult = (key: string, state: Omit<QuizResultState, "savedAt">) => {
  try {
    localStorage.setItem(
      RESULT_PREFIX + key,
      JSON.stringify({ ...state, savedAt: Date.now() } satisfies QuizResultState)
    );
  } catch {
    // ignore
  }
};

export const clearQuizResult = (key: string) => {
  try {
    localStorage.removeItem(RESULT_PREFIX + key);
  } catch {
    // ignore
  }
};


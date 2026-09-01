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

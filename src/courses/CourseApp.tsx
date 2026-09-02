import { createContext, useContext } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import CourseModule from "./pages/CourseModule";
import Lesson from "./pages/Lesson";
import LessonQuizPage from "./pages/LessonQuizPage";
import LessonList from "./pages/LessonList";
import FinalExam from "./pages/FinalExam";
import { DEFAULT_COURSE_SLUG } from "./paths";

const CourseSlugContext = createContext<string>(DEFAULT_COURSE_SLUG);

export const useCourseSlug = () => useContext(CourseSlugContext);

/**
 * Osobna "aplikacja" kursowa (web/mobile) pod adresem /course/:courseSlug/*
 * Dzięki temu każdy kolejny kurs ma własną przestrzeń adresową.
 */
const CourseApp = () => {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const slug = courseSlug || DEFAULT_COURSE_SLUG;

  return (
    <CourseSlugContext.Provider value={slug}>
      <Routes>
        <Route index element={<Navigate to="module/1" replace />} />
        <Route path="module/:moduleNumber" element={<CourseModule />} />
        <Route path="module/:moduleNumber/lekcja" element={<LessonList />} />
        <Route path="module/:moduleNumber/lekcja/:lessonNumber" element={<Lesson />} />
        <Route path="module/:moduleNumber/lekcja/:lessonNumber/quiz" element={<LessonQuizPage />} />
        <Route path="egzamin" element={<FinalExam />} />
        <Route path="*" element={<Navigate to="module/1" replace />} />
      </Routes>
    </CourseSlugContext.Provider>
  );
};

export default CourseApp;

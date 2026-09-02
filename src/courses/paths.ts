// Centralne budowanie adresów w aplikacji kursowej.
// Struktura: /course/:courseSlug/module/:moduleNumber/lekcja/:lessonNumber

export const DEFAULT_COURSE_SLUG = "zerodymu";

export const coursePath = (slug: string = DEFAULT_COURSE_SLUG) => `/course/${slug}`;

export const modulePath = (moduleNumber: number | string, slug: string = DEFAULT_COURSE_SLUG) =>
  `${coursePath(slug)}/module/${moduleNumber}`;

export const lessonsListPath = (moduleNumber: number | string, slug: string = DEFAULT_COURSE_SLUG) =>
  `${modulePath(moduleNumber, slug)}/lekcja`;

export const lessonPath = (
  moduleNumber: number | string,
  lessonNumber: number | string,
  slug: string = DEFAULT_COURSE_SLUG
) => `${modulePath(moduleNumber, slug)}/lekcja/${lessonNumber}`;

export const lessonQuizPath = (
  moduleNumber: number | string,
  lessonNumber: number | string,
  slug: string = DEFAULT_COURSE_SLUG
) => `${lessonPath(moduleNumber, lessonNumber, slug)}/quiz`;

export const examPath = (slug: string = DEFAULT_COURSE_SLUG) => `${coursePath(slug)}/egzamin`;

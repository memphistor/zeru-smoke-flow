/** Motion helpers: honor prefers-reduced-motion and keep mobile light. */

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isMobileViewport = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

/** Scroll behavior that respects the user's motion preference. */
export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? "auto" : "smooth";

/** Height of the sticky header (plus a small breathing gap). */
export const headerOffset = () => {
  if (typeof document === "undefined") return 0;
  const header = document.querySelector("header");
  const height = header instanceof HTMLElement ? header.offsetHeight : 0;
  return height + (isMobileViewport() ? 12 : 20);
};

/** Scrolls an element into view without hiding it under the sticky header. */
export const scrollToId = (id: string) => {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset();
  window.scrollTo({ top: Math.max(top, 0), behavior: scrollBehavior() });
};

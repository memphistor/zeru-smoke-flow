type EventParams = Record<string, string | number | boolean | undefined>;

const isBrowser = () => typeof window !== "undefined";

const deviceType = (): "mobile" | "desktop" =>
  isBrowser() && window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";

/**
 * Sends an analytics event to every provider that is available
 * (GA4 gtag + Microsoft Clarity). Safe to call before scripts load.
 */
export const trackEvent = (name: string, params: EventParams = {}) => {
  if (!isBrowser()) return;

  const payload: EventParams = {
    device: deviceType(),
    page_path: window.location.pathname,
    ...params,
  };

  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };

  try {
    w.gtag?.("event", name, payload);
    w.dataLayer?.push({ event: name, ...payload });
    w.clarity?.("event", name);
  } catch {
    // analytics must never break the app
  }
};

export const trackCtaClick = (location: string, label: string) =>
  trackEvent("cta_click", { cta_location: location, cta_label: label });

export const trackFormSubmit = (formName: string, status: "success" | "error") =>
  trackEvent("form_submit", { form_name: formName, status });

export const trackPopupView = (popupName: string, trigger: string) =>
  trackEvent("popup_view", { popup_name: popupName, trigger });

export const trackNavClick = (target: string, source: string) =>
  trackEvent("nav_anchor_click", { anchor_target: target, nav_source: source });

export const trackScrollDepth = (percent: number) =>
  trackEvent("scroll_depth", { percent, depth_label: `${percent}%` });

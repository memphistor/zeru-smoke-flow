import { lazy, type ComponentType } from "react";

const RELOAD_FLAG = "chunk-reload-attempted";

/**
 * Lazy import z odpornością na błędy ładowania chunków
 * (np. po deployu, gdy stare pliki assetów już nie istnieją).
 * Próbuje ponownie, a w ostateczności odświeża stronę jeden raz.
 */
export function lazyWithRetry<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await factory();
      sessionStorage.removeItem(RELOAD_FLAG);
      return mod;
    } catch (error) {
      // druga próba — chwilowe błędy sieci
      try {
        await new Promise((r) => setTimeout(r, 500));
        const mod = await factory();
        sessionStorage.removeItem(RELOAD_FLAG);
        return mod;
      } catch (err) {
        const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG) === "true";
        if (!alreadyReloaded) {
          sessionStorage.setItem(RELOAD_FLAG, "true");
          window.location.reload();
          // zwracamy nigdy nie rozwiązywaną obietnicę, strona i tak się przeładuje
          return new Promise<{ default: T }>(() => {});
        }
        throw err;
      }
    }
  });
}

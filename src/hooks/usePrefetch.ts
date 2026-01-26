import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Hook to prefetch routes on hover/focus for instant navigation
 */
export const usePrefetch = () => {
  const navigate = useNavigate();

  // Prefetch on hover (desktop) or focus (accessibility)
  const prefetch = useCallback((path: string) => {
    // Use requestIdleCallback for non-blocking prefetch
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => {
        // Create a hidden link to trigger browser prefetch
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = path;
        link.as = "document";
        
        // Only add if not already prefetched
        if (!document.querySelector(`link[href="${path}"][rel="prefetch"]`)) {
          document.head.appendChild(link);
        }
      });
    }
  }, []);

  const handleNavigation = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  return { prefetch, handleNavigation };
};

/**
 * Hook to preload critical images
 */
export const useImagePreloader = (images: string[]) => {
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => {
        images.forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      });
    } else {
      // Fallback for browsers without requestIdleCallback
      setTimeout(() => {
        images.forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      }, 100);
    }
  }, [images]);
};

/**
 * Hook to detect slow network and adjust behavior
 */
export const useNetworkStatus = () => {
  const connection = (navigator as any).connection;
  
  return {
    isSlowConnection: connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g",
    isSaveData: connection?.saveData === true,
    effectiveType: connection?.effectiveType || "4g",
  };
};

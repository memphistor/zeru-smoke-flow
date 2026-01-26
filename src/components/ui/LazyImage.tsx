import { useState, useCallback, memo } from "react";

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

const LazyImage = memo(({ src, alt, className = "", width, height }: LazyImageProps) => {
  const [hasError, setHasError] = useState(false);

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {hasError ? (
        <div className="absolute inset-0 bg-muted flex items-center justify-center rounded-inherit">
          <span className="text-muted-foreground text-xs">Brak</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          // Load immediately - user requested no lazy loading / skeletons
          loading="eager"
          decoding="async"
          onError={handleError}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
});

LazyImage.displayName = "LazyImage";

export default LazyImage;

import { memo } from "react";

const PageLoader = memo(() => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      <span className="text-sm text-muted-foreground">Ładowanie...</span>
    </div>
  </div>
));

PageLoader.displayName = "PageLoader";

export default PageLoader;

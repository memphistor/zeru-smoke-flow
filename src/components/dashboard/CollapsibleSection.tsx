import { useState, useEffect, ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface CollapsibleSectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  storageKey: string;
  /** Identyfikator użytkownika — stan zwinięcia jest zapisywany per konto */
  userId?: string;
  defaultOpen?: boolean;
  badge?: string | number;
}

export const CollapsibleSection = ({
  title,
  icon,
  children,
  storageKey,
  userId,
  defaultOpen = true,
  badge,
}: CollapsibleSectionProps) => {
  const scopedKey = `collapsible-${userId || "guest"}-${storageKey}`;

  const [isOpen, setIsOpen] = useState(() => {
    const stored = localStorage.getItem(scopedKey);
    return stored !== null ? stored === "true" : defaultOpen;
  });

  useEffect(() => {
    const stored = localStorage.getItem(scopedKey);
    setIsOpen(stored !== null ? stored === "true" : defaultOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedKey]);

  useEffect(() => {
    localStorage.setItem(scopedKey, String(isOpen));
  }, [isOpen, scopedKey]);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border border-border/50 rounded-xl shadow-lg overflow-hidden bg-card">
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            aria-label={`${isOpen ? "Zwiń" : "Rozwiń"} sekcję: ${title}`}
            className="w-full flex items-center justify-between p-4 md:p-6 hover:bg-muted/50 rounded-none h-auto"
          >
            <div className="flex items-center gap-2">
              {icon}
              <span className="text-lg md:text-2xl font-black">{title}</span>
              {badge !== undefined && (
                <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-primary/10 text-primary rounded-full">
                  {badge}
                </span>
              )}
            </div>
            {isOpen ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            )}
          </Button>

        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 md:p-6 pt-0">{children}</div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

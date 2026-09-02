import { useEffect, useState } from "react";
import { BookOpen, Target, Cigarette, Heart, Award, TrendingUp, Smartphone } from "lucide-react";

interface SidebarItem {
  id: string;
  label: string;
  icon: typeof BookOpen;
}

const sidebarItems: SidebarItem[] = [
  { id: "next-lesson", label: "Kolejna lekcja", icon: BookOpen },
  { id: "courses", label: "Moje kursy", icon: TrendingUp },
  { id: "cigarettes", label: "Tracker palenia", icon: Cigarette },
  { id: "habits", label: "Moje nawyki", icon: Target },
  { id: "achievements", label: "Osiągnięcia", icon: Award },
  { id: "health", label: "Regeneracja zdrowia", icon: Heart },
  { id: "pwa", label: "Instalacja aplikacji", icon: Smartphone },
];

const HEADER_OFFSET = 80;

const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
  window.scrollTo({ top: offsetPosition, behavior: "smooth" });
};

/** Śledzi, która sekcja panelu jest aktualnie widoczna. */
const useActiveSection = () => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const handler = () => {
      let current: string | null = null;
      for (const item of sidebarItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - HEADER_OFFSET - 8 <= 0) current = item.id;
      }
      setActiveId(current);
    };

    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return activeId;
};

export const DashboardSidebar = () => {
  const activeId = useActiveSection();

  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-20">
        <nav
          aria-label="Nawigacja po panelu"
          className="space-y-1 bg-card border border-border/50 rounded-xl p-3 shadow-lg"
        >
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Nawigacja
          </p>
          {sidebarItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

/** Pozioma nawigacja sekcji dla telefonów i tabletów (sidebar jest ukryty poniżej lg). */
export const DashboardMobileNav = () => {
  const activeId = useActiveSection();

  return (
    <nav
      aria-label="Nawigacja po panelu"
      className="lg:hidden -mx-4 px-4 mb-4 overflow-x-auto scrollbar-none"
    >
      <div className="flex gap-2 w-max pb-1">
        {sidebarItems.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              aria-current={isActive ? "true" : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground"
              }`}
            >
              <item.icon className="h-3.5 w-3.5 shrink-0" />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

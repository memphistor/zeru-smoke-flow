import { useLocation } from "react-router-dom";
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

export const DashboardSidebar = () => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-20">
        <nav className="space-y-1 bg-card border border-border/50 rounded-xl p-3 shadow-lg">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Nawigacja
          </p>
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors text-left"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
};

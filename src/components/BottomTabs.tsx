import { NavLink, useLocation } from "react-router-dom";
import { CalendarCheck, ListChecks, Dumbbell, BarChart3, Settings } from "lucide-react";

const tabs = [
  { path: "/", icon: CalendarCheck, label: "Today" },
  { path: "/habits", icon: ListChecks, label: "Habits" },
  { path: "/exercises", icon: Dumbbell, label: "Exercises" },
  { path: "/stats", icon: BarChart3, label: "Stats" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export default function BottomTabs() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border z-50 md:hidden safe-area-inset-bottom">
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 min-w-[52px] transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

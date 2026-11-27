import { Heart, Moon, Sun } from "lucide-react";
import type { AppView } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface NavbarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
}

const LINKS: { id: AppView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "check", label: "Check risk" },
  { id: "insights", label: "Model insights" },
];

export function Navbar({ view, onNavigate }: NavbarProps) {
  const { dark, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2 font-display font-semibold text-lg"
        >
          <Heart className="h-5 w-5 text-coral-500 fill-coral-500" aria-hidden />
          PulseCheck
        </button>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                view === link.id
                  ? "bg-tealish-500 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
              aria-current={view === link.id ? "page" : undefined}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={toggle}
            className="ml-1 rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}

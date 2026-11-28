import { Heart, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import type { AppView } from "../../types";

interface NavbarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
}

const LINKS: { id: AppView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "check", label: "Check risk" },
  { id: "insights", label: "Model insights" },
  { id: "history", label: "History" },
];

export function Navbar({ view, onNavigate }: NavbarProps) {
  const { dark, toggle } = useTheme();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2 font-display font-semibold text-lg"
        >
          <Heart className="h-5 w-5 text-coral-500 fill-coral-500" aria-hidden />
          PulseCheck
        </button>
        <nav className="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="Primary">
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
          {user ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-500 px-2 max-w-[10rem] truncate">
                <UserRound className="h-3.5 w-3.5" />
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className={`rounded-full px-3 py-2 text-sm font-medium ${
                view === "auth" ? "bg-coral-500 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              Sign in
            </button>
          )}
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

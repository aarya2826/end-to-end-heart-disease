import { useState } from "react";
import { Disclaimer } from "./components/layout/Disclaimer";
import { Navbar } from "./components/layout/Navbar";
import { Hero } from "./components/hero/Hero";
import { InsightsPage } from "./components/insights/InsightsPage";
import { AuthPage } from "./pages/AuthPage";
import { CheckPage } from "./pages/CheckPage";
import { HistoryPage } from "./pages/HistoryPage";
import type { AppView } from "./types";

export default function App() {
  const [view, setView] = useState<AppView>("home");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-teal-50 dark:from-slate-950 dark:to-slate-900">
      <Navbar view={view} onNavigate={setView} />
      <main className="flex-1">
        {view === "home" ? <Hero onStart={() => setView("check")} /> : null}
        {view === "check" ? <CheckPage onSignIn={() => setView("auth")} /> : null}
        {view === "insights" ? <InsightsPage /> : null}
        {view === "history" ? <HistoryPage onSignIn={() => setView("auth")} /> : null}
        {view === "auth" ? <AuthPage onDone={() => setView("check")} /> : null}
      </main>
      <footer className="border-t border-white/20">
        <Disclaimer />
      </footer>
    </div>
  );
}

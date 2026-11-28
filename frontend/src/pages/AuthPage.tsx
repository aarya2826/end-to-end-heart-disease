import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

interface AuthPageProps {
  onDone: () => void;
}

export function AuthPage({ onDone }: AuthPageProps) {
  const reduced = useReducedMotion();
  const { configured, signInGoogle, signInEmail, signUpEmail } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setError(null);
    setBusy(true);
    try {
      await action();
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <motion.div
        initial={reduced ? false : { opacity: 0.4, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-6 sm:p-8"
      >
        <div className="flex justify-center mb-4">
          <motion.div
            animate={reduced ? undefined : { scale: [1, 1.08, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            <Heart className="h-10 w-10 fill-coral-500 text-coral-500" aria-hidden />
          </motion.div>
        </div>
        <h1 className="font-display text-2xl font-semibold text-center">
          {mode === "signin" ? "Welcome back" : "Create an account"}
        </h1>
        <p className="text-sm text-slate-500 text-center mt-2">
          Guests can still check risk. Sign in only if you want to save history.
        </p>
        {!configured ? (
          <p className="mt-4 text-sm text-amber-600" role="alert">
            Firebase is not configured. Add VITE_FIREBASE_* values to enable accounts.
          </p>
        ) : null}
        <div className="mt-6 flex rounded-full bg-slate-100 dark:bg-slate-800 p-1">
          {(["signin", "signup"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`flex-1 rounded-full py-2 text-sm font-medium ${
                mode === item ? "bg-tealish-500 text-white" : ""
              }`}
            >
              {item === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>
        <form
          className="mt-6 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void run(() =>
              mode === "signin" ? signInEmail(email, password) : signUpEmail(email, password),
            );
          }}
        >
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3 py-2"
            />
          </label>
          {error ? (
            <p className="text-sm text-coral-600" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy || !configured}
            className="w-full rounded-full bg-tealish-500 py-2.5 text-white font-medium disabled:opacity-50"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
        <button
          type="button"
          disabled={busy || !configured}
          onClick={() => void run(signInGoogle)}
          className="mt-3 w-full rounded-full border border-slate-300 dark:border-slate-600 py-2.5 font-medium disabled:opacity-50"
        >
          Continue with Google
        </button>
      </motion.div>
    </section>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ResultScreen } from "../components/results/ResultScreen";
import { useAuth } from "../context/AuthContext";
import { deleteAllChecks, deleteCheck, listChecks } from "../lib/checks";
import { predictRisk } from "../lib/predict";
import type { SavedCheck } from "../types";

interface HistoryPageProps {
  onSignIn: () => void;
}

function formatDay(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function HistoryPage({ onSignIn }: HistoryPageProps) {
  const reduced = useReducedMotion();
  const { user, configured } = useAuth();
  const [checks, setChecks] = useState<SavedCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<SavedCheck | null>(null);

  const refresh = async (uid: string) => {
    setError(null);
    setLoading(true);
    try {
      setChecks(await listChecks(uid));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setChecks([]);
      setLoading(false);
      return;
    }
    void refresh(user.uid);
  }, [user]);

  if (!configured) {
    return (
      <p className="px-4 py-12 text-center text-slate-500">
        Add Firebase config to save and view history.
      </p>
    );
  }
  if (!user) {
    return (
      <section className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h2 className="font-display text-2xl font-semibold">Your saved checks</h2>
        <p className="text-slate-500">Sign in to store results and see your risk over time.</p>
        <button type="button" onClick={onSignIn} className="rounded-full bg-tealish-500 text-white px-5 py-2">
          Sign in
        </button>
      </section>
    );
  }
  if (opened) {
    return (
      <ResultScreen
        result={predictRisk(opened.inputs)}
        inputs={opened.inputs}
        onReset={() => setOpened(null)}
      />
    );
  }

  const chartData = checks.map((check) => ({
    when: formatDay(check.createdAt),
    risk: check.riskPercent,
  }));

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-bold">History</h2>
          <p className="text-slate-500 text-sm mt-1">
            Saved on this account only. You can delete a check or clear everything.
          </p>
        </div>
        {checks.length > 0 ? (
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm("Delete all saved checks?")) return;
              try {
                await deleteAllChecks(user.uid);
                setChecks([]);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Delete failed");
              }
            }}
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-coral-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-4 w-4" /> Delete all
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="text-sm text-coral-600" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? <p className="text-slate-500">Loading your checks…</p> : null}
      {!loading && checks.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-slate-500">
          No saved checks yet. Run a risk check while signed in and we’ll store it here.
        </div>
      ) : null}
      {checks.length > 0 ? (
        <div className="glass rounded-3xl p-5">
          <h3 className="font-medium mb-3">Risk % over time</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="when" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="risk" stroke="#e76f6f" strokeWidth={2} dot isAnimationActive={!reduced} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {checks
          .slice()
          .reverse()
          .map((check, index) => (
            <motion.article
              key={check.id}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : index * 0.04 }}
              className="glass rounded-3xl p-5 flex flex-col gap-3"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-2xl font-display font-semibold">{check.riskPercent}%</p>
                  <p className="text-sm capitalize text-slate-500">{check.riskLevel} risk</p>
                </div>
                <p className="text-xs text-slate-400">{check.createdAt.toLocaleString()}</p>
              </div>
              <div className="flex gap-2 mt-auto">
                <button
                  type="button"
                  onClick={() => setOpened(check)}
                  className="rounded-full bg-tealish-500 text-white px-4 py-1.5 text-sm"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deleteCheck(user.uid, check.id);
                      setChecks((prev) => prev.filter((item) => item.id !== check.id));
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Delete failed");
                    }
                  }}
                  className="rounded-full px-4 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Delete
                </button>
              </div>
            </motion.article>
          ))}
      </div>
    </section>
  );
}

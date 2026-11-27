import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchInsights, fetchMetrics } from "../../api";
import type { InsightsResponse, MetricsResponse } from "../../types";

const TEAL = "#2bb3a8";
const CORAL = "#e76f6f";
const BLUE = "#3b82f6";

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="glass rounded-3xl p-5">
      <h3 className="font-display font-semibold mb-4">{title}</h3>
      <div className="h-72">{children}</div>
    </article>
  );
}

function heatClass(value: number): string {
  if (value >= 0.75) return "bg-teal-600 text-white";
  if (value >= 0.4) return "bg-teal-500 text-white";
  if (value >= 0.15) return "bg-teal-300 text-slate-900";
  if (value >= -0.15) return "bg-slate-100 dark:bg-slate-800";
  if (value >= -0.4) return "bg-sky-200 text-slate-900";
  return "bg-sky-400 text-slate-900";
}

function Heatmap({ columns, matrix }: { columns: string[]; matrix: number[][] }) {
  return (
    <div className="overflow-auto">
      <table className="text-[10px] sm:text-xs border-collapse">
        <thead>
          <tr>
            <th className="p-1" />
            {columns.map((col) => (
              <th key={col} className="p-1 font-medium">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={columns[i]}>
              <th className="p-1 text-left font-medium">{columns[i]}</th>
              {row.map((value, j) => (
                <td key={`${i}-${j}`} className={`p-1 text-center ${heatClass(value)}`}>
                  {value.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InsightsPage() {
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchInsights(), fetchMetrics()])
      .then(([insightData, metricData]) => {
        setInsights(insightData);
        setMetrics(metricData);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) {
    return <p className="px-4 py-12 text-center text-coral-600">Could not load insights. {error}</p>;
  }
  if (!insights || !metrics) {
    return <p className="px-4 py-12 text-center">Loading notebook visuals…</p>;
  }

  const targetData = insights.target_distribution.labels.map((label, i) => ({
    name: label,
    count: insights.target_distribution.values[i],
  }));
  const sexData = insights.disease_vs_sex.labels.map((label, i) => ({
    name: label,
    Female: insights.disease_vs_sex.female[i],
    Male: insights.disease_vs_sex.male[i],
  }));
  const cpData = insights.chest_pain_vs_target.labels.map((label, i) => ({
    name: `cp ${label}`,
    "No disease": insights.chest_pain_vs_target.no_disease[i],
    Disease: insights.chest_pain_vs_target.disease[i],
  }));
  const modelData = Object.entries(insights.model_comparison).map(([name, accuracy]) => ({
    name,
    accuracy: Number((accuracy * 100).toFixed(1)),
  }));
  const cvData = Object.entries(insights.cv_metrics).map(([name, value]) => ({
    name: name.toUpperCase(),
    score: Number((value * 100).toFixed(1)),
  }));
  const importance = Object.entries(insights.feature_importance).map(([name, value]) => ({
    name,
    coefficient: Number(value.toFixed(3)),
  }));

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold">Model insights</h2>
        <p className="text-slate-500 mt-1">
          Animated recreations of the notebook plots on {insights.n_rows} patients. Test-set accuracy{" "}
          {(metrics.accuracy * 100).toFixed(1)}%.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Target distribution">
          <ResponsiveContainer>
            <BarChart data={targetData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {targetData.map((entry) => (
                  <Cell key={entry.name} fill={entry.name.includes("No") ? BLUE : CORAL} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Heart disease vs sex">
          <ResponsiveContainer>
            <BarChart data={sexData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Female" fill={CORAL} radius={[8, 8, 0, 0]} />
              <Bar dataKey="Male" fill={BLUE} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Chest pain type vs target">
          <ResponsiveContainer>
            <BarChart data={cpData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="No disease" fill={BLUE} />
              <Bar dataKey="Disease" fill={CORAL} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Model comparison (test accuracy %)">
          <ResponsiveContainer>
            <BarChart data={modelData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="accuracy" fill={TEAL} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Cross-validated metrics (%)">
          <ResponsiveContainer>
            <BarChart data={cvData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill={TEAL} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Feature importance (coefficients)">
          <ResponsiveContainer>
            <BarChart data={importance} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={80} />
              <Tooltip />
              <Bar dataKey="coefficient">
                {importance.map((entry) => (
                  <Cell key={entry.name} fill={entry.coefficient >= 0 ? CORAL : TEAL} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <article className="glass rounded-3xl p-5">
        <h3 className="font-display font-semibold mb-4">Correlation heatmap</h3>
        <Heatmap columns={insights.correlation.columns} matrix={insights.correlation.matrix} />
      </article>
    </section>
  );
}

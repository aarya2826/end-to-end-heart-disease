import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FEATURE_LABELS } from "../../constants/features";
import type { Contribution, PatientForm } from "../../types";

export function ContributionChart({ items }: { items: Contribution[] }) {
  const data = items.map((item) => ({
    name: FEATURE_LABELS[item.feature as keyof PatientForm] ?? item.feature,
    contribution: Number(item.contribution.toFixed(3)),
  }));

  return (
    <div className="h-[420px] w-full">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis type="number" />
          <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="contribution" radius={[0, 8, 8, 0]} isAnimationActive>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.contribution >= 0 ? "#e76f6f" : "#2bb3a8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

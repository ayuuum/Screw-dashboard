"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface CategoryBarItem {
  category: string;
  予算: number;
  実績: number;
}

export function BudgetActualChart({ data }: { data: CategoryBarItem[] }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="category" className="text-xs" />
          <YAxis className="text-xs" tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`} />
          <Tooltip
            formatter={(value: number | undefined) => [value != null ? `¥${value.toLocaleString()}` : "", ""]}
            labelFormatter={(label) => label}
          />
          <Legend />
          <Bar dataKey="予算" fill="#6366f1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="実績" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

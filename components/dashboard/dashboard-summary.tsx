import { cn } from "@/lib/utils";

export interface SummaryItem {
  id: string;
  name: string;
  client_name: string | null;
  budgetTotal: number;
  actualTotal: number;
  usageRate: number;
}

function StatCard({
  label,
  value,
  sub,
  accent,
  danger,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border px-5 py-4",
        accent && !danger && "border-primary/20 bg-primary/[0.04]",
        danger && "border-destructive/20 bg-destructive/[0.04] border-l-4 border-l-destructive",
        !accent && !danger && "border-border bg-card"
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-1.5 text-2xl font-semibold tracking-tight tabular-nums leading-tight",
          accent && !danger && "text-primary",
          danger && "text-destructive"
        )}
      >
        {value}
      </p>
      {sub && (
        <p className={cn("mt-1.5 text-xs", danger ? "text-destructive" : "text-muted-foreground")}>{sub}</p>
      )}
    </div>
  );
}

export function DashboardSummary({
  summary,
}: {
  summary: SummaryItem[];
}) {
  const totalBudget = summary.reduce((s, i) => s + i.budgetTotal, 0);
  const totalActual = summary.reduce((s, i) => s + i.actualTotal, 0);
  const overallRate = totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0;
  const remaining = totalBudget - totalActual;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="案件数" value={String(summary.length)} />
      <StatCard
        label="予算合計"
        value={`¥${totalBudget.toLocaleString()}`}
      />
      <StatCard
        label="実績合計"
        value={`¥${totalActual.toLocaleString()}`}
        sub={`消化率 ${overallRate.toFixed(1)}%`}
        accent
      />
      <StatCard
        label="残予算"
        value={`¥${remaining.toLocaleString()}`}
        sub={remaining < 0 ? "超過" : undefined}
        danger={remaining < 0}
      />
    </div>
  );
}

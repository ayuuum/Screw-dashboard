import Link from "next/link";
import type { SummaryItem } from "./dashboard-summary";
import { cn } from "@/lib/utils";

function ProgressBar({
  value,
  isOver,
}: {
  value: number;
  isOver: boolean;
}) {
  const clamped = Math.min(value, 100);
  return (
    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
      <div
        className={cn(
          "h-full rounded-full transition-all",
          isOver ? "bg-destructive" : "bg-primary"
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function AlertList({
  items,
  className,
}: {
  items: SummaryItem[];
  className?: string;
}) {
  if (items.length === 0) {
    return (
      <div className={cn("rounded-xl border border-border p-5", className)}>
        <p className="text-sm font-medium text-foreground mb-1">
          予算アラート
        </p>
        <p className="text-sm text-muted-foreground">
          該当する案件はありません。
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-sm font-medium text-foreground">
        予算アラート
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const isOver =
            item.actualTotal > item.budgetTotal && item.budgetTotal > 0;
          return (
            <Link
              key={item.id}
              href={`/projects/${item.id}`}
              className={cn(
                "group block rounded-xl border p-4 transition-all duration-150 hover:shadow-md border-l-4",
                isOver
                  ? "border-destructive/30 bg-destructive/5 border-l-destructive"
                  : "border-primary/30 bg-primary/5 border-l-primary"
              )}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                    {item.name}
                  </p>
                  {item.client_name && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.client_name}
                    </p>
                  )}
                </div>
                <span
                  className={cn(
                    "shrink-0 text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full",
                    isOver
                      ? "bg-destructive/15 text-destructive"
                      : "bg-primary/15 text-primary"
                  )}
                >
                  {item.usageRate.toFixed(1)}%
                </span>
              </div>
              <ProgressBar value={item.usageRate} isOver={isOver} />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground tabular-nums">
                <span><span className="text-muted-foreground/80">実績</span> <span className="font-medium text-foreground">¥{item.actualTotal.toLocaleString()}</span></span>
                <span><span className="text-muted-foreground/80">予算</span> <span className="font-medium text-foreground">¥{item.budgetTotal.toLocaleString()}</span></span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

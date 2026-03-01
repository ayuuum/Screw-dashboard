import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { ProjectsToolbar, type SortField, type SortOrder } from "@/components/projects/projects-toolbar";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const DEMO_PROJECTS = [
  {
    id: "demo-1",
    name: "Webサイトリニューアル",
    client_name: "株式会社サンプル",
    start_date: "2025-01-15",
    end_date: "2025-06-30",
    assignee: "山田太郎",
    archived: false,
    budget: 5000000,
    actual: 4200000,
    updated_at: "2025-04-15T00:00:00Z",
  },
  {
    id: "demo-2",
    name: "キャンペーン運用",
    client_name: "サンプル商事",
    start_date: "2025-02-01",
    end_date: "2025-05-31",
    assignee: "佐藤花子",
    archived: false,
    budget: 2000000,
    actual: 1100000,
    updated_at: "2025-03-20T00:00:00Z",
  },
  {
    id: "demo-3",
    name: "動画制作",
    client_name: "デモクライアント",
    start_date: "2025-03-01",
    end_date: "2025-08-31",
    assignee: "鈴木一郎",
    archived: false,
    budget: 3000000,
    actual: 3200000,
    updated_at: "2025-05-01T00:00:00Z",
  },
];

function ProgressBar({ value }: { value: number }) {
  const clamped = Math.min(value, 100);
  const isOver = value > 100;
  const isNear = value >= 80 && !isOver;
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 min-w-[4.5rem] w-20 rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full",
            isOver ? "bg-destructive" : isNear ? "bg-primary" : "bg-primary"
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span
        className={cn(
          "text-xs font-medium tabular-nums",
          isOver
            ? "text-destructive"
            : isNear
              ? "text-primary"
              : "text-muted-foreground"
        )}
      >
        {value.toFixed(0)}%
      </span>
    </div>
  );
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; order?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().toLowerCase();
  const sortField = (params.sort as SortField) || "updated_at";
  const sortOrder = (params.order as SortOrder) || "desc";

  const supabase = await createClient();
  let projects: Array<{
    id: string;
    name: string;
    client_name: string | null;
    start_date: string | null;
    end_date: string | null;
    assignee: string | null;
    archived: boolean;
    updated_at: string | null;
  }>;
  const budgetByProject = new Map<string, number>();
  const actualByProject = new Map<string, number>();

  if (supabase) {
    const { data: projectsData } = await supabase
      .from("projects")
      .select("id, name, client_name, start_date, end_date, assignee, archived, updated_at")
      .order("updated_at", { ascending: false });
    projects = projectsData ?? [];
    const projectIds = projects.map((p) => p.id);
    if (projectIds.length > 0) {
      const { data: categoriesData } = await supabase
        .from("budget_categories")
        .select("project_id, amount")
        .in("project_id", projectIds);
      for (const c of categoriesData ?? []) {
        budgetByProject.set(
          c.project_id,
          (budgetByProject.get(c.project_id) ?? 0) + Number(c.amount)
        );
      }
      const { data: actualsData } = await supabase
        .from("actuals")
        .select("project_id, amount")
        .in("project_id", projectIds);
      for (const a of actualsData ?? []) {
        actualByProject.set(
          a.project_id,
          (actualByProject.get(a.project_id) ?? 0) + Number(a.amount)
        );
      }
    }
  } else {
    projects = DEMO_PROJECTS.map((p) => ({
      id: p.id,
      name: p.name,
      client_name: p.client_name,
      start_date: p.start_date,
      end_date: p.end_date,
      assignee: p.assignee,
      archived: p.archived,
      updated_at: p.updated_at,
    }));
    for (const p of DEMO_PROJECTS) {
      budgetByProject.set(p.id, p.budget);
      actualByProject.set(p.id, p.actual);
    }
  }

  const activeProjects = projects.filter((p) => !p.archived);
  const archivedProjects = projects.filter((p) => p.archived);
  let allVisible = [...activeProjects, ...archivedProjects];

  // 検索: 案件名・クライアント名・担当者で部分一致（大文字小文字無視）
  if (q) {
    allVisible = allVisible.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.client_name?.toLowerCase().includes(q) ?? false) ||
        (p.assignee?.toLowerCase().includes(q) ?? false)
    );
  }

  // ソート
  allVisible = [...allVisible].sort((a, b) => {
    const budgetA = budgetByProject.get(a.id) ?? 0;
    const actualA = actualByProject.get(a.id) ?? 0;
    const rateA = budgetA > 0 ? (actualA / budgetA) * 100 : 0;
    const budgetB = budgetByProject.get(b.id) ?? 0;
    const actualB = actualByProject.get(b.id) ?? 0;
    const rateB = budgetB > 0 ? (actualB / budgetB) * 100 : 0;

    let cmp = 0;
    switch (sortField) {
      case "updated_at":
        cmp = (a.updated_at ?? "").localeCompare(b.updated_at ?? "");
        break;
      case "name":
        cmp = (a.name ?? "").localeCompare(b.name ?? "");
        break;
      case "client_name":
        cmp = (a.client_name ?? "").localeCompare(b.client_name ?? "");
        break;
      case "assignee":
        cmp = (a.assignee ?? "").localeCompare(b.assignee ?? "");
        break;
      case "budget":
        cmp = budgetA - budgetB;
        break;
      case "actual":
        cmp = actualA - actualB;
        break;
      case "rate":
        cmp = rateA - rateB;
        break;
      default:
        cmp = (a.updated_at ?? "").localeCompare(b.updated_at ?? "");
    }
    return sortOrder === "asc" ? cmp : -cmp;
  });

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      {!supabase && (
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground rounded-lg bg-muted border border-border px-4 py-2.5">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          デモ表示です。Supabase を設定すると実データで利用できます。
        </div>
      )}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">
          案件一覧
        </h1>
        {supabase ? <NewProjectDialog /> : null}
      </div>

      <Suspense fallback={<div className="h-[52px] mb-4 rounded-xl border border-border bg-muted/30 animate-pulse" />}>
        <ProjectsToolbar
          defaultQ={q}
          defaultSort={sortField}
          defaultOrder={sortOrder}
          className="mb-4"
        />
      </Suspense>

      {allVisible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted-foreground">
            {q
              ? "検索条件に一致する案件はありません。"
              : "案件がありません。新規作成してください。"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-border bg-muted/60 backdrop-blur-sm">
                <th className="text-left font-medium text-muted-foreground px-4 py-3">案件</th>
                <th className="text-left font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">期間</th>
                <th className="text-left font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">担当</th>
                <th className="text-right font-medium text-muted-foreground px-4 py-3 min-w-[5.5rem]">予算</th>
                <th className="text-right font-medium text-muted-foreground px-4 py-3 min-w-[5.5rem]">実績</th>
                <th className="text-right font-medium text-muted-foreground px-4 py-3">消化率</th>
              </tr>
            </thead>
            <tbody>
              {allVisible.map((p, index) => {
                const budget = budgetByProject.get(p.id) ?? 0;
                const actual = actualByProject.get(p.id) ?? 0;
                const rate = budget > 0 ? (actual / budget) * 100 : 0;
                return (
                  <tr
                    key={p.id}
                    className={cn(
                      "border-b border-border last:border-0 transition-colors hover:bg-muted/50",
                      index % 2 === 1 && "bg-muted/25",
                      p.archived && "opacity-70 bg-muted/20"
                    )}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/projects/${p.id}`}
                        className="font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.client_name ?? "—"}
                        {p.archived && (
                          <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">
                            アーカイブ
                          </Badge>
                        )}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums text-xs hidden lg:table-cell">
                      {p.start_date && p.end_date
                        ? `${p.start_date} ～ ${p.end_date}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                      {p.assignee ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium text-xs">
                      ¥{budget.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium text-xs">
                      ¥{actual.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {budget > 0 ? (
                        <ProgressBar value={rate} />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

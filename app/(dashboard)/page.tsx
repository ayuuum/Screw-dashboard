import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { AlertList } from "@/components/dashboard/alert-list";

const DEMO_SUMMARY = [
  {
    id: "demo-1",
    name: "Webサイトリニューアル",
    client_name: "株式会社サンプル",
    budgetTotal: 5000000,
    actualTotal: 4200000,
    usageRate: 84,
  },
  {
    id: "demo-2",
    name: "キャンペーン運用",
    client_name: "サンプル商事",
    budgetTotal: 2000000,
    actualTotal: 1100000,
    usageRate: 55,
  },
  {
    id: "demo-3",
    name: "動画制作",
    client_name: "デモクライアント",
    budgetTotal: 3000000,
    actualTotal: 3200000,
    usageRate: 106.7,
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");
  }

  let summary: typeof DEMO_SUMMARY;
  if (supabase) {
    const projects = await supabase
      .from("projects")
      .select("id, name, client_name, archived")
      .eq("archived", false)
      .order("updated_at", { ascending: false });
    const projectsData = projects.data ?? [];
    const projectIds = projectsData.map((p) => p.id);
    if (projectIds.length === 0) {
      summary = [];
    } else {
      const [categoriesRes, actualsRes] = await Promise.all([
        supabase
          .from("budget_categories")
          .select("project_id, amount")
          .in("project_id", projectIds),
        supabase
          .from("actuals")
          .select("project_id, amount")
          .in("project_id", projectIds),
      ]);
      const budgetByProject = new Map<string, number>();
      const actualByProject = new Map<string, number>();
      for (const c of categoriesRes.data ?? []) {
        budgetByProject.set(
          c.project_id,
          (budgetByProject.get(c.project_id) ?? 0) + Number(c.amount)
        );
      }
      for (const a of actualsRes.data ?? []) {
        actualByProject.set(
          a.project_id,
          (actualByProject.get(a.project_id) ?? 0) + Number(a.amount)
        );
      }
      summary = projectsData.map((p) => {
        const budget = budgetByProject.get(p.id) ?? 0;
        const actual = actualByProject.get(p.id) ?? 0;
        const usageRate = budget > 0 ? (actual / budget) * 100 : 0;
        return {
          id: p.id,
          name: p.name,
          client_name: p.client_name,
          budgetTotal: budget,
          actualTotal: actual,
          usageRate,
        };
      });
    }
  } else {
    summary = DEMO_SUMMARY;
  }

  const alertItems = summary.filter(
    (s) =>
      s.usageRate >= 80 ||
      (s.budgetTotal > 0 && s.actualTotal > s.budgetTotal)
  );

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      {!supabase && (
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground rounded-lg bg-muted border border-border px-4 py-2.5">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          デモ表示です。Supabase の .env.local を設定すると実データで利用できます。
        </div>
      )}
      <h1 className="text-3xl font-semibold tracking-tight mb-6">
        ダッシュボード
      </h1>
      <DashboardSummary summary={summary} />
      <AlertList items={alertItems} className="mt-8" />
    </div>
  );
}

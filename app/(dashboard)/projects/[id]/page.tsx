import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "@/components/projects/project-detail-client";
import type { BudgetCategoryName } from "@/lib/db/types";

const CATEGORIES: BudgetCategoryName[] = ["制作費", "媒体費", "外注費", "その他"];

const DEMO_PROJECTS: Record<
  string,
  { name: string; client_name: string | null; start_date: string | null; end_date: string | null; assignee: string | null; archived: boolean }
> = {
  "demo-1": {
    name: "Webサイトリニューアル",
    client_name: "株式会社サンプル",
    start_date: "2025-01-15",
    end_date: "2025-06-30",
    assignee: "山田太郎",
    archived: false,
  },
  "demo-2": {
    name: "キャンペーン運用",
    client_name: "サンプル商事",
    start_date: "2025-02-01",
    end_date: "2025-05-31",
    assignee: "佐藤花子",
    archived: false,
  },
  "demo-3": {
    name: "動画制作",
    client_name: "デモクライアント",
    start_date: "2025-03-01",
    end_date: "2025-08-31",
    assignee: "鈴木一郎",
    archived: false,
  },
};

const DEMO_BUDGET = [
  { id: "bc-1", category: "制作費" as const, amount: 2000000, effective_from: null },
  { id: "bc-2", category: "媒体費" as const, amount: 1500000, effective_from: null },
  { id: "bc-3", category: "外注費" as const, amount: 1000000, effective_from: null },
  { id: "bc-4", category: "その他" as const, amount: 500000, effective_from: null },
];

const DEMO_ACTUALS: Record<string, Array<{ id: string; budget_category_id: string; occurred_at: string; amount: number; description: string | null; invoice_number: string | null; note: string | null; created_at: string; category: string | null }>> = {
  "demo-1": [
    { id: "a1", budget_category_id: "bc-1", occurred_at: "2025-02-01", amount: 800000, description: "デザイン費", invoice_number: null, note: null, created_at: "2025-02-01T00:00:00Z", category: "制作費" },
    { id: "a2", budget_category_id: "bc-2", occurred_at: "2025-03-15", amount: 1200000, description: "媒体A", invoice_number: null, note: null, created_at: "2025-03-15T00:00:00Z", category: "媒体費" },
    { id: "a3", budget_category_id: "bc-1", occurred_at: "2025-04-01", amount: 2200000, description: "開発費", invoice_number: null, note: null, created_at: "2025-04-01T00:00:00Z", category: "制作費" },
  ],
  "demo-2": [
    { id: "b1", budget_category_id: "bc-1", occurred_at: "2025-02-10", amount: 500000, description: "運用費", invoice_number: null, note: null, created_at: "2025-02-10T00:00:00Z", category: "制作費" },
    { id: "b2", budget_category_id: "bc-2", occurred_at: "2025-03-01", amount: 600000, description: "広告費", invoice_number: null, note: null, created_at: "2025-03-01T00:00:00Z", category: "媒体費" },
  ],
  "demo-3": [
    { id: "c1", budget_category_id: "bc-1", occurred_at: "2025-04-01", amount: 1500000, description: "撮影", invoice_number: null, note: null, created_at: "2025-04-01T00:00:00Z", category: "制作費" },
    { id: "c2", budget_category_id: "bc-3", occurred_at: "2025-05-01", amount: 1700000, description: "編集外注", invoice_number: null, note: null, created_at: "2025-05-01T00:00:00Z", category: "外注費" },
  ],
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  if (!supabase) {
    const demo = DEMO_PROJECTS[id];
    if (!demo) notFound();
    const project = { id, ...demo, updated_at: "" };
    const budgetCategories = DEMO_BUDGET.map((c) => ({ ...c, project_id: id }));
    const actuals = DEMO_ACTUALS[id] ?? [];
    const budgetTotal = budgetCategories.reduce((s, c) => s + Number(c.amount), 0);
    const actualTotal = actuals.reduce((s, a) => s + Number(a.amount), 0);
    const usageRate = budgetTotal > 0 ? (actualTotal / budgetTotal) * 100 : 0;
    return (
      <div className="p-8">
        <p className="mb-4 text-sm text-muted-foreground rounded-lg bg-muted border border-border px-3 py-2">
          デモ表示です。
        </p>
        <ProjectDetailClient
          project={project}
          budgetCategories={budgetCategories}
          actuals={actuals}
          budgetTotal={budgetTotal}
          actualTotal={actualTotal}
          usageRate={usageRate}
        />
      </div>
    );
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (projectError || !project) notFound();

  const { data: budgetCategoriesData } = await supabase
    .from("budget_categories")
    .select("id, category, amount, effective_from")
    .eq("project_id", id)
    .order("category");

  const budgetCategories = budgetCategoriesData ?? [];

  // 4カテゴリ分の行が無い場合は作成する（初回表示用）
  const existingCategories = new Set(budgetCategories.map((c) => c.category));
  const toInsert = CATEGORIES.filter((cat) => !existingCategories.has(cat));
  if (toInsert.length > 0) {
    await supabase.from("budget_categories").insert(
      toInsert.map((category) => ({
        project_id: id,
        category,
        amount: 0,
      }))
    );
  }

  // 再取得（上で追加した分を含む）
  const { data: allCategoriesData } = await supabase
    .from("budget_categories")
    .select("id, category, amount, effective_from")
    .eq("project_id", id)
    .order("category");

  const { data: actualsData } = await supabase
    .from("actuals")
    .select("id, budget_category_id, occurred_at, amount, description, invoice_number, note, created_at")
    .eq("project_id", id)
    .order("occurred_at", { ascending: false });

  const allCategories = allCategoriesData ?? [];
  const actuals = actualsData ?? [];

  const categoryById = new Map(allCategories.map((c) => [c.id, c.category]));
  const actualsWithCategory = actuals.map((a) => ({
    ...a,
    category: categoryById.get(a.budget_category_id) ?? null,
  }));

  const budgetTotal = allCategories.reduce((s, c) => s + Number(c.amount), 0);
  const actualTotal = actuals.reduce((s, a) => s + Number(a.amount), 0);
  const usageRate = budgetTotal > 0 ? (actualTotal / budgetTotal) * 100 : 0;

  return (
    <ProjectDetailClient
      project={project}
      budgetCategories={allCategories}
      actuals={actualsWithCategory}
      budgetTotal={budgetTotal}
      actualTotal={actualTotal}
      usageRate={usageRate}
    />
  );
}

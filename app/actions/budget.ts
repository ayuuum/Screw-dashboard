"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { BudgetCategoryName } from "@/lib/db/types";

export async function updateBudgetCategories(
  projectId: string,
  updates: { id: string; amount: number }[]
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。デモモードでは予算の保存はできません。" };

  for (const { id, amount } of updates) {
    await supabase
      .from("budget_categories")
      .update({ amount, effective_from: new Date().toISOString() })
      .eq("id", id)
      .eq("project_id", projectId);
  }

  // 改定スナップショットを保存（簡易）
  const { data: categories } = await supabase
    .from("budget_categories")
    .select("category, amount")
    .eq("project_id", projectId);
  if (categories?.length) {
    await supabase.from("budget_revisions").insert({
      project_id: projectId,
      snapshot: categories as unknown as Record<string, unknown>,
    });
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  return {};
}

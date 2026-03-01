"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createActual(projectId: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。デモモードでは実績の追加はできません。" };
  const budget_category_id = formData.get("budget_category_id") as string;
  const occurred_at = formData.get("occurred_at") as string;
  const amount = formData.get("amount") as string;
  if (!budget_category_id || !occurred_at || !amount) {
    return { error: "カテゴリ・日付・金額は必須です" };
  }

  const { error } = await supabase.from("actuals").insert({
    project_id: projectId,
    budget_category_id,
    occurred_at,
    amount: parseFloat(amount),
    description: (formData.get("description") as string)?.trim() || null,
    invoice_number: (formData.get("invoice_number") as string)?.trim() || null,
    note: (formData.get("note") as string)?.trim() || null,
  });

  if (error) return { error: error.message };
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/projects");
  return {};
}

export async function updateActual(
  projectId: string,
  actualId: string,
  formData: FormData
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。" };
  const amount = formData.get("amount") as string;
  const occurred_at = formData.get("occurred_at") as string;
  if (!amount || !occurred_at) return { error: "日付と金額は必須です" };

  const { error } = await supabase
    .from("actuals")
    .update({
      amount: parseFloat(amount),
      occurred_at,
      description: (formData.get("description") as string)?.trim() || null,
      invoice_number: (formData.get("invoice_number") as string)?.trim() || null,
      note: (formData.get("note") as string)?.trim() || null,
    })
    .eq("id", actualId)
    .eq("project_id", projectId);

  if (error) return { error: error.message };
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/projects");
  return {};
}

export async function deleteActual(projectId: string, actualId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。" };
  const { error } = await supabase
    .from("actuals")
    .delete()
    .eq("id", actualId)
    .eq("project_id", projectId);

  if (error) return { error: error.message };
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/projects");
  return {};
}

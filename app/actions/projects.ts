"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。デモモードでは新規作成できません。" };
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "案件名を入力してください" };

  const { data, error } = await supabase
    .from("projects")
    .insert({
      name,
      client_name: (formData.get("client_name") as string)?.trim() || null,
      start_date: (formData.get("start_date") as string) || null,
      end_date: (formData.get("end_date") as string) || null,
      assignee: (formData.get("assignee") as string)?.trim() || null,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/projects");
  return { id: data.id };
}

export async function updateProject(id: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。" };
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "案件名を入力してください" };

  const { error } = await supabase
    .from("projects")
    .update({
      name,
      client_name: (formData.get("client_name") as string)?.trim() || null,
      start_date: (formData.get("start_date") as string) || null,
      end_date: (formData.get("end_date") as string) || null,
      assignee: (formData.get("assignee") as string)?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return {};
}

export async function archiveProject(id: string, archived: boolean) {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase が設定されていません。" };
  const { error } = await supabase
    .from("projects")
    .update({ archived, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return {};
}

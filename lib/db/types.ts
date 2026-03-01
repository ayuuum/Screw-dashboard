export type BudgetCategoryName = "制作費" | "媒体費" | "外注費" | "その他";

export interface Project {
  id: string;
  name: string;
  client_name: string | null;
  start_date: string | null;
  end_date: string | null;
  assignee: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetCategory {
  id: string;
  project_id: string;
  category: BudgetCategoryName;
  amount: number;
  effective_from: string;
}

export interface BudgetRevision {
  id: string;
  project_id: string;
  snapshot: Record<string, unknown>;
  revised_at: string;
}

export interface Actual {
  id: string;
  project_id: string;
  budget_category_id: string;
  occurred_at: string;
  amount: number;
  description: string | null;
  invoice_number: string | null;
  note: string | null;
  created_at: string;
}

export interface BudgetCategoryWithActuals extends BudgetCategory {
  actuals_sum: number;
}

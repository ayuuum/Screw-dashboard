"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { archiveProject, updateProject } from "@/app/actions/projects";
import { updateBudgetCategories } from "@/app/actions/budget";
import { createActual, deleteActual, updateActual } from "@/app/actions/actuals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BudgetActualChart } from "@/components/charts/budget-actual-chart";
import type { CategoryBarItem } from "@/components/charts/budget-actual-chart";
import { cn } from "@/lib/utils";
import { useState } from "react";

type Project = {
  id: string;
  name: string;
  client_name: string | null;
  start_date: string | null;
  end_date: string | null;
  assignee: string | null;
  archived: boolean;
};

type BudgetCategory = {
  id: string;
  category: string;
  amount: number;
};

type Actual = {
  id: string;
  budget_category_id: string;
  occurred_at: string;
  amount: number;
  description: string | null;
  invoice_number: string | null;
  note: string | null;
  category: string | null;
};

export function ProjectDetailClient({
  project,
  budgetCategories,
  actuals,
  budgetTotal,
  actualTotal,
  usageRate,
}: {
  project: Project;
  budgetCategories: BudgetCategory[];
  actuals: Actual[];
  budgetTotal: number;
  actualTotal: number;
  usageRate: number;
}) {
  const router = useRouter();
  const [budgetAmounts, setBudgetAmounts] = useState(
    Object.fromEntries(budgetCategories.map((c) => [c.id, String(c.amount)]))
  );
  const [savingBudget, setSavingBudget] = useState(false);

  const chartData: CategoryBarItem[] = budgetCategories.map((c) => {
    const actualSum = actuals
      .filter((a) => a.budget_category_id === c.id)
      .reduce((s, a) => s + a.amount, 0);
    return {
      category: c.category,
      予算: Number(c.amount),
      実績: actualSum,
    };
  });

  const isOver = budgetTotal > 0 && actualTotal > budgetTotal;
  const isNear = usageRate >= 80 && !isOver;

  async function handleSaveBudget() {
    setSavingBudget(true);
    await updateBudgetCategories(
      project.id,
      Object.entries(budgetAmounts).map(([id, amount]) => ({
        id,
        amount: parseFloat(amount) || 0,
      }))
    );
    setSavingBudget(false);
    router.refresh();
  }

  async function handleArchive() {
    await archiveProject(project.id, !project.archived);
    router.refresh();
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/projects"
          className="text-muted-foreground hover:text-foreground"
        >
          ← 案件一覧
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {project.name}
          </h1>
          {project.client_name && (
            <p className="text-muted-foreground mt-0.5">{project.client_name}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            {isOver && (
              <Badge variant="destructive">予算超過</Badge>
            )}
            {isNear && !isOver && (
              <Badge className="bg-primary/90 text-primary-foreground border-0">80%超過間近</Badge>
            )}
            <span className="text-sm text-muted-foreground tabular-nums">
              消化率: {usageRate.toFixed(1)}% / 予算 ¥{budgetTotal.toLocaleString()} / 実績 ¥{actualTotal.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <EditProjectDialog project={project} />
          <Button variant="outline" onClick={handleArchive}>
            {project.archived ? "アーカイブ解除" : "アーカイブ"}
          </Button>
        </div>
      </div>

      {/* 予算 */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-medium text-muted-foreground">
            予算（カテゴリ別）
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {budgetCategories.map((c) => (
              <div key={c.id} className="space-y-2">
                <Label>{c.category}</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={budgetAmounts[c.id] ?? ""}
                  onChange={(e) =>
                    setBudgetAmounts((prev) => ({ ...prev, [c.id]: e.target.value }))
                  }
                />
              </div>
            ))}
          </div>
          <Button onClick={handleSaveBudget} disabled={savingBudget}>
            {savingBudget ? "保存中..." : "予算を保存"}
          </Button>
        </CardContent>
      </Card>

      {/* グラフ */}
      <Card className="border-border bg-card shadow-md ring-1 ring-black/5">
        <CardHeader>
          <CardTitle className="text-base font-medium text-muted-foreground">
            予算 vs 実績（カテゴリ別）
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BudgetActualChart data={chartData} />
        </CardContent>
      </Card>

      {/* 実績一覧 */}
      <Card className="border-border bg-card shadow-md ring-1 ring-black/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium text-muted-foreground">
            実績一覧
          </CardTitle>
          <AddActualDialog projectId={project.id} budgetCategories={budgetCategories} />
        </CardHeader>
        <CardContent className="space-y-5">
          {actuals.length === 0 ? (
            <p className="text-muted-foreground text-sm">実績がありません。</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className="py-3">発生日</TableHead>
                  <TableHead className="py-3">カテゴリ</TableHead>
                  <TableHead className="py-3 text-right min-w-[5rem]">金額</TableHead>
                  <TableHead className="py-3">摘要</TableHead>
                  <TableHead className="py-3">請求書番号</TableHead>
                  <TableHead className="py-3"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {actuals.map((a, index) => (
                  <ActualRow
                    key={a.id}
                    index={index}
                    projectId={project.id}
                    actual={a}
                    budgetCategories={budgetCategories}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function EditProjectDialog({ project }: { project: Project }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const result = await updateProject(project.id, formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">基本情報を編集</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>基本情報を編集</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {error && (
              <p className="text-sm text-destructive" role="alert">{error}</p>
            )}
            <div className="grid gap-2">
              <Label htmlFor="edit-name">案件名 *</Label>
              <Input
                id="edit-name"
                name="name"
                defaultValue={project.name}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-client_name">クライアント名</Label>
              <Input
                id="edit-client_name"
                name="client_name"
                defaultValue={project.client_name ?? ""}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-start_date">開始日</Label>
                <Input
                  id="edit-start_date"
                  name="start_date"
                  type="date"
                  defaultValue={project.start_date ?? ""}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-end_date">終了日</Label>
                <Input
                  id="edit-end_date"
                  name="end_date"
                  type="date"
                  defaultValue={project.end_date ?? ""}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-assignee">担当者</Label>
              <Input
                id="edit-assignee"
                name="assignee"
                defaultValue={project.assignee ?? ""}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              キャンセル
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddActualDialog({
  projectId,
  budgetCategories,
}: {
  projectId: string;
  budgetCategories: BudgetCategory[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const result = await createActual(projectId, formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">実績を追加</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>実績を追加</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {error && (
              <p className="text-sm text-destructive" role="alert">{error}</p>
            )}
            <div className="grid gap-2">
              <Label>カテゴリ *</Label>
              <select
                name="budget_category_id"
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
              >
                {budgetCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.category}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actual-occurred_at">発生日 *</Label>
              <Input
                id="actual-occurred_at"
                name="occurred_at"
                type="date"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actual-amount">金額 *</Label>
              <Input
                id="actual-amount"
                name="amount"
                type="number"
                min={0}
                step={1}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actual-description">摘要</Label>
              <Input id="actual-description" name="description" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actual-invoice_number">請求書番号</Label>
              <Input id="actual-invoice_number" name="invoice_number" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actual-note">備考</Label>
              <Input id="actual-note" name="note" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              キャンセル
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "追加中..." : "追加"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ActualRow({
  index,
  projectId,
  actual,
  budgetCategories,
}: {
  index: number;
  projectId: string;
  actual: Actual;
  budgetCategories: BudgetCategory[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("この実績を削除しますか？")) return;
    await deleteActual(projectId, actual.id);
    router.refresh();
  }

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    await updateActual(projectId, actual.id, formData);
    setLoading(false);
    setEditing(false);
    router.refresh();
  }

  if (editing) {
    return (
      <TableRow>
        <TableCell colSpan={6}>
          <form onSubmit={handleEditSubmit} className="flex flex-wrap items-end gap-4 py-2">
            <div className="space-y-1">
              <Label>発生日</Label>
              <Input
                name="occurred_at"
                type="date"
                defaultValue={actual.occurred_at}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>金額</Label>
              <Input
                name="amount"
                type="number"
                min={0}
                defaultValue={actual.amount}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>摘要</Label>
              <Input name="description" defaultValue={actual.description ?? ""} />
            </div>
            <div className="space-y-1">
              <Label>請求書番号</Label>
              <Input name="invoice_number" defaultValue={actual.invoice_number ?? ""} />
            </div>
            <div className="space-y-1">
              <Label>備考</Label>
              <Input name="note" defaultValue={actual.note ?? ""} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={loading}>保存</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)}>キャンセル</Button>
            </div>
          </form>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow className={cn(index % 2 === 1 && "bg-muted/25")}>
      <TableCell className="py-3">{actual.occurred_at}</TableCell>
      <TableCell className="py-3">{actual.category ?? "—"}</TableCell>
      <TableCell className="py-3 text-right font-medium tabular-nums">¥{Number(actual.amount).toLocaleString()}</TableCell>
      <TableCell className="py-3">{actual.description ?? "—"}</TableCell>
      <TableCell className="py-3">{actual.invoice_number ?? "—"}</TableCell>
      <TableCell className="py-3">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            編集
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={handleDelete}>
            削除
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "updated_at", label: "更新日" },
  { value: "name", label: "案件名" },
  { value: "client_name", label: "クライアント名" },
  { value: "assignee", label: "担当者" },
  { value: "budget", label: "予算" },
  { value: "actual", label: "実績" },
  { value: "rate", label: "消化率" },
] as const;

export type SortField = (typeof SORT_OPTIONS)[number]["value"];
export type SortOrder = "asc" | "desc";

const DEBOUNCE_MS = 300;

export function ProjectsToolbar({
  defaultQ = "",
  defaultSort = "updated_at",
  defaultOrder = "desc",
  className,
}: {
  defaultQ?: string;
  defaultSort?: SortField;
  defaultOrder?: SortOrder;
  className?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(defaultQ);

  useEffect(() => {
    setQ(defaultQ);
  }, [defaultQ]);

  const updateParams = useCallback(
    (updates: { q?: string; sort?: string; order?: string }) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      });
      const query = next.toString();
      router.replace(query ? `/projects?${query}` : "/projects", { scroll: false });
    },
    [router, searchParams]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== defaultQ) {
        updateParams({ q: q.trim() || undefined });
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps -- only run when q changes, defaultQ comparison handled inside

  const sort = (searchParams.get("sort") as SortField) || defaultSort;
  const order = (searchParams.get("order") as SortOrder) || defaultOrder;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3",
        className
      )}
    >
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <SearchIcon className="h-4 w-4" />
        </span>
        <Input
          type="search"
          placeholder="案件名・クライアント・担当で検索"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-9 h-9"
          aria-label="検索"
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <label htmlFor="projects-sort" className="text-xs text-muted-foreground whitespace-nowrap">
          並び順:
        </label>
        <select
          id="projects-sort"
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value as SortField })}
          className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="並び順"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={order}
          onChange={(e) => updateParams({ order: e.target.value as SortOrder })}
          className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="昇順・降順"
        >
          <option value="desc">降順</option>
          <option value="asc">昇順</option>
        </select>
      </div>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

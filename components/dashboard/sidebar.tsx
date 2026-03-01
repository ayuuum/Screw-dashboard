import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { SidebarNav } from "./sidebar-nav";

export default async function DashboardSidebar() {
  const supabase = await createClient();
  let user: { email?: string } | null = null;
  if (supabase) {
    const result = await supabase.auth.getUser();
    user = result.data.user;
  }

  return (
    <aside className="flex h-full w-[232px] flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-14 items-center gap-2 px-4">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
          ス
        </div>
        <div className="min-w-0">
          <Link href="/" className="block text-sm font-semibold tracking-tight text-sidebar-foreground">
            スクリュウ予算管理
          </Link>
          <p className="text-xs text-muted-foreground">株式会社スクリュウ</p>
        </div>
      </div>
      <div className="px-3">
        <div className="h-px bg-sidebar-border" />
      </div>
      <SidebarNav />
      <div className="mt-auto px-3 pb-3">
        <div className="h-px bg-sidebar-border mb-3" />
        <div className="flex items-center gap-2 rounded-lg px-2 py-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
            {user?.email?.charAt(0).toUpperCase() ?? "D"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {user?.email ?? "デモモード"}
            </p>
          </div>
        </div>
        {supabase && (
          <form action="/api/auth/signout" method="post">
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-start text-xs text-muted-foreground hover:text-foreground h-8"
            >
              ログアウト
            </Button>
          </form>
        )}
      </div>
    </aside>
  );
}

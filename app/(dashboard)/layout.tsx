import DashboardSidebar from "@/components/dashboard/sidebar";
import { RealtimeRefresh } from "@/components/realtime-refresh";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <RealtimeRefresh />
      <DashboardSidebar />
      <main className="flex-1 overflow-auto bg-muted/30">
        {children}
      </main>
    </div>
  );
}

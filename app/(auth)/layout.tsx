export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      <div className="relative w-full max-w-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-bold mb-2">
            ス
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            スクリュウ予算管理
          </h1>
          <p className="text-sm text-muted-foreground">
            株式会社スクリュウ - 案件の予算と実績を一元管理
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}

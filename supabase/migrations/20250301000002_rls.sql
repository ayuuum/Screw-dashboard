-- RLS: v1 では認証済みユーザーは全テーブルを読み書き可能（同一テナント想定）
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actuals ENABLE ROW LEVEL SECURITY;

-- 認証済みなら全件アクセス可
CREATE POLICY "Authenticated read projects" ON public.projects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated insert projects" ON public.projects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated update projects" ON public.projects
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated delete projects" ON public.projects
  FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated read budget_categories" ON public.budget_categories
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated insert budget_categories" ON public.budget_categories
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated update budget_categories" ON public.budget_categories
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated delete budget_categories" ON public.budget_categories
  FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated read budget_revisions" ON public.budget_revisions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated insert budget_revisions" ON public.budget_revisions
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated read actuals" ON public.actuals
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated insert actuals" ON public.actuals
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated update actuals" ON public.actuals
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated delete actuals" ON public.actuals
  FOR DELETE TO authenticated USING (true);

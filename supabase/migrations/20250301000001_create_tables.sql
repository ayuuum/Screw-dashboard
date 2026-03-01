-- projects
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  client_name text,
  start_date date,
  end_date date,
  assignee text,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- budget_categories (制作費・媒体費・外注費・その他)
CREATE TABLE IF NOT EXISTS public.budget_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('制作費', '媒体費', '外注費', 'その他')),
  amount numeric(15,2) NOT NULL DEFAULT 0,
  effective_from timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, category)
);

-- budget_revisions (改定スナップショット)
CREATE TABLE IF NOT EXISTS public.budget_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  snapshot jsonb NOT NULL,
  revised_at timestamptz NOT NULL DEFAULT now()
);

-- actuals (実績)
CREATE TABLE IF NOT EXISTS public.actuals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  budget_category_id uuid NOT NULL REFERENCES public.budget_categories(id) ON DELETE RESTRICT,
  occurred_at date NOT NULL,
  amount numeric(15,2) NOT NULL,
  description text,
  invoice_number text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- indexes
CREATE INDEX IF NOT EXISTS idx_budget_categories_project_id ON public.budget_categories(project_id);
CREATE INDEX IF NOT EXISTS idx_budget_revisions_project_id ON public.budget_revisions(project_id);
CREATE INDEX IF NOT EXISTS idx_actuals_project_id ON public.actuals(project_id);
CREATE INDEX IF NOT EXISTS idx_actuals_budget_category_id ON public.actuals(budget_category_id);
CREATE INDEX IF NOT EXISTS idx_actuals_occurred_at ON public.actuals(occurred_at);
CREATE INDEX IF NOT EXISTS idx_projects_archived ON public.projects(archived);

-- updated_at trigger for projects
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_projects_updated_at ON public.projects;
CREATE TRIGGER set_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

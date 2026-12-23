import { createClient } from "@/lib/supabase/server";
import ReportsWorkspace from "@/components/reports/reports-workspace";

export default async function ReportsPage() {
  const supabase = await createClient();

  const [
    budgetResult,
    projectsResult,
    instalmentsResult,
  ] = await Promise.all([
    supabase
      .from("budget_summary")
      .select("*")
      .order("fiscal_year", { ascending: false }),
    supabase
      .from("projects")
      .select(
        "id,project_number,title,project_type,status,approved_amount,fiscal_year,location,start_date,expected_completion_date,actual_completion_date,progress_percentage,created_at"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("project_instalments")
      .select("id,project_id,instalment_number,amount,release_date"),
  ]);

  const instalmentsByProject = new Map<
    string,
    { releasedAmount: number; firstReleased: boolean; secondReleased: boolean }
  >();

  for (const instalment of instalmentsResult.data || []) {
    const current = instalmentsByProject.get(instalment.project_id) || {
      releasedAmount: 0,
      firstReleased: false,
      secondReleased: false,
    };

    current.releasedAmount += Number(instalment.amount || 0);

    if (instalment.instalment_number === 1) current.firstReleased = true;
    if (instalment.instalment_number === 2) current.secondReleased = true;

    instalmentsByProject.set(instalment.project_id, current);
  }

  const projects = (projectsResult.data || []).map((project) => {
    const finance = instalmentsByProject.get(project.id) || {
      releasedAmount: 0,
      firstReleased: false,
      secondReleased: false,
    };

    return {
      ...project,
      approved_amount: Number(project.approved_amount || 0),
      released_amount: finance.releasedAmount,
      first_instalment_released: finance.firstReleased,
      second_instalment_released: finance.secondReleased,
    };
  });

  const budgets = (budgetResult.data || []).map((budget) => ({
    fiscal_year: budget.fiscal_year,
    total_budget: Number(budget.total_budget || 0),
    committed: Number(budget.committed || 0),
    released: Number(budget.released || 0),
    committed_unreleased: Number(budget.committed_unreleased || 0),
    available: Number(budget.available || 0),
  }));

  return (
    <ReportsWorkspace
      projects={projects}
      budgets={budgets}
    />
  );
}

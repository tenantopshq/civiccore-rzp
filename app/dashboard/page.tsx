import { createClient } from "@/lib/supabase/server";
import DashboardOverview from "@/components/dashboard/dashboard-overview";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    budgetResult,
    totalProjectsResult,
    ongoingProjectsResult,
    completedProjectsResult,
    pendingApplicationsResult,
  ] = await Promise.all([
    supabase.from("budget_summary").select("*").order("fiscal_year", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "ONGOING"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "COMPLETED"),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "PENDING"),
  ]);

  const budget = budgetResult.data;

  return (
    <DashboardOverview
      totalBudget={Number(budget?.total_budget || 0)}
      committed={Number(budget?.committed || 0)}
      released={Number(budget?.released || 0)}
      available={Number(budget?.available || 0)}
      totalProjects={totalProjectsResult.count || 0}
      ongoingProjects={ongoingProjectsResult.count || 0}
      completedProjects={completedProjectsResult.count || 0}
      pendingApplications={pendingApplicationsResult.count || 0}
    />
  );
}

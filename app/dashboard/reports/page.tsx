import { createClient } from "@/lib/supabase/server";
import ReportsDashboard from "@/components/reports/reports-dashboard";

export default async function ReportsPage() {
  const supabase = await createClient();

  const today = new Date().toISOString().slice(0, 10);

  const [
    budgetResult,
    ongoingResult,
    completedResult,
    onHoldResult,
    cancelledResult,
    picResult,
    tenderResult,
    delayedResult,
    firstInstalmentResult,
    secondInstalmentResult,
  ] = await Promise.all([
    supabase
      .from("budget_summary")
      .select("*")
      .order("fiscal_year", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "ONGOING"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "COMPLETED"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "ON_HOLD"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "CANCELLED"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("project_type", "PIC"),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("project_type", "TENDER"),
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("status", "ONGOING")
      .lt("expected_completion_date", today),
    supabase
      .from("project_instalments")
      .select("*", { count: "exact", head: true })
      .eq("instalment_number", 1),
    supabase
      .from("project_instalments")
      .select("*", { count: "exact", head: true })
      .eq("instalment_number", 2),
  ]);

  const budget = budgetResult.data
    ? {
        fiscal_year: budgetResult.data.fiscal_year,
        total_budget: Number(budgetResult.data.total_budget || 0),
        committed: Number(budgetResult.data.committed || 0),
        released: Number(budgetResult.data.released || 0),
        committed_unreleased: Number(budgetResult.data.committed_unreleased || 0),
        available: Number(budgetResult.data.available || 0),
      }
    : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          প্রকল্প, অর্থায়ন, অগ্রগতি ও বাজেট ব্যবহারের প্রতিবেদন
        </p>
      </div>

      <ReportsDashboard
        budget={budget}
        projectStatus={{
          ongoing: ongoingResult.count || 0,
          completed: completedResult.count || 0,
          onHold: onHoldResult.count || 0,
          cancelled: cancelledResult.count || 0,
        }}
        projectTypes={{
          pic: picResult.count || 0,
          tender: tenderResult.count || 0,
        }}
        delayedProjects={delayedResult.count || 0}
        instalment1Released={firstInstalmentResult.count || 0}
        instalment2Released={secondInstalmentResult.count || 0}
      />
    </div>
  );
}

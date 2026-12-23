import Link from "next/link";
import ProjectsWorkspace from "@/components/reports/projects-workspace";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("project_financials")
    .select("*")
    .order("project_number", { ascending: false });

  const metadata = await supabase.from("projects").select("id,fiscal_year,location");
  const byId = new Map((metadata.data || []).map(p => [p.id,p]));
  const rows = (projects || []).map(p => ({...p, fiscal_year: byId.get(p.project_id)?.fiscal_year ?? null, location: byId.get(p.project_id)?.location ?? null}));
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Projects</h1>
          <p className="mt-1 text-sm text-slate-500">সকল PIC ও দরপত্র প্রকল্প</p>
        </div>
        <div className="flex flex-wrap gap-2"><Link href="/dashboard/projects/map" className="rounded-xl border border-blue-700 px-4 py-2.5 text-sm font-semibold text-blue-700">Project Intelligence Map</Link><Link href="/dashboard/projects/add" className="inline-flex w-fit rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
          Add Project
        </Link></div>
      </div>

      {error || metadata.error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error?.message || metadata.error?.message}</div>
      ) : (
        <ProjectsWorkspace projects={rows} />
      )}
    </div>
  );
}

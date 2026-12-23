import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("project_financials")
    .select("*")
    .order("project_number", { ascending: false });

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Projects</h1>
          <p className="mt-1 text-sm text-slate-500">সকল PIC ও দরপত্র প্রকল্প</p>
        </div>
        <Link href="/dashboard/projects/add" className="inline-flex w-fit rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
          Add Project
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error.message}</div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Project ID</th>
                  <th className="px-5 py-4 font-semibold">Project</th>
                  <th className="px-5 py-4 font-semibold">Type</th>
                  <th className="px-5 py-4 font-semibold">Approved</th>
                  <th className="px-5 py-4 font-semibold">Released</th>
                  <th className="px-5 py-4 font-semibold">Progress</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(projects || []).map((project) => (
                  <tr key={project.project_id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-mono text-xs">{project.project_number}</td>
                    <td className="max-w-xs px-5 py-4 font-medium text-slate-900">{project.title}</td>
                    <td className="px-5 py-4">{project.project_type}</td>
                    <td className="px-5 py-4">৳{Number(project.approved_amount).toLocaleString("en-BD")}</td>
                    <td className="px-5 py-4">৳{Number(project.released_amount).toLocaleString("en-BD")}</td>
                    <td className="px-5 py-4">
                      <div className="w-32">
                        <div className="mb-1 flex justify-between text-xs text-slate-500">
                          <span>{project.progress_percentage}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-blue-600" style={{ width: project.progress_percentage + "%" }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{project.status}</td>
                    <td className="px-5 py-4">
                      <Link href={"/dashboard/projects/" + project.project_id} className="font-semibold text-blue-700 hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {!projects?.length && (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-slate-500">No projects found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

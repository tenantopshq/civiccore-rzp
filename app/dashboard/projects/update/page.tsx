import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function UpdateProjectsPage() {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("project_financials")
    .select("*")
    .eq("status", "ONGOING")
    .order("project_number", { ascending: false });

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Update Projects</h1>
        <p className="mt-1 text-sm text-slate-500">
          চলমান প্রকল্পের অগ্রগতি, কিস্তি ও পরিদর্শন হালনাগাদ করুন
        </p>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error.message}</div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(projects || []).map((project) => (
            <Link
              key={project.project_id}
              href={"/dashboard/projects/update/" + project.project_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-slate-400">{project.project_number}</p>
                  <h2 className="mt-1 font-bold text-slate-900">{project.title}</h2>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                  {project.project_type}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span>{project.progress_percentage}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: project.progress_percentage + "%" }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Approved</p>
                  <p className="mt-1 font-bold">৳{Number(project.approved_amount).toLocaleString("en-BD")}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Released</p>
                  <p className="mt-1 font-bold">৳{Number(project.released_amount).toLocaleString("en-BD")}</p>
                </div>
              </div>
            </Link>
          ))}

          {!projects?.length && (
            <div className="md:col-span-2 xl:col-span-3 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              No ongoing projects found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

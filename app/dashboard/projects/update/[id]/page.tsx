import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  updateCoordinates,
  addInspection,
  completeProject,
  releaseInstalment,
  updateProgress,
} from "../actions";

export default async function ProjectUpdatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !project) notFound();

  const [{ data: instalments }, { data: inspections }] = await Promise.all([
    supabase
      .from("project_instalments")
      .select("*")
      .eq("project_id", id)
      .order("instalment_number"),
    supabase
      .from("inspection_reports")
      .select("*")
      .eq("project_id", id)
      .order("inspection_date", { ascending: false }),
  ]);

  const first = (instalments || []).find((item) => item.instalment_number === 1);
  const second = (instalments || []).find((item) => item.instalment_number === 2);
  const released = (instalments || []).reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );
  const remaining = Number(project.approved_amount) - released;

  return (
    <div>
      <Link
        href="/dashboard/projects/update"
        className="text-sm font-semibold text-blue-700 hover:underline"
      >
        ← Back to Update Projects
      </Link>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            {project.project_type}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            {project.status}
          </span>
        </div>
        <p className="mt-1 font-mono text-sm text-slate-500">
          {project.project_number}
        </p>
      </div>

      {query.error && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {query.error}
        </div>
      )}

      {query.updated && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          Update saved successfully.
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card
          label="Approved Amount"
          value={"৳" + Number(project.approved_amount).toLocaleString("en-BD")}
        />
        <Card
          label="Released Amount"
          value={"৳" + released.toLocaleString("en-BD")}
        />
        <Card
          label="Remaining Amount"
          value={"৳" + remaining.toLocaleString("en-BD")}
        />
        <Card label="Progress" value={project.progress_percentage + "%"} />
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Project Location · প্রকল্পের অবস্থান</h2>
        <p className="mt-1 text-sm text-slate-500">Enter coordinates from your map or GPS. Leave both blank to remove the pin.</p>
        <form action={updateCoordinates} className="mt-4 grid gap-4 md:grid-cols-3 md:items-end">
          <input type="hidden" name="project_id" value={project.id}/>
          <label className="text-sm font-medium">Latitude<input name="latitude" type="number" step="any" min="-90" max="90" defaultValue={project.latitude ?? ""} placeholder="24.3745" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"/></label>
          <label className="text-sm font-medium">Longitude<input name="longitude" type="number" step="any" min="-180" max="180" defaultValue={project.longitude ?? ""} placeholder="88.6042" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"/></label>
          <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Save Location</button>
        </form>
        <Link href="/dashboard/projects/map" className="mt-4 inline-block text-sm font-semibold text-blue-700">View Project Map →</Link>
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Update Progress · অগ্রগতি হালনাগাদ
          </h2>
          <form action={updateProgress} className="mt-5 space-y-5">
            <input type="hidden" name="project_id" value={project.id} />

            <div>
              <div className="mb-2 flex justify-between text-sm text-slate-600">
                <span>Physical Completion</span>
                <span>{project.progress_percentage}% currently</span>
              </div>
              <input
                type="range"
                name="progress_percentage"
                min="0"
                max="100"
                step="1"
                defaultValue={project.progress_percentage}
                className="w-full accent-blue-700"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-400">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Notes · মন্তব্য
              </label>
              <textarea
                name="notes"
                rows={3}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
                placeholder="Optional progress note"
              />
            </div>

            <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">
              Save Progress
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Release Instalment · কিস্তি ছাড়
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <InstalmentStatus number={1} item={first} />
            <InstalmentStatus number={2} item={second} />
          </div>

          {project.status === "ONGOING" && !second ? (
            <form action={releaseInstalment} className="mt-5 space-y-4">
              <input type="hidden" name="project_id" value={project.id} />
              <input
                type="hidden"
                name="instalment_number"
                value={first ? "2" : "1"}
              />

              <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                Releasing <strong>Instalment {first ? "2" : "1"}</strong>. Maximum
                remaining amount: <strong>৳{remaining.toLocaleString("en-BD")}</strong>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Release Amount (BDT)
                </label>
                <input
                  type="number"
                  name="amount"
                  required
                  min="1"
                  max={remaining}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Release Date
                </label>
                <input
                  type="date"
                  name="release_date"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Notes
                </label>
                <textarea
                  name="notes"
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3"
                />
              </div>

              <button className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">
                Release Instalment {first ? "2" : "1"}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              Both instalments have been released.
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Add Inspection Report · পরিদর্শন প্রতিবেদন
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Inspection reports can be added after the first instalment is released.
        </p>

        {first ? (
          <form
            action={addInspection}
            encType="multipart/form-data"
            className="mt-5 grid gap-4 md:grid-cols-2"
          >
            <input type="hidden" name="project_id" value={project.id} />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Inspection Date
              </label>
              <input
                type="date"
                name="inspection_date"
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Inspector / Officer
              </label>
              <input
                name="inspector_name"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Progress observed (%)
              </label>
              <input
                type="number"
                name="progress_percentage"
                min="0"
                max="100"
                defaultValue={project.progress_percentage}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Photos
              </label>
              <input
                type="file"
                name="photos"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Inspection Description
              </label>
              <textarea
                name="description"
                required
                rows={5}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
                placeholder="Describe the site condition, work completed, issues and observations."
              />
            </div>

            <div className="md:col-span-2">
              <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">
                Save Inspection Report
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            Release the first instalment before adding an inspection report.
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Inspection History · পরিদর্শন ইতিহাস
        </h2>
        <div className="mt-4 space-y-3">
          {(inspections || []).length ? (
            (inspections || []).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <strong className="text-sm">{item.inspector_name}</strong>
                  <span className="text-xs text-slate-400">
                    {item.inspection_date}
                  </span>
                </div>
                {item.progress_percentage !== null && (
                  <p className="mt-2 text-xs font-medium text-blue-700">
                    Observed progress: {item.progress_percentage}%
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-600">
                  {item.description}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No inspections recorded yet.</p>
          )}
        </div>
      </section>

      {project.status === "ONGOING" && project.progress_percentage === 100 && (
        <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-lg font-bold text-emerald-900">
            Complete Project · প্রকল্প সম্পন্ন করুন
          </h2>
          <p className="mt-1 text-sm text-emerald-800">
            Physical progress is 100%. Confirm the completion date to close the project.
          </p>

          <form action={completeProject} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <input type="hidden" name="project_id" value={project.id} />
            <div>
              <label className="mb-2 block text-sm font-medium text-emerald-900">
                Completion Date
              </label>
              <input
                type="date"
                name="completion_date"
                className="rounded-xl border border-emerald-300 bg-white px-4 py-3"
              />
            </div>
            <button className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">
              Mark Project Completed
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function InstalmentStatus({
  number,
  item,
}: {
  number: number;
  item?: { amount: number | string; release_date: string } | null;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">Instalment {number}</p>
      {item ? (
        <>
          <p className="mt-1 font-bold text-slate-900">
            ৳{Number(item.amount).toLocaleString("en-BD")}
          </p>
          <p className="mt-1 text-xs text-slate-400">{item.release_date}</p>
        </>
      ) : (
        <p className="mt-1 text-sm text-slate-500">Not released</p>
      )}
    </div>
  );
}

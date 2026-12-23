import { createProject } from "./actions";

export default async function AddProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Project</h1>
        <p className="mt-1 text-sm text-slate-500">
          নতুন PIC বা দরপত্র প্রকল্প ম্যানুয়ালি তৈরি করুন
        </p>
      </div>

      {params.error && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {params.error}
        </div>
      )}

      <section className="mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form action={createProject} className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Project Type · প্রকল্পের ধরন
            </label>
            <select
              name="project_type"
              defaultValue="PIC"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="PIC">PIC · প্রকল্প</option>
              <option value="TENDER">Tender · দরপত্র</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Fiscal Year · অর্থবছর
            </label>
            <input
              name="fiscal_year"
              required
              placeholder="2026-2027"
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Project Title · প্রকল্পের নাম
            </label>
            <input
              name="title"
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Approved Amount (BDT)
            </label>
            <input
              type="number"
              name="approved_amount"
              min="1"
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Location · অবস্থান
            </label>
            <input
              name="location"
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Start Date
            </label>
            <input
              type="date"
              name="start_date"
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Expected Completion Date
            </label>
            <input
              type="date"
              name="expected_completion_date"
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description · বিবরণ
            </label>
            <textarea
              name="description"
              required
              rows={6}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div className="md:col-span-2">
            <button className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800">
              Create Project
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

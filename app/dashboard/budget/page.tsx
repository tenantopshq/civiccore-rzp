import { addBudgetEntry } from "./actions";
import { createClient } from "@/lib/supabase/server";

export default async function BudgetPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: entries }, { data: summaries }] = await Promise.all([
    supabase
      .from("budget_entries")
      .select("*")
      .order("entry_date", { ascending: false }),
    supabase
      .from("budget_summary")
      .select("*")
      .order("fiscal_year", { ascending: false }),
  ]);

  const latest = summaries?.[0];

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Budget</h1>
        <p className="mt-1 text-sm text-slate-500">
          বার্ষিক ও অতিরিক্ত বাজেট বরাদ্দ যোগ করুন
        </p>
      </div>

      {params.error && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {params.error}
        </div>
      )}

      {params.updated && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          Budget entry added successfully.
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">New Budget Entry</h2>
          <form action={addBudgetEntry} className="mt-5 space-y-4">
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

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Amount (BDT)
              </label>
              <input
                type="number"
                name="amount"
                min="1"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Entry Date
              </label>
              <input
                type="date"
                name="entry_date"
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description · বিবরণ
              </label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="e.g. Initial development allocation"
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <button className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">
              Add Budget Entry
            </button>
          </form>
        </section>

        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Current Budget Position</h2>

          {latest ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card label="Fiscal Year" value={latest.fiscal_year} />
              <Card label="Total Budget" value={money(latest.total_budget)} />
              <Card label="Committed" value={money(latest.committed)} />
              <Card label="Released" value={money(latest.released)} />
              <Card label="Committed Unreleased" value={money(latest.committed_unreleased)} />
              <Card label="Available" value={money(latest.available)} />
            </div>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-50 p-6 text-sm text-slate-500">
              No budget entries have been added yet.
            </div>
          )}

          <h3 className="mt-8 font-semibold text-slate-900">Budget History</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Fiscal Year</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(entries || []).map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3">{entry.entry_date}</td>
                    <td className="px-4 py-3">{entry.fiscal_year}</td>
                    <td className="px-4 py-3">{entry.description}</td>
                    <td className="px-4 py-3 font-semibold">
                      {money(entry.amount)}
                    </td>
                  </tr>
                ))}
                {!entries?.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                      No budget history yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-bold text-slate-900">{value}</p>
    </div>
  );
}

function money(value: number | string | null) {
  return "৳" + Number(value || 0).toLocaleString("en-BD");
}

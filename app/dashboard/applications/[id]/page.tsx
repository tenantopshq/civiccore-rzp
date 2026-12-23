import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { approveApplication, rejectApplication } from "../actions";

export default async function ApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createClient();

  const { data: application, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !application) notFound();

  return (
    <div>
      <Link href="/dashboard/applications" className="text-sm font-semibold text-blue-700 hover:underline">
        ← Back to Applications
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{application.project_title}</h1>
          <p className="mt-1 font-mono text-sm text-slate-500">{application.application_number}</p>
        </div>
        <span className={
          "w-fit rounded-full px-3 py-1.5 text-xs font-bold " +
          (application.status === "APPROVED"
            ? "bg-emerald-50 text-emerald-700"
            : application.status === "REJECTED"
            ? "bg-red-50 text-red-700"
            : "bg-amber-50 text-amber-700")
        }>
          {application.status}
        </span>
      </div>

      {query.error && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{query.error}</div>
      )}

      {query.updated && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          Application updated successfully.
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Application Details · আবেদনের বিস্তারিত</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Info label="Applicant · আবেদনকারী" value={application.applicant_name} />
            <Info label="Phone · ফোন" value={application.phone} />
            <Info label="Email · ইমেইল" value={application.email || "—"} />
            <Info label="NID · জাতীয় পরিচয়পত্র" value={application.nid} />
            <Info label="Type · ধরন" value={application.application_type} />
            <Info label="Requested Amount · প্রার্থিত অর্থ" value={"৳" + Number(application.requested_amount).toLocaleString("en-BD")} />
            <div className="md:col-span-2">
              <Info label="Address · ঠিকানা" value={application.address} />
            </div>
            <div className="md:col-span-2">
              <Info label="Description · বিবরণ" value={application.description} />
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          {application.status === "PENDING" ? (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-bold text-slate-900">Approve · অনুমোদন</h2>
                <form action={approveApplication} className="mt-5 space-y-4">
                  <input type="hidden" name="application_id" value={application.id} />

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Approved Amount (BDT)</label>
                    <input
                      type="number"
                      name="approved_amount"
                      required
                      min="1"
                      max={Number(application.requested_amount)}
                      defaultValue={Number(application.requested_amount)}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Project Type · প্রকল্পের ধরন</label>
                    <select name="project_type" defaultValue="PIC" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
                      <option value="PIC">PIC · প্রকল্প</option>
                      <option value="TENDER">Tender · দরপত্র</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Fiscal Year · অর্থবছর</label>
                    <input name="fiscal_year" required placeholder="2026-2027" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Location · অবস্থান</label>
                    <input name="location" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
                  </div>

                  <button className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800">
                    Approve & Create Project
                  </button>
                </form>
              </section>

              <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
                <h2 className="font-bold text-slate-900">Reject · প্রত্যাখ্যান</h2>
                <form action={rejectApplication} className="mt-5 space-y-4">
                  <input type="hidden" name="application_id" value={application.id} />
                  <textarea
                    name="rejection_reason"
                    required
                    rows={4}
                    placeholder="Reason for rejection"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3"
                  />
                  <button className="w-full rounded-xl border border-red-300 px-4 py-3 font-semibold text-red-700 hover:bg-red-50">
                    Reject Application
                  </button>
                </form>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-900">Decision · সিদ্ধান্ত</h2>
              {application.status === "APPROVED" ? (
                <div className="mt-4 space-y-3 text-sm">
                  <Info label="Approved Amount" value={"৳" + Number(application.approved_amount || 0).toLocaleString("en-BD")} />
                  <Info label="Project Type" value={application.approved_project_type || "—"} />
                </div>
              ) : (
                <div className="mt-4">
                  <Info label="Rejection Reason" value={application.rejection_reason || "—"} />
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

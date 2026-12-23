import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || "ALL";

  const supabase = await createClient();

  let query = supabase
    .from("applications")
    .select("id,application_number,applicant_name,application_type,requested_amount,project_title,status,submitted_at")
    .order("submitted_at", { ascending: false });

  if (status !== "ALL") {
    query = query.eq("status", status);
  }

  const { data: applications, error } = await query;

  const filters = [
    ["ALL", "All", "সব"],
    ["PENDING", "Pending", "অপেক্ষমাণ"],
    ["APPROVED", "Approved", "অনুমোদিত"],
    ["REJECTED", "Rejected", "প্রত্যাখ্যাত"],
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Applications</h1>
          <p className="mt-1 text-sm text-slate-500">প্রকল্প আবেদন পর্যালোচনা ও অনুমোদন</p>
        </div>
        <Link
          href="/apply"
          target="_blank"
          className="inline-flex w-fit rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Open Public Form
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map(([value, en, bn]) => (
          <Link
            key={value}
            href={value === "ALL" ? "/dashboard/applications" : "/dashboard/applications?status=" + value}
            className={
              "rounded-lg border px-3 py-2 text-sm " +
              (status === value
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")
            }
          >
            {en} · {bn}
          </Link>
        ))}
      </div>

      {error ? (
        <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error.message}</div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Application ID</th>
                  <th className="px-5 py-4 font-semibold">Applicant</th>
                  <th className="px-5 py-4 font-semibold">Type</th>
                  <th className="px-5 py-4 font-semibold">Project</th>
                  <th className="px-5 py-4 font-semibold">Requested</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(applications || []).map((application) => (
                  <tr key={application.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">{application.application_number}</td>
                    <td className="px-5 py-4 font-medium text-slate-900">{application.applicant_name}</td>
                    <td className="px-5 py-4">{application.application_type}</td>
                    <td className="max-w-xs px-5 py-4">{application.project_title}</td>
                    <td className="whitespace-nowrap px-5 py-4">৳{Number(application.requested_amount).toLocaleString("en-BD")}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={application.status} />
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={"/dashboard/applications/" + application.id}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {!applications?.length && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                      No applications found.
                    </td>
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

function StatusBadge({ status }: { status: string }) {
  const style =
    status === "APPROVED"
      ? "bg-emerald-50 text-emerald-700"
      : status === "REJECTED"
      ? "bg-red-50 text-red-700"
      : "bg-amber-50 text-amber-700";

  return <span className={"rounded-full px-2.5 py-1 text-xs font-semibold " + style}>{status}</span>;
}

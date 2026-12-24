import RzpLogo from "@/components/branding/rzp-logo";
import Link from "next/link";
import PrintProjectButton from "@/components/reports/print-project-button";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !project) notFound();

  const [{ data: instalments }, { data: progress }, { data: inspections }] = await Promise.all([
    supabase.from("project_instalments").select("*").eq("project_id", id).order("instalment_number"),
    supabase.from("project_progress_updates").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("inspection_reports").select("*").eq("project_id", id).order("inspection_date", { ascending: false }),
  ]);

  const applicationResult = project.source_application_id
    ? await supabase.from("applications").select("application_number,applicant_name,phone,email,nid,address,application_type,requested_amount").eq("id", project.source_application_id).maybeSingle()
    : null;
  const applicant = applicationResult?.data;

  const released = (instalments || []).reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <div className="project-print-area">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
      <Link href="/dashboard/projects" className="text-sm font-semibold text-blue-700 hover:underline">
        ← Back to Projects
      </Link>
      <PrintProjectButton />
      </div>
      <div className="print-only hidden text-center border-b border-slate-400 pb-4">
        <RzpLogo className="mx-auto mb-2 h-20 w-auto" />
        <h1 className="text-2xl font-bold">রাজশাহী জেলা পরিষদ</h1>
        <p className="font-bold">Rajshahi Zila Parishad</p>
        <p>Development Project Report · প্রকল্পের বিস্তারিত প্রতিবেদন</p>
        <p className="text-xs">Generated: {new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}</p>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{project.project_type}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{project.status}</span>
        </div>
        <p className="mt-1 font-mono text-sm text-slate-500">{project.project_number}</p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card label="Approved Amount" value={"৳" + Number(project.approved_amount).toLocaleString("en-BD")} />
        <Card label="Released Amount" value={"৳" + released.toLocaleString("en-BD")} />
        <Card label="Remaining Amount" value={"৳" + (Number(project.approved_amount) - released).toLocaleString("en-BD")} />
        <Card label="Physical Progress" value={project.progress_percentage + "%"} />
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-slate-900">Applicant Details · আবেদনকারীর তথ্য</h2>
        {applicant ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Info label="Application ID · আবেদন নম্বর" value={applicant.application_number || "—"} />
            <Info label="Applicant · আবেদনকারী" value={applicant.applicant_name || "—"} />
            <Info label="Phone · ফোন" value={applicant.phone || "—"} />
            <Info label="Email · ইমেইল" value={applicant.email || "—"} />
            <Info label="NID · জাতীয় পরিচয়পত্র" value={applicant.nid || "—"} />
            <Info label="Application Type · আবেদনের ধরন" value={applicant.application_type || "—"} />
            <Info label="Requested Amount · প্রার্থিত অর্থ" value={"৳" + Number(applicant.requested_amount || 0).toLocaleString("en-BD")} />
            <div className="md:col-span-2"><Info label="Address · ঠিকানা" value={applicant.address || "—"} /></div>
          </div>
        ) : <p className="mt-3 text-sm text-slate-500">{project.source_application_id ? "Linked applicant details unavailable." : "No linked application recorded for this project."}</p>}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Project Information · প্রকল্পের তথ্য</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Info label="Location" value={project.location || "—"} />
            <Info label="Fiscal Year" value={project.fiscal_year || "—"} />
            <Info label="Start Date" value={project.start_date || "—"} />
            <Info label="Expected Completion" value={project.expected_completion_date || "—"} />
            <div className="md:col-span-2"><Info label="Description" value={project.description || "—"} /></div>
          </div>

          <div className="mt-7">
            <div className="flex justify-between text-sm font-medium text-slate-600">
              <span>Physical Progress</span>
              <span>{project.progress_percentage}%</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-blue-600" style={{ width: project.progress_percentage + "%" }} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Instalments · কিস্তি</h2>
          <div className="mt-4 space-y-3">
            {[1, 2].map((number) => {
              const item = (instalments || []).find((x) => x.instalment_number === number);
              return (
                <div key={number} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">Instalment {number}</p>
                  {item ? (
                    <>
                      <p className="mt-1 font-bold text-slate-900">৳{Number(item.amount).toLocaleString("en-BD")}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.release_date}</p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-slate-500">Not released</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Progress History</h2>
          <div className="mt-4 space-y-3">
            {(progress || []).length ? (progress || []).map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex justify-between text-sm">
                  <span>{item.previous_percentage}% → <strong>{item.new_percentage}%</strong></span>
                  <span className="text-slate-400">{new Date(item.created_at).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}</span>
                </div>
                {item.notes && <p className="mt-2 text-sm text-slate-600">{item.notes}</p>}
              </div>
            )) : <p className="text-sm text-slate-500">No progress updates yet.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Inspection Reports</h2>
          <div className="mt-4 space-y-3">
            {(inspections || []).length ? (inspections || []).map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex justify-between gap-4 text-sm">
                  <strong>{item.inspector_name}</strong>
                  <span className="text-slate-400">{item.inspection_date}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No inspection reports yet.</p>}
          </div>
        </section>
      </div>
      <div className="print-only hidden mt-10">
        <div className="grid grid-cols-3 gap-8 text-center text-xs">
          {["Prepared By", "Verified By", "Approved By"].map(label => <div key={label} className="border-t border-slate-500 pt-2">{label}</div>)}
        </div>
        <p className="mt-6 border-t pt-2 text-center text-xs">System-generated report · Powered by CivicCore</p>
      </div>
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

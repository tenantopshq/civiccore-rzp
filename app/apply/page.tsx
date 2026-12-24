import RzpLogo from "@/components/branding/rzp-logo";
import { submitApplication } from "./actions";

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <header className="flex flex-col items-start gap-4 bg-[#082B55] px-7 py-7 text-white sm:flex-row sm:items-center">
            <RzpLogo className="h-24 w-auto rounded-xl bg-white p-1" />
            <div>
              <h1 className="text-3xl font-bold">CivicCore</h1>
              <p className="mt-1 text-blue-100">রাজশাহী জেলা পরিষদ · Rajshahi Zila Parishad</p>
              <p className="mt-2 text-sm text-blue-200">প্রকল্প/অনুদান আবেদন · Project / Aid Application</p>
            </div>
          </header>

          {params.submitted ? (
            <section className="p-8">
              <div className="rounded-2xl bg-emerald-50 p-6">
                <h2 className="text-xl font-bold text-emerald-900">আবেদন সফলভাবে জমা হয়েছে · Application submitted successfully</h2>
                <p className="mt-3 text-sm text-emerald-800">আবেদন নম্বর · Application ID</p>
                <p className="mt-2 font-mono text-lg font-bold text-emerald-950">{params.submitted}</p>
              </div>
              <a href="/apply" className="mt-6 inline-block font-semibold text-blue-700 hover:underline">
                নতুন আবেদন · New application
              </a>
            </section>
          ) : (
            <form action={submitApplication} className="space-y-8 p-7">
              {params.error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</div>
              )}

              <section>
                <h2 className="text-lg font-bold text-slate-900">আবেদনকারীর তথ্য · Applicant Information</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <Field name="applicant_name" label="আবেদনকারীর নাম · Applicant Name" required />
                  <Field name="phone" label="মোবাইল নম্বর · Phone Number" required />
                  <Field name="email" label="ইমেইল · Email" type="email" />
                  <Field name="nid" label="জাতীয় পরিচয়পত্র নম্বর · NID" required />
                  <div className="md:col-span-2">
                    <Label text="ঠিকানা · Address" required />
                    <textarea name="address" required rows={3} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" />
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-slate-900">আবেদনের তথ্য · Application Information</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <Label text="আবেদনের ধরন · Application Type" required />
                    <select name="application_type" defaultValue="FUNDING" required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
                      <option value="FUNDING">প্রকল্প অর্থায়ন · Project Funding</option>
                      <option value="CHARITY">অনুদান · Charity / Aid</option>
                    </select>
                  </div>
                  <Field name="requested_amount" label="প্রার্থিত অর্থ (BDT) · Requested Amount" type="number" min="1" required />
                  <div className="md:col-span-2">
                    <Field name="project_title" label="প্রকল্পের নাম · Project Title" required />
                  </div>
                  <div className="md:col-span-2">
                    <Label text="বিবরণ · Description" required />
                    <textarea name="description" required rows={6} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" />
                  </div>
                </div>
              </section>

              <div className="flex justify-end border-t border-slate-100 pt-6">
                <button className="rounded-xl bg-blue-700 px-7 py-3 font-semibold text-white hover:bg-blue-800">
                  আবেদন জমা দিন · Submit Application
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

function Label({ text, required }: { text: string; required?: boolean }) {
  return <label className="mb-2 block text-sm font-medium text-slate-700">{text}{required ? " *" : ""}</label>;
}

function Field({
  name,
  label,
  type = "text",
  required,
  min,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  min?: string;
}) {
  return (
    <div>
      <Label text={label} required={required} />
      <input name={name} type={type} required={required} min={min} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" />
    </div>
  );
}

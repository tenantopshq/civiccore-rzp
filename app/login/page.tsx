import { Suspense } from "react";
import RzpLogo from "@/components/branding/rzp-logo";
import { login } from "./actions";

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <section className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl">
        <div className="flex flex-col items-center bg-[#082B55] px-8 py-8 text-center text-white">
          <RzpLogo className="mb-4 h-24 w-auto" />
          <div className="text-3xl font-bold tracking-tight">CivicCore</div>
          <div className="mt-2 text-blue-100">Rajshahi Zila Parishad</div>
          <div className="mt-1 text-sm text-blue-200">
            Development Projects & Monitoring
          </div>
        </div>

        <div className="p-8">
          <h1 className="text-2xl font-bold text-slate-900">Admin Login</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your authorized CivicCore account.
          </p>

          {params.error && (
            <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {params.error}
            </div>
          )}

          <form action={login} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white transition hover:bg-blue-800"
            >
              Login
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage(props: Parameters<typeof LoginPageContent>[0] ) {
  return <Suspense fallback={<div role="status" className="p-6 text-sm text-slate-500">Loading…</div>}><LoginPageContent {...props} /></Suspense>;
}

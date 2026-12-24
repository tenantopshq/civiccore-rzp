import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/admin/sidebar";
import Header from "@/components/admin/header";
import { LanguageProvider } from "@/components/admin/language-provider";

async function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name,email,designation,role,preferred_language,is_active")
    .eq("id", user.id)
    .single();

  if (profile && profile.is_active === false) {
    await supabase.auth.signOut();
    redirect("/login?error=" + encodeURIComponent("This account is disabled."));
  }

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-slate-100">
        <Sidebar />
        <div className="ml-64 min-h-screen">
          <Header
            name={profile?.full_name || user.email || "User"}
            designation={profile?.designation || ""}
          />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </LanguageProvider>
  );
}

export default function DashboardLayout(props: Parameters<typeof DashboardLayoutContent>[0] ) {
  return <Suspense fallback={<div role="status" className="p-6 text-sm text-slate-500">Loading…</div>}><DashboardLayoutContent {...props} /></Suspense>;
}

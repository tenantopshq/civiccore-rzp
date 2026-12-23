"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function addBudgetEntry(formData: FormData) {
  const supabase = await createClient();

  const fiscalYear = String(formData.get("fiscal_year") || "").trim();
  const amount = Number(formData.get("amount") || 0);
  const description = String(formData.get("description") || "").trim();
  const entryDate = String(formData.get("entry_date") || "").trim();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!fiscalYear || amount <= 0 || !description) {
    redirect("/dashboard/budget?error=" + encodeURIComponent("Please complete all required fields."));
  }

  const { error } = await supabase.from("budget_entries").insert({
    fiscal_year: fiscalYear,
    amount,
    description,
    entry_date: entryDate || new Date().toISOString().slice(0, 10),
    created_by: user.id,
  });

  if (error) {
    redirect("/dashboard/budget?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/budget");
  revalidatePath("/dashboard/reports");
  redirect("/dashboard/budget?updated=1");
}

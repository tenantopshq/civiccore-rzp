"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function approveApplication(formData: FormData) {
  const supabase = await createClient();

  const applicationId = String(formData.get("application_id") || "");
  const approvedAmount = Number(formData.get("approved_amount") || 0);
  const projectType = String(formData.get("project_type") || "PIC") as "PIC" | "TENDER";
  const fiscalYear = String(formData.get("fiscal_year") || "").trim() || null;
  const location = String(formData.get("location") || "").trim() || null;

  const { data, error } = await supabase.rpc("approve_application", {
    p_application_id: applicationId,
    p_approved_amount: approvedAmount,
    p_project_type: projectType,
    p_fiscal_year: fiscalYear,
    p_location: location,
  });

  if (error) {
    redirect("/dashboard/applications/" + applicationId + "?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard/projects");
  redirect("/dashboard/projects/" + data);
}

export async function rejectApplication(formData: FormData) {
  const supabase = await createClient();

  const applicationId = String(formData.get("application_id") || "");
  const reason = String(formData.get("rejection_reason") || "").trim();

  const { error } = await supabase.rpc("reject_application", {
    p_application_id: applicationId,
    p_reason: reason,
  });

  if (error) {
    redirect("/dashboard/applications/" + applicationId + "?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
  redirect("/dashboard/applications/" + applicationId + "?updated=rejected");
}

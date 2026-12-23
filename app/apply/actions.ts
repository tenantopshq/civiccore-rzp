"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitApplication(formData: FormData) {
  const supabase = await createClient();

  const payload = {
    applicant_name: String(formData.get("applicant_name") || "").trim(),
    address: String(formData.get("address") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    email: String(formData.get("email") || "").trim() || null,
    nid: String(formData.get("nid") || "").trim(),
    application_type: String(formData.get("application_type") || "FUNDING"),
    requested_amount: Number(formData.get("requested_amount") || 0),
    project_title: String(formData.get("project_title") || "").trim(),
    description: String(formData.get("description") || "").trim(),
  };

  if (
    !payload.applicant_name ||
    !payload.address ||
    !payload.phone ||
    !payload.nid ||
    !payload.project_title ||
    !payload.description ||
    payload.requested_amount <= 0
  ) {
    redirect("/apply?error=" + encodeURIComponent("Please complete all required fields."));
  }

  const { data, error } = await supabase
    .from("applications")
    .insert(payload)
    .select("application_number")
    .single();

  if (error) {
    redirect("/apply?error=" + encodeURIComponent(error.message));
  }

  redirect("/apply?submitted=" + encodeURIComponent(data.application_number));
}

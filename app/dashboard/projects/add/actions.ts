"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createProject(formData: FormData) {
  const supabase = await createClient();

  const projectType = String(formData.get("project_type") || "PIC") as "PIC" | "TENDER";
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const approvedAmount = Number(formData.get("approved_amount") || 0);
  const fiscalYear = String(formData.get("fiscal_year") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const startDate = String(formData.get("start_date") || "").trim() || null;
  const expectedCompletionDate =
    String(formData.get("expected_completion_date") || "").trim() || null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  if (!title || !description || approvedAmount <= 0 || !fiscalYear) {
    redirect(
      "/dashboard/projects/add?error=" +
        encodeURIComponent("Project title, description, approved amount and fiscal year are required.")
    );
  }

  const { data: budgetExists } = await supabase
    .from("budget_entries")
    .select("id")
    .eq("fiscal_year", fiscalYear)
    .limit(1)
    .maybeSingle();

  if (!budgetExists) {
    redirect(
      "/dashboard/projects/add?error=" +
        encodeURIComponent("No annual budget exists for fiscal year " + fiscalYear + ". Add the budget first.")
    );
  }

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      project_number: "",
      project_type: projectType,
      title,
      description,
      approved_amount: approvedAmount,
      fiscal_year: fiscalYear,
      location: location || null,
      start_date: startDate,
      expected_completion_date: expectedCompletionDate,
      progress_percentage: 0,
      status: "ONGOING",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    redirect("/dashboard/projects/add?error=" + encodeURIComponent(error.message));
  }

  await supabase.from("activity_logs").insert({
    entity_type: "PROJECT",
    entity_id: project.id,
    action: "PROJECT_CREATED_MANUALLY",
    description: "Project created manually by admin",
    user_id: user.id,
    metadata: {
      project_type: projectType,
      approved_amount: approvedAmount,
      fiscal_year: fiscalYear,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/reports");
  redirect("/dashboard/projects/" + project.id);
}

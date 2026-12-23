"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateProgress(formData: FormData) {
  const supabase = await createClient();
  const projectId = String(formData.get("project_id") || "");
  const newPercentage = Number(formData.get("progress_percentage") || 0);
  const notes = String(formData.get("notes") || "").trim() || null;

  const { error } = await supabase.rpc("update_project_progress", {
    p_project_id: projectId,
    p_new_percentage: newPercentage,
    p_notes: notes,
  });

  if (error) {
    redirect("/dashboard/projects/update/" + projectId + "?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/projects/" + projectId);
  revalidatePath("/dashboard/projects/update/" + projectId);
  redirect("/dashboard/projects/update/" + projectId + "?updated=progress");
}

export async function releaseInstalment(formData: FormData) {
  const supabase = await createClient();
  const projectId = String(formData.get("project_id") || "");
  const instalmentNumber = Number(formData.get("instalment_number") || 1);
  const amount = Number(formData.get("amount") || 0);
  const releaseDate = String(formData.get("release_date") || "");
  const notes = String(formData.get("notes") || "").trim() || null;

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("fiscal_year")
    .eq("id", projectId)
    .single();

  if (projectError) {
    redirect("/dashboard/projects/update/" + projectId + "?error=" + encodeURIComponent(projectError.message));
  }

  if (!project?.fiscal_year) {
    redirect(
      "/dashboard/projects/update/" +
        projectId +
        "?error=" +
        encodeURIComponent("Set the project's fiscal year before releasing an instalment.")
    );
  }

  const { error } = await supabase.rpc("release_project_instalment", {
    p_project_id: projectId,
    p_instalment_number: instalmentNumber,
    p_amount: amount,
    p_release_date: releaseDate || new Date().toISOString().slice(0, 10),
    p_notes: notes,
  });

  if (error) {
    redirect("/dashboard/projects/update/" + projectId + "?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/projects/" + projectId);
  revalidatePath("/dashboard/projects/update/" + projectId);
  redirect("/dashboard/projects/update/" + projectId + "?updated=instalment");
}

export async function addInspection(formData: FormData) {
  const supabase = await createClient();
  const projectId = String(formData.get("project_id") || "");
  const inspectionDate = String(formData.get("inspection_date") || "");
  const inspectorName = String(formData.get("inspector_name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const progressPercentageRaw = String(formData.get("progress_percentage") || "").trim();
  const progressPercentage = progressPercentageRaw ? Number(progressPercentageRaw) : null;

  const photos = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const maxFileSize = 10 * 1024 * 1024;

  for (const photo of photos) {
    if (!allowedTypes.has(photo.type)) {
      redirect(
        "/dashboard/projects/update/" +
          projectId +
          "?error=" +
          encodeURIComponent("Inspection photos must be JPG, PNG or WebP.")
      );
    }

    if (photo.size > maxFileSize) {
      redirect(
        "/dashboard/projects/update/" +
          projectId +
          "?error=" +
          encodeURIComponent("Each inspection photo must be 10 MB or smaller.")
      );
    }
  }

  const { data: report, error } = await supabase
    .from("inspection_reports")
    .insert({
      project_id: projectId,
      inspection_date: inspectionDate || new Date().toISOString().slice(0, 10),
      inspector_name: inspectorName,
      description,
      progress_percentage: progressPercentage,
    })
    .select("id")
    .single();

  if (error) {
    redirect(
      "/dashboard/projects/update/" +
        projectId +
        "?error=" +
        encodeURIComponent("Could not save inspection report: " + error.message)
    );
  }

  const uploadedPaths: string[] = [];

  for (const photo of photos) {
    const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path =
      projectId +
      "/" +
      report.id +
      "/" +
      crypto.randomUUID() +
      "-" +
      safeName;

    const { error: uploadError } = await supabase.storage
      .from("project-inspections")
      .upload(path, photo, {
        upsert: false,
        contentType: photo.type,
      });

    if (uploadError) {
      if (uploadedPaths.length) {
        await supabase.storage.from("project-inspections").remove(uploadedPaths);
      }
      await supabase.from("inspection_reports").delete().eq("id", report.id);

      redirect(
        "/dashboard/projects/update/" +
          projectId +
          "?error=" +
          encodeURIComponent(
            "Photo upload failed. Check the project-inspections storage bucket and admin storage policies. " +
              uploadError.message
          )
      );
    }

    uploadedPaths.push(path);

    const { error: photoRowError } = await supabase
      .from("inspection_photos")
      .insert({
        inspection_report_id: report.id,
        storage_path: path,
      });

    if (photoRowError) {
      await supabase.storage.from("project-inspections").remove(uploadedPaths);
      await supabase.from("inspection_reports").delete().eq("id", report.id);

      redirect(
        "/dashboard/projects/update/" +
          projectId +
          "?error=" +
          encodeURIComponent(
            "Photo metadata could not be saved: " + photoRowError.message
          )
      );
    }
  }

  if (progressPercentage !== null) {
    const { error: progressError } = await supabase.rpc("update_project_progress", {
      p_project_id: projectId,
      p_new_percentage: progressPercentage,
      p_notes: "Progress updated from inspection report",
    });

    if (progressError) {
      redirect("/dashboard/projects/update/" + projectId + "?error=" + encodeURIComponent(progressError.message));
    }
  }

  revalidatePath("/dashboard/projects/" + projectId);
  revalidatePath("/dashboard/projects/update/" + projectId);
  redirect("/dashboard/projects/update/" + projectId + "?updated=inspection");
}

export async function completeProject(formData: FormData) {
  const supabase = await createClient();
  const projectId = String(formData.get("project_id") || "");
  const completionDate = String(formData.get("completion_date") || "");

  const { error } = await supabase.rpc("complete_project", {
    p_project_id: projectId,
    p_completion_date: completionDate || new Date().toISOString().slice(0, 10),
  });

  if (error) {
    redirect("/dashboard/projects/update/" + projectId + "?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/projects/" + projectId);
  redirect("/dashboard/projects/" + projectId);
}

export async function updateCoordinates(formData: FormData) {
 const supabase = await createClient();
 const id = String(formData.get("project_id") || "");
 const lat = String(formData.get("latitude") || "").trim();
 const lon = String(formData.get("longitude") || "").trim();
 const a = lat ? Number(lat) : null;
 const b = lon ? Number(lon) : null;
 const url = "/dashboard/projects/update/" + id;
 if ((a === null) !== (b === null) || (a !== null && (!Number.isFinite(a) || a < -90 || a > 90)) || (b !== null && (!Number.isFinite(b) || b < -180 || b > 180))) redirect(url + "?error=" + encodeURIComponent("Enter valid latitude and longitude together, or leave both blank."));
 const {error} = await supabase.rpc("update_project_coordinates",{p_project_id:id,p_latitude:a,p_longitude:b});
 if(error) redirect(url+"?error="+encodeURIComponent(error.message));
 revalidatePath("/dashboard/projects/map");
 revalidatePath("/dashboard/projects/"+id);
 revalidatePath(url);
 redirect(url+"?updated=coordinates");
}

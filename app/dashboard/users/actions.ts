"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requireSuperAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,is_active")
    .eq("id", user.id)
    .single();

  if (!profile?.is_active || profile.role !== "SUPER_ADMIN") {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent("Only a Super Admin can manage users.")
    );
  }

  return { supabase, user };
}

export async function createUser(formData: FormData) {
  await requireSuperAdmin();

  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim() || null;
  const designation = String(formData.get("designation") || "").trim() || null;
  const role = String(formData.get("role") || "ADMIN") as "ADMIN" | "SUPER_ADMIN";
  const preferredLanguage = String(formData.get("preferred_language") || "bn");
  const password = String(formData.get("password") || "");

  if (!fullName || !email || password.length < 8) {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent("Name, email and a password of at least 8 characters are required.")
    );
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent(
          error instanceof Error ? error.message : "Supabase admin client is not configured."
        )
    );
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      phone,
      designation,
      role,
      preferred_language: preferredLanguage,
    },
  });

  if (error) {
    redirect("/dashboard/users?error=" + encodeURIComponent(error.message));
  }

  if (data.user) {
    await admin
      .from("profiles")
      .update({
        full_name: fullName,
        email,
        phone,
        designation,
        role,
        preferred_language: preferredLanguage,
        is_active: true,
      })
      .eq("id", data.user.id);
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users?updated=created");
}

export async function toggleUserStatus(formData: FormData) {
  const { user } = await requireSuperAdmin();
  const targetId = String(formData.get("user_id") || "");
  const nextStatus = String(formData.get("next_status") || "") === "true";

  if (targetId === user.id && !nextStatus) {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent("You cannot disable your own Super Admin account.")
    );
  }

  const admin = createAdminClient();

  const { error } = await admin
    .from("profiles")
    .update({ is_active: nextStatus })
    .eq("id", targetId);

  if (error) {
    redirect("/dashboard/users?error=" + encodeURIComponent(error.message));
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users?updated=status");
}

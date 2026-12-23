import { createClient } from "@/lib/supabase/server";
import { createUser, toggleUserStatus } from "./actions";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: currentProfile } = user
    ? await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()
    : { data: null };

  const isSuperAdmin = currentProfile?.role === "SUPER_ADMIN";

  const { data: users } = isSuperAdmin
    ? await supabase
        .from("profiles")
        .select("id,full_name,email,phone,designation,role,preferred_language,is_active,created_at")
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add User</h1>
        <p className="mt-1 text-sm text-slate-500">
          CivicCore প্রশাসনিক ব্যবহারকারী ব্যবস্থাপনা
        </p>
      </div>

      {params.error && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {params.error}
        </div>
      )}

      {params.updated && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          User information updated successfully.
        </div>
      )}

      {!isSuperAdmin ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Only a Super Admin can create or manage CivicCore users.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-slate-900">Create User</h2>

            <form action={createUser} className="mt-5 space-y-4">
              <Field name="full_name" label="Full Name" required />
              <Field name="email" label="Email" type="email" required />
              <Field name="phone" label="Phone" />
              <Field name="designation" label="Designation" />

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Role
                </label>
                <select
                  name="role"
                  defaultValue="ADMIN"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Preferred Language
                </label>
                <select
                  name="preferred_language"
                  defaultValue="bn"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                >
                  <option value="bn">বাংলা</option>
                  <option value="en">English</option>
                </select>
              </div>

              <Field name="password" label="Temporary Password" type="password" required />

              <button className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">
                Create User
              </button>
            </form>
          </section>

          <section className="xl:col-span-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="font-bold text-slate-900">Authorized Users</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Designation</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(users || []).map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {item.full_name || "Unnamed User"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{item.email}</p>
                      </td>
                      <td className="px-5 py-4">{item.designation || "—"}</td>
                      <td className="px-5 py-4">{item.role}</td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            "rounded-full px-2.5 py-1 text-xs font-semibold " +
                            (item.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600")
                          }
                        >
                          {item.is_active ? "ACTIVE" : "DISABLED"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <form action={toggleUserStatus}>
                          <input type="hidden" name="user_id" value={item.id} />
                          <input
                            type="hidden"
                            name="next_status"
                            value={item.is_active ? "false" : "true"}
                          />
                          <button
                            className={
                              "font-semibold hover:underline " +
                              (item.is_active ? "text-red-700" : "text-emerald-700")
                            }
                          >
                            {item.is_active ? "Disable" : "Enable"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}

                  {!users?.length && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        minLength={type === "password" ? 8 : undefined}
        className="w-full rounded-xl border border-slate-300 px-4 py-3"
      />
    </div>
  );
}

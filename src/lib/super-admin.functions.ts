import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const MANAGED_ROLES = ["employee", "hr", "super_admin"] as const;
export type ManagedRole = (typeof MANAGED_ROLES)[number];

async function assertSuperAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "super_admin" });
  if (!data) throw new Error("Accès réservé au super administrateur.");
}

export const getSuperAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [usersRes, rolesRes, accountsRes, apps, reqs, pendingReqs] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("member_accounts").select("user_id, status"),
      supabaseAdmin.from("job_applications").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("employee_requests").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("employee_requests").select("id", { count: "exact", head: true }).in("status", ["submitted", "in_review"]),
    ]);
    if (usersRes.error || rolesRes.error || accountsRes.error) throw new Error("Chargement impossible.");
    const roles = new Map<string, string[]>();
    for (const r of rolesRes.data ?? []) roles.set(r.user_id, [...(roles.get(r.user_id) ?? []), r.role]);
    const status = new Map((accountsRes.data ?? []).map((a) => [a.user_id, a.status]));
    const users = usersRes.data.users.map((u) => ({
      id: u.id,
      email: u.email ?? "—",
      createdAt: u.created_at,
      lastSignIn: u.last_sign_in_at ?? null,
      status: status.get(u.id) ?? "pending",
      roles: roles.get(u.id) ?? [],
    }));
    return {
      currentUserId: context.userId,
      users,
      stats: {
        users: users.length,
        pending: users.filter((u) => u.status === "pending").length,
        applications: apps.count ?? 0,
        requests: reqs.count ?? 0,
        openRequests: pendingReqs.count ?? 0,
      },
    };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid(), role: z.enum(MANAGED_ROLES), enabled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    if (data.userId === context.userId && data.role === "super_admin" && !data.enabled) {
      throw new Error("Vous ne pouvez pas retirer votre propre rôle de super administrateur.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = data.enabled
      ? await supabaseAdmin.from("user_roles").upsert({ user_id: data.userId, role: data.role }, { onConflict: "user_id,role", ignoreDuplicates: true })
      : await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId).eq("role", data.role);
    if (error) throw new Error("Le rôle n’a pas pu être modifié.");
    return { ok: true };
  });

export const setAccountStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid(), status: z.enum(["pending", "approved", "rejected"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    if (data.userId === context.userId && data.status !== "approved") throw new Error("Vous ne pouvez pas suspendre votre propre compte.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("member_accounts").upsert({
      user_id: data.userId, status: data.status, reviewed_by: context.userId, reviewed_at: new Date().toISOString(),
    });
    if (error) throw new Error("Le statut n’a pas pu être modifié.");
    return { ok: true };
  });


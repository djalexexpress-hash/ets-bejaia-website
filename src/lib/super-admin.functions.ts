import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { confirmEmailOnApproval } from "@/lib/account-approval";
import { isIndependentReview } from "@/lib/review-rules";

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
    const [usersRes, rolesRes, accountsRes, apps, reqs, pendingReqs, permsRes, rolesDefRes, rpRes, ucrRes] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("member_accounts").select("user_id, status"),
      supabaseAdmin.from("job_applications").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("employee_requests").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("employee_requests").select("id", { count: "exact", head: true }).in("status", ["submitted", "in_review"]),
      supabaseAdmin.from("permissions").select("key, label_fr, label_ar").order("sort"),
      supabaseAdmin.from("roles").select("id, key, name, description, is_system").order("created_at"),
      supabaseAdmin.from("role_permissions").select("role_id, permission_key"),
      supabaseAdmin.from("user_custom_roles").select("user_id, role_id"),
    ]);
    if (usersRes.error || rolesRes.error || accountsRes.error || permsRes.error || rolesDefRes.error || rpRes.error || ucrRes.error) throw new Error("Chargement impossible.");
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
      customRoles: (ucrRes.data ?? []).filter((c) => c.user_id === u.id).map((c) => c.role_id),
    }));
    return {
      currentUserId: context.userId,
      users,
      permissions: permsRes.data ?? [],
      roleDefs: (rolesDefRes.data ?? []).map((r) => ({
        ...r,
        permissions: (rpRes.data ?? []).filter((p) => p.role_id === r.id).map((p) => p.permission_key),
        members: r.is_system ? users.filter((u) => u.roles.includes(r.key)).length : (ucrRes.data ?? []).filter((c) => c.role_id === r.id).length,
      })),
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
    if (!isIndependentReview(context.userId, data.userId)) {
      throw new Error("Vous ne pouvez pas modifier le statut de votre propre compte.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await confirmEmailOnApproval(supabaseAdmin, data.userId, data.status);
    const { error } = await supabaseAdmin.from("member_accounts").upsert({
      user_id: data.userId, status: data.status, reviewed_by: context.userId, reviewed_at: new Date().toISOString(),
    });
    if (error) throw new Error("Le statut n’a pas pu être modifié.");
    return { ok: true };
  });


const roleInput = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(200).default(""),
});

export const createRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => roleInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const key = `custom-${crypto.randomUUID().slice(0, 8)}`;
    const { error } = await supabaseAdmin.from("roles").insert({ key, name: data.name, description: data.description });
    if (error) throw new Error("Le rôle n’a pas pu être créé.");
    return { ok: true };
  });

export const updateRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => roleInput.extend({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("roles").update({ name: data.name, description: data.description }).eq("id", data.id);
    if (error) throw new Error("Le rôle n’a pas pu être modifié.");
    return { ok: true };
  });

export const deleteRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: role } = await supabaseAdmin.from("roles").select("is_system").eq("id", data.id).maybeSingle();
    if (!role) throw new Error("Rôle introuvable.");
    if (role.is_system) throw new Error("Les rôles intégrés ne peuvent pas être supprimés.");
    const { error } = await supabaseAdmin.from("roles").delete().eq("id", data.id);
    if (error) throw new Error("Le rôle n’a pas pu être supprimé.");
    return { ok: true };
  });

export const setRolePermission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ roleId: z.string().uuid(), permission: z.string().min(1).max(60), enabled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = data.enabled
      ? await supabaseAdmin.from("role_permissions").upsert({ role_id: data.roleId, permission_key: data.permission }, { onConflict: "role_id,permission_key", ignoreDuplicates: true })
      : await supabaseAdmin.from("role_permissions").delete().eq("role_id", data.roleId).eq("permission_key", data.permission);
    if (error) throw new Error("La permission n’a pas pu être modifiée.");
    return { ok: true };
  });

export const setUserCustomRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid(), roleId: z.string().uuid(), enabled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: role } = await supabaseAdmin.from("roles").select("is_system").eq("id", data.roleId).maybeSingle();
    if (!role || role.is_system) throw new Error("Rôle personnalisé introuvable.");
    const { error } = data.enabled
      ? await supabaseAdmin.from("user_custom_roles").upsert({ user_id: data.userId, role_id: data.roleId }, { onConflict: "user_id,role_id", ignoreDuplicates: true })
      : await supabaseAdmin.from("user_custom_roles").delete().eq("user_id", data.userId).eq("role_id", data.roleId);
    if (error) throw new Error("Le rôle n’a pas pu être attribué.");
    return { ok: true };
  });

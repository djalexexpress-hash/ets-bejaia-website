import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Clock, FileText, KeyRound, LayoutDashboard, Search, ShieldCheck, UserCog, Users } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { useLanguage } from "@/components/LanguageContext";
import { MANAGED_ROLES, createRole, deleteRole, getSuperAdminDashboard, setAccountStatus, setRolePermission, setUserCustomRole, setUserRole, updateRole } from "@/lib/super-admin.functions";

export const Route = createFileRoute("/_authenticated/super-admin")({
  head: () => ({ meta: [{ title: "Super administration – E.T.U.C CHLEF" }, { name: "robots", content: "noindex" }] }),
  component: SuperAdminPage,
});

function SuperAdminPage() {
  const { t } = useLanguage();
  const load = useServerFn(getSuperAdminDashboard);
  const changeRole = useServerFn(setUserRole);
  const changeStatus = useServerFn(setAccountStatus);
  const addRole = useServerFn(createRole);
  const editRole = useServerFn(updateRole);
  const removeRole = useServerFn(deleteRole);
  const togglePerm = useServerFn(setRolePermission);
  const toggleCustom = useServerFn(setUserCustomRole);
  const [newRole, setNewRole] = useState({ name: "", description: "" });
  const [editing, setEditing] = useState<{ id: string; name: string; description: string } | null>(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["super-admin"], queryFn: () => load() });
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const [section, setSection] = useState<"overview" | "users" | "pending" | "roles" | "permissions">("overview");

  const roleLabel = (r: string) => r === "employee" ? t("Employé", "موظف") : r === "hr" ? t("RH", "الموارد البشرية") : t("Super admin", "مدير عام");
  const users = useMemo(() => (data?.users ?? []).filter((u) => u.email.toLowerCase().includes(query.toLowerCase()) && (section !== "pending" || u.status === "pending")), [data, query, section]);

  async function run(id: string, fn: () => Promise<unknown>) {
    setBusy(id);
    try { await fn(); toast.success(t("Modification enregistrée.", "تم حفظ التعديل.")); await refetch(); }
    catch (e) { toast.error(e instanceof Error ? e.message : t("Action impossible.", "تعذّرت العملية.")); }
    finally { setBusy(""); }
  }

  const stats = data ? [
    { label: t("Utilisateurs", "المستخدمون"), value: data.stats.users, icon: Users },
    { label: t("Comptes en attente", "حسابات قيد الانتظار"), value: data.stats.pending, icon: Clock },
    { label: t("Candidatures", "الترشحات"), value: data.stats.applications, icon: BriefcaseBusiness },
    { label: t("Demandes ouvertes", "طلبات مفتوحة"), value: `${data.stats.openRequests} / ${data.stats.requests}`, icon: FileText },
  ] : [];

  const nav = [
    { id: "overview" as const, label: t("Vue d’ensemble", "نظرة عامة"), icon: LayoutDashboard, count: undefined },
    { id: "users" as const, label: t("Utilisateurs et rôles", "المستخدمون والأدوار"), icon: Users, count: data?.stats.users },
    { id: "pending" as const, label: t("Comptes en attente", "حسابات قيد الانتظار"), icon: Clock, count: data?.stats.pending },
    { id: "roles" as const, label: t("Rôles et permissions", "الأدوار والصلاحيات"), icon: ShieldCheck, count: data?.roleDefs.length },
    { id: "permissions" as const, label: t("Résumé des accès", "ملخص الصلاحيات"), icon: KeyRound, count: undefined },
  ];


  return (
    <div>
      <PageBanner title={t("Super administration", "الإدارة العليا")} subtitle={t("Contrôlez les comptes, les rôles et les permissions de toute l’application.", "تحكّم في الحسابات والأدوار والصلاحيات في كامل التطبيق.")} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? <p className="text-center text-muted-foreground">{t("Chargement…", "جارٍ التحميل…")}</p> : error || !data ? (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center"><h2 className="font-display text-xl font-bold text-destructive">{t("Accès réservé au super administrateur", "وصول خاص بالمدير العام")}</h2></div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <nav aria-label={t("Menu super administration", "قائمة الإدارة العليا")} className="rounded-xl border border-border bg-card p-3">
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Tableau de bord", "لوحة التحكم")}</p>
                <ul className="flex gap-1 overflow-x-auto lg:flex-col">
                  {nav.map((n) => (
                    <li key={n.id} className="shrink-0">
                      <button type="button" aria-current={section === n.id ? "page" : undefined} onClick={() => setSection(n.id)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${section === n.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-surface"}`}>
                        <n.icon className="h-4 w-4 shrink-0" /><span className="whitespace-nowrap">{n.label}</span>
                        {n.count !== undefined && n.count > 0 && <span className={`ms-auto rounded-full px-2 text-xs ${section === n.id ? "bg-primary-foreground/20" : "bg-surface"}`}>{n.count}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-border px-3 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Raccourcis", "اختصارات")}</p>
                <ul className="flex gap-1 overflow-x-auto lg:flex-col">
                  <li className="shrink-0"><Link to="/administration-rh" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface"><UserCog className="h-4 w-4" /><span className="whitespace-nowrap">{t("Administration RH", "إدارة الموارد البشرية")}</span></Link></li>
                  <li className="shrink-0"><Link to="/espace-employe" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface"><Users className="h-4 w-4" /><span className="whitespace-nowrap">{t("Espace membre", "فضاء الأعضاء")}</span></Link></li>
                </ul>
              </nav>
            </aside>
            <div className="min-w-0 space-y-10">
            {section === "overview" && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => <div key={s.label} className="rounded-xl border border-border bg-card p-5"><s.icon className="h-5 w-5 text-azure" /><p className="mt-3 font-display text-3xl font-bold text-primary">{s.value}</p><p className="text-sm text-muted-foreground">{s.label}</p></div>)}
            </div>}

            {(section === "users" || section === "pending") && <div>
              <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
                <h2 className="font-display text-2xl font-bold text-primary">{section === "pending" ? t("Comptes en attente", "حسابات قيد الانتظار") : t("Utilisateurs et rôles", "المستخدمون والأدوار")}</h2>
                <label className="relative"><Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" /><input aria-label={t("Rechercher un email", "البحث عن بريد")} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Rechercher…", "بحث…")} className="w-44 rounded-lg border border-input bg-background py-2 ps-9 pe-3 text-sm sm:w-64" /></label>
              </div>
              <div className="space-y-3">
                {users.length === 0 && <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">{t("Aucun compte à afficher.", "لا توجد حسابات للعرض.")}</p>}
                {users.map((u) => (
                  <article key={u.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-primary">{u.email}{u.id === data.currentUserId && <span className="ms-2 text-xs text-azure">({t("vous", "أنت")})</span>}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t("Inscrit le", "تاريخ التسجيل")} {new Date(u.createdAt).toLocaleDateString("fr-FR")} · {t("Dernière connexion", "آخر دخول")} {u.lastSignIn ? new Date(u.lastSignIn).toLocaleDateString("fr-FR") : "—"}</p>
                      <div className="mt-2"><RequestStatusBadge status={u.status} /></div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {MANAGED_ROLES.map((r) => {
                        const on = u.roles.includes(r);
                        return <button key={r} type="button" aria-pressed={on} disabled={busy === u.id} onClick={() => void run(u.id, () => changeRole({ data: { userId: u.id, role: r, enabled: !on } }))} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-surface"}`}>{on && <ShieldCheck className="me-1 inline h-3.5 w-3.5" />}{roleLabel(r)}</button>;
                      })}
                      {data.roleDefs.filter((r) => !r.is_system).map((r) => {
                        const on = u.customRoles.includes(r.id);
                        return <button key={r.id} type="button" aria-pressed={on} disabled={busy === u.id} onClick={() => void run(u.id, () => toggleCustom({ data: { userId: u.id, roleId: r.id, enabled: !on } }))} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${on ? "border-azure bg-azure text-white" : "border-dashed border-border text-muted-foreground hover:bg-surface"}`}>{on && <ShieldCheck className="me-1 inline h-3.5 w-3.5" />}{r.name}</button>;
                      })}
                      <select aria-label={t("Statut du compte", "حالة الحساب")} value={u.status} disabled={busy === u.id} onChange={(e) => void run(u.id, () => changeStatus({ data: { userId: u.id, status: e.target.value as "pending" | "approved" | "rejected" } }))} className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm">
                        <option value="pending">{t("En attente", "قيد الانتظار")}</option>
                        <option value="approved">{t("Validé", "مقبول")}</option>
                        <option value="rejected">{t("Suspendu / refusé", "موقوف / مرفوض")}</option>
                      </select>
                    </div>
                  </article>
                ))}
              </div>
            </div>}

            {section === "roles" && <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-primary">{t("Rôles et permissions", "الأدوار والصلاحيات")}</h2>
              <form onSubmit={(e) => { e.preventDefault(); void run("new-role", async () => { await addRole({ data: newRole }); setNewRole({ name: "", description: "" }); }); }} className="grid gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-[1fr_2fr_auto]">
                <input required minLength={2} maxLength={60} aria-label={t("Nom du nouveau rôle", "اسم الدور الجديد")} placeholder={t("Nom du rôle", "اسم الدور")} value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                <input maxLength={200} aria-label={t("Description du rôle", "وصف الدور")} placeholder={t("Description (facultatif)", "الوصف (اختياري)")} value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                <button type="submit" disabled={busy === "new-role"} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{t("Créer le rôle", "إنشاء الدور")}</button>
              </form>
              <div className="rounded-xl border border-azure/30 bg-azure/5 p-4 text-sm text-muted-foreground">{t("Le super admin a toujours toutes les permissions. Les rôles intégrés (Employé, RH) ne peuvent pas être supprimés, mais leurs permissions sont modifiables.", "المدير العام يملك دائماً كل الصلاحيات. لا يمكن حذف الأدوار المدمجة (موظف، الموارد البشرية) لكن يمكن تعديل صلاحياتها.")}</div>
              {data.roleDefs.map((r) => (
                <article key={r.id} className="rounded-xl border border-border bg-card p-5">
                  {editing?.id === r.id ? (
                    <form onSubmit={(e) => { e.preventDefault(); void run(r.id, async () => { await editRole({ data: editing }); setEditing(null); }); }} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto_auto]">
                      <input required minLength={2} maxLength={60} aria-label={t("Nom du rôle", "اسم الدور")} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                      <input maxLength={200} aria-label={t("Description du rôle", "وصف الدور")} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                      <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">{t("Enregistrer", "حفظ")}</button>
                      <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-border px-3 py-2 text-sm">{t("Annuler", "إلغاء")}</button>
                    </form>
                  ) : (
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-primary">{r.name} {r.is_system && <span className="ms-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted-foreground">{t("intégré", "مدمج")}</span>}</h3>
                        <p className="text-sm text-muted-foreground">{r.description || "—"} · {r.members} {t("membre(s)", "عضو")}</p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => setEditing({ id: r.id, name: r.name, description: r.description })} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface">{t("Modifier", "تعديل")}</button>
                        {!r.is_system && <button type="button" disabled={busy === r.id} onClick={() => { if (confirm(t("Supprimer ce rôle ?", "حذف هذا الدور؟"))) void run(r.id, () => removeRole({ data: { id: r.id } })); }} className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10">{t("Supprimer", "حذف")}</button>}
                      </div>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {data.permissions.map((p) => {
                      const on = r.permissions.includes(p.key);
                      return <button key={p.key} type="button" aria-pressed={on} disabled={busy === r.id} onClick={() => void run(r.id, () => togglePerm({ data: { roleId: r.id, permission: p.key, enabled: !on } }))} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-surface"}`}>{on ? "✓ " : "+ "}{t(p.label_fr, p.label_ar)}</button>;
                    })}
                  </div>
                </article>
              ))}
            </div>}

            {section === "permissions" && <div>
              <h2 className="mb-4 font-display text-2xl font-bold text-primary">{t("Permissions par rôle", "الصلاحيات حسب الدور")}</h2>
              <div className="overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-sm">
                  <thead className="bg-surface text-primary"><tr><th className="px-4 py-3 text-start font-semibold">{t("Permission", "الصلاحية")}</th>{data.roleDefs.map((r) => <th key={r.id} className="px-4 py-3 text-start font-semibold">{r.name}</th>)}<th className="px-4 py-3 text-start font-semibold">{roleLabel("super_admin")}</th></tr></thead>
                  <tbody>{data.permissions.map((p) => <tr key={p.key} className="border-t border-border"><td className="px-4 py-3">{t(p.label_fr, p.label_ar)}</td>{data.roleDefs.map((r) => <td key={r.id} className="px-4 py-3">{r.permissions.includes(p.key) ? "✓" : "—"}</td>)}<td className="px-4 py-3">✓</td></tr>)}</tbody>
                </table>
              </div>
            </div>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

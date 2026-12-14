import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Clock, FileText, Search, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { useLanguage } from "@/components/LanguageContext";
import { MANAGED_ROLES, getSuperAdminDashboard, setAccountStatus, setUserRole } from "@/lib/super-admin.functions";

export const Route = createFileRoute("/_authenticated/super-admin")({
  head: () => ({ meta: [{ title: "Super administration – E.T.U.C CHLEF" }, { name: "robots", content: "noindex" }] }),
  component: SuperAdminPage,
});

function SuperAdminPage() {
  const { t } = useLanguage();
  const load = useServerFn(getSuperAdminDashboard);
  const changeRole = useServerFn(setUserRole);
  const changeStatus = useServerFn(setAccountStatus);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["super-admin"], queryFn: () => load() });
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");

  const roleLabel = (r: string) => r === "employee" ? t("Employé", "موظف") : r === "hr" ? t("RH", "الموارد البشرية") : t("Super admin", "مدير عام");
  const users = useMemo(() => (data?.users ?? []).filter((u) => u.email.toLowerCase().includes(query.toLowerCase())), [data, query]);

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

  const permissions = [
    [t("Envoyer une candidature", "إرسال ترشح"), "✓", "✓", "✓", "✓"],
    [t("Demander certificat / congé", "طلب شهادة / عطلة"), "—", t("si validé", "إذا قُبل"), "✓", "✓"],
    [t("Valider comptes, candidatures, demandes", "قبول الحسابات والترشحات والطلبات"), "—", "—", "✓", "✓"],
    [t("Gérer rôles et statuts de tous", "إدارة الأدوار والحالات"), "—", "—", "—", "✓"],
  ];

  return (
    <div>
      <PageBanner title={t("Super administration", "الإدارة العليا")} subtitle={t("Contrôlez les comptes, les rôles et les permissions de toute l’application.", "تحكّم في الحسابات والأدوار والصلاحيات في كامل التطبيق.")} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? <p className="text-center text-muted-foreground">{t("Chargement…", "جارٍ التحميل…")}</p> : error || !data ? (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center"><h2 className="font-display text-xl font-bold text-destructive">{t("Accès réservé au super administrateur", "وصول خاص بالمدير العام")}</h2></div>
        ) : (
          <div className="space-y-10">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => <div key={s.label} className="rounded-xl border border-border bg-card p-5"><s.icon className="h-5 w-5 text-azure" /><p className="mt-3 font-display text-3xl font-bold text-primary">{s.value}</p><p className="text-sm text-muted-foreground">{s.label}</p></div>)}
            </div>

            <div>
              <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
                <h2 className="font-display text-2xl font-bold text-primary">{t("Utilisateurs et rôles", "المستخدمون والأدوار")}</h2>
                <label className="relative"><Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" /><input aria-label={t("Rechercher un email", "البحث عن بريد")} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Rechercher…", "بحث…")} className="w-44 rounded-lg border border-input bg-background py-2 ps-9 pe-3 text-sm sm:w-64" /></label>
              </div>
              <div className="space-y-3">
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
                      <select aria-label={t("Statut du compte", "حالة الحساب")} value={u.status} disabled={busy === u.id} onChange={(e) => void run(u.id, () => changeStatus({ data: { userId: u.id, status: e.target.value as "pending" | "approved" | "rejected" } }))} className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm">
                        <option value="pending">{t("En attente", "قيد الانتظار")}</option>
                        <option value="approved">{t("Validé", "مقبول")}</option>
                        <option value="rejected">{t("Suspendu / refusé", "موقوف / مرفوض")}</option>
                      </select>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-4 font-display text-2xl font-bold text-primary">{t("Permissions par rôle", "الصلاحيات حسب الدور")}</h2>
              <div className="overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-sm">
                  <thead className="bg-surface text-primary"><tr>{[t("Action", "العملية"), t("Visiteur", "زائر"), roleLabel("employee"), roleLabel("hr"), roleLabel("super_admin")].map((h) => <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>)}</tr></thead>
                  <tbody>{permissions.map((row) => <tr key={row[0]} className="border-t border-border">{row.map((c, i) => <td key={i} className="px-4 py-3">{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

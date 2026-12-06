import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Check, Download, FileText, UserCheck, Users, X } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import {
  getApplicationCvUrl,
  getHrWorkspace,
  reviewEmployeeRequest,
  reviewJobApplication,
  reviewMemberAccount,
} from "@/lib/member.functions";
import { APPLICATION_STATUSES } from "@/lib/request-schemas";

export const Route = createFileRoute("/_authenticated/administration-rh")({
  head: () => ({
    meta: [
      { title: "Administration RH – E.T.U.C CHLEF" },
      { name: "description", content: "Gestion des candidatures, comptes membres et demandes internes de l'E.T.U.C Chlef." },
      { property: "og:title", content: "Administration RH – E.T.U.C CHLEF" },
      { property: "og:description", content: "Espace réservé aux responsables des ressources humaines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HrWorkspacePage,
});

type Tab = "accounts" | "applications" | "requests";

function HrWorkspacePage() {
  const { t } = useLanguage();
  const getWorkspace = useServerFn(getHrWorkspace);
  const reviewAccount = useServerFn(reviewMemberAccount);
  const reviewApplication = useServerFn(reviewJobApplication);
  const reviewRequest = useServerFn(reviewEmployeeRequest);
  const getCvUrl = useServerFn(getApplicationCvUrl);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["hr-workspace"], queryFn: () => getWorkspace() });
  const [tab, setTab] = useState<Tab>("accounts");
  const [busyId, setBusyId] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function runAction(id: string, action: () => Promise<unknown>, success: string) {
    setBusyId(id);
    try {
      await action();
      toast.success(success);
      await refetch();
    } catch {
      toast.error(t("L’action n’a pas pu être effectuée.", "The action could not be completed."));
    } finally {
      setBusyId("");
    }
  }

  async function openCv(id: string) {
    setBusyId(id);
    try {
      const { url } = await getCvUrl({ data: { id } });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      toast.error(t("Le CV n’a pas pu être ouvert.", "The CV could not be opened."));
    } finally {
      setBusyId("");
    }
  }

  const tabs: { id: Tab; label: string; count: number; icon: typeof Users }[] = [
    { id: "accounts", label: t("Comptes membres", "Member accounts"), count: data?.accounts.length ?? 0, icon: Users },
    { id: "applications", label: t("Candidatures", "Applications"), count: data?.applications.length ?? 0, icon: BriefcaseBusiness },
    { id: "requests", label: t("Demandes internes", "Internal requests"), count: data?.requests.length ?? 0, icon: FileText },
  ];

  return (
    <div>
      <PageBanner title={t("Administration RH", "HR administration")} subtitle={t("Validez les membres et traitez les candidatures et demandes internes.", "Approve members and process applications and internal requests.")} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? <p className="text-center text-muted-foreground">{t("Chargement…", "Loading…")}</p> : error || !data ? (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center"><h2 className="font-display text-xl font-bold text-destructive">{t("Accès réservé aux RH", "HR access only")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Votre compte ne dispose pas des droits nécessaires pour consulter cet espace.", "Your account does not have the permissions required to view this area.")}</p></div>
        ) : (
          <>
            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${tab === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-primary hover:bg-surface"}`}><span className="flex items-center gap-3 font-semibold"><item.icon className="h-5 w-5" />{item.label}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tab === item.id ? "bg-primary-foreground/15" : "bg-secondary"}`}>{item.count}</span></button>)}
            </div>

            {tab === "accounts" && <div className="space-y-4">
              {data.accounts.length === 0 ? <Empty text={t("Aucun compte membre.", "No member accounts.")} /> : data.accounts.map((account) => (
                <article key={account.user_id} className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
                  <div><p className="font-semibold text-primary">{account.email}</p><p className="mt-1 text-xs text-muted-foreground">{t("Inscrit le", "Registered on")} {new Date(account.created_at).toLocaleDateString("fr-FR")}</p><div className="mt-2"><RequestStatusBadge status={account.status} /></div></div>
                  {account.status === "pending" && <div className="flex gap-2"><Button size="sm" disabled={busyId === account.user_id} onClick={() => void runAction(account.user_id, () => reviewAccount({ data: { userId: account.user_id, status: "approved" } }), t("Compte validé.", "Account approved."))}><Check className="h-4 w-4" />{t("Valider", "Approve")}</Button><Button size="sm" variant="outline" disabled={busyId === account.user_id} onClick={() => void runAction(account.user_id, () => reviewAccount({ data: { userId: account.user_id, status: "rejected" } }), t("Compte refusé.", "Account rejected."))}><X className="h-4 w-4" />{t("Refuser", "Reject")}</Button></div>}
                </article>
              ))}
            </div>}

            {tab === "applications" && <div className="space-y-4">
              {data.applications.length === 0 ? <Empty text={t("Aucune candidature reçue.", "No applications received.")} /> : data.applications.map((application) => (
                <article key={application.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h2 className="font-display text-lg font-bold text-primary">{application.full_name}</h2><p className="mt-1 font-medium text-azure">{application.position_title}</p><p className="mt-2 text-sm text-muted-foreground">{application.email} · {application.phone}</p></div><RequestStatusBadge status={application.status} /></div>
                  {application.message && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-surface p-3 text-sm text-muted-foreground">{application.message}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3"><Button size="sm" variant="outline" disabled={busyId === application.id} onClick={() => void openCv(application.id)}><Download className="h-4 w-4" />{t("Ouvrir le CV", "Open CV")}</Button><select aria-label={t("Statut de la candidature", "Application status")} value={application.status} disabled={busyId === application.id} onChange={(event) => void runAction(application.id, () => reviewApplication({ data: { id: application.id, status: event.target.value as typeof APPLICATION_STATUSES[number] } }), t("Candidature mise à jour.", "Application updated."))} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">{APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status === "new" ? t("Nouvelle", "New") : status === "reviewed" ? t("Examinée", "Reviewed") : status === "contacted" ? t("Contacté", "Contacted") : t("Refusée", "Rejected")}</option>)}</select><span className="text-xs text-muted-foreground">{new Date(application.created_at).toLocaleDateString("fr-FR")}</span></div>
                </article>
              ))}
            </div>}

            {tab === "requests" && <div className="space-y-4">
              {data.requests.length === 0 ? <Empty text={t("Aucune demande interne reçue.", "No internal requests received.")} /> : data.requests.map((request) => (
                <article key={request.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold text-primary">{request.request_type === "leave" ? t("Demande de congé", "Leave request") : t("Certificat de travail", "Work certificate")}</h2><p className="mt-1 text-sm text-muted-foreground">{request.email}</p></div><RequestStatusBadge status={request.status} /></div>
                  {request.start_date && <p className="mt-3 text-sm font-medium">{t("Du", "From")} {request.start_date} {t("au", "to")} {request.end_date}</p>}
                  {request.details && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-surface p-3 text-sm text-muted-foreground">{request.details}</p>}
                  <textarea aria-label={t("Réponse au demandeur", "Reply to requester")} value={notes[request.id] ?? request.admin_note} onChange={(event) => setNotes((current) => ({ ...current, [request.id]: event.target.value }))} maxLength={2000} rows={2} placeholder={t("Réponse ou précision pour l’employé…", "Reply or details for the employee…")} className="mt-4 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
                  <div className="mt-3 flex flex-wrap gap-2">{(["in_review", "approved", "rejected"] as const).map((status) => <Button key={status} size="sm" variant={status === "rejected" ? "outline" : "default"} disabled={busyId === request.id} onClick={() => void runAction(request.id, () => reviewRequest({ data: { id: request.id, status, adminNote: notes[request.id] ?? request.admin_note } }), t("Demande mise à jour.", "Request updated."))}>{status === "in_review" ? t("Mettre en cours", "Mark in review") : status === "approved" ? <><Check className="h-4 w-4" />{t("Accepter", "Approve")}</> : <><X className="h-4 w-4" />{t("Refuser", "Reject")}</>}</Button>)}</div>
                </article>
              ))}
            </div>}
          </>
        )}
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground"><UserCheck className="mx-auto mb-3 h-8 w-8 text-azure" />{text}</div>;
}

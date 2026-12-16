import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Check, Download, FileText, UserCheck, Users, X } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { ApprovedDocumentPdf } from "@/components/ApprovedDocumentPdf";
import {
  CertificateReviewFields,
  leaveCertificateFromRequest,
  workCertificateFromRequest,
  type CertificateRequestData,
  type CertificateValues,
} from "@/components/CertificateReviewFields";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import {
  getApplicationCvDocument,
  getHrWorkspace,
  reviewEmployeeRequest,
  reviewJobApplication,
  reviewMemberAccount,
} from "@/lib/member.functions";
import { APPLICATION_STATUSES } from "@/lib/request-schemas";
import leaveTemplate from "@/assets/attestation-conge-officielle.pdf.asset.json";
import workTemplate from "@/assets/attestation-travail-vierge.pdf.asset.json";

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
type HrRequest = CertificateRequestData & {
  id: string;
  user_id: string;
  email: string;
  details: string;
  start_date: string | null;
  end_date: string | null;
  status: string;
  admin_note: string;
  created_at: string;
};

function HrWorkspacePage() {
  const { t } = useLanguage();
  const getWorkspace = useServerFn(getHrWorkspace);
  const reviewAccount = useServerFn(reviewMemberAccount);
  const reviewApplication = useServerFn(reviewJobApplication);
  const reviewRequest = useServerFn(reviewEmployeeRequest);
  const getCvDocument = useServerFn(getApplicationCvDocument);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["hr-workspace"], queryFn: () => getWorkspace() });
  const [tab, setTab] = useState<Tab>("accounts");
  const [busyId, setBusyId] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [certificates, setCertificates] = useState<Record<string, CertificateValues>>({});

  async function runAction(id: string, action: () => Promise<unknown>, success: string) {
    setBusyId(id);
    try {
      await action();
      toast.success(success);
      await refetch();
    } catch {
      toast.error(t("L’action n’a pas pu être effectuée. Vérifiez les informations saisies.", "تعذّر إتمام العملية. تحقق من المعلومات المدخلة."));
    } finally {
      setBusyId("");
    }
  }

  async function openCv(id: string) {
    const popup = window.open("", "_blank");
    if (!popup) {
      toast.error(t("Autorisez les fenêtres pop-up pour ouvrir le CV.", "اسمح بالنوافذ المنبثقة لفتح السيرة الذاتية."));
      return;
    }
    popup.opener = null;
    setBusyId(id);
    try {
      const documentFile = await getCvDocument({ data: { id } });
      const binary = window.atob(documentFile.contentBase64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      popup.location.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      popup.close();
      toast.error(t("Le CV n’a pas pu être ouvert.", "تعذّر فتح السيرة الذاتية."));
    } finally {
      setBusyId("");
    }
  }

  function submitRequestReview(request: HrRequest, status: "in_review" | "approved" | "rejected") {
    const certificate = status !== "approved" ? {} : request.request_type === "leave"
      ? { leaveCertificate: certificates[request.id]?.leave ?? leaveCertificateFromRequest(request) }
      : { workCertificate: certificates[request.id]?.work ?? workCertificateFromRequest(request) };
    return runAction(request.id, () => reviewRequest({ data: {
      id: request.id,
      status,
      adminNote: notes[request.id] ?? request.admin_note,
      ...certificate,
    } }), t("Demande mise à jour.", "تم تحديث الطلب."));
  }

  const tabs: { id: Tab; label: string; count: number; icon: typeof Users }[] = [
    { id: "accounts", label: t("Comptes membres", "حسابات الأعضاء"), count: data?.accounts.length ?? 0, icon: Users },
    { id: "applications", label: t("Candidatures", "الترشحات"), count: data?.applications.length ?? 0, icon: BriefcaseBusiness },
    { id: "requests", label: t("Demandes internes", "الطلبات الداخلية"), count: data?.requests.length ?? 0, icon: FileText },
  ];

  return (
    <div>
      <PageBanner title={t("Administration RH", "إدارة الموارد البشرية")} subtitle={t("Validez les membres et traitez les candidatures et demandes internes.", "قبول الأعضاء ومعالجة الترشحات والطلبات الداخلية.")} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? <p className="text-center text-muted-foreground">{t("Chargement…", "جارٍ التحميل…")}</p> : error || !data ? (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center"><h2 className="font-display text-xl font-bold text-destructive">{t("Accès réservé aux RH", "وصول خاص بالموارد البشرية")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Votre compte ne dispose pas des droits nécessaires pour consulter cet espace.", "لا يملك حسابك الصلاحيات اللازمة لعرض هذا الفضاء.")}</p></div>
        ) : (
          <>
            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${tab === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-primary hover:bg-surface"}`}><span className="flex items-center gap-3 font-semibold"><item.icon className="h-5 w-5" />{item.label}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tab === item.id ? "bg-primary-foreground/15" : "bg-secondary"}`}>{item.count}</span></button>)}
            </div>

            {tab === "accounts" && <div className="space-y-4">
              {data.accounts.length === 0 ? <Empty text={t("Aucun compte membre.", "لا توجد حسابات أعضاء.")} /> : data.accounts.map((account) => (
                <article key={account.user_id} className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
                  <div><p className="font-semibold text-primary">{account.email}</p><p className="mt-1 text-xs text-muted-foreground">{t("Inscrit le", "تاريخ التسجيل")} {new Date(account.created_at).toLocaleDateString("fr-FR")}</p><div className="mt-2"><RequestStatusBadge status={account.status} /></div></div>
                  {account.status === "pending" && <div className="flex gap-2"><Button size="sm" disabled={busyId === account.user_id} onClick={() => void runAction(account.user_id, () => reviewAccount({ data: { userId: account.user_id, status: "approved" } }), t("Compte validé.", "تم قبول الحساب."))}><Check className="h-4 w-4" />{t("Valider", "قبول")}</Button><Button size="sm" variant="outline" disabled={busyId === account.user_id} onClick={() => void runAction(account.user_id, () => reviewAccount({ data: { userId: account.user_id, status: "rejected" } }), t("Compte refusé.", "تم رفض الحساب."))}><X className="h-4 w-4" />{t("Refuser", "رفض")}</Button></div>}
                </article>
              ))}
            </div>}

            {tab === "applications" && <div className="space-y-4">
              {data.applications.length === 0 ? <Empty text={t("Aucune candidature reçue.", "لم يتم استلام أي ترشح.")} /> : data.applications.map((application) => (
                <article key={application.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h2 className="font-display text-lg font-bold text-primary">{application.full_name}</h2><p className="mt-1 font-medium text-azure">{application.position_title}</p><p className="mt-2 text-sm text-muted-foreground">{application.email} · {application.phone}</p></div><RequestStatusBadge status={application.status} /></div>
                  {application.message && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-surface p-3 text-sm text-muted-foreground">{application.message}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3"><Button size="sm" variant="outline" disabled={busyId === application.id} onClick={() => void openCv(application.id)}><Download className="h-4 w-4" />{t("Ouvrir le CV", "فتح السيرة الذاتية")}</Button><select aria-label={t("Statut de la candidature", "حالة الترشح")} value={application.status} disabled={busyId === application.id} onChange={(event) => void runAction(application.id, () => reviewApplication({ data: { id: application.id, status: event.target.value as typeof APPLICATION_STATUSES[number] } }), t("Candidature mise à jour.", "تم تحديث الترشح."))} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">{APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status === "new" ? t("Nouvelle", "جديد") : status === "reviewed" ? t("Examinée", "تمت الدراسة") : status === "contacted" ? t("Contacté", "تم الاتصال") : t("Refusée", "مرفوض")}</option>)}</select><span className="text-xs text-muted-foreground">{new Date(application.created_at).toLocaleDateString("fr-FR")}</span></div>
                </article>
              ))}
            </div>}

            {tab === "requests" && <div className="space-y-4">
              <div className="rounded-xl border border-border bg-surface p-5">
                <h2 className="font-display text-lg font-bold text-primary">{t("Modèles officiels vierges", "النماذج الرسمية الفارغة")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("Téléchargez un modèle à imprimer ou renseignez une demande ci-dessous pour générer son attestation.", "حمّل نموذجًا للطباعة أو أدخل معلومات الطلب أدناه لإنشاء الشهادة.")}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={leaveTemplate.url} download="attestation-conge-vierge.pdf" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"><Download className="h-4 w-4" />{t("Attestation de congé vierge", "شهادة عطلة فارغة")}</a>
                  <a href={workTemplate.url} download="attestation-travail-vierge.pdf" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"><Download className="h-4 w-4" />{t("Attestation de travail vierge", "شهادة عمل فارغة")}</a>
                </div>
              </div>
              {data.requests.length === 0 ? <Empty text={t("Aucune demande interne reçue.", "لم يتم استلام أي طلب داخلي.")} /> : data.requests.map((request) => (
                <article key={request.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold text-primary">{request.request_type === "leave" ? t("Demande de congé", "طلب عطلة") : t("Certificat de travail", "شهادة عمل")}</h2><p className="mt-1 text-sm text-muted-foreground">{request.email}</p></div><RequestStatusBadge status={request.status} /></div>
                  {request.start_date && <p className="mt-3 text-sm font-medium">{t("Du", "من")} {request.start_date} {t("au", "إلى")} {request.end_date}</p>}
                  {request.details && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-surface p-3 text-sm text-muted-foreground">{request.details}</p>}
                  <CertificateReviewFields request={request} values={certificates[request.id]} onChange={(values) => setCertificates((current) => ({ ...current, [request.id]: values }))} />
                  <textarea aria-label={t("Réponse au demandeur", "الرد على صاحب الطلب")} value={notes[request.id] ?? request.admin_note} onChange={(event) => setNotes((current) => ({ ...current, [request.id]: event.target.value }))} maxLength={2000} rows={2} placeholder={t("Réponse ou précision pour l’employé…", "رد أو تفاصيل للموظف…")} className="mt-4 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
                  <div className="mt-3 flex flex-wrap gap-2">{(["in_review", "approved", "rejected"] as const).map((status) => <Button key={status} size="sm" variant={status === "rejected" ? "outline" : "default"} disabled={busyId === request.id} onClick={() => void submitRequestReview(request, status)}>{status === "in_review" ? t("Mettre en cours", "قيد المعالجة") : status === "approved" ? <><Check className="h-4 w-4" />{t("Accepter et générer", "قبول وإنشاء الشهادة")}</> : <><X className="h-4 w-4" />{t("Refuser", "رفض")}</>}</Button>)}</div>
                  {request.status === "approved" && <ApprovedDocumentPdf requestId={request.id} requestType={request.request_type === "leave" ? "leave" : "work_certificate"} />}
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

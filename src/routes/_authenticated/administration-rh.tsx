import { salaryCertificateFromStored } from "@/lib/certificate-schemas";
import { Fragment, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, Check, ChevronDown, ChevronUp, Download, FileText, UserCheck, Users, X } from "lucide-react";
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
import { APPLICATION_STATUSES, EMPLOYEE_DOCUMENTS, employeeDocumentLabel, hasOfficialCertificate } from "@/lib/request-schemas";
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
  const [expandedApplicationId, setExpandedApplicationId] = useState<string | null>(null);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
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
      : request.request_type === "work_certificate" ? { workCertificate: certificates[request.id]?.work ?? workCertificateFromRequest(request) } : request.request_type === "salary_certificate" || request.request_type === "salary_advance" ? { salaryCertificate: certificates[request.id]?.salary ?? salaryCertificateFromStored(request.salary_document) } : {};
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

            {tab === "applications" && (data.applications.length === 0 ? <Empty text={t("Aucune candidature reçue.", "لم يتم استلام أي ترشح.")} /> : (
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[64rem] border-collapse text-start text-sm">
                    <caption className="sr-only">{t("Liste des candidatures reçues", "قائمة الترشحات المستلمة")}</caption>
                    <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Candidat", "المترشح")}</th>
                        <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Poste souhaité", "المنصب المرغوب")}</th>
                        <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Reçue le", "تاريخ الاستلام")}</th>
                        <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Statut", "الحالة")}</th>
                        <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Actions", "الإجراءات")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.applications.map((application) => {
                        const expanded = expandedApplicationId === application.id;
                        return <Fragment key={application.id}>
                          <tr className="align-top transition-colors hover:bg-surface/40">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-primary">{application.full_name}</p>
                              <a href={`mailto:${application.email}`} className="mt-1 block text-xs text-muted-foreground underline-offset-4 hover:underline">{application.email}</a>
                              <a href={`tel:${application.phone}`} className="mt-1 block text-xs text-muted-foreground underline-offset-4 hover:underline">{application.phone}</a>
                            </td>
                            <td className="max-w-64 px-5 py-4 font-medium text-azure">{application.position_title}</td>
                            <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{new Date(application.created_at).toLocaleDateString("fr-FR")}</td>
                            <td className="whitespace-nowrap px-5 py-4"><RequestStatusBadge status={application.status} /></td>
                            <td className="px-5 py-4">
                              <div className="flex min-w-56 flex-col gap-2">
                                <Button type="button" size="sm" variant="outline" aria-expanded={expanded} aria-controls={`application-details-${application.id}`} onClick={() => setExpandedApplicationId(expanded ? null : application.id)}>
                                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                  {expanded ? t("Masquer les détails", "إخفاء التفاصيل") : t("Voir les détails", "عرض التفاصيل")}
                                </Button>
                                <Button type="button" size="sm" variant="outline" disabled={busyId === application.id} onClick={() => void openCv(application.id)}><Download className="h-4 w-4" />{t("Ouvrir le CV", "فتح السيرة الذاتية")}</Button>
                                <select aria-label={`${t("Statut de la candidature", "حالة الترشح")} — ${application.full_name}`} value={application.status} disabled={busyId === application.id} onChange={(event) => void runAction(application.id, () => reviewApplication({ data: { id: application.id, status: event.target.value as typeof APPLICATION_STATUSES[number] } }), t("Candidature mise à jour.", "تم تحديث الترشح."))} className="h-8 rounded-md border border-input bg-background px-3 text-xs">
                                  {APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status === "new" ? t("Nouvelle", "جديد") : status === "reviewed" ? t("Examinée", "تمت الدراسة") : status === "contacted" ? t("Contacté", "تم الاتصال") : t("Refusée", "مرفوض")}</option>)}
                                </select>
                              </div>
                            </td>
                          </tr>
                          {expanded && <tr id={`application-details-${application.id}`} className="bg-surface/50">
                            <td colSpan={5} className="px-5 py-5">
                              <h3 className="font-display text-base font-bold text-primary">{t("Présentation et expérience", "التقديم والخبرة")}</h3>
                              <p className="mt-2 max-w-4xl whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{application.message || t("Aucune présentation ajoutée par le candidat.", "لم يضف المترشح أي تقديم.")}</p>
                            </td>
                          </tr>}
                        </Fragment>;
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {tab === "requests" && <div className="space-y-4">
              <div className="rounded-xl border border-border bg-surface p-5">
                <h2 className="font-display text-lg font-bold text-primary">{t("Modèles officiels vierges", "النماذج الرسمية الفارغة")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("Téléchargez un modèle à imprimer ou renseignez une demande ci-dessous pour générer son attestation.", "حمّل نموذجًا للطباعة أو أدخل معلومات الطلب أدناه لإنشاء الشهادة.")}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={leaveTemplate.url} download="attestation-conge-vierge.pdf" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"><Download className="h-4 w-4" />{t("Attestation de congé vierge", "شهادة عطلة فارغة")}</a>
                  <a href={workTemplate.url} download="attestation-travail-vierge.pdf" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"><Download className="h-4 w-4" />{t("Attestation de travail vierge", "شهادة عمل فارغة")}</a>
                  {EMPLOYEE_DOCUMENTS.filter((document) => document.type !== "leave" && document.type !== "work_certificate").map((document) => <a key={document.type} href={`/downloads/${document.type}-provisoire.pdf`} download={`${document.type}-provisoire.pdf`} className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium"><Download className="h-4 w-4" />{t(document.fr, document.ar)} — {t("modèle provisoire", "نموذج مؤقت")}</a>)}
                </div>
              </div>
              {data.requests.length === 0 ? <Empty text={t("Aucune demande interne reçue.", "لم يتم استلام أي طلب داخلي.")} /> : (
                <div className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[64rem] border-collapse text-start text-sm">
                      <caption className="sr-only">{t("Liste des demandes internes des employés", "قائمة الطلبات الداخلية للموظفين")}</caption>
                      <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Demandeur", "صاحب الطلب")}</th>
                          <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Type de demande", "نوع الطلب")}</th>
                          <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Période", "الفترة")}</th>
                          <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Statut", "الحالة")}</th>
                          <th scope="col" className="px-5 py-4 text-start font-semibold">{t("Actions", "الإجراءات")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {data.requests.map((request) => {
                          const expanded = expandedRequestId === request.id;
                          return <Fragment key={request.id}>
                            <tr className="align-top transition-colors hover:bg-surface/40">
                              <td className="px-5 py-4">
                                <a href={`mailto:${request.email}`} className="font-semibold text-primary underline-offset-4 hover:underline">{request.email}</a>
                                <p className="mt-1 whitespace-nowrap text-xs text-muted-foreground">{t("Reçue le", "تاريخ الاستلام")} {new Date(request.created_at).toLocaleDateString("fr-FR")}</p>
                              </td>
                              <td className="whitespace-nowrap px-5 py-4 font-medium text-azure">{employeeDocumentLabel(request.request_type, t)}</td>
                              <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{request.start_date ? <>{request.start_date}<span className="mx-1.5">→</span>{request.end_date}</> : t("Non applicable", "غير مطبق")}</td>
                              <td className="whitespace-nowrap px-5 py-4"><RequestStatusBadge status={request.status} /></td>
                              <td className="px-5 py-4">
                                <Button type="button" size="sm" variant={expanded ? "secondary" : "outline"} aria-expanded={expanded} aria-controls={`request-details-${request.id}`} onClick={() => setExpandedRequestId(expanded ? null : request.id)}>
                                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                  {expanded ? t("Fermer le traitement", "إغلاق المعالجة") : t("Traiter la demande", "معالجة الطلب")}
                                </Button>
                              </td>
                            </tr>
                            {expanded && <tr id={`request-details-${request.id}`} className="bg-surface/50">
                              <td colSpan={5} className="px-5 py-5">
                                <div className="rounded-xl border border-border bg-card p-5">
                                  <h3 className="font-display text-lg font-bold text-primary">{t("Traitement de la demande", "معالجة الطلب")}</h3>
                                  {request.details && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-surface p-3 text-sm text-muted-foreground">{request.details}</p>}
                                  <CertificateReviewFields request={request} values={certificates[request.id]} onChange={(values) => setCertificates((current) => ({ ...current, [request.id]: values }))} />
                                  <textarea aria-label={`${t("Réponse au demandeur", "الرد على صاحب الطلب")} — ${request.email}`} value={notes[request.id] ?? request.admin_note} onChange={(event) => setNotes((current) => ({ ...current, [request.id]: event.target.value }))} maxLength={2000} rows={2} placeholder={t("Réponse ou précision pour l’employé…", "رد أو تفاصيل للموظف…")} className="mt-4 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
                                  <div className="mt-3 flex flex-wrap gap-2">{(["in_review", "approved", "rejected"] as const).map((status) => <Button type="button" key={status} size="sm" variant={status === "rejected" ? "outline" : "default"} disabled={busyId === request.id} onClick={() => void submitRequestReview(request, status)}>{status === "in_review" ? t("Mettre en cours", "قيد المعالجة") : status === "approved" ? <><Check className="h-4 w-4" />{hasOfficialCertificate(request.request_type) ? t("Accepter et générer", "قبول وإنشاء الشهادة") : t("Accepter", "قبول")}</> : <><X className="h-4 w-4" />{t("Refuser", "رفض")}</>}</Button>)}</div>
                                  {request.status === "approved" && hasOfficialCertificate(request.request_type) && <ApprovedDocumentPdf requestId={request.id} requestType={request.request_type} />}
                                </div>
                              </td>
                            </tr>}
                          </Fragment>;
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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

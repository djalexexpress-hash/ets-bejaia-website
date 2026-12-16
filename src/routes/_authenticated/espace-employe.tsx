import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, FileBadge, Send, ShieldCheck } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { RequestStatusBadge } from "@/components/RequestStatusBadge";
import { ApprovedDocumentPdf } from "@/components/ApprovedDocumentPdf";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import { createEmployeeRequest, getMemberWorkspace } from "@/lib/member.functions";
import { employeeRequestSchema } from "@/lib/request-schemas";

export const Route = createFileRoute("/_authenticated/espace-employe")({
  head: () => ({
    meta: [
      { title: "Mon espace employé – E.T.U.C CHLEF" },
      { name: "description", content: "Demandes de certificat de travail et de congé pour les membres de l'E.T.U.C Chlef." },
      { property: "og:title", content: "Mon espace employé – E.T.U.C CHLEF" },
      { property: "og:description", content: "Envoyez et suivez vos demandes internes en ligne." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmployeeWorkspacePage,
});

function EmployeeWorkspacePage() {
  const { t } = useLanguage();
  const getWorkspace = useServerFn(getMemberWorkspace);
  const createRequest = useServerFn(createEmployeeRequest);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["member-workspace"], queryFn: () => getWorkspace() });
  const [requestType, setRequestType] = useState<"work_certificate" | "leave">("work_certificate");
  const [details, setDetails] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    const payload = requestType === "leave"
      ? { requestType, details, startDate, endDate }
      : { requestType, details };
    const parsed = employeeRequestSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(t("Vérifiez les dates et les informations de votre demande.", "تحقق من التواريخ والمعلومات في طلبك."));
      return;
    }
    setSubmitting(true);
    try {
      await createRequest({ data: parsed.data });
      setDetails(""); setStartDate(""); setEndDate("");
      await refetch();
    } catch {
      setFormError(t("La demande n’a pas pu être envoyée.", "تعذّر إرسال الطلب."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageBanner title={t("Mon espace employé", "فضاء الموظف")} subtitle={t("Envoyez vos demandes administratives et suivez leur traitement.", "قدّم طلباتك الإدارية وتابع تقدّمها.")} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? <p className="text-center text-muted-foreground">{t("Chargement de votre espace…", "جارٍ تحميل فضائك…")}</p> : error || !data ? (
          <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-destructive">{t("Votre espace n’a pas pu être chargé.", "تعذّر تحميل فضائك.")}</p>
        ) : (
          <>
            <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3"><ShieldCheck className="h-7 w-7 text-azure" /><div><p className="font-semibold text-primary">{t("État du compte", "حالة الحساب")}</p><RequestStatusBadge status={data.accountStatus} /></div></div>
              {data.isHr && <Link to="/administration-rh" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{t("Ouvrir l’espace RH", "فتح فضاء الموارد البشرية")}</Link>}
              {data.isSuperAdmin && <Link to="/super-admin" className="inline-flex items-center justify-center rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-white">{t("Super administration", "الإدارة العليا")}</Link>}
            </div>
            {data.accountStatus !== "approved" ? (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <h2 className="font-display text-xl font-bold text-primary">{data.accountStatus === "rejected" ? t("Compte non validé", "الحساب غير مقبول") : t("Validation en attente", "في انتظار القبول")}</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{data.accountStatus === "rejected" ? t("Contactez les ressources humaines pour vérifier votre accès.", "اتصل بالموارد البشرية للتحقق من صلاحياتك.") : t("Les ressources humaines doivent valider votre compte avant votre première demande en ligne.", "يجب أن تقبل الموارد البشرية حسابك قبل أول طلب عبر الإنترنت.")}</p>
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-12">
                <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-5">
                  <h2 className="font-display text-xl font-bold text-primary">{t("Nouvelle demande", "طلب جديد")}</h2>
                  {formError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{formError}</p>}
                  <label className="block text-sm font-semibold">{t("Type de demande", "نوع الطلب")}
                    <select value={requestType} onChange={(event) => setRequestType(event.target.value as "work_certificate" | "leave")} className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm">
                      <option value="work_certificate">{t("Certificat de travail", "شهادة عمل")}</option><option value="leave">{t("Demande de congé", "طلب عطلة")}</option>
                    </select>
                  </label>
                  {requestType === "leave" && <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold">{t("Date de début", "تاريخ البداية")}<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" /></label>
                    <label className="text-sm font-semibold">{t("Date de fin", "تاريخ النهاية")}<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} required className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" /></label>
                  </div>}
                  <label className="block text-sm font-semibold">{t("Précisions (facultatif)", "تفاصيل (اختياري)")}<textarea value={details} onChange={(event) => setDetails(event.target.value)} rows={4} maxLength={2000} className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" /></label>
                  <Button type="submit" disabled={submitting}><Send className="h-4 w-4" />{submitting ? t("Envoi…", "جارٍ الإرسال…") : t("Envoyer la demande", "إرسال الطلب")}</Button>
                </form>
                <div className="lg:col-span-7">
                  <h2 className="font-display text-xl font-bold text-primary">{t("Mes demandes", "طلباتي")}</h2>
                  <div className="mt-4 space-y-4">
                    {data.requests.length === 0 ? <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{t("Aucune demande pour le moment.", "لا توجد طلبات بعد.")}</p> : data.requests.map((request) => (
                      <article key={request.id} className="rounded-xl border border-border bg-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-semibold text-primary">{request.request_type === "leave" ? <CalendarDays className="h-5 w-5 text-azure" /> : <FileBadge className="h-5 w-5 text-azure" />}{request.request_type === "leave" ? t("Demande de congé", "طلب عطلة") : t("Certificat de travail", "شهادة عمل")}</h3><RequestStatusBadge status={request.status} /></div>
                        {request.start_date && <p className="mt-3 text-sm text-foreground">{t("Du", "من")} {request.start_date} {t("au", "إلى")} {request.end_date}</p>}
                        {request.details && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{request.details}</p>}
                        {request.admin_note && <p className="mt-3 rounded-lg bg-surface p-3 text-sm"><strong>{t("Réponse RH :", "رد الموارد البشرية:")}</strong> {request.admin_note}</p>}
                        {request.status === "approved" && <ApprovedDocumentPdf requestId={request.id} requestType={request.request_type === "leave" ? "leave" : "work_certificate"} />}
                        <p className="mt-3 text-xs text-muted-foreground">{new Date(request.created_at).toLocaleDateString("fr-FR")}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

import { useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BriefcaseBusiness, CheckCircle2, FileUp, Send } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { submitJobApplication } from "@/lib/member.functions";
import { jobApplicationFieldsSchema, validatePdfFile } from "@/lib/request-schemas";

export const Route = createFileRoute("/emploi")({
  head: () => ({
    meta: [
      { title: "Emploi et candidature – E.T.U.C CHLEF" },
      { name: "description", content: "Envoyez votre candidature et votre CV à l'E.T.U.C Chlef." },
      { property: "og:title", content: "Emploi et candidature – E.T.U.C CHLEF" },
      { property: "og:description", content: "Déposez votre candidature en ligne auprès de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JobApplicationPage,
});

const inputClass = "mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

function JobApplicationPage() {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const submit = useServerFn(submitJobApplication);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReference("");
    const formData = new FormData(event.currentTarget);
    const parsed = jobApplicationFieldsSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      positionTitle: formData.get("positionTitle"),
      message: formData.get("message"),
    });
    if (!parsed.success) {
      setError(t("Veuillez vérifier les champs du formulaire.", "يرجى التحقق من حقول الاستمارة."));
      return;
    }
    const cv = formData.get("cv");
    if (!(cv instanceof File)) {
      setError(t("Ajoutez votre CV au format PDF.", "يرجى إرفاق سيرتك الذاتية بصيغة PDF."));
      return;
    }
    const cvError = validatePdfFile(cv);
    if (cvError) {
      setError(t("Le CV doit être un PDF de 5 Mo maximum.", "يجب أن تكون السيرة الذاتية بصيغة PDF وبحجم لا يتجاوز 5 ميغابايت."));
      return;
    }

    setLoading(true);
    try {
      const result = await submit({ data: formData });
      setReference(result.id.slice(0, 8).toUpperCase());
      formRef.current?.reset();
    } catch {
      setError(t("L’envoi a échoué. Vérifiez vos informations et réessayez.", "فشل الإرسال. تحقق من معلوماتك وحاول مجدداً."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageBanner
        title={t("Emploi et candidature", "التوظيف والترشحات")}
        subtitle={t("Déposez votre candidature en ligne et joignez votre CV. Votre dossier sera transmis aux ressources humaines.", "قدّم ترشحك وسيرتك الذاتية عبر الإنترنت. سيُرسل ملفك إلى الموارد البشرية.")}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-border bg-surface p-6">
            <BriefcaseBusiness className="h-9 w-9 text-azure" />
            <h2 className="mt-4 font-display text-xl font-bold text-primary">{t("Votre candidature", "ترشحك")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("Indiquez le poste qui vous intéresse ou envoyez une candidature spontanée. Les offres disponibles seront publiées sur cette page.", "أدخل المنصب الذي يهمك أو أرسل ترشحاً عفوياً. ستُنشر المناصب الشاغرة في هذه الصفحة.")}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-foreground">
              <li>• {t("CV au format PDF uniquement", "السيرة الذاتية بصيغة PDF فقط")}</li>
              <li>• {t("Taille maximale : 5 Mo", "الحجم الأقصى: 5 ميغابايت")}</li>
              <li>• {t("Dossier consultable uniquement par les RH", "ملف لا يطلع عليه إلا قسم الموارد البشرية")}</li>
            </ul>
          </div>
        </aside>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-8 sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">{t("Déposer ma candidature", "إرسال ترشحي")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Les champs marqués * sont obligatoires.", "الحقول المعلّمة بـ * إجبارية.")}</p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
          {reference && (
            <div role="status" className="flex items-start gap-3 rounded-lg bg-emerald-brand/10 px-4 py-3 text-sm text-foreground">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-brand" />
              <p>{t(`Votre candidature a bien été enregistrée. Référence : ${reference}`, `تم تسجيل ترشحك. المرجع: ${reference}`)}</p>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-foreground">
              {t("Nom complet *", "الاسم الكامل *")}
              <input name="fullName" autoComplete="name" maxLength={120} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Adresse e-mail *", "البريد الإلكتروني *")}
              <input name="email" type="email" autoComplete="email" maxLength={255} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Téléphone *", "رقم الهاتف *")}
              <input name="phone" type="tel" autoComplete="tel" maxLength={30} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Poste souhaité *", "المنصب المرغوب *")}
              <input name="positionTitle" maxLength={160} required placeholder={t("Ex. candidature spontanée – maintenance", "مثال: ترشح عفوي – الصيانة")} className={inputClass} />
            </label>
          </div>
          <label className="block text-sm font-semibold text-foreground">
            {t("Présentation ou expérience", "تقديم أو خبرة")}
            <textarea name="message" rows={5} maxLength={2000} className={inputClass} placeholder={t("Présentez brièvement votre parcours et votre motivation.", "صف باختصار مسارك ودوافعك.")} />
          </label>
          <label className="block rounded-lg border border-dashed border-input bg-surface p-5 text-sm font-semibold text-foreground">
            <span className="flex items-center gap-2"><FileUp className="h-5 w-5 text-azure" />{t("CV en PDF *", "السيرة الذاتية PDF *")}</span>
            <input name="cv" type="file" accept="application/pdf,.pdf" required className="mt-3 block w-full text-sm font-normal text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground" />
          </label>
          <label className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            Website<input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <input type="checkbox" required className="mt-1 h-4 w-4 accent-[var(--primary)]" />
            <span>{t("J’accepte que mes informations et mon CV soient utilisés pour l’étude de ma candidature.", "أوافق على استخدام معلوماتي وسيرتي الذاتية لدراسة ترشحي.")}</span>
          </label>
          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            <Send className="h-4 w-4" />{loading ? t("Envoi en cours…", "جارٍ الإرسال…") : t("Envoyer ma candidature", "إرسال ترشحي")}
          </button>
        </form>
      </section>
    </div>
  );
}

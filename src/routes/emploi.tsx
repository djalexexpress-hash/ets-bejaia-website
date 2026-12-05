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
      setError(t("Veuillez vérifier les champs du formulaire.", "Please check the form fields."));
      return;
    }
    const cv = formData.get("cv");
    if (!(cv instanceof File)) {
      setError(t("Ajoutez votre CV au format PDF.", "Please add your CV as a PDF."));
      return;
    }
    const cvError = validatePdfFile(cv);
    if (cvError) {
      setError(t("Le CV doit être un PDF de 5 Mo maximum.", "The CV must be a PDF of 5 MB or less."));
      return;
    }

    setLoading(true);
    try {
      const result = await submit({ data: formData });
      setReference(result.id.slice(0, 8).toUpperCase());
      formRef.current?.reset();
    } catch {
      setError(t("L’envoi a échoué. Vérifiez vos informations et réessayez.", "Submission failed. Check your information and try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageBanner
        title={t("Emploi et candidature", "Jobs and applications")}
        subtitle={t("Déposez votre candidature en ligne et joignez votre CV. Votre dossier sera transmis aux ressources humaines.", "Submit your application and CV online. Your file will be sent to Human Resources.")}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-border bg-surface p-6">
            <BriefcaseBusiness className="h-9 w-9 text-azure" />
            <h2 className="mt-4 font-display text-xl font-bold text-primary">{t("Votre candidature", "Your application")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("Indiquez le poste qui vous intéresse ou envoyez une candidature spontanée. Les offres disponibles seront publiées sur cette page.", "Enter the position you are interested in or send a speculative application. Available vacancies will be published on this page.")}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-foreground">
              <li>• {t("CV au format PDF uniquement", "CV in PDF format only")}</li>
              <li>• {t("Taille maximale : 5 Mo", "Maximum size: 5 MB")}</li>
              <li>• {t("Dossier consultable uniquement par les RH", "File visible only to HR")}</li>
            </ul>
          </div>
        </aside>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-8 sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">{t("Déposer ma candidature", "Submit my application")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Les champs marqués * sont obligatoires.", "Fields marked * are required.")}</p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
          {reference && (
            <div role="status" className="flex items-start gap-3 rounded-lg bg-emerald-brand/10 px-4 py-3 text-sm text-foreground">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-brand" />
              <p>{t(`Votre candidature a bien été enregistrée. Référence : ${reference}`, `Your application has been saved. Reference: ${reference}`)}</p>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-foreground">
              {t("Nom complet *", "Full name *")}
              <input name="fullName" autoComplete="name" maxLength={120} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Adresse e-mail *", "Email address *")}
              <input name="email" type="email" autoComplete="email" maxLength={255} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Téléphone *", "Phone number *")}
              <input name="phone" type="tel" autoComplete="tel" maxLength={30} required className={inputClass} />
            </label>
            <label className="text-sm font-semibold text-foreground">
              {t("Poste souhaité *", "Desired position *")}
              <input name="positionTitle" maxLength={160} required placeholder={t("Ex. candidature spontanée – maintenance", "E.g. speculative application – maintenance")} className={inputClass} />
            </label>
          </div>
          <label className="block text-sm font-semibold text-foreground">
            {t("Présentation ou expérience", "Introduction or experience")}
            <textarea name="message" rows={5} maxLength={2000} className={inputClass} placeholder={t("Présentez brièvement votre parcours et votre motivation.", "Briefly describe your background and motivation.")} />
          </label>
          <label className="block rounded-lg border border-dashed border-input bg-surface p-5 text-sm font-semibold text-foreground">
            <span className="flex items-center gap-2"><FileUp className="h-5 w-5 text-azure" />{t("CV en PDF *", "PDF CV *")}</span>
            <input name="cv" type="file" accept="application/pdf,.pdf" required className="mt-3 block w-full text-sm font-normal text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground" />
          </label>
          <label className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            Website<input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <input type="checkbox" required className="mt-1 h-4 w-4 accent-[var(--primary)]" />
            <span>{t("J’accepte que mes informations et mon CV soient utilisés pour l’étude de ma candidature.", "I agree that my information and CV may be used to review my application.")}</span>
          </label>
          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            <Send className="h-4 w-4" />{loading ? t("Envoi en cours…", "Submitting…") : t("Envoyer ma candidature", "Submit my application")}
          </button>
        </form>
      </section>
    </div>
  );
}

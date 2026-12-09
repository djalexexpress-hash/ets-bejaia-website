import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { SITE_BRAND } from "@/data/site-content";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact – E.T.U.C CHLEF" },
      { name: "description", content: "Contactez l'E.T.U.C Chlef pour toute demande d'information, réclamation ou devis commercial." },
      { property: "og:title", content: "Contact – E.T.U.C CHLEF" },
      { property: "og:description", content: "Coordonnées et formulaire de contact de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(t("Veuillez remplir votre nom, votre e-mail et votre message.", "يرجى ملء الاسم والبريد الإلكتروني والرسالة."));
      return;
    }
    if (!email.includes("@")) {
      setError(t("Veuillez saisir une adresse e-mail valide.", "يرجى إدخال بريد إلكتروني صحيح."));
      return;
    }
    setError("");
    toast.success(
      t(
        "Votre message a bien été préparé. Merci de nous avoir contactés !",
        "تم إرسال رسالتك. شكراً لتواصلكم معنا!"
      )
    );
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div>
      <PageBanner
        title={t("Contactez-nous", "اتصل بنا")}
        subtitle={t(
          "Notre équipe reste à votre écoute pour toute information sur les lignes, horaires ou demandes de prestations.",
          "تواصلوا مع فريقنا للاستفسار عن الخطوط أو لتقديم ملاحظاتكم أو طلب عروض أسعار."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-bold text-primary">
                {t("Coordonnées", "معلومات الاتصال")}
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-foreground">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-azure" />
                  <span>{t(SITE_BRAND.addressFr, SITE_BRAND.addressAr)}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-azure" />
                  <span>{SITE_BRAND.phone}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-azure" />
                  <span>{SITE_BRAND.email}</span>
                </li>
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-primary">
              {t("Envoyer un message", "إرسال رسالة")}
            </h2>
            {error && (
              <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-semibold text-foreground">
                  {t("Nom complet *", "الاسم الكامل *")}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-semibold text-foreground">
                  {t("Adresse e-mail *", "البريد الإلكتروني *")}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-subject" className="block text-sm font-semibold text-foreground">
                {t("Objet", "الموضوع")}
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-sm font-semibold text-foreground">
                {t("Message *", "الرسالة *")}
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Send className="h-4 w-4" />
              {t("Envoyer", "إرسال")}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
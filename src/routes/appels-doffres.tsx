import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { TENDERS_LIST } from "@/data/site-content";

export const Route = createFileRoute("/appels-doffres")({
  head: () => ({
    meta: [
      { title: "Appels d'offres – E.T.U.C CHLEF" },
      { name: "description", content: "Avis d'appels d'offres, consultations et marchés publics de l'E.T.U.C Chlef." },
      { property: "og:title", content: "Appels d'offres – E.T.U.C CHLEF" },
      { property: "og:description", content: "Consultez les appels d'offres et avis de consultation en cours." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppelsDoffresPage,
});

function AppelsDoffresPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Appels d'offres", "Public Tenders")}
        subtitle={t(
          "Avis d'appels d'offres nationaux, consultations et attributions de marchés de l'établissement.",
          "National tenders, procurement notices, and contract awards."
        )}
      />
      <section className="mx-auto max-w-7xl space-y-4 px-4 py-14 sm:px-6 lg:px-8">
        {TENDERS_LIST.map((tender) => (
          <article
            key={tender.ref}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2.5 py-0.5 text-primary">
                  <FileText className="h-3.5 w-3.5" />
                  {tender.ref}
                </span>
                <span className="text-muted-foreground">{tender.date}</span>
              </div>
              <h2 className="font-display text-lg font-bold text-primary">
                {t(tender.titleFr, tender.titleEn)}
              </h2>
            </div>
            <span className="self-start rounded-full bg-surface px-3.5 py-1 text-xs font-bold text-primary sm:self-center">
              {t(tender.statusFr, tender.statusEn)}
            </span>
          </article>
        ))}
      </section>
    </div>
  );
}
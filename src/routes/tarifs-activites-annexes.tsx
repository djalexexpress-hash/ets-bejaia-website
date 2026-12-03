import { createFileRoute, Link } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { ANNEX_TARIFFS } from "@/data/site-content";

export const Route = createFileRoute("/tarifs-activites-annexes")({
  head: () => ({
    meta: [
      { title: "Tarifs des activités annexes – E.T.U.C CHLEF" },
      { name: "description", content: "Barème des activités annexes E.T.U.C Chlef : publicité sur bus, parking tiers et location avec chauffeur." },
      { property: "og:title", content: "Tarifs des activités annexes – E.T.U.C CHLEF" },
      { property: "og:description", content: "Conditions et tarifs des prestations commerciales E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TarifsAnnexesPage,
});

function TarifsAnnexesPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Tarifs des activités annexes", "Ancillary Service Rates")}
        subtitle={t(
          "Prestations publicitaires, stationnement sécurisé et location de bus avec chauffeur.",
          "Bus advertising, secure parking, and chauffeured bus charter rates."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="bg-surface text-xs font-bold uppercase tracking-wider text-primary">
              <tr>
                <th className="px-5 py-4">{t("Prestation", "Service")}</th>
                <th className="px-5 py-4">{t("Unité / Formule", "Unit / Plan")}</th>
                <th className="px-5 py-4">{t("Tarif", "Rate")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ANNEX_TARIFFS.map((item) => (
                <tr key={item.serviceFr} className="hover:bg-surface/60">
                  <td className="px-5 py-4 font-semibold text-foreground">
                    {t(item.serviceFr, item.serviceEn)}
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">
                    {t(item.unitFr, item.unitEn)}
                  </td>
                  <td className="px-5 py-4 font-display font-bold text-primary">{item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6">
          <Link
            to="/contact"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {t("Demander un devis", "Request a quote")}
          </Link>
        </div>
      </section>
    </div>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { SITE_BRAND, TRANSIT_LINES } from "@/data/site-content";

export const Route = createFileRoute("/itineraires")({
  head: () => ({
    meta: [
      { title: "Itinéraires et plans des lignes – E.T.U.C CHLEF" },
      { name: "description", content: "Détail des arrêts et plans des 12 lignes du réseau E.T.U.C Chlef." },
      { property: "og:title", content: "Itinéraires et plans des lignes – E.T.U.C CHLEF" },
      { property: "og:description", content: "Parcours et stations desservies sur chaque ligne E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ItinerairesPage,
});

function ItinerairesPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Itinéraires et plans des lignes", "Routes & Line Maps")}
        subtitle={t(
          "Consultez le tracé et les arrêts principaux desservis par chaque ligne du réseau.",
          "Browse the route paths and key stops served by every line on the network."
        )}
      />
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-dashed border-azure/40 bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-primary">
            {t("Plan global du réseau (emplacement photo)", "Full network map (photo slot)")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(
              "Dès que vous nous transmettrez votre carte officielle du réseau, elle s'affichera ici en grand format.",
              "Once you share your official network map image, it will appear here in full size."
            )}
          </p>
          <img
            src={SITE_BRAND.yutongBusUrl}
            alt={t("Aperçu flotte E.T.U.C Chlef", "E.T.U.C Chlef fleet preview")}
            className="mt-4 max-h-72 w-full rounded-xl object-cover"
          />
        </div>

        <div className="space-y-4">
          {TRANSIT_LINES.map((line) => (
            <article key={line.id} className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                  {line.code}
                </span>
                <h3 className="font-display text-lg font-bold text-primary">
                  {t(line.nameFr, line.nameEn)}
                </h3>
              </div>
              <ol className="mt-4 flex flex-wrap items-center gap-2">
                {line.stops.map((stop, idx) => (
                  <li key={stop} className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground">
                      <MapPin className="h-3.5 w-3.5 text-azure" />
                      {stop}
                    </span>
                    {idx < line.stops.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bus, Clock, MapPin } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { TRANSIT_LINES } from "@/data/site-content";

export const Route = createFileRoute("/notre-reseau")({
  head: () => ({
    meta: [
      { title: "Le réseau – E.T.U.C CHLEF" },
      { name: "description", content: "Vue d'ensemble du réseau de transport urbain et suburbain E.T.U.C Chlef et de ses lignes en exploitation." },
      { property: "og:title", content: "Le réseau – E.T.U.C CHLEF" },
      { property: "og:description", content: "Les lignes urbaines et suburbaines exploitées par l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotreReseauPage,
});

function NotreReseauPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Notre réseau", "Our Network")}
        subtitle={t(
          "Actuellement, l'entreprise dispose d'une flotte de 48 bus en service pour assurer un service permanent réparti sur 12 lignes.",
          "Currently operating 48 active buses delivering continuous daily service across 12 lines."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-3">
          <Link to="/horaires" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            <Clock className="h-4 w-4" />
            {t("Consulter les horaires", "View timetables")}
          </Link>
          <Link to="/itineraires" className="inline-flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-surface">
            <MapPin className="h-4 w-4" />
            {t("Itinéraires et plans des lignes", "Routes & line maps")}
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TRANSIT_LINES.map((line) => (
            <article key={line.id} className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                  <Bus className="h-3.5 w-3.5" />
                  {line.code}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {line.firstBus} – {line.lastBus}
                </span>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-primary">
                {t(line.nameFr, line.nameEn)}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {line.terminusA} <ArrowRight className="inline h-3.5 w-3.5" /> {line.terminusB}
              </p>
              <p className="mt-3 text-xs font-semibold text-azure">
                {t("Fréquence :", "Frequency:")} {t(line.frequency, "To be confirmed")}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
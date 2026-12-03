import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bus, KeyRound, Megaphone, ParkingSquare } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { SERVICES_LIST } from "@/data/site-content";

export const Route = createFileRoute("/nos-services")({
  head: () => ({
    meta: [
      { title: "Nos services – E.T.U.C CHLEF" },
      { name: "description", content: "Transport public de voyageurs, publicité sur bus, location parking tiers et location de bus avec chauffeur." },
      { property: "og:title", content: "Nos services – E.T.U.C CHLEF" },
      { property: "og:description", content: "Découvrez l'ensemble des prestations de transport et activités annexes de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NosServicesPage,
});

function NosServicesPage() {
  const { t } = useLanguage();

  const renderIcon = (icon: (typeof SERVICES_LIST)[number]["icon"]) => {
    if (icon === "bus") return <Bus className="h-6 w-6" />;
    if (icon === "megaphone") return <Megaphone className="h-6 w-6" />;
    if (icon === "parking") return <ParkingSquare className="h-6 w-6" />;
    return <KeyRound className="h-6 w-6" />;
  };

  return (
    <div>
      <PageBanner
        title={t("Nos services", "Our Services")}
        subtitle={t(
          "E.T.U.C Chlef offre plusieurs services dans son activité principale de transport de voyageurs et ses activités annexes.",
          "E.T.U.C Chlef offers passenger transport alongside commercial fleet and facility services."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {SERVICES_LIST.map((service) => (
            <article key={service.id} className="rounded-xl border border-border bg-card p-7 shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {renderIcon(service.icon)}
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-primary">
                {t(service.titleFr, service.titleEn)}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {t(service.descFr, service.descEn)}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-6">
          <div>
            <h3 className="font-display text-lg font-bold text-primary">
              {t("Tarifs des activités annexes", "Ancillary service rates")}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t("Consultez les conditions tarifaires pour la publicité, le parking et la location de bus.", "View rate conditions for advertising, depot parking, and bus charter.")}
            </p>
          </div>
          <Link
            to="/tarifs-activites-annexes"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {t("Voir les tarifs", "View rates")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
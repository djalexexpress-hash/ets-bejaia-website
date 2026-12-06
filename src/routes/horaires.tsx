import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { TRANSIT_LINES } from "@/data/site-content";

export const Route = createFileRoute("/horaires")({
  head: () => ({
    meta: [
      { title: "Horaires – E.T.U.C CHLEF" },
      { name: "description", content: "Horaires de départ, derniers passages et fréquences des lignes de bus E.T.U.C Chlef." },
      { property: "og:title", content: "Horaires – E.T.U.C CHLEF" },
      { property: "og:description", content: "Consultez les horaires quotidiens de toutes les lignes E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HorairesPage,
});

function HorairesPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Horaires", "Timetables")}
        subtitle={t(
          "Horaires de fonctionnement quotidiens et fréquences de passage de nos lignes urbaines et suburbaines.",
          "Daily operating hours and service frequencies across our urban and suburban lines."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-surface text-xs font-bold uppercase tracking-wider text-primary">
              <tr>
                <th className="px-5 py-4">{t("Ligne", "Line")}</th>
                <th className="px-5 py-4">{t("Itinéraire", "Route")}</th>
                <th className="px-5 py-4">{t("Premier départ", "First bus")}</th>
                <th className="px-5 py-4">{t("Dernier départ", "Last bus")}</th>
                <th className="px-5 py-4">{t("Fréquence", "Frequency")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TRANSIT_LINES.map((line) => (
                <tr key={line.id} className="hover:bg-surface/60">
                  <td className="px-5 py-4 font-display font-bold text-primary">{line.code}</td>
                  <td className="px-5 py-4 text-foreground">{t(line.nameFr, line.nameEn)}</td>
                  <td className="px-5 py-4 font-semibold text-foreground">{line.firstBus}</td>
                  <td className="px-5 py-4 font-semibold text-foreground">{line.lastBus}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                      <Clock className="h-3.5 w-3.5" />
                      {t(line.frequency, "To be confirmed")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
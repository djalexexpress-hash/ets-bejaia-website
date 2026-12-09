import { createFileRoute } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { NEWS_ITEMS } from "@/data/site-content";

export const Route = createFileRoute("/actualite")({
  head: () => ({
    meta: [
      { title: "Actualité – E.T.U.C CHLEF" },
      { name: "description", content: "Actualités, communiqués et événements de l'E.T.U.C Chlef." },
      { property: "og:title", content: "Actualité – E.T.U.C CHLEF" },
      { property: "og:description", content: "Suivez toutes les actualités du réseau E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ActualitePage,
});

function ActualitePage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Actualité", "الأخبار")}
        subtitle={t(
          "Communiqués officiels, nouveautés sur les lignes et actions citoyennes de l'E.T.U.C Chlef.",
          "البلاغات الرسمية وتحديثات الخطوط والحملات المواطنية لمؤسسة النقل الحضري بالشلف."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {NEWS_ITEMS.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
              <img
                src={item.image}
                alt={t(item.titleFr, item.titleAr)}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-6">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-azure">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.date}
                </p>
                <h2 className="mt-2 font-display text-lg font-bold text-primary">
                  {t(item.titleFr, item.titleAr)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t(item.excerptFr, item.excerptAr)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
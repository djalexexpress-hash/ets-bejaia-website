import { createFileRoute } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { GALLERY_PHOTOS } from "@/data/site-content";

export const Route = createFileRoute("/galerie")({
  head: () => ({
    meta: [
      { title: "Galerie – E.T.U.C CHLEF" },
      { name: "description", content: "Galerie photos de la flotte Yutong, des campagnes et du parc E.T.U.C Chlef." },
      { property: "og:title", content: "Galerie – E.T.U.C CHLEF" },
      { property: "og:description", content: "Découvrez en images les bus et les activités de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GaleriePage,
});

function GaleriePage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageBanner
        title={t("Galerie", "Gallery")}
        subtitle={t(
          "Découvrez en images la flotte, les équipes et les campagnes de l'E.T.U.C Chlef.",
          "Explore photos of the fleet, teams, and campaigns of E.T.U.C Chlef."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_PHOTOS.map((photo) => (
            <figure key={photo.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
              <img
                src={photo.src}
                alt={t(photo.titleFr, photo.titleEn)}
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-azure">
                  {t(photo.categoryFr, photo.categoryEn)}
                </span>
                <p className="mt-1 font-display text-base font-bold text-primary">
                  {t(photo.titleFr, photo.titleEn)}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}